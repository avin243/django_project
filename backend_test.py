import requests
import sys
import json
import os
from datetime import datetime
from io import BytesIO

class RoadRakshakaAPITester:
    def __init__(self, base_url="https://fix-my-street.preview.emergentagent.com"):
        self.base_url = base_url
        self.token = None
        self.user_id = None
        self.tests_run = 0
        self.tests_passed = 0
        self.test_results = []

    def log_test(self, name, success, details=""):
        """Log test result"""
        self.tests_run += 1
        if success:
            self.tests_passed += 1
            print(f"✅ {name} - PASSED")
        else:
            print(f"❌ {name} - FAILED: {details}")
        
        self.test_results.append({
            "test": name,
            "success": success,
            "details": details
        })

    def run_test(self, name, method, endpoint, expected_status, data=None, files=None):
        """Run a single API test"""
        url = f"{self.base_url}/{endpoint}"
        headers = {}
        if self.token:
            headers['Authorization'] = f'Bearer {self.token}'

        print(f"\n🔍 Testing {name}...")
        print(f"   URL: {url}")
        
        try:
            if method == 'GET':
                response = requests.get(url, headers=headers, timeout=30)
            elif method == 'POST':
                if files:
                    response = requests.post(url, data=data, files=files, headers=headers, timeout=30)
                else:
                    headers['Content-Type'] = 'application/json'
                    response = requests.post(url, json=data, headers=headers, timeout=30)
            elif method == 'PATCH':
                headers['Content-Type'] = 'application/json'
                response = requests.patch(url, json=data, headers=headers, timeout=30)

            print(f"   Status: {response.status_code}")
            
            success = response.status_code == expected_status
            response_data = {}
            
            try:
                response_data = response.json()
                if success:
                    print(f"   Response: {json.dumps(response_data, indent=2)[:200]}...")
            except:
                if not success:
                    print(f"   Response text: {response.text[:200]}...")

            if success:
                self.log_test(name, True)
                return True, response_data
            else:
                self.log_test(name, False, f"Expected {expected_status}, got {response.status_code}")
                return False, response_data

        except Exception as e:
            self.log_test(name, False, f"Exception: {str(e)}")
            return False, {}

    def test_user_registration(self):
        """Test user registration"""
        timestamp = datetime.now().strftime('%H%M%S')
        test_user_data = {
            "name": f"Test User {timestamp}",
            "email": f"testuser{timestamp}@example.com",
            "password": "testpass123"
        }
        
        success, response = self.run_test(
            "User Registration",
            "POST",
            "api/auth/register",
            200,
            data=test_user_data
        )
        
        if success and 'token' in response:
            self.token = response['token']
            self.user_id = response['user']['id']
            print(f"   Token obtained: {self.token[:20]}...")
            print(f"   User ID: {self.user_id}")
            return True, test_user_data
        return False, test_user_data

    def test_user_login(self, user_data):
        """Test user login"""
        login_data = {
            "email": user_data["email"],
            "password": user_data["password"]
        }
        
        success, response = self.run_test(
            "User Login",
            "POST",
            "api/auth/login",
            200,
            data=login_data
        )
        
        if success and 'token' in response:
            self.token = response['token']
            print(f"   Login token: {self.token[:20]}...")
            return True
        return False

    def test_get_user_info(self):
        """Test getting current user info"""
        return self.run_test(
            "Get User Info",
            "GET",
            "api/users/me",
            200
        )[0]

    def test_get_user_stats(self):
        """Test getting user stats"""
        return self.run_test(
            "Get User Stats",
            "GET",
            "api/users/me/stats",
            200
        )[0]

    def test_create_issue(self):
        """Test creating an issue with image upload"""
        # Create a simple test image
        test_image_content = b"fake_image_content_for_testing"
        
        # Prepare form data
        form_data = {
            'title': 'Test Pothole Issue',
            'description': 'A dangerous pothole on Main Street',
            'category': 'pothole',
            'latitude': '40.7128',
            'longitude': '-74.0060',
            'location_address': 'Main Street, Test City'
        }
        
        files = {
            'image': ('test_image.jpg', BytesIO(test_image_content), 'image/jpeg')
        }
        
        success, response = self.run_test(
            "Create Issue",
            "POST",
            "api/issues",
            200,
            data=form_data,
            files=files
        )
        
        if success and 'id' in response:
            self.issue_id = response['id']
            print(f"   Issue created with ID: {self.issue_id}")
            return True
        return False

    def test_get_all_issues(self):
        """Test getting all issues"""
        return self.run_test(
            "Get All Issues",
            "GET",
            "api/issues",
            200
        )[0]

    def test_get_my_issues(self):
        """Test getting user's issues"""
        return self.run_test(
            "Get My Issues",
            "GET",
            "api/issues/my",
            200
        )[0]

    def test_get_issue_detail(self):
        """Test getting specific issue details"""
        if hasattr(self, 'issue_id'):
            return self.run_test(
                "Get Issue Detail",
                "GET",
                f"api/issues/{self.issue_id}",
                200
            )[0]
        else:
            self.log_test("Get Issue Detail", False, "No issue ID available")
            return False

    def test_update_issue_status(self):
        """Test updating issue status"""
        if hasattr(self, 'issue_id'):
            status_data = {"status": "resolved"}
            return self.run_test(
                "Update Issue Status",
                "PATCH",
                f"api/issues/{self.issue_id}/status",
                200,
                data=status_data
            )[0]
        else:
            self.log_test("Update Issue Status", False, "No issue ID available")
            return False

    def test_get_leaderboard(self):
        """Test getting leaderboard"""
        return self.run_test(
            "Get Leaderboard",
            "GET",
            "api/users/leaderboard",
            200
        )[0]

    def test_filtered_issues(self):
        """Test getting issues with filters"""
        success1 = self.run_test(
            "Get Issues by Category",
            "GET",
            "api/issues?category=pothole",
            200
        )[0]
        
        success2 = self.run_test(
            "Get Issues by Status",
            "GET",
            "api/issues?status=pending",
            200
        )[0]
        
        return success1 and success2

    def run_all_tests(self):
        """Run all API tests"""
        print("🚀 Starting RoadRakshaka API Tests...")
        print(f"Base URL: {self.base_url}")
        
        # Test user registration and login
        reg_success, user_data = self.test_user_registration()
        if not reg_success:
            print("❌ Registration failed, stopping tests")
            return False
            
        login_success = self.test_user_login(user_data)
        if not login_success:
            print("❌ Login failed, stopping tests")
            return False

        # Test user endpoints
        self.test_get_user_info()
        self.test_get_user_stats()
        
        # Test issue creation and management
        issue_created = self.test_create_issue()
        self.test_get_all_issues()
        self.test_get_my_issues()
        
        if issue_created:
            self.test_get_issue_detail()
            self.test_update_issue_status()
        
        # Test additional endpoints
        self.test_get_leaderboard()
        self.test_filtered_issues()
        
        # Print final results
        print(f"\n📊 Test Results: {self.tests_passed}/{self.tests_run} tests passed")
        success_rate = (self.tests_passed / self.tests_run) * 100 if self.tests_run > 0 else 0
        print(f"Success Rate: {success_rate:.1f}%")
        
        if self.tests_passed == self.tests_run:
            print("🎉 All tests passed!")
            return True
        else:
            print("⚠️  Some tests failed. Check the details above.")
            return False

def main():
    tester = RoadRakshakaAPITester()
    success = tester.run_all_tests()
    
    # Save detailed results
    results = {
        "timestamp": datetime.now().isoformat(),
        "total_tests": tester.tests_run,
        "passed_tests": tester.tests_passed,
        "success_rate": (tester.tests_passed / tester.tests_run) * 100 if tester.tests_run > 0 else 0,
        "test_details": tester.test_results
    }
    
    with open('/app/backend_test_results.json', 'w') as f:
        json.dump(results, f, indent=2)
    
    return 0 if success else 1

if __name__ == "__main__":
    sys.exit(main())