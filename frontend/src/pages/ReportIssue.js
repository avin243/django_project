import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { motion } from 'framer-motion';
import { Camera, MapPin, Upload, Loader2 } from 'lucide-react';
import MapComponent from '../components/MapComponent';
import { getAuthHeaders, getUser, setUser } from '../lib/auth';
import { toast } from 'sonner';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;

const categories = [
  { value: 'pothole', label: 'Pothole', icon: '🕳️' },
  { value: 'streetlight', label: 'Broken Streetlight', icon: '💡' },
  { value: 'garbage', label: 'Garbage Accumulation', icon: '🗑️' },
  { value: 'speed_breaker', label: 'Unsafe Speed Breaker', icon: '⚠️' },
  { value: 'dustbin', label: 'Missing Dustbin', icon: '🚮' },
];

const ReportIssue = () => {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    category: 'pothole',
    latitude: 28.6139,
    longitude: 77.2090,
    location_address: '',
  });
  const [image, setImage] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);
  const [loading, setLoading] = useState(false);
  const [gettingLocation, setGettingLocation] = useState(false);

  useEffect(() => {
    getCurrentLocation();
  }, []);

  const getCurrentLocation = () => {
    setGettingLocation(true);
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          setFormData({
            ...formData,
            latitude: position.coords.latitude,
            longitude: position.coords.longitude,
          });
          getLocationAddress(position.coords.latitude, position.coords.longitude);
          setGettingLocation(false);
        },
        (error) => {
          console.error('Error getting location:', error);
          toast.error('Unable to get your location. Using default location.');
          setGettingLocation(false);
        }
      );
    } else {
      toast.error('Geolocation is not supported by your browser.');
      setGettingLocation(false);
    }
  };

  const getLocationAddress = async (lat, lng) => {
    try {
      const response = await fetch(
        `https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lng}`
      );
      const data = await response.json();
      if (data.display_name) {
        setFormData((prev) => ({
          ...prev,
          location_address: data.display_name,
        }));
      }
    } catch (error) {
      console.error('Error getting address:', error);
    }
  };

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setImage(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setImagePreview(reader.result);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!image) {
      toast.error('Please upload an image of the issue.');
      return;
    }

    setLoading(true);

    try {
      const formDataToSend = new FormData();
      formDataToSend.append('title', formData.title);
      formDataToSend.append('description', formData.description);
      formDataToSend.append('category', formData.category);
      formDataToSend.append('latitude', formData.latitude);
      formDataToSend.append('longitude', formData.longitude);
      formDataToSend.append('location_address', formData.location_address);
      formDataToSend.append('image', image);

      await axios.post(`${BACKEND_URL}/api/issues`, formDataToSend, {
        headers: {
          ...getAuthHeaders(),
          'Content-Type': 'multipart/form-data',
        },
      });

      // Update user points in local storage
      const currentUser = getUser();
      if (currentUser) {
        currentUser.points += 10;
        setUser(currentUser);
      }

      toast.success('Issue reported successfully! You earned 10 points.');
      navigate('/dashboard');
    } catch (error) {
      toast.error(error.response?.data?.detail || 'Failed to report issue. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 py-12 px-6">
      <div className="max-w-3xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white border border-slate-200 rounded-xl shadow-sm p-8"
        >
          <div className="mb-8">
            <h1 className="font-['Work_Sans'] font-bold text-3xl text-slate-900 mb-2" data-testid="report-issue-heading">
              Report an Issue
            </h1>
            <p className="text-slate-600">Help improve your community by reporting civic issues</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6" data-testid="report-issue-form">
            {/* Image Upload */}
            <div>
              <label className="block text-sm font-medium text-slate-900 mb-2">
                Upload Image *
              </label>
              <div className="border-2 border-dashed border-slate-200 rounded-lg p-6 text-center hover:border-orange-500 transition-colors">
                {imagePreview ? (
                  <div className="relative">
                    <img
                      src={imagePreview}
                      alt="Preview"
                      className="max-h-64 mx-auto rounded-lg"
                      data-testid="image-preview"
                    />
                    <button
                      type="button"
                      onClick={() => {
                        setImage(null);
                        setImagePreview(null);
                      }}
                      className="mt-4 text-sm text-orange-500 hover:text-orange-600"
                    >
                      Change Image
                    </button>
                  </div>
                ) : (
                  <label htmlFor="image-upload" className="cursor-pointer">
                    <Camera className="w-12 h-12 mx-auto text-slate-400 mb-3" />
                    <p className="text-slate-600 mb-2">Click to upload or drag and drop</p>
                    <p className="text-xs text-slate-500">PNG, JPG up to 10MB</p>
                    <input
                      id="image-upload"
                      type="file"
                      accept="image/*"
                      onChange={handleImageChange}
                      className="hidden"
                      data-testid="image-upload-input"
                    />
                  </label>
                )}
              </div>
            </div>

            {/* Category */}
            <div>
              <label htmlFor="category" className="block text-sm font-medium text-slate-900 mb-2">
                Issue Category *
              </label>
              <select
                id="category"
                name="category"
                value={formData.category}
                onChange={handleChange}
                className="w-full h-11 px-4 border border-slate-200 rounded-md focus:ring-2 focus:ring-slate-900 focus:border-transparent bg-white"
                data-testid="category-select"
              >
                {categories.map((cat) => (
                  <option key={cat.value} value={cat.value}>
                    {cat.icon} {cat.label}
                  </option>
                ))}
              </select>
            </div>

            {/* Title */}
            <div>
              <label htmlFor="title" className="block text-sm font-medium text-slate-900 mb-2">
                Issue Title *
              </label>
              <input
                id="title"
                name="title"
                type="text"
                required
                value={formData.title}
                onChange={handleChange}
                className="w-full h-11 px-4 border border-slate-200 rounded-md focus:ring-2 focus:ring-slate-900 focus:border-transparent bg-white"
                placeholder="e.g., Large pothole on Main Street"
                data-testid="title-input"
              />
            </div>

            {/* Description */}
            <div>
              <label htmlFor="description" className="block text-sm font-medium text-slate-900 mb-2">
                Description (Optional)
              </label>
              <textarea
                id="description"
                name="description"
                value={formData.description}
                onChange={handleChange}
                rows={4}
                className="w-full px-4 py-3 border border-slate-200 rounded-md focus:ring-2 focus:ring-slate-900 focus:border-transparent bg-white resize-none"
                placeholder="Provide additional details about the issue..."
                data-testid="description-input"
              />
            </div>

            {/* Location */}
            <div>
              <div className="flex items-center justify-between mb-2">
                <label className="block text-sm font-medium text-slate-900">
                  Location *
                </label>
                <button
                  type="button"
                  onClick={getCurrentLocation}
                  disabled={gettingLocation}
                  className="flex items-center gap-2 text-sm text-orange-500 hover:text-orange-600 disabled:opacity-50"
                  data-testid="get-location-button"
                >
                  {gettingLocation ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      Getting location...
                    </>
                  ) : (
                    <>
                      <MapPin className="w-4 h-4" />
                      Use my location
                    </>
                  )}
                </button>
              </div>
              <MapComponent
                center={[formData.latitude, formData.longitude]}
                markers={[
                  {
                    lat: formData.latitude,
                    lng: formData.longitude,
                    popup: 'Issue Location',
                  },
                ]}
                height="300px"
              />
              {formData.location_address && (
                <p className="text-sm text-slate-600 mt-2" data-testid="location-address">
                  {formData.location_address}
                </p>
              )}
            </div>

            {/* Submit Button */}
            <div className="flex gap-4">
              <button
                type="button"
                onClick={() => navigate('/dashboard')}
                className="flex-1 h-11 bg-white border border-slate-200 text-slate-900 hover:bg-slate-50 rounded-md font-medium transition-all"
                data-testid="cancel-button"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={loading}
                className="flex-1 h-11 bg-slate-900 text-white hover:bg-slate-800 rounded-md font-medium transition-all active:scale-95 flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
                data-testid="submit-issue-button"
              >
                {loading ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    Submitting...
                  </>
                ) : (
                  <>
                    <Upload className="w-4 h-4" />
                    Submit Issue
                  </>
                )}
              </button>
            </div>
          </form>
        </motion.div>
      </div>
    </div>
  );
};

export default ReportIssue;
