import React from 'react';
import { Link } from 'react-router-dom';

const NotFound = () => {
  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 to-gray-100 flex items-center justify-center px-4 sm:px-6 lg:px-8">
      <div className="max-w-lg w-full text-center">
        
        {/* Animated 404 Number */}
        <div className="mb-8 relative">
          <div className="text-9xl sm:text-[12rem] font-bold text-green-600 opacity-20 select-none">
            404
          </div>
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="text-6xl sm:text-8xl font-bold text-green-700 animate-bounce">
              404
            </div>
          </div>
        </div>

        {/* Error Icon */}
        <div className="mb-6 flex justify-center">
          <div className="w-20 h-20 bg-red-100 rounded-full flex items-center justify-center animate-pulse">
            <i className="bx bx-error-alt text-4xl text-red-600"></i>
          </div>
        </div>

        {/* Error Message */}
        <div className="mb-8">
          <h1 className="text-2xl sm:text-3xl font-bold text-gray-800 mb-4">
            Oops! Page Not Found
          </h1>
          <p className="text-gray-600 text-lg mb-2">
            The page you're looking for seems to have wandered off.
          </p>
          <p className="text-gray-500">
            Don't worry, let's get you back on track!
          </p>
        </div>

        {/* Search Suggestion */}
        <div className="bg-white rounded-lg shadow-md p-6 mb-8 animate-fade-in">
          <div className="flex items-center mb-4">
            <i className="bx bx-search text-2xl text-green-600 mr-3"></i>
            <h3 className="text-lg font-semibold text-gray-800">
              Can't find what you're looking for?
            </h3>
          </div>
          <p className="text-gray-600 mb-4">
            Try searching for products or browse our categories to find great deals.
          </p>
          <div className="flex space-x-3">
            <Link
              to="/"
              className="flex-1 bg-green-600 text-white py-2 px-4 rounded-lg hover:bg-green-700 transition-colors duration-200 font-medium text-center"
            >
              Browse Categories
            </Link>
            <button
              onClick={() => window.history.back()}
              className="flex-1 border border-green-600 text-green-600 py-2 px-4 rounded-lg hover:bg-green-50 transition-colors duration-200 font-medium"
            >
              Go Back
            </button>
          </div>
        </div>

        {/* Quick Links */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-8">
          <Link
            to="/"
            className="bg-white p-4 rounded-lg shadow-sm hover:shadow-md transition-shadow duration-200 border border-gray-200 hover:border-green-300 group"
          >
            <i className="bx bx-home text-2xl text-green-600 mb-2 group-hover:scale-110 transition-transform duration-200"></i>
            <p className="text-sm font-medium text-gray-700">Home</p>
          </Link>
          
          <Link
            to="/signin"
            className="bg-white p-4 rounded-lg shadow-sm hover:shadow-md transition-shadow duration-200 border border-gray-200 hover:border-green-300 group"
          >
            <i className="bx bx-log-in text-2xl text-green-600 mb-2 group-hover:scale-110 transition-transform duration-200"></i>
            <p className="text-sm font-medium text-gray-700">Sign In</p>
          </Link>
          
          <Link
            to="/register"
            className="bg-white p-4 rounded-lg shadow-sm hover:shadow-md transition-shadow duration-200 border border-gray-200 hover:border-green-300 group"
          >
            <i className="bx bx-user-plus text-2xl text-green-600 mb-2 group-hover:scale-110 transition-transform duration-200"></i>
            <p className="text-sm font-medium text-gray-700">Sign Up</p>
          </Link>
          
          <button
            onClick={() => window.location.reload()}
            className="bg-white p-4 rounded-lg shadow-sm hover:shadow-md transition-shadow duration-200 border border-gray-200 hover:border-green-300 group"
          >
            <i className="bx bx-refresh text-2xl text-green-600 mb-2 group-hover:rotate-180 transition-transform duration-200"></i>
            <p className="text-sm font-medium text-gray-700">Reload</p>
          </button>
        </div>

        {/* Help Section */}
        <div className="bg-green-50 border border-green-200 rounded-lg p-6">
          <div className="flex items-center justify-center mb-3">
            <i className="bx bx-support text-2xl text-green-600 mr-2"></i>
            <h4 className="text-lg font-semibold text-green-800">Need Help?</h4>
          </div>
          <p className="text-green-700 mb-4">
            Our support team is here to help you find what you're looking for.
          </p>
          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <a
              href="mailto:support@jiji.com"
              className="bg-green-600 text-white py-2 px-6 rounded-lg hover:bg-green-700 transition-colors duration-200 font-medium text-center"
            >
              Contact Support
            </a>
            <a
              href="tel:+256700000000"
              className="border border-green-600 text-green-600 py-2 px-6 rounded-lg hover:bg-green-50 transition-colors duration-200 font-medium text-center"
            >
              Call Us
            </a>
          </div>
        </div>

        {/* Footer Note */}
        <div className="mt-8 text-center">
          <p className="text-gray-500 text-sm">
            Still lost?{' '}
            <Link 
              to="/" 
              className="text-green-600 hover:text-green-700 font-medium underline"
            >
              Return to homepage
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
};

export default NotFound;