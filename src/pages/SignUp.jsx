import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import axios from 'axios';
import AuthNavbar from '../components/AuthNavbar';

const SignUp = () => {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    phoneNumber: '',
    password: '',
    agreeToTerms: false,
  });

  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [touched, setTouched] = useState({});

  // Enhanced validation
  const validateField = (name, value) => {
    switch (name) {
      case 'email':
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        return emailRegex.test(value) ? '' : 'Please enter a valid email address';
      
      case 'phoneNumber':
        // Nigerian phone number validation: +234 followed by 10 digits (without +234 = 13 total)
        const cleanedPhone = value.replace(/\D/g, '');
        const phoneRegex = /^(?:\+234|234|0)?(9|8|7[0-9]{9})$/;
        
        if (!phoneRegex.test(cleanedPhone)) {
          return 'Please enter a valid Nigerian phone number (e.g., 08012345678 or +2348012345678)';
        }
        
        // Check if it's 10 digits without country code or 13 with +234
        const digitsOnly = cleanedPhone.replace(/^\+?234/, '').replace(/^0/, '');
        return digitsOnly.length === 10 ? '' : 'Phone number must be 10 digits after country code';
      
      case 'password':
        return value.length >= 8 ? '' : 'Password must be at least 8 characters long';
      
      case 'firstName':
      case 'lastName':
        return value.trim().length >= 2 ? '' : 'Name must be at least 2 characters long';
      
      default:
        return '';
    }
  };

  const getFieldError = (name, value) => {
    return touched[name] ? validateField(name, value) : '';
  };

  const handleBlur = (e) => {
    const { name } = e.target;
    setTouched(prev => ({ ...prev, [name]: true }));
  };

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData({
      ...formData,
      [name]: type === 'checkbox' ? checked : value
    });

    // Clear error when user starts typing
    if (errorMsg && touched[name]) {
      const error = validateField(name, value);
      if (!error) setErrorMsg("");
    }
  };

  // Format Nigerian phone number as user types
  const formatPhoneNumber = (value) => {
    // Remove all non-digits
    const numbers = value.replace(/\D/g, '');
    
    // If starts with +234, keep it as is for display but ensure proper formatting
    if (value.startsWith('+234')) {
      const remainingDigits = numbers.slice(4); // Remove +234
      if (remainingDigits.length <= 3) return `+234 ${remainingDigits}`;
      if (remainingDigits.length <= 6) return `+234 ${remainingDigits.slice(0, 3)} ${remainingDigits.slice(3)}`;
      return `+234 ${remainingDigits.slice(0, 3)} ${remainingDigits.slice(3, 6)} ${remainingDigits.slice(6, 10)}`;
    }
    
    // Handle 234 prefix
    if (value.startsWith('234')) {
      const remainingDigits = numbers.slice(3); // Remove 234
      if (remainingDigits.length <= 3) return `234 ${remainingDigits}`;
      if (remainingDigits.length <= 6) return `234 ${remainingDigits.slice(0, 3)} ${remainingDigits.slice(3)}`;
      return `234 ${remainingDigits.slice(0, 3)} ${remainingDigits.slice(3, 6)} ${remainingDigits.slice(6, 10)}`;
    }
    
    // Handle local format (0...)
    if (numbers.startsWith('0')) {
      const localDigits = numbers.slice(1); // Remove leading 0
      if (localDigits.length <= 3) return `0${localDigits}`;
      if (localDigits.length <= 6) return `0${localDigits.slice(0, 3)} ${localDigits.slice(3)}`;
      return `0${localDigits.slice(0, 3)} ${localDigits.slice(3, 6)} ${localDigits.slice(6, 10)}`;
    }
    
    // Default formatting for other cases
    if (numbers.length <= 3) return numbers;
    if (numbers.length <= 6) return `0${numbers.slice(0, 3)} ${numbers.slice(3)}`;
    return `0${numbers.slice(0, 3)} ${numbers.slice(3, 6)} ${numbers.slice(6, 10)}`;
  };

  const handlePhoneChange = (e) => {
    const { value } = e.target;
    const formattedValue = formatPhoneNumber(value);
    setFormData({
      ...formData,
      phoneNumber: formattedValue
    });
  };

  // Convert phone number to +234 format for backend
  const formatPhoneForBackend = (phoneNumber) => {
    // Remove all non-digits and spaces
    const cleaned = phoneNumber.replace(/\D/g, '');
    
    // If it starts with 0, replace with +234
    if (cleaned.startsWith('0')) {
      return '+234' + cleaned.slice(1);
    }
    
    // If it starts with 234, add +
    if (cleaned.startsWith('234')) {
      return '+' + cleaned;
    }
    
    // If it already has +234, return as is
    if (cleaned.startsWith('234')) {
      return '+' + cleaned;
    }
    
    // If it's 10 digits without prefix, assume it's Nigerian and add +234
    if (cleaned.length === 10) {
      return '+234' + cleaned;
    }
    
    // Default: add +234 prefix (assuming Nigerian number)
    return '+234' + cleaned;
  };

  const validateForm = () => {
    const errors = [];
    const newTouched = {};
    
    Object.keys(formData).forEach(key => {
      if (key !== 'agreeToTerms') {
        newTouched[key] = true;
        const error = validateField(key, formData[key]);
        if (error) errors.push(error);
      }
    });

    setTouched(newTouched);
    
    if (!formData.agreeToTerms) {
      errors.push('Please agree to the Terms and Conditions');
    }

    return errors;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    const errors = validateForm();
    if (errors.length > 0) {
      setErrorMsg(errors[0]);
      return;
    }

    setLoading(true);
    setErrorMsg("");

    try {
      const payload = {
        first_name: formData.firstName.trim(),
        last_name: formData.lastName.trim(),
        email: formData.email.trim(),
        phone_number: formatPhoneForBackend(formData.phoneNumber),
        password: formData.password,
      };

      const response = await axios.post(
        "http://127.0.0.1:8000/api/users/register/",
        payload,
        {
          timeout: 10000,
          headers: {
            'Content-Type': 'application/json',
          }
        }
      );

      // Success handling - redirect to email verification page
      setTimeout(() => {
        alert("Account created successfully! Please check your email for verification.");
        navigate("/verify-email", { 
          state: { 
            email: formData.email,
            message: "We've sent a verification link to your email address." 
          } 
        });
      }, 500);

    } catch (error) {
      console.error('Signup error:', error);
      
      // Enhanced error handling
      if (error.code === 'ECONNABORTED') {
        setErrorMsg("Request timeout. Please check your connection and try again.");
      } else if (error.response) {
        // Backend validation errors
        const backendError = 
          error.response.data?.email?.[0] ||
          error.response.data?.phone_number?.[0] ||
          error.response.data?.password?.[0] ||
          error.response.data?.detail ||
          "Failed to create account. Please check your information.";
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

  const isFormValid = () => {
    return Object.keys(formData).every(key => {
      if (key === 'agreeToTerms') return formData[key];
      return formData[key].trim().length > 0 && !validateField(key, formData[key]);
    });
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 to-gray-100">
      <AuthNavbar />
      
      <div className="flex items-center justify-center min-h-[calc(100vh-80px)] py-8 px-4">
        <div className="max-w-md w-full bg-white rounded-xl shadow-lg overflow-hidden transition-all duration-300 hover:shadow-xl">
          
          {/* Enhanced Header */}
          <div className="bg-linear-to-r from-green-600 to-green-700 py-8 px-6 text-center">
            <div className="w-16 h-16 bg-white bg-opacity-20 rounded-full flex items-center justify-center mx-auto mb-4">
              <i className="bx bx-user-plus text-white text-2xl"></i>
            </div>
            <h2 className="text-3xl font-bold text-white mb-2">Join Onlien Auction Today</h2>
            <p className="text-green-100 text-opacity-90">Create your account and start your journey</p>
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit} className="p-8 space-y-6">
            {errorMsg && (
              <div className="bg-red-50 border border-red-200 text-red-600 p-4 rounded-lg flex items-center gap-3 animate-shake">
                <i className="bx bx-error-circle text-xl"></i>
                <span className="text-sm font-medium">{errorMsg}</span>
              </div>
            )}

            {/* Name Fields */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-2">
                <label htmlFor="firstName" className="block text-sm font-semibold text-gray-700">
                  First Name *
                </label>
                <div className="relative">
                  <input
                    type="text"
                    id="firstName"
                    name="firstName"
                    value={formData.firstName}
                    onChange={handleChange}
                    onBlur={handleBlur}
                    className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500 transition-all duration-200 ${
                      getFieldError('firstName', formData.firstName) ? 'border-red-300' : 'border-gray-300'
                    }`}
                    placeholder="First name"
                  />
                  <div className="absolute right-3 top-3 text-gray-400">
                    <i className="bx bx-user text-xl"></i>
                  </div>
                </div>
                {getFieldError('firstName', formData.firstName) && (
                  <p className="text-red-500 text-xs mt-1 flex items-center gap-1">
                    <i className="bx bx-error"></i>
                    {getFieldError('firstName', formData.firstName)}
                  </p>
                )}
              </div>

              <div className="space-y-2">
                <label htmlFor="lastName" className="block text-sm font-semibold text-gray-700">
                  Last Name *
                </label>
                <div className="relative">
                  <input
                    type="text"
                    id="lastName"
                    name="lastName"
                    value={formData.lastName}
                    onChange={handleChange}
                    onBlur={handleBlur}
                    className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500 transition-all duration-200 ${
                      getFieldError('lastName', formData.lastName) ? 'border-red-300' : 'border-gray-300'
                    }`}
                    placeholder="Last name"
                  />
                </div>
                {getFieldError('lastName', formData.lastName) && (
                  <p className="text-red-500 text-xs mt-1 flex items-center gap-1">
                    <i className="bx bx-error"></i>
                    {getFieldError('lastName', formData.lastName)}
                  </p>
                )}
              </div>
            </div>

            {/* Email Field */}
            <div className="space-y-2">
              <label htmlFor="email" className="block text-sm font-semibold text-gray-700">
                Email Address *
              </label>
              <div className="relative">
                <input
                  type="email"
                  id="email"
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  onBlur={handleBlur}
                  className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500 transition-all duration-200 ${
                    getFieldError('email', formData.email) ? 'border-red-300' : 'border-gray-300'
                  }`}
                  placeholder="Enter your email"
                />
                <div className="absolute right-3 top-3 text-gray-400">
                  <i className="bx bx-envelope text-xl"></i>
                </div>
              </div>
              {getFieldError('email', formData.email) && (
                <p className="text-red-500 text-xs mt-1 flex items-center gap-1">
                  <i className="bx bx-error"></i>
                  {getFieldError('email', formData.email)}
                </p>
              )}
            </div>

            {/* Phone Field */}
            <div className="space-y-2">
              <label htmlFor="phoneNumber" className="block text-sm font-semibold text-gray-700">
                Phone Number *
              </label>
              <div className="relative">
                <input
                  type="tel"
                  id="phoneNumber"
                  name="phoneNumber"
                  value={formData.phoneNumber}
                  onChange={handlePhoneChange}
                  onBlur={handleBlur}
                  className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500 transition-all duration-200 ${
                    getFieldError('phoneNumber', formData.phoneNumber) ? 'border-red-300' : 'border-gray-300'
                  }`}
                  placeholder="e.g., 08012345678 or +2348012345678"
                  maxLength={18}
                />
                <div className="absolute right-3 top-3 text-gray-400">
                  <i className="bx bx-phone text-xl"></i>
                </div>
              </div>
              {getFieldError('phoneNumber', formData.phoneNumber) && (
                <p className="text-red-500 text-xs mt-1 flex items-center gap-1">
                  <i className="bx bx-error"></i>
                  {getFieldError('phoneNumber', formData.phoneNumber)}
                </p>
              )}
              <p className="text-gray-500 text-xs flex items-center gap-1">
                <i className="bx bx-info-circle"></i>
                Nigerian number format: 10 digits (08012345678) or +234 format
              </p>
            </div>

            {/* Password Field */}
            <div className="space-y-2">
              <label htmlFor="password" className="block text-sm font-semibold text-gray-700">
                Password *
              </label>
              <div className="relative">
                <input
                  type="password"
                  id="password"
                  name="password"
                  value={formData.password}
                  onChange={handleChange}
                  onBlur={handleBlur}
                  className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500 transition-all duration-200 ${
                    getFieldError('password', formData.password) ? 'border-red-300' : 'border-gray-300'
                  }`}
                  placeholder="Create a strong password"
                />
                <div className="absolute right-3 top-3 text-gray-400">
                  <i className="bx bx-lock-alt text-xl"></i>
                </div>
              </div>
              {getFieldError('password', formData.password) ? (
                <p className="text-red-500 text-xs mt-1 flex items-center gap-1">
                  <i className="bx bx-error"></i>
                  {getFieldError('password', formData.password)}
                </p>
              ) : (
                <p className="text-gray-500 text-xs flex items-center gap-1">
                  <i className="bx bx-info-circle"></i>
                  Password must be at least 8 characters with letters and numbers
                </p>
              )}
            </div>

            {/* Terms Checkbox */}
            <div className="flex items-start space-x-3 p-3 bg-gray-50 rounded-lg">
              <input
                type="checkbox"
                id="agreeToTerms"
                name="agreeToTerms"
                checked={formData.agreeToTerms}
                onChange={handleChange}
                className="mt-1 w-4 h-4 text-green-600 border-gray-300 rounded focus:ring-green-500 focus:ring-2"
              />
              <label htmlFor="agreeToTerms" className="text-sm text-gray-600 leading-relaxed">
                I agree to the{' '}
                <Link to="/terms" className="text-green-600 hover:text-green-700 font-semibold transition-colors">
                  Terms and Conditions
                </Link>{' '}
                and{' '}
                <Link to="/privacy" className="text-green-600 hover:text-green-700 font-semibold transition-colors">
                  Privacy Policy
                </Link>
              </label>
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              disabled={loading || !isFormValid()}
              className={`w-full py-4 px-4 rounded-lg font-semibold text-lg transition-all duration-200 ${
                loading || !isFormValid()
                  ? 'bg-gray-400 cursor-not-allowed text-gray-200'
                  : 'bg-gradient-to-r from-green-600 to-green-700 hover:from-green-700 hover:to-green-800 text-white shadow-lg hover:shadow-xl transform hover:-translate-y-0.5'
              }`}
            >
              {loading ? (
                <span className="flex items-center justify-center gap-2">
                  <i className="bx bx-loader-alt bx-spin text-xl"></i>
                  Creating Your Account...
                </span>
              ) : (
                'Create Account'
              )}
            </button>

            {/* Enhanced Divider */}
            {/* <div className="relative flex items-center py-4">
              <div className="flex-grow border-t border-gray-300"></div>
              <span className="flex-shrink mx-4 text-gray-500 text-sm font-medium">Or continue with</span>
              <div className="flex-grow border-t border-gray-300"></div>
            </div> */}

            {/* Social Buttons */}
            {/* <div className="grid grid-cols-2 gap-4">
              <button
                type="button"
                className="flex items-center justify-center gap-3 py-3 px-4 border border-gray-300 rounded-lg hover:bg-gray-50 transition-all duration-200 hover:border-gray-400 group"
              >
                <i className="bx bxl-google text-red-600 text-xl group-hover:scale-110 transition-transform"></i>
                <span className="text-sm font-medium text-gray-700">Google</span>
              </button>
              <button
                type="button"
                className="flex items-center justify-center gap-3 py-3 px-4 border border-gray-300 rounded-lg hover:bg-gray-50 transition-all duration-200 hover:border-gray-400 group"
              >
                <i className="bx bxl-facebook text-blue-600 text-xl group-hover:scale-110 transition-transform"></i>
                <span className="text-sm font-medium text-gray-700">Facebook</span>
              </button>
            </div> */}

            {/* Sign In Link */}
            <div className="text-center pt-6 border-t border-gray-200">
              <p className="text-gray-600">
                Already have an account?{' '}
                <Link 
                  to="/signin" 
                  className="text-green-600 hover:text-green-700 font-semibold transition-colors duration-200 hover:underline"
                >
                  Sign in here
                </Link>
              </p>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default SignUp;