import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import AuthNavbar from '../components/AuthNavbar';

const ChangePassword = () => {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: ''
  });
  const [errors, setErrors] = useState({});
  const [isLoading, setIsLoading] = useState(false);
  const [showPassword, setShowPassword] = useState({
    current: false,
    new: false,
    confirm: false
  });

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
    // Clear error when user starts typing
    if (errors[name]) {
      setErrors(prev => ({
        ...prev,
        [name]: ''
      }));
    }
  };

  const togglePasswordVisibility = (field) => {
    setShowPassword(prev => ({
      ...prev,
      [field]: !prev[field]
    }));
  };

  const validateForm = () => {
    const newErrors = {};

    if (!formData.currentPassword) {
      newErrors.currentPassword = 'Current password is required';
    }

    if (!formData.newPassword) {
      newErrors.newPassword = 'New password is required';
    } else if (formData.newPassword.length < 8) {
      newErrors.newPassword = 'Password must be at least 8 characters long';
    } else if (!/(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/.test(formData.newPassword)) {
      newErrors.newPassword = 'Password must contain uppercase, lowercase, and numbers';
    }

    if (!formData.confirmPassword) {
      newErrors.confirmPassword = 'Please confirm your new password';
    } else if (formData.newPassword !== formData.confirmPassword) {
      newErrors.confirmPassword = 'Passwords do not match';
    }

    if (formData.currentPassword && formData.newPassword && formData.currentPassword === formData.newPassword) {
      newErrors.newPassword = 'New password must be different from current password';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!validateForm()) {
      return;
    }

    setIsLoading(true);

    // Simulate API call
    try {
      await new Promise(resolve => setTimeout(resolve, 1500));
      
      // In real app, you would make an API call here
      console.log('Password change data:', {
        currentPassword: formData.currentPassword,
        newPassword: formData.newPassword
      });

      // Show success message and redirect
      alert('Password changed successfully!');
      navigate('/profile');
      
    } catch (error) {
      setErrors({ submit: 'Failed to change password. Please try again.' });
    } finally {
      setIsLoading(false);
    }
  };

  const PasswordInput = ({ label, name, value, error, showPassword, onToggle, placeholder }) => (
    <div className="space-y-2">
      <label htmlFor={name} className="block text-sm font-medium text-gray-700">
        {label}
      </label>
      <div className="relative">
        <input
          type={showPassword ? "text" : "password"}
          id={name}
          name={name}
          value={value}
          onChange={handleChange}
          className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500 transition-colors duration-200 ${
            error ? 'border-red-500' : 'border-gray-300'
          }`}
          placeholder={placeholder}
        />
        <button
          type="button"
          onClick={() => onToggle(name)}
          className="absolute right-3 top-3 text-gray-500 hover:text-gray-700 transition-colors duration-200"
        >
          <i className={`bx ${showPassword ? 'bx-hide' : 'bx-show'} text-xl`}></i>
        </button>
      </div>
      {error && (
        <p className="text-red-500 text-sm flex items-center gap-1">
          <i className="bx bx-error-circle"></i>
          {error}
        </p>
      )}
    </div>
  );

  const PasswordRequirement = ({ met, text }) => (
    <div className={`flex items-center gap-2 text-sm ${
      met ? 'text-green-600' : 'text-gray-500'
    }`}>
      <i className={`bx ${met ? 'bx-check-circle text-green-500' : 'bx-circle'} text-lg`}></i>
      {text}
    </div>
  );

  // Check password requirements
  const passwordRequirements = {
    length: formData.newPassword.length >= 8,
    uppercase: /[A-Z]/.test(formData.newPassword),
    lowercase: /[a-z]/.test(formData.newPassword),
    number: /\d/.test(formData.newPassword),
    match: formData.newPassword === formData.confirmPassword && formData.confirmPassword !== ''
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <AuthNavbar />
      
      <div className="flex items-center justify-center min-h-[calc(100vh-80px)] py-8 px-4">
        <div className="max-w-md w-full bg-white rounded-lg shadow-md overflow-hidden">
          {/* Header */}
          <div className="bg-green-600 py-6 px-6">
            <h2 className="text-2xl font-bold text-white text-center">Change Password</h2>
            <p className="text-green-100 text-center mt-2">Update your account password</p>
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit} className="p-6 space-y-6">
            {/* Current Password */}
            <PasswordInput
              label="Current Password"
              name="currentPassword"
              value={formData.currentPassword}
              error={errors.currentPassword}
              showPassword={showPassword.current}
              onToggle={() => togglePasswordVisibility('current')}
              placeholder="Enter your current password"
            />

            {/* New Password */}
            <PasswordInput
              label="New Password"
              name="newPassword"
              value={formData.newPassword}
              error={errors.newPassword}
              showPassword={showPassword.new}
              onToggle={() => togglePasswordVisibility('new')}
              placeholder="Create a new password"
            />

            {/* Password Requirements */}
            {formData.newPassword && (
              <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                <h4 className="font-semibold text-blue-800 mb-3 flex items-center gap-2">
                  <i className="bx bx-shield-alt"></i>
                  Password Requirements
                </h4>
                <div className="space-y-2">
                  <PasswordRequirement
                    met={passwordRequirements.length}
                    text="At least 8 characters long"
                  />
                  <PasswordRequirement
                    met={passwordRequirements.uppercase}
                    text="Contains uppercase letter"
                  />
                  <PasswordRequirement
                    met={passwordRequirements.lowercase}
                    text="Contains lowercase letter"
                  />
                  <PasswordRequirement
                    met={passwordRequirements.number}
                    text="Contains number"
                  />
                </div>
              </div>
            )}

            {/* Confirm Password */}
            <PasswordInput
              label="Confirm New Password"
              name="confirmPassword"
              value={formData.confirmPassword}
              error={errors.confirmPassword}
              showPassword={showPassword.confirm}
              onToggle={() => togglePasswordVisibility('confirm')}
              placeholder="Confirm your new password"
            />

            {/* Password Match Indicator */}
            {formData.confirmPassword && (
              <div className={`flex items-center gap-2 text-sm ${
                passwordRequirements.match ? 'text-green-600' : 'text-red-600'
              }`}>
                <i className={`bx ${
                  passwordRequirements.match ? 'bx-check-circle' : 'bx-x-circle'
                } text-lg`}></i>
                {passwordRequirements.match ? 'Passwords match' : 'Passwords do not match'}
              </div>
            )}

            {/* Submit Error */}
            {errors.submit && (
              <div className="bg-red-50 border border-red-200 rounded-lg p-4">
                <div className="flex items-center gap-2 text-red-800">
                  <i className="bx bx-error-circle text-xl"></i>
                  <span className="font-medium">{errors.submit}</span>
                </div>
              </div>
            )}

            {/* Security Tips */}
            <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
              <h4 className="font-semibold text-yellow-800 mb-2 flex items-center gap-2">
                <i className="bx bx-info-circle"></i>
                Security Tips
              </h4>
              <ul className="text-yellow-700 text-sm space-y-1">
                <li>• Use a unique password you haven't used elsewhere</li>
                <li>• Avoid common words and personal information</li>
                <li>• Consider using a password manager</li>
                <li>• Enable two-factor authentication if available</li>
              </ul>
            </div>

            {/* Action Buttons */}
            <div className="flex gap-4 pt-4">
              <button
                type="submit"
                disabled={isLoading}
                className="flex-1 bg-green-600 text-white py-3 px-4 rounded-lg hover:bg-green-700 focus:ring-2 focus:ring-green-500 focus:ring-offset-2 transition-colors duration-200 font-medium disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isLoading ? (
                  <div className="flex items-center justify-center gap-2">
                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                    Changing Password...
                  </div>
                ) : (
                  <div className="flex items-center justify-center gap-2">
                    <i className="bx bx-lock-alt"></i>
                    Change Password
                  </div>
                )}
              </button>

              <Link
                to="/profile"
                className="flex-1 bg-gray-200 text-gray-800 py-3 px-4 rounded-lg hover:bg-gray-300 transition-colors duration-200 font-medium text-center"
              >
                <div className="flex items-center justify-center gap-2">
                  <i className="bx bx-arrow-back"></i>
                  Cancel
                </div>
              </Link>
            </div>

            {/* Forgot Password Link */}
            <div className="text-center pt-4 border-t border-gray-200">
              <Link
                to="/forgot-password"
                className="text-green-600 hover:text-green-700 font-medium transition-colors duration-200 flex items-center justify-center gap-2"
              >
                <i className="bx bx-key"></i>
                Forgot your current password?
              </Link>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default ChangePassword;