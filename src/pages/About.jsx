import React from 'react';
import { Link } from 'react-router-dom';
import AuthNavbar from '../components/AuthNavbar';

const About = () => {
  return (
    <div className="min-h-screen bg-gray-50">
      <AuthNavbar />
      
      <div className="max-w-4xl mx-auto py-8 px-4">
        <div className="bg-white rounded-lg shadow-md overflow-hidden">
          {/* Header */}
          <div className="bg-green-600 py-6 px-6">
            <h2 className="text-2xl font-bold text-white text-center">About Jiji Clone</h2>
          </div>

          <div className="p-6 space-y-8">
            {/* Project Information */}
            <div className="text-center">
              <h3 className="text-3xl font-bold text-gray-800 mb-4">Final Year Project</h3>
              <p className="text-lg text-gray-600 max-w-2xl mx-auto">
                A modern marketplace platform inspired by Jiji, developed as a final year project 
                to demonstrate full-stack web development capabilities with React and modern technologies.
              </p>
            </div>

            {/* Developer Section */}
            <div className="bg-green-50 rounded-lg p-6 border border-green-200">
              <h4 className="text-xl font-semibold text-green-800 mb-4 text-center">Developed By</h4>
              
              <div className="flex flex-col md:flex-row items-center gap-6">
                {/* Developer Photo Placeholder */}
                <div className="w-32 h-32 bg-gradient-to-br from-green-400 to-blue-500 rounded-full flex items-center justify-center text-white text-4xl font-bold shadow-lg">
                  SMK
                </div>
                
                <div className="text-center md:text-left">
                  <h5 className="text-2xl font-bold text-gray-800">Sagir Muhammad Kabir</h5>
                  <p className="text-gray-600 text-lg mb-2">Final Year Student</p>
                  <p className="text-gray-700">
                    Passionate full-stack developer specializing in React, Node.js, and modern web technologies. 
                    This project represents the culmination of academic learning and practical software development skills.
                  </p>
                  
                  <div className="flex flex-wrap gap-2 mt-4 justify-center md:justify-start">
                    <span className="bg-green-200 text-green-800 px-3 py-1 rounded-full text-sm">React.js</span>
                    <span className="bg-blue-200 text-blue-800 px-3 py-1 rounded-full text-sm">Tailwind CSS</span>
                    <span className="bg-purple-200 text-purple-800 px-3 py-1 rounded-full text-sm">Node.js</span>
                    <span className="bg-yellow-200 text-yellow-800 px-3 py-1 rounded-full text-sm">MongoDB</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Supervisor Section */}
            <div className="bg-blue-50 rounded-lg p-6 border border-blue-200">
              <h4 className="text-xl font-semibold text-blue-800 mb-4 text-center">Project Supervision</h4>
              
              <div className="text-center">
                <div className="w-20 h-20 bg-blue-500 rounded-full flex items-center justify-center text-white text-2xl font-bold mx-auto mb-4">
                  ASA
                </div>
                <h5 className="text-xl font-bold text-gray-800">Malam Adam Saleh Adam</h5>
                <p className="text-gray-600 text-lg">Project Supervisor</p>
                <p className="text-gray-700 mt-2">
                  Providing expert guidance and mentorship throughout the development process, 
                  ensuring academic standards and industry best practices are maintained.
                </p>
              </div>
            </div>

            {/* Project Features */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="bg-white border border-gray-200 rounded-lg p-6 text-center hover:shadow-lg transition-shadow duration-200">
                <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center mx-auto mb-4">
                  <i className="bx bx-store-alt text-2xl text-green-600"></i>
                </div>
                <h6 className="font-semibold text-gray-800 mb-2">Marketplace</h6>
                <p className="text-gray-600 text-sm">Buy and sell items with secure transactions</p>
              </div>

              <div className="bg-white border border-gray-200 rounded-lg p-6 text-center hover:shadow-lg transition-shadow duration-200">
                <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center mx-auto mb-4">
                  <i className="bx bx-gavel text-2xl text-blue-600"></i>
                </div>
                <h6 className="font-semibold text-gray-800 mb-2">Auction System</h6>
                <p className="text-gray-600 text-sm">Advanced bidding system with real-time updates</p>
              </div>

              <div className="bg-white border border-gray-200 rounded-lg p-6 text-center hover:shadow-lg transition-shadow duration-200">
                <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center mx-auto mb-4">
                  <i className="bx bx-shield-alt text-2xl text-purple-600"></i>
                </div>
                <h6 className="font-semibold text-gray-800 mb-2">Secure Verification</h6>
                <p className="text-gray-600 text-sm">Seller verification for trusted transactions</p>
              </div>
            </div>

            {/* Back Button */}
            <div className="text-center pt-6">
              <Link
                to="/"
                className="inline-flex items-center gap-2 bg-green-600 text-white px-6 py-3 rounded-lg hover:bg-green-700 transition-colors duration-200 font-medium"
              >
                <i className="bx bx-home"></i>
                Back to Home
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default About;