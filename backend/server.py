from fastapi import FastAPI, APIRouter, HTTPException, UploadFile, File, Depends, status
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from fastapi.staticfiles import StaticFiles
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import os
import logging
from pathlib import Path
from pydantic import BaseModel, Field, ConfigDict, EmailStr
from typing import List, Optional
import uuid
from datetime import datetime, timezone, timedelta
import bcrypt
import jwt
import shutil

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

# MongoDB connection
mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

# JWT Configuration
SECRET_KEY = os.environ.get('JWT_SECRET_KEY', 'your-secret-key-change-in-production')
ALGORITHM = "HS256"
ACCESS_TOKEN_EXPIRE_MINUTES = 60 * 24 * 7  # 7 days

# Create the main app
app = FastAPI()

# Create uploads directory
UPLOAD_DIR = ROOT_DIR / "uploads"
UPLOAD_DIR.mkdir(exist_ok=True)

# Mount static files for serving images
app.mount("/uploads", StaticFiles(directory=str(UPLOAD_DIR)), name="uploads")

# Create a router with the /api prefix
api_router = APIRouter(prefix="/api")

security = HTTPBearer()

# ============ Models ============

class UserCreate(BaseModel):
    name: str
    email: EmailStr
    password: str

class UserLogin(BaseModel):
    email: EmailStr
    password: str

