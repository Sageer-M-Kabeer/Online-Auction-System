// src/pages/Profile.js
import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import axios from 'axios';
import AuthNavbar from '../components/AuthNavbar';

const Profile = () => {
  const navigate = useNavigate();
  const [userData, setUserData] = useState({
    full_name: '',
    first_name: '',
    last_name: '',
    phone_number: '',
    email: '',
    gender: '',
    location: '',
    join_date: '',
    is_email_verified: false,
    is_seller_verified: false,
    seller_rating: 0,
    total_reviews: 0
  });

  const [feedbacks, setFeedbacks] = useState([]);
  const [statistics, setStatistics] = useState({
    positive_feedback_count: 0,
    negative_feedback_count: 0,
    neutral_feedback_count: 0,
    positive_percentage: 0,
    average_rating: 0,
    total_reviews: 0,
    seller_status: 'average'
  });

  const [isEditing, setIsEditing] = useState(false);
  const [editData, setEditData] = useState({ ...userData });
  const [feedbackFilter, setFeedbackFilter] = useState('all');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const isAuthenticated = () => {
    return !!localStorage.getItem('access');
  };

  const getAuthHeaders = () => {
    const token = localStorage.getItem('access');
    if (!token) throw new Error('No authentication token found');
    return { 'Authorization': `Bearer ${token}`, 'Content-Type': 'application/json' };
  };

  const handleApiError = (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('access'); 
      localStorage.removeItem('refresh'); 
      localStorage.removeItem('user');
      navigate('/signin', { state: { message: 'Your session has expired. Please signin again.' } });
      return 'Authentication failed. Please signin again.';
    } else if (error.response?.status === 403) {
      return 'You do not have permission to perform this action.';
    } else if (error.response?.data) {
      return error.response.data.detail || error.response.data.message || 'An error occurred';
    } else if (error.request) {
      return 'Network error. Please check your connection.';
    } else {
      return 'An unexpected error occurred.';
    }
  };

  const fetchProfile = async () => {
    if (!isAuthenticated()) { navigate('/signin'); return; }
    try {
      const res = await axios.get('http://127.0.0.1:8000/api/profile/profile/', { headers: getAuthHeaders() });
      setUserData(res.data);
      setEditData(res.data);
    } catch (err) { setError(handleApiError(err)); }
  };

  const fetchFeedback = async () => {
    if (!isAuthenticated()) return;
    try {
      const res = await axios.get('http://127.0.0.1:8000/api/profile/feedback/', { headers: getAuthHeaders() });
      setFeedbacks(res.data);
    } catch (err) { setError(handleApiError(err)); }
  };

  const fetchStatistics = async () => {
    if (!isAuthenticated()) return;
    try {
      const res = await axios.get('http://127.0.0.1:8000/api/profile/statistics/', { headers: getAuthHeaders() });
      setStatistics(res.data);
    } catch (err) { setError(handleApiError(err)); }
  };

  useEffect(() => {
    const loadData = async () => {
      if (!isAuthenticated()) { navigate('/signin', { state: { message: 'Please signin to access your profile.' } }); return; }
      setLoading(true); setError('');
      try { await Promise.all([fetchProfile(), fetchFeedback(), fetchStatistics()]); }
      catch (e) { console.error('Loading error', e); }
      finally { setLoading(false); }
    };
    loadData();
  }, [navigate]);

  const handleEdit = () => { 
    setIsEditing(true); 
    setEditData({ ...userData }); 
  };

  const handleCancel = () => { 
    setIsEditing(false); 
    setEditData({ ...userData }); 
    setError(''); 
  };

