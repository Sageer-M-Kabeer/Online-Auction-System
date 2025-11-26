import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import axios from 'axios';
import AuthNavbar from '../components/AuthNavbar';

const AddReview = () => {
  const navigate = useNavigate();

  const [targetUserId] = useState('e3be4abe-3383-427f-8216-8173eace4563'); // Hardcoded for testing

  const [reviewData, setReviewData] = useState({
    rating: 5,
    comment: ''
  });

  const [hoverRating, setHoverRating] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  // Authentication State
  const [authChecked, setAuthChecked] = useState(false);
  const [authenticated, setAuthenticated] = useState(false);

  // Prevent duplicate reviews
  const [hasReviewed, setHasReviewed] = useState(false);

  // Check authentication once
  useEffect(() => {
    const token = localStorage.getItem('access');
    setAuthenticated(!!token);
    setAuthChecked(true);
  }, []);

  // Check if user already reviewed
  useEffect(() => {
    if (!authenticated) return;

    const checkExistingReview = async () => {
      try {
        const token = localStorage.getItem('access');
        const res = await axios.get(
          `http://127.0.0.1:8000/api/profile/feedback/check/?user=${targetUserId}`,
          {
            headers: { Authorization: `Bearer ${token}` }
          }
        );
        setHasReviewed(res.data?.hasReviewed || false);
      } catch (err) {
        console.log("Review check failed:", err);
      }
    };

    checkExistingReview();
  }, [authenticated, targetUserId]);

  // Get auth headers
  const getAuthHeaders = () => {
    const token = localStorage.getItem('access');
    if (!token) throw new Error('No authentication token found');
    return {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json'
    };
  };

  const handleApiError = (error) => {
    console.error('API Error:', error);

    if (error.response?.status === 401) {
      localStorage.clear();
      navigate('/login', { state: { message: 'Session expired. Please login again.' } });
      return 'Authentication failed. Please login again.';
    }

    if (error.response?.status === 403) {
      return 'You do not have permission to perform this action.';
    }

    if (error.response?.data) {
      const data = error.response.data;
      if (data.error) return data.error;
      if (data.detail) return data.detail;
      if (typeof data === 'object') return Object.values(data).flat().join(', ');
    }

    return error.request
      ? 'Network error. Please check your connection.'
      : 'An unexpected error occurred.';
  };

  const handleChange = (e) => {
    setReviewData(prev => ({
      ...prev,
      [e.target.name]: e.target.value
    }));
    if (error) setError('');
  };

  const handleRatingChange = (rating) => {
    setReviewData(prev => ({ ...prev, rating }));
    if (error) setError('');
  };

  const getRatingLabel = (rating) => {
    const labels = {
      1: 'Poor',
      2: 'Fair',
      3: 'Good',
      4: 'Very Good',
      5: 'Excellent'
    };
    return labels[rating] || '';
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!reviewData.comment.trim()) {
      setError('Please enter a comment.');
      return;
    }

    if (hasReviewed) {
      setError('You have already submitted a review for this user.');
      return;
    }

    try {
      setLoading(true);

      const submitData = {
        user: targetUserId,
        rating: Number(reviewData.rating),
        comment: reviewData.comment.trim()
      };

      await axios.post(
        'http://127.0.0.1:8000/api/profile/feedback/',
        submitData,
        { headers: getAuthHeaders() }
      );

      setSuccess('Review submitted successfully!');
      setReviewData({ rating: 5, comment: '' });

      setTimeout(() => navigate('/profile'), 2000);
    } catch (err) {
      setError(handleApiError(err));
    } finally {
      setLoading(false);
    }
  };

  // SVG STAR COMPONENT
  const StarIcon = ({ filled }) => (
    <svg
      className={`h-10 w-10 ${filled ? 'text-yellow-500' : 'text-gray-300'} transition-all`}
      viewBox="0 0 24 24"
      fill="currentColor"
    >
      <path d="M12 17.27L18.18 21l-1.64-7.03L22 9.24l-7.19-.61L12 2 9.19 8.63 2 9.24l5.46 4.73L5.82 21z" />
    </svg>
  );

  // WAIT for auth check
  if (!authChecked) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p className="text-gray-700">Checking authentication...</p>
      </div>
    );
  }

  // Not authenticated
  if (!authenticated) {
    return (
      <div className="min-h-screen bg-gray-50">
        <AuthNavbar />
        <div className="max-w-2xl mx-auto py-8 px-4">
          <div className="bg-white rounded-lg shadow-md p-6 text-center">
            <i className="bx bx-error-circle text-6xl text-red-500"></i>
            <h2 className="text-2xl font-bold mt-4">Login Required</h2>
            <p className="text-gray-600 mt-2 mb-6">
              Please log in to submit a review.
            </p>
            <Link
              to="/login"
              className="bg-green-600 text-white px-6 py-3 rounded-lg hover:bg-green-700"
            >
              Go to Login
            </Link>
          </div>
        </div>
      </div>
    );
  }

  // Already reviewed
  if (hasReviewed) {
    return (
      <div className="min-h-screen bg-gray-50">
        <AuthNavbar />
        <div className="max-w-2xl mx-auto py-12 px-4">
          <div className="bg-white rounded-lg shadow-md p-6 text-center">
            <i className="bx bx-check-shield text-6xl text-green-500"></i>
            <h2 className="text-2xl font-bold mt-4">Review Already Submitted</h2>
            <p className="text-gray-600 mt-2 mb-6">
              You can only review a user once.
            </p>
            <button
              onClick={() => navigate('/profile')}
              className="bg-green-600 text-white px-6 py-3 rounded-lg hover:bg-green-700"
            >
              Go Back
            </button>
          </div>
        </div>
      </div>
    );
  }

  // MAIN FORM
  return (
    <div className="min-h-screen bg-gray-50">
      <AuthNavbar />

      <div className="max-w-2xl mx-auto py-8 px-4">
        <div className="bg-white rounded-lg shadow-md overflow-hidden">
          <div className="bg-green-600 py-6 px-6 text-center text-white">
            <h2 className="text-2xl font-bold">Add Review</h2>
            <p className="text-green-100">Share your experience</p>
          </div>

          <div className="p-6">
            {success && (
              <div className="mb-6 bg-green-100 border border-green-400 text-green-700 px-4 py-3 rounded">
                {success}
              </div>
            )}

            {error && (
              <div className="mb-6 bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded">
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-6">
              {/* STAR RATING */}
              <div className="text-center">
                <label className="block text-sm font-medium mb-3">
                  Rate your experience <span className="text-red-500">*</span>
                </label>

                <div
                  className="flex justify-center gap-2"
                  onMouseLeave={() => setHoverRating(0)}
                >
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      key={star}
                      type="button"
                      onClick={() => handleRatingChange(star)}
                      onMouseEnter={() => setHoverRating(star)}
                      className="hover:scale-110 transition"
                      disabled={loading}
                    >
                      <StarIcon
                        filled={star <= (hoverRating || reviewData.rating)}
                      />
                    </button>
                  ))}
                </div>

                <p className="mt-2 text-lg font-medium">
                  {reviewData.rating}.0 — {getRatingLabel(reviewData.rating)}
                </p>
              </div>

              {/* COMMENT */}
              <div>
                <label className="block text-sm font-medium text-gray-700">
                  Your Review <span className="text-red-500">*</span>
                </label>

                <textarea
                  name="comment"
                  rows={5}
                  className="w-full border px-4 py-3 rounded-lg"
                  placeholder="Write your review..."
                  value={reviewData.comment}
                  onChange={handleChange}
                  maxLength={1000}
                  disabled={loading}
                ></textarea>

                <div className="text-right text-xs text-gray-500">
                  {reviewData.comment.length}/1000
                </div>
              </div>

              <button
                type="submit"
                disabled={loading || !reviewData.comment.trim()}
                className="w-full bg-green-600 text-white py-3 rounded-lg hover:bg-green-700 transition disabled:opacity-50"
              >
                {loading ? "Submitting..." : "Submit Review"}
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AddReview;