class User(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    name: str
    email: EmailStr
    points: int = 0
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class UserResponse(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str
    name: str
    email: str
    points: int

class AuthResponse(BaseModel):
    token: str
    user: UserResponse

class IssueCreate(BaseModel):
    title: str
    description: Optional[str] = ""
    category: str  # pothole, streetlight, garbage, speed_breaker, dustbin
    latitude: float
    longitude: float
    location_address: Optional[str] = ""

class Issue(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    title: str
    description: Optional[str] = ""
    category: str
    latitude: float
    longitude: float
    location_address: Optional[str] = ""
    image_url: Optional[str] = None
    status: str = "pending"  # pending, in_progress, resolved
    user_id: str
    user_name: str
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))
    updated_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class IssueResponse(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str
    title: str
    description: Optional[str]
    category: str
    latitude: float
    longitude: float
    location_address: Optional[str]
    image_url: Optional[str]
    status: str
    user_id: str
    user_name: str
    created_at: datetime
    updated_at: datetime

class StatusUpdate(BaseModel):
    status: str

class UserStats(BaseModel):
    total_issues: int
    pending_issues: int
    resolved_issues: int
    total_points: int

class LeaderboardEntry(BaseModel):
    name: str
    email: str
    points: int
    issues_count: int

# ============ Auth Helpers ============

def hash_password(password: str) -> str:
    return bcrypt.hashpw(password.encode('utf-8'), bcrypt.gensalt()).decode('utf-8')

def verify_password(password: str, hashed: str) -> bool:
    return bcrypt.checkpw(password.encode('utf-8'), hashed.encode('utf-8'))

def create_access_token(data: dict) -> str:
    to_encode = data.copy()
    expire = datetime.now(timezone.utc) + timedelta(minutes=ACCESS_TOKEN_EXPIRE_MINUTES)
    to_encode.update({"exp": expire})
    encoded_jwt = jwt.encode(to_encode, SECRET_KEY, algorithm=ALGORITHM)
    return encoded_jwt

async def get_current_user(credentials: HTTPAuthorizationCredentials = Depends(security)) -> dict:
    try:
        token = credentials.credentials
        payload = jwt.decode(token, SECRET_KEY, algorithms=[ALGORITHM])
        user_id: str = payload.get("sub")
        if user_id is None:
            raise HTTPException(status_code=401, detail="Invalid authentication credentials")
        
        user = await db.users.find_one({"id": user_id}, {"_id": 0, "password": 0})
        if user is None:
            raise HTTPException(status_code=401, detail="User not found")
        
        if isinstance(user.get('created_at'), str):
            user['created_at'] = datetime.fromisoformat(user['created_at'])
        
        return user
    except jwt.ExpiredSignatureError:
        raise HTTPException(status_code=401, detail="Token has expired")
    except jwt.JWTError:
        raise HTTPException(status_code=401, detail="Invalid token")

# ============ Auth Routes ============

@api_router.post("/auth/register", response_model=AuthResponse)
async def register(user_data: UserCreate):
    # Check if user exists
    existing_user = await db.users.find_one({"email": user_data.email})
    if existing_user:
        raise HTTPException(status_code=400, detail="Email already registered")
    
    # Create user
    hashed_pw = hash_password(user_data.password)
    user = User(name=user_data.name, email=user_data.email, points=0)
    user_dict = user.model_dump()
    user_dict['password'] = hashed_pw
    user_dict['created_at'] = user_dict['created_at'].isoformat()
    
    await db.users.insert_one(user_dict)
    
    # Create token
    token = create_access_token({"sub": user.id})
    
    return AuthResponse(
        token=token,
        user=UserResponse(id=user.id, name=user.name, email=user.email, points=user.points)
    )

@api_router.post("/auth/login", response_model=AuthResponse)
async def login(credentials: UserLogin):
    user = await db.users.find_one({"email": credentials.email}, {"_id": 0})
    if not user or not verify_password(credentials.password, user['password']):
        raise HTTPException(status_code=401, detail="Invalid email or password")
    
    token = create_access_token({"sub": user['id']})
    
    return AuthResponse(
        token=token,
        user=UserResponse(
            id=user['id'],
            name=user['name'],
            email=user['email'],
            points=user.get('points', 0)
        )
    )

# ============ Issue Routes ============

@api_router.post("/issues", response_model=IssueResponse)
async def create_issue(
    title: str = File(...),
    description: str = File(default=""),
    category: str = File(...),
    latitude: float = File(...),
    longitude: float = File(...),
    location_address: str = File(default=""),
    image: UploadFile = File(...),
    current_user: dict = Depends(get_current_user)
):
    # Save image
    file_ext = image.filename.split('.')[-1] if '.' in image.filename else 'jpg'
    filename = f"{uuid.uuid4()}.{file_ext}"
    file_path = UPLOAD_DIR / filename
    
    with file_path.open("wb") as buffer:
        shutil.copyfileobj(image.file, buffer)
    
    # Create issue
    issue = Issue(
        title=title,
        description=description,
        category=category,
        latitude=latitude,
        longitude=longitude,
        location_address=location_address,
        image_url=f"/uploads/{filename}",
        user_id=current_user['id'],
        user_name=current_user['name']
    )
    
    issue_dict = issue.model_dump()
    issue_dict['created_at'] = issue_dict['created_at'].isoformat()
    issue_dict['updated_at'] = issue_dict['updated_at'].isoformat()
    
    await db.issues.insert_one(issue_dict)
    
    # Award points to user (10 points per report)
    await db.users.update_one(
        {"id": current_user['id']},
        {"$inc": {"points": 10}}
    )
    
    return IssueResponse(**issue.model_dump())

@api_router.get("/issues", response_model=List[IssueResponse])
async def get_all_issues(
    category: Optional[str] = None,
    status: Optional[str] = None,
    limit: int = 100
):
    query = {}
    if category:
        query['category'] = category
    if status:
        query['status'] = status
    
    issues = await db.issues.find(query, {"_id": 0}).sort("created_at", -1).limit(limit).to_list(limit)
    
    for issue in issues:
        if isinstance(issue.get('created_at'), str):
            issue['created_at'] = datetime.fromisoformat(issue['created_at'])
        if isinstance(issue.get('updated_at'), str):
            issue['updated_at'] = datetime.fromisoformat(issue['updated_at'])
    
    return [IssueResponse(**issue) for issue in issues]

@api_router.get("/issues/my", response_model=List[IssueResponse])
async def get_my_issues(current_user: dict = Depends(get_current_user)):
    issues = await db.issues.find(
        {"user_id": current_user['id']},
        {"_id": 0}
    ).sort("created_at", -1).to_list(100)
    
    for issue in issues:
        if isinstance(issue.get('created_at'), str):
            issue['created_at'] = datetime.fromisoformat(issue['created_at'])
        if isinstance(issue.get('updated_at'), str):
            issue['updated_at'] = datetime.fromisoformat(issue['updated_at'])
    
    return [IssueResponse(**issue) for issue in issues]

@api_router.get("/issues/{issue_id}", response_model=IssueResponse)
async def get_issue(issue_id: str):
    issue = await db.issues.find_one({"id": issue_id}, {"_id": 0})
    if not issue:
        raise HTTPException(status_code=404, detail="Issue not found")
    
    if isinstance(issue.get('created_at'), str):
        issue['created_at'] = datetime.fromisoformat(issue['created_at'])
    if isinstance(issue.get('updated_at'), str):
        issue['updated_at'] = datetime.fromisoformat(issue['updated_at'])
    
    return IssueResponse(**issue)

@api_router.patch("/issues/{issue_id}/status", response_model=IssueResponse)
async def update_issue_status(
    issue_id: str,
    status_update: StatusUpdate,
    current_user: dict = Depends(get_current_user)
):
    issue = await db.issues.find_one({"id": issue_id}, {"_id": 0})
    if not issue:
        raise HTTPException(status_code=404, detail="Issue not found")
    
    # Only the issue creator can update status
    if issue['user_id'] != current_user['id']:
        raise HTTPException(status_code=403, detail="Not authorized to update this issue")
    
    # Award bonus points when marking as resolved (5 bonus points)
    if status_update.status == "resolved" and issue['status'] != "resolved":
        await db.users.update_one(
            {"id": current_user['id']},
            {"$inc": {"points": 5}}
        )
    
    updated_at = datetime.now(timezone.utc)
    await db.issues.update_one(
        {"id": issue_id},
        {
            "$set": {
                "status": status_update.status,
                "updated_at": updated_at.isoformat()
            }
        }
    )
    
    issue['status'] = status_update.status
    issue['updated_at'] = updated_at
    
    if isinstance(issue.get('created_at'), str):
        issue['created_at'] = datetime.fromisoformat(issue['created_at'])
    
    return IssueResponse(**issue)

# ============ User Routes ============

@api_router.get("/users/me", response_model=UserResponse)
async def get_current_user_info(current_user: dict = Depends(get_current_user)):
    return UserResponse(**current_user)

@api_router.get("/users/me/stats", response_model=UserStats)
async def get_user_stats(current_user: dict = Depends(get_current_user)):
    total_issues = await db.issues.count_documents({"user_id": current_user['id']})
    pending_issues = await db.issues.count_documents({"user_id": current_user['id'], "status": "pending"})
    resolved_issues = await db.issues.count_documents({"user_id": current_user['id'], "status": "resolved"})
    
    user = await db.users.find_one({"id": current_user['id']}, {"_id": 0})
    
    return UserStats(
        total_issues=total_issues,
        pending_issues=pending_issues,
        resolved_issues=resolved_issues,
        total_points=user.get('points', 0)
    )

@api_router.get("/users/leaderboard", response_model=List[LeaderboardEntry])
async def get_leaderboard(limit: int = 10):
    users = await db.users.find({}, {"_id": 0, "password": 0}).sort("points", -1).limit(limit).to_list(limit)
    
    leaderboard = []
    for user in users:
        issues_count = await db.issues.count_documents({"user_id": user['id']})
        leaderboard.append(LeaderboardEntry(
            name=user['name'],
            email=user['email'],
            points=user.get('points', 0),
            issues_count=issues_count
        ))
    
    return leaderboard

# Include the router in the main app
app.include_router(api_router)

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=os.environ.get('CORS_ORIGINS', '*').split(','),
    allow_methods=["*"],
    allow_headers=["*"],
)

# Configure logging
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)

@app.on_event("shutdown")
async def shutdown_db_client():
    client.close()