const handleSave = async () => {
  if (!isAuthenticated()) { navigate('/signin'); return; }
  try {
    setLoading(true); 
    setError('');
    
    const updateData = { 
      first_name: editData.first_name || 'Test First', 
      last_name: editData.last_name || 'Test Last', 
      gender: editData.gender || 'male', 
      location: editData.location || 'Test Location' 
    };

    console.log('🔄 Sending UPDATE request with data:', updateData);
    console.log('📋 Headers:', getAuthHeaders());
    
    const res = await axios.put(
      'http://127.0.0.1:8000/api/profile/profile/', 
      updateData, 
      { headers: getAuthHeaders() }
    );
    
    console.log('✅ Update successful:', res.data);
    
    setUserData(res.data);
    setIsEditing(false);
    setError('Profile updated successfully!');
    setTimeout(() => setError(''), 3000);
  } catch (err) { 
    console.error('❌ Update failed:', {
      status: err.response?.status,
      data: err.response?.data,
      message: err.message
    });
    
    // Show raw error in console for debugging
    if (err.response?.data) {
      console.log('🔍 Raw error response:', JSON.stringify(err.response.data, null, 2));
    }
    
    setError(handleApiError(err)); 
  } finally { 
    setLoading(false); 
  }
};

  const handleLogout = () => {
    localStorage.removeItem('access'); 
    localStorage.removeItem('refresh'); 
    localStorage.removeItem('user');
    navigate('/signin', { state: { message: 'You have been logged out successfully.' } });
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setEditData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  // --- Derived feedback stats ---
  const totalFeedbacks = feedbacks.length;
  const positiveFeedbacks = feedbacks.filter(f => f.rating >= 4).length;
  const negativeFeedbacks = feedbacks.filter(f => f.rating <= 2).length;
  const neutralFeedbacks = feedbacks.filter(f => f.rating === 3).length;

  const positivePercentage = totalFeedbacks > 0 ? Math.round((positiveFeedbacks / totalFeedbacks) * 100) : 0;
  const averageRating = totalFeedbacks > 0 ? (feedbacks.reduce((sum,f)=>sum+f.rating,0)/totalFeedbacks).toFixed(1) : 0;

  let sellerStatus = 'average';
  if (positiveFeedbacks >= 10 && positiveFeedbacks > negativeFeedbacks) sellerStatus = 'good';
  else if (negativeFeedbacks > positiveFeedbacks) sellerStatus = 'poor';
  else if (positiveFeedbacks === negativeFeedbacks) sellerStatus = 'neutral';

  const getFeedbackStyle = (rating) => {
    if (rating >= 4) return { border:'border-green-200', bg:'bg-green-50', text:'text-green-800', icon:'bx-happy text-green-600', badge:'bg-green-100 text-green-800', type:'Positive' };
    else if (rating <=2) return { border:'border-red-200', bg:'bg-red-50', text:'text-red-800', icon:'bx-sad text-red-600', badge:'bg-red-100 text-red-800', type:'Negative' };
    else return { border:'border-yellow-200', bg:'bg-yellow-50', text:'text-yellow-800', icon:'bx-meh text-yellow-600', badge:'bg-yellow-100 text-yellow-800', type:'Neutral' };
  };

  const sellerStatusLabel = (status) => {
    switch(status){
      case 'good': return { text:'Good Seller', classes:'bg-green-100 text-green-800' };
      case 'poor': return { text:'Poor Seller', classes:'bg-red-100 text-red-800' };
      case 'neutral': return { text:'Neutral', classes:'bg-yellow-100 text-yellow-800' };
      default: return { text:'Average', classes:'bg-gray-100 text-gray-800' };
    }
  };

  const formatDate = (dateStr) => { 
    if(!dateStr) return ''; 
    return new Date(dateStr).toLocaleDateString('en-US', {year:'numeric',month:'long',day:'numeric'}); 
  };

  if (loading) return (
    <div className="min-h-screen bg-gray-50">
      <AuthNavbar />
      <div className="max-w-6xl mx-auto py-8 px-4 text-center">
        <i className="bx bx-loader-alt bx-spin text-4xl text-green-600 mb-4"></i>
        Loading...
      </div>
    </div>
  );

  const statusBadge = sellerStatusLabel(sellerStatus);
  const filteredFeedbacks = feedbackFilter==='all'?feedbacks:feedbacks.filter(f=>{ 
    if(feedbackFilter==='positive') return f.rating>=4;
    if(feedbackFilter==='negative') return f.rating<=2;
    if(feedbackFilter==='neutral') return f.rating===3;
    return true;
  });

  return (
    <div className="min-h-screen bg-gray-50">
      <AuthNavbar />
      <div className="max-w-6xl mx-auto py-8 px-4">
        {error && (
          <div className={`mb-4 border px-4 py-3 rounded relative ${
            error.includes('successfully') 
              ? 'bg-green-100 border-green-400 text-green-700' 
              : 'bg-red-100 border-red-400 text-red-700'
          }`} role="alert">
            <span>{error}</span>
            <button onClick={()=>setError('')} className="absolute top-0 right-0 px-4 py-3">
              <i className="bx bx-x"></i>
            </button>
          </div>
        )}

        <div className="bg-white rounded-lg shadow-md overflow-hidden mb-6">
          <div className="bg-green-600 py-6 px-6">
            <h2 className="text-2xl font-bold text-white text-center">My Profile</h2>
          </div>
          <div className="p-6">
            <div className="flex flex-col md:flex-row items-center gap-6 mb-8">
              <div className="w-24 h-24 bg-green-100 rounded-full flex items-center justify-center border-4 border-green-200 relative">
                <i className="bx bx-user text-4xl text-green-600"></i>
                {averageRating>0 && (
                  <div className="absolute -bottom-2 -right-2 bg-yellow-500 text-white text-xs font-bold px-2 py-1 rounded-full">
                    {averageRating}★
                  </div>
                )}
              </div>
              <div className="text-center md:text-left flex-1">
                <h3 className="text-2xl font-bold text-gray-800">{userData.full_name}</h3>
                <p className="text-gray-600">Member since {userData.join_date}</p>
                <div className="flex items-center gap-2 mt-3 justify-center md:justify-start">
                  {userData.is_email_verified && (
                    <div className="bg-green-100 text-green-800 px-3 py-1 rounded-full text-sm font-medium">
                      Verified Email
                    </div>
                  )}
                  {userData.is_seller_verified && (
                    <div className="bg-linear-to-r from-amber-400 via-amber-600 to-yellow-800 text-amber-50 font-bold px-3 py-1 rounded-full text-sm">
                      Verified Seller
                    </div>
                  )}
                  <div className={`${statusBadge.classes} px-3 py-1 rounded-full text-sm font-medium`}>
                    {statusBadge.text}
                  </div>
                </div>
                
              </div>
              
              {/* Action Buttons */}
              <div className="flex gap-3">
                <button 
                  onClick={handleEdit}
                  className="bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-lg flex items-center gap-2 transition-colors"
                >
                  <i className="bx bx-edit"></i>
                  Edit Profile
                </button>
                <button 
                  onClick={handleLogout}
                  className="bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded-lg flex items-center gap-2 transition-colors"
                >
                  <i className="bx bx-log-out"></i>
                  Logout
                </button>
              </div>
            </div>

            {/* Edit Profile Form */}
            {isEditing && (
              <div className="bg-gray-50 p-6 rounded-lg mb-6 border border-gray-200">
                <h4 className="text-lg font-semibold text-gray-800 mb-4">Edit Profile Information</h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">First Name</label>
                    <input
                      type="text"
                      name="first_name"
                      value={editData.first_name || ''}
                      onChange={handleInputChange}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-green-500"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Last Name</label>
                    <input
                      type="text"
                      name="last_name"
                      value={editData.last_name || ''}
                      onChange={handleInputChange}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-green-500"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Gender</label>
                    <select
                      name="gender"
                      value={editData.gender || ''}
                      onChange={handleInputChange}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-green-500"
                    >
                      <option value="">Select Gender</option>
                      <option value="Male">Male</option>
                      <option value="Female">Female</option>
                      <option value="Other">Other</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Location</label>
                    <input
                      type="text"
                      name="location"
                      value={editData.location || ''}
                      onChange={handleInputChange}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-green-500"
                    />
                  </div>
                </div>
                <div className="flex gap-3 mt-6">
                  <button 
                    onClick={handleSave}
                    disabled={loading}
                    className="bg-green-600 hover:bg-green-700 text-white px-6 py-2 rounded-lg flex items-center gap-2 transition-colors disabled:opacity-50"
                  >
                    <i className="bx bx-save"></i>
                    {loading ? 'Saving...' : 'Save Changes'}
                  </button>
                  <button 
                    onClick={handleCancel}
                    className="bg-gray-500 hover:bg-gray-600 text-white px-6 py-2 rounded-lg flex items-center gap-2 transition-colors"
                  >
                    <i className="bx bx-x"></i>
                    Cancel
                  </button>
                </div>
              </div>
            )}

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
              <div className="space-y-4">
                <h4 className="text-lg font-semibold text-gray-800 border-b pb-2">Personal Information</h4>
                <p className="text-gray-800 font-medium">Full Name: {userData.full_name}</p>
                <p className="text-gray-800 font-medium">Phone: {userData.phone_number}</p>
                <p className="text-gray-800 font-medium">Email: {userData.email}</p>
                <p className="text-gray-800 font-medium">Gender: {userData.gender||'Not specified'}</p>
                <p className="text-gray-800 font-medium">Location: {userData.location||'Not specified'}</p>
              </div>

              <div className="space-y-4">
                <h4 className="text-lg font-semibold text-gray-800 border-b pb-2 mb-4">Customer Feedback</h4>
                <div className="flex flex-wrap gap-2">
                  <button onClick={()=>setFeedbackFilter('all')} className={`px-3 py-1 rounded-full ${feedbackFilter==='all'?'bg-green-600 text-white':'bg-gray-200 text-gray-700'}`}>All ({totalFeedbacks})</button>
                  <button onClick={()=>setFeedbackFilter('positive')} className={`px-3 py-1 rounded-full ${feedbackFilter==='positive'?'bg-green-600 text-white':'bg-green-100 text-green-700'}`}>Positive ({positiveFeedbacks})</button>
                  <button onClick={()=>setFeedbackFilter('neutral')} className={`px-3 py-1 rounded-full ${feedbackFilter==='neutral'?'bg-yellow-600 text-white':'bg-yellow-100 text-yellow-700'}`}>Neutral ({neutralFeedbacks})</button>
                  <button onClick={()=>setFeedbackFilter('negative')} className={`px-3 py-1 rounded-full ${feedbackFilter==='negative'?'bg-red-600 text-white':'bg-red-100 text-red-700'}`}>Negative ({negativeFeedbacks})</button>
                </div>

                <div className="space-y-3 max-h-96 overflow-y-auto">
                  {filteredFeedbacks.map(f=>{
                    const style=getFeedbackStyle(f.rating);
                    return (
                      <div key={f.id} className={`p-4 rounded-lg border ${style.border} ${style.bg}`}>
                        <div className="flex justify-between items-start mb-2">
                          <div className="flex items-center gap-2">
                            <span className="font-medium text-gray-800">{f.reviewer_name||'Anonymous'}</span>
                            <span className={`text-xs px-2 py-1 rounded-full ${style.badge}`}>{style.type}</span>
                          </div>
                          <div className="flex items-center gap-1">
                            {[...Array(5)].map((_,i)=>(
                              <i key={i} className={`bx ${i<f.rating?'bxs-star text-yellow-500':'bx-star text-gray-300'} text-sm`}></i>
                            ))}
                          </div>
                        </div>
                        <div className="flex items-start gap-2 mb-2">
                          <i className={`bx ${style.icon} text-lg mt-0.5`}></i>
                          <p className={`text-sm ${style.text} flex-1`}>{f.comment}</p>
                        </div>
                        <p className="text-gray-400 text-xs text-right">{formatDate(f.created_at)}</p>
                      </div>
                    );
                  })}
                  {filteredFeedbacks.length===0 && (
                    <div className="text-center py-8 text-gray-500">
                      <i className="bx bx-message-rounded text-4xl mb-2"></i>
                      No feedback found
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Profile;