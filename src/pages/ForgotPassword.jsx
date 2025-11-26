import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import AuthNavbar from '../components/AuthNavbar';

const ForgotPassword = () => {
  const [email, setEmail] = useState('');
  const [isSubmitted, setIsSubmitted] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    console.log('Password reset email:', email);
    // Handle password reset logic here
    setIsSubmitted(true);
  };

  if (isSubmitted) {
    return (
      <div className="min-h-screen bg-gray-50">
        <AuthNavbar />
        
        <div className="flex items-center justify-center min-h-[calc(100vh-80px)] py-8 px-4">
          <div className="max-w-md w-full bg-white rounded-lg shadow-md overflow-hidden">
            {/* Header */}
            <div className="bg-green-600 py-6 px-6">
              <h2 className="text-2xl font-bold text-white text-center">Check Your Email</h2>
            </div>

            {/* Success Message */}
            <div className="p-8 text-center">
              <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <i className="bx bx-envelope text-green-600 text-2xl"></i>
              </div>
              
              <h3 className="text-xl font-semibold text-gray-800 mb-2">
                Password Reset Sent
              </h3>
              
              <p className="text-gray-600 mb-6">
                We've sent a password reset link to <strong>{email}</strong>. 
                Please check your email and follow the instructions to reset your password.
              </p>

              <div className="space-y-4">
                <Link
                  to="/signin"
                  className="w-full bg-green-600 text-white py-3 px-4 rounded-lg hover:bg-green-700 focus:ring-2 focus:ring-green-500 focus:ring-offset-2 transition-colors duration-200 font-medium block"
                >
                  Back to Sign In
                </Link>
                
                <p className="text-sm text-gray-500">
                  Didn't receive the email?{' '}
                  <button
                    onClick={() => setIsSubmitted(false)}
                    className="text-green-600 hover:text-green-700 font-medium"
                  >
                    Try again
                  </button>
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <AuthNavbar />
      
      <div className="flex items-center justify-center min-h-[calc(100vh-80px)] py-8 px-4">
        <div className="max-w-md w-full bg-white rounded-lg shadow-md overflow-hidden">
          {/* Header */}
          <div className="bg-green-600 py-6 px-6">
            <h2 className="text-2xl font-bold text-white text-center">Reset Password</h2>
            <p className="text-green-100 text-center mt-2">Enter your email to reset your password</p>
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit} className="p-6 space-y-6">
            {/* Instruction Text */}
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
              <p className="text-sm text-blue-800 text-center">
                Enter the email address associated with your account and we'll send you a link to reset your password.
              </p>
            </div>

            {/* Email Input */}
            <div className="space-y-2">
              <label htmlFor="email" className="block text-sm font-medium text-gray-700">
                Email Address
              </label>
              <div className="relative">
                <input
                  type="email"
                  id="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500 transition-colors duration-200"
                  placeholder="Enter your email address"
                  required
                />
                <div className="absolute right-3 top-3 text-gray-400">
                  <i className="bx bx-envelope text-xl"></i>
                </div>
              </div>
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              className="w-full bg-green-600 text-white py-3 px-4 rounded-lg hover:bg-green-700 focus:ring-2 focus:ring-green-500 focus:ring-offset-2 transition-colors duration-200 font-medium text-lg"
            >
              Send Reset Link
            </button>

            {/* Back to Sign In */}
            <div className="text-center pt-4">
              <Link 
                to="/signin" 
                className="text-green-600 hover:text-green-700 font-medium transition-colors duration-200 inline-flex items-center gap-2"
              >
                <i className="bx bx-arrow-back"></i>
                Back to Sign In
              </Link>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default ForgotPassword;