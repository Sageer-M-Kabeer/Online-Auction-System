import { useState, useRef, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import axios from 'axios';

const OTPVerification = () => {
  const navigate = useNavigate();
  const location = useLocation();
  
  // Get email from navigation state or use default
  const { email = '', message = "We've sent a verification code to your email" } = location.state || {};
  
  const [otp, setOtp] = useState(['', '', '', '', '', '']);
  const [timeLeft, setTimeLeft] = useState(60);
  const [canResend, setCanResend] = useState(false);
  const [loading, setLoading] = useState(false);
  const [resendLoading, setResendLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const inputRefs = useRef([]);

  useEffect(() => {
    // Timer for resend OTP
    if (timeLeft > 0 && !canResend) {
      const timer = setTimeout(() => setTimeLeft(timeLeft - 1), 1000);
      return () => clearTimeout(timer);
    } else if (timeLeft === 0) {
      setCanResend(true);
    }
  }, [timeLeft, canResend]);

  const handleChange = (index, value) => {
    if (!/^\d?$/.test(value)) return; // Only allow numbers

    const newOtp = [...otp];
    newOtp[index] = value;
    setOtp(newOtp);

    // Auto-focus next input
    if (value && index < 5) {
      inputRefs.current[index + 1].focus();
    }
  };

  const handleKeyDown = (index, e) => {
    if (e.key === 'Backspace' && !otp[index] && index > 0) {
      // Move to previous input on backspace
      inputRefs.current[index - 1].focus();
    }
  };

  const handlePaste = (e) => {
    e.preventDefault();
    const pasteData = e.clipboardData.getData('text');
    const pasteNumbers = pasteData.replace(/\D/g, '').split('').slice(0, 6);
    
    const newOtp = [...otp];
    pasteNumbers.forEach((num, index) => {
      if (index < 6) {
        newOtp[index] = num;
      }
    });
    setOtp(newOtp);
    
    // Focus the last filled input or the last one
    const lastFilledIndex = pasteNumbers.length - 1;
    if (lastFilledIndex < 5) {
      inputRefs.current[lastFilledIndex].focus();
    } else {
      inputRefs.current[5].focus();
    }
  };

  // Verify OTP endpoint integration
  const handleVerifyOTP = async (otpString) => {
    if (!email) {
      setErrorMsg('Email not found. Please try signing up again.');
      return;
    }

    setLoading(true);
    setErrorMsg('');
    setSuccessMsg('');

    try {
      const payload = {
        email: email,
        otp: otpString
      };

      const response = await axios.post(
        "http://127.0.0.1:8000/api/users/verify-otp/",
        payload,
        {
          timeout: 10000,
          headers: {
            'Content-Type': 'application/json',
          }
        }
      );

      // Success handling
      setSuccessMsg('Email verified successfully! Redirecting to login...');
      
      setTimeout(() => {
        navigate("/signin", { 
          state: { 
            message: "Your email has been verified successfully. You can now sign in." 
          } 
        });
      }, 2000);

    } catch (error) {
      console.error('OTP verification error:', error);
      
      if (error.code === 'ECONNABORTED') {
        setErrorMsg("Request timeout. Please check your connection and try again.");
      } else if (error.response) {
        const backendError = 
          error.response.data?.otp?.[0] ||
          error.response.data?.email?.[0] ||
          error.response.data?.detail ||
          error.response.data?.error ||
          "Invalid OTP. Please check the code and try again.";
        setErrorMsg(backendError);
      } else if (error.request) {
        setErrorMsg("Network error. Please check your connection.");
      } else {
        setErrorMsg("An unexpected error occurred. Please try again.");
      }
    } finally {
      setLoading(false);
    }
  };

  // Resend OTP endpoint integration
  const handleResendOTP = async () => {
    if (!email) {
      setErrorMsg('Email not found. Please try signing up again.');
      return;
    }

    setResendLoading(true);
    setErrorMsg('');
    setSuccessMsg('');

    try {
      const payload = {
        email: email
      };

      const response = await axios.post(
        "http://127.0.0.1:8000/api/users/resend-otp/",
        payload,
        {
          timeout: 10000,
          headers: {
            'Content-Type': 'application/json',
          }
        }
      );

      // Success handling
      setSuccessMsg('New verification code sent to your email!');
      setTimeLeft(60);
      setCanResend(false);
      setOtp(['', '', '', '', '', '']);
      if (inputRefs.current[0]) {
        inputRefs.current[0].focus();
      }

    } catch (error) {
      console.error('Resend OTP error:', error);
      
      if (error.code === 'ECONNABORTED') {
        setErrorMsg("Request timeout. Please check your connection and try again.");
      } else if (error.response) {
        const backendError = 
          error.response.data?.email?.[0] ||
          error.response.data?.detail ||
          error.response.data?.error ||
          "Failed to resend OTP. Please try again.";
        setErrorMsg(backendError);
      } else if (error.request) {
        setErrorMsg("Network error. Please check your connection.");
      } else {
        setErrorMsg("An unexpected error occurred. Please try again.");
      }
    } finally {
      setResendLoading(false);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const otpString = otp.join('');
    if (otpString.length === 6) {
      handleVerifyOTP(otpString);
    } else {
      setErrorMsg('Please enter the complete 6-digit code.');
    }
  };

  const isOtpComplete = otp.join('').length === 6;

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 to-gray-100 flex items-center justify-center py-8 px-4">
      <div className="max-w-md w-full bg-white rounded-xl shadow-lg overflow-hidden transition-all duration-300 hover:shadow-xl">
        
        {/* Header */}
        <div className="bg-gradient-to-r from-green-600 to-green-700 py-8 px-6 text-center">
          <div className="w-16 h-16 bg-white bg-opacity-20 rounded-full flex items-center justify-center mx-auto mb-4">
            <i className="bx bx-envelope text-white text-2xl"></i>
          </div>
          <h2 className="text-3xl font-bold text-white mb-2">Verify Your Email</h2>
          <p className="text-green-100 text-opacity-90">Enter the code we sent to your email</p>
        </div>

        {/* Body */}
        <div className="p-8">
          {/* Success Message */}
          {successMsg && (
            <div className="bg-green-50 border border-green-200 text-green-600 p-4 rounded-lg flex items-center gap-3 mb-6">
              <i className="bx bx-check-circle text-xl"></i>
              <span className="text-sm font-medium">{successMsg}</span>
            </div>
          )}

          {/* Error Message */}
          {errorMsg && (
            <div className="bg-red-50 border border-red-200 text-red-600 p-4 rounded-lg flex items-center gap-3 mb-6">
              <i className="bx bx-error-circle text-xl"></i>
              <span className="text-sm font-medium">{errorMsg}</span>
            </div>
          )}

          <div className="text-center mb-6">
            <p className="text-gray-600 mb-2">
              {message}
            </p>
            <p className="text-gray-800 font-semibold text-lg">{email}</p>
          </div>

          <form onSubmit={handleSubmit}>
            {/* OTP Inputs */}
            <div className="mb-6">
              <label className="block text-gray-700 font-semibold mb-4 text-center">
                Enter 6-digit verification code
              </label>
              <div className="flex justify-center space-x-3 mb-4">
                {otp.map((digit, index) => (
                  <input
                    key={index}
                    ref={(el) => (inputRefs.current[index] = el)}
                    type="text"
                    inputMode="numeric"
                    maxLength="1"
                    value={digit}
                    onChange={(e) => handleChange(index, e.target.value)}
                    onKeyDown={(e) => handleKeyDown(index, e)}
                    onPaste={handlePaste}
                    className="w-12 h-12 text-center text-xl font-semibold border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent transition-all duration-200"
                    disabled={loading}
                  />
                ))}
              </div>
            </div>

            {/* Verify Button */}
            <button
              type="submit"
              disabled={!isOtpComplete || loading}
              className={`w-full py-4 px-4 rounded-lg font-semibold text-lg transition-all duration-200 mb-4 ${
                !isOtpComplete || loading
                  ? 'bg-gray-400 cursor-not-allowed text-gray-200'
                  : 'bg-gradient-to-r from-green-600 to-green-700 hover:from-green-700 hover:to-green-800 text-white shadow-lg hover:shadow-xl transform hover:-translate-y-0.5'
              }`}
            >
              {loading ? (
                <span className="flex items-center justify-center gap-2">
                  <i className="bx bx-loader-alt bx-spin text-xl"></i>
                  Verifying...
                </span>
              ) : (
                'Verify Email'
              )}
            </button>

            {/* Resend OTP */}
            <div className="text-center">
              <p className="text-gray-600 text-sm">
                Didn't receive the code?{' '}
                {canResend ? (
                  <button
                    type="button"
                    onClick={handleResendOTP}
                    disabled={resendLoading}
                    className="text-green-600 hover:text-green-700 font-semibold underline focus:outline-none transition-colors duration-200 disabled:text-gray-400"
                  >
                    {resendLoading ? (
                      <span className="flex items-center justify-center gap-1">
                        <i className="bx bx-loader-alt bx-spin"></i>
                        Sending...
                      </span>
                    ) : (
                      'Resend OTP'
                    )}
                  </button>
                ) : (
                  <span className="text-gray-500">
                    Resend in {timeLeft}s
                  </span>
                )}
              </p>
            </div>
          </form>

          {/* Back to login */}
          <div className="text-center mt-6 pt-6 border-t border-gray-200">
            <p className="text-gray-600">
              Wrong email?{' '}
              <Link 
                to="/signup" 
                className="text-green-600 hover:text-green-700 font-semibold transition-colors duration-200 hover:underline"
              >
                Go back to sign up
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default OTPVerification;