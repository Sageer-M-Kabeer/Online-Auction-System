import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import axios from "axios";
import AuthNavbar from '../components/AuthNavbar';

const SignIn = () => {
  const navigate = useNavigate();
  const location = useLocation();

  // Get redirect path from location state or default to home
  const from = location.state?.from?.pathname || "/";

  const [formData, setFormData] = useState({
    email: '',
    password: '',
  });

  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [touched, setTouched] = useState({
    email: false,
    password: false
  });

  // Clear error when user starts typing
  useEffect(() => {
    if (errorMsg) {
      setErrorMsg("");
    }
  }, [formData.email, formData.password]);

  // Check if user is already logged in
  useEffect(() => {
    const token = localStorage.getItem("access");
    if (token) {
      navigate(from, { replace: true });
    }
  }, [navigate, from]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleBlur = (e) => {
    const { name } = e.target;
    setTouched(prev => ({
      ...prev,
      [name]: true
    }));
  };

  const validateForm = () => {
    const errors = {};
    
    if (!formData.email) {
      errors.email = "Email is required";
    } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
      errors.email = "Email address is invalid";
    }
    
    if (!formData.password) {
      errors.password = "Password is required";
    } else if (formData.password.length < 6) {
      errors.password = "Password must be at least 6 characters";
    }
    
    return errors;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setErrorMsg("");

    // Validate form
    const errors = validateForm();
    if (Object.keys(errors).length > 0) {
      setErrorMsg("Please fix the form errors above");
      setTouched({
        email: true,
        password: true
      });
      setLoading(false);
      return;
    }

    try {
      const response = await axios.post(
        "http://127.0.0.1:8000/api/users/login/",
        formData,
        {
          timeout: 10000,
          headers: {
            'Content-Type': 'application/json',
          }
        }
      );

      // Save tokens with correct field names
      if (response.data.access && response.data.refresh) {
        localStorage.setItem("access", response.data.access);
        localStorage.setItem("refresh", response.data.refresh);
        
        // Optional: Save user info if provided
        if (response.data.user) {
          localStorage.setItem("user", JSON.stringify(response.data.user));
        }

        // Redirect to intended page or homepage
        navigate(from, { replace: true });
      } else {
        throw new Error("Access token not found in response");
      }

    } catch (error) {
      console.error("Login error:", error);
      
      // ADDED: Handle email not verified case
      if (error.response?.status === 400) {
        const errorMessage = error.response?.data?.non_field_errors?.[0];
        
        if (errorMessage && errorMessage.includes("Email not verified")) {
          // Redirect to OTP verification page
          navigate("/verify-email", { 
            state: { 
              email: formData.email,
              message: "We've sent a verification OTP to your email address." 
            } 
          });
          setLoading(false);
          return; // Important: return early to prevent showing error message
        }
      }
      
      if (error.code === 'ECONNABORTED') {
        setErrorMsg("Request timeout. Please try again.");
      } else if (error.response?.status === 401) {
        setErrorMsg(
          error.response?.data?.detail ||
          "Invalid email or password. Please check your credentials."
        );
      } else if (error.response?.status === 400) {
        // This will now only handle other 400 errors, not the email verification one
        setErrorMsg(
          error.response?.data?.detail ||
          error.response?.data?.non_field_errors?.[0] ||
          "Invalid request. Please check your input."
        );
      } else if (error.response?.status >= 500) {
        setErrorMsg("Server error. Please try again later.");
      } else if (error.message === 'Network Error') {
        setErrorMsg("Network error. Please check your connection.");
      } else {
        setErrorMsg(
          error.response?.data?.detail ||
          "An unexpected error occurred. Please try again."
        );
      }
    } finally {
      setLoading(false);
    }
  };

  const togglePasswordVisibility = () => {
    setShowPassword(prev => !prev);
  };

  const errors = validateForm();
  const isFormValid = Object.keys(errors).length === 0;

  return (
    <div className="min-h-screen bg-gray-50">
      <AuthNavbar />
      
      <div className="flex items-center justify-center min-h-[calc(100vh-80px)] py-8 px-4">
        <div className="max-w-md w-full bg-white rounded-lg shadow-md overflow-hidden">
          
          {/* Header */}
          <div className="bg-green-600 py-6 px-6">
            <h2 className="text-2xl font-bold text-white text-center">Sign In</h2>
            <p className="text-green-100 text-center mt-2">Welcome back to Jiji</p>
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit} className="p-6 space-y-6" noValidate>
            
            {/* Error Message */}
            {errorMsg && (
              <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded relative" role="alert">
                <span className="block sm:inline">{errorMsg}</span>
              </div>
            )}

            {/* Email Input */}
            <div className="space-y-2">
              <label htmlFor="email" className="block text-sm font-medium text-gray-700">
                Email Address
              </label>
              <div className="relative">
                <input
                  type="email"
                  id="email"
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  onBlur={handleBlur}
                  className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500 transition-colors duration-200 ${
                    touched.email && errors.email ? 'border-red-500' : 'border-gray-300'
                  }`}
                  placeholder="Enter your email"
                  required
                  disabled={loading}
                />
                <div className="absolute right-3 top-3 text-gray-400">
                  <i className="bx bx-envelope text-xl"></i>
                </div>
              </div>
              {touched.email && errors.email && (
                <p className="text-red-500 text-xs mt-1">{errors.email}</p>
              )}
            </div>

            {/* Password Input */}
            <div className="space-y-2">
              <div className="flex justify-between items-center">
                <label htmlFor="password" className="block text-sm font-medium text-gray-700">
                  Password
                </label>
                <Link 
                  to="/forgot-password" 
                  className="text-sm text-green-600 hover:text-green-700 transition-colors duration-200"
                >
                  Forgot Password?
                </Link>
              </div>
              <div className="relative">
                <input
                  type={showPassword ? "text" : "password"}
                  id="password"
                  name="password"
                  value={formData.password}
                  onChange={handleChange}
                  onBlur={handleBlur}
                  className={`w-full px-4 py-3 pr-12 border rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500 transition-colors duration-200 ${
                    touched.password && errors.password ? 'border-red-500' : 'border-gray-300'
                  }`}
                  placeholder="Enter your password"
                  required
                  disabled={loading}
                />
                <div className="absolute right-3 top-3 flex items-center space-x-2">
                  <button
                    type="button"
                    onClick={togglePasswordVisibility}
                    className="text-gray-400 hover:text-gray-600 transition-colors duration-200"
                    disabled={loading}
                  >
                    <i className={`bx ${showPassword ? 'bx-hide' : 'bx-show'} text-xl`}></i>
                  </button>
                  <i className="bx bx-lock-alt text-xl text-gray-400"></i>
                </div>
              </div>
              {touched.password && errors.password && (
                <p className="text-red-500 text-xs mt-1">{errors.password}</p>
              )}
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              disabled={loading || !isFormValid}
              className="w-full bg-green-600 text-white py-3 px-4 rounded-lg hover:bg-green-700 focus:ring-2 focus:ring-green-500 focus:ring-offset-2 transition-colors duration-200 font-medium text-lg disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? (
                <span className="flex items-center justify-center">
                  <i className="bx bx-loader-alt bx-spin mr-2"></i>
                  Signing in...
                </span>
              ) : (
                "Sign In"
              )}
            </button>

            {/* Divider */}
            {/* <div className="relative flex items-center py-4">
              <div className="grow border-t border-gray-300"></div>
              <span className="shrink mx-4 text-gray-500 text-sm">Or continue with</span>
              <div className="grow border-t border-gray-300"></div>
            </div> */}

            {/* Social Login */}
            {/* <div className="grid grid-cols-2 gap-4">
              <button
                type="button"
                disabled={loading}
                className="flex items-center justify-center gap-2 py-3 px-4 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <i className="bx bxl-google text-red-600 text-xl"></i>
                <span className="text-sm font-medium">Google</span>
              </button>
              <button
                type="button"
                disabled={loading}
                className="flex items-center justify-center gap-2 py-3 px-4 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <i className="bx bxl-facebook text-blue-600 text-xl"></i>
                <span className="text-sm font-medium">Facebook</span>
              </button>
            </div> */}

            {/* Sign Up Link */}
            <div className="text-center pt-4">
              <p className="text-gray-600">
                Don't have an account?{' '}
                <Link 
                  to="/register" 
                  className="text-green-600 hover:text-green-700 font-medium transition-colors duration-200"
                >
                  Sign up
                </Link>
              </p>
            </div>

          </form>
        </div>
      </div>
    </div>
  );
};

export default SignIn;