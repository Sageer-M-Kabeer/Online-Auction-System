import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import OTPVerification from '../components/OTPVerification';
// import { verifyEmail, resendVerification } from '../actions/auth';

const EmailVerification = () => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [email, setEmail] = useState('');

  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    // Get email from location state or localStorage
    const userEmail = location.state?.email || JSON.parse(localStorage.getItem('user'))?.email;
    
    if (!userEmail) {
      navigate('/login');
      return;
    }
    
    setEmail(userEmail);
  }, [location, navigate]);

  const handleVerify = async (otp) => {
    setLoading(true);
    setError('');
    setSuccess('');

    try {
      const response = await verifyEmail({ email, otp });
      
      if (response.data) {
        setSuccess('Email verified successfully! Redirecting...');
        
        // Update user verification status in localStorage
        const user = JSON.parse(localStorage.getItem('user'));
        if (user) {
          user.verified = true;
          localStorage.setItem('user', JSON.stringify(user));
        }

        // Redirect to dashboard after delay
        setTimeout(() => {
          navigate('/user/dashboard');
        }, 2000);
      }
    } catch (err) {
      console.log('Verification error:', err);
      const errorMessage = err.response?.data?.message || err.response?.data || 'Verification failed. Please try again.';
      setError(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const handleResend = async () => {
    setError('');
    setSuccess('');

    try {
      const response = await resendVerification({ email });
      
      if (response.data) {
        setSuccess('Verification code sent successfully!');
      }
    } catch (err) {
      console.log('Resend error:', err);
      const errorMessage = err.response?.data?.message || err.response?.data || 'Failed to resend code. Please try again.';
      setError(errorMessage);
    }
  };

  if (!email) {
    return (
      <div className="min-h-screen bg-[#f7f7f7] flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#009ffd] mx-auto mb-4"></div>
          <p className="text-gray-600">Loading...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#f7f7f7] py-8">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Success Message */}
        {success && (
          <div className="max-w-md mx-auto mb-6 p-4 bg-green-50 border border-green-200 rounded-lg">
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <svg className="h-5 w-5 text-green-400" viewBox="0 0 20 20" fill="currentColor">
                  <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                </svg>
              </div>
              <div className="ml-3">
                <p className="text-sm text-green-700">{success}</p>
              </div>
            </div>
          </div>
        )}

        {/* Error Message */}
        {error && (
          <div className="max-w-md mx-auto mb-6 p-4 bg-red-50 border border-red-200 rounded-lg">
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <svg className="h-5 w-5 text-red-400" viewBox="0 0 20 20" fill="currentColor">
                  <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
                </svg>
              </div>
              <div className="ml-3">
                <p className="text-sm text-red-700">{error}</p>
              </div>
            </div>
          </div>
        )}

        <OTPVerification
          email={email}
          onVerify={handleVerify}
          loading={loading}
          onResend={handleResend}
        />
      </div>
    </div>
  );
};

export default EmailVerification;