import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import AuthNavbar from '../components/AuthNavbar';

const Help = () => {
  const [activeCategory, setActiveCategory] = useState('buying');

  const faqCategories = {
    buying: [
      {
        question: "How do I buy an item?",
        answer: "Browse categories, find items you like, contact sellers directly through the provided contact information, and arrange for payment and delivery."
      },
      {
        question: "Is it safe to buy on Jiji Clone?",
        answer: "Yes! We verify sellers and provide secure communication channels. Always meet in public places for transactions."
      },
      {
        question: "How do I participate in auctions?",
        answer: "You need to be registered and logged in. Browse auction items and place your bids before the auction ends."
      }
    ],
    selling: [
      {
        question: "How do I sell an item?",
        answer: "Click the 'SELL' button, complete seller verification, then post your items with clear photos and descriptions."
      },
      {
        question: "What are the selling fees?",
        answer: "Basic listings are free! We charge a 5% commission only on successful auction sales."
      },
      {
        question: "How long do listings stay active?",
        answer: "Regular listings stay active for 30 days. Auction listings run for the duration you set (1-14 days)."
      }
    ],
    auctions: [
      {
        question: "How do auctions work?",
        answer: "Sellers set starting prices, bid increments, and duration. Buyers place bids, and the highest bidder wins when time expires."
      },
      {
        question: "What is a reserve price?",
        answer: "A reserve price is the minimum amount the seller is willing to accept. If bids don't reach this price, the seller isn't obligated to sell."
      },
      {
        question: "Can I cancel a bid?",
        answer: "No, all bids are binding. Please bid carefully and only if you're serious about purchasing the item."
      }
    ]
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <AuthNavbar />
      
      <div className="max-w-4xl mx-auto py-8 px-4">
        <div className="bg-white rounded-lg shadow-md overflow-hidden">
          {/* Header */}
          <div className="bg-green-600 py-6 px-6">
            <h2 className="text-2xl font-bold text-white text-center">Help & Support</h2>
            <p className="text-green-100 text-center mt-2">Get help with buying, selling, and auctions</p>
          </div>

          <div className="p-6">
            {/* Quick Actions */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
              <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 text-center">
                <i className="bx bx-phone text-3xl text-blue-600 mb-2"></i>
                <h4 className="font-semibold text-blue-800">Contact Support</h4>
                <p className="text-blue-700 text-sm">+256 700 123 456</p>
              </div>
              
              <div className="bg-green-50 border border-green-200 rounded-lg p-4 text-center">
                <i className="bx bx-envelope text-3xl text-green-600 mb-2"></i>
                <h4 className="font-semibold text-green-800">Email Us</h4>
                <p className="text-green-700 text-sm">support@jijiclone.com</p>
              </div>
              
              <div className="bg-purple-50 border border-purple-200 rounded-lg p-4 text-center">
                <i className="bx bx-chat text-3xl text-purple-600 mb-2"></i>
                <h4 className="font-semibold text-purple-800">Live Chat</h4>
                <p className="text-purple-700 text-sm">Available 24/7</p>
              </div>
            </div>

            {/* FAQ Categories */}
            <div className="mb-8">
              <h3 className="text-xl font-semibold text-gray-800 mb-4">Frequently Asked Questions</h3>
              
              <div className="flex flex-wrap gap-2 mb-6">
                <button
                  onClick={() => setActiveCategory('buying')}
                  className={`px-4 py-2 rounded-lg font-medium transition-colors duration-200 ${
                    activeCategory === 'buying' 
                    ? 'bg-green-600 text-white' 
                    : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                  }`}
                >
                  Buying
                </button>
                <button
                  onClick={() => setActiveCategory('selling')}
                  className={`px-4 py-2 rounded-lg font-medium transition-colors duration-200 ${
                    activeCategory === 'selling' 
                    ? 'bg-green-600 text-white' 
                    : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                  }`}
                >
                  Selling
                </button>
                <button
                  onClick={() => setActiveCategory('auctions')}
                  className={`px-4 py-2 rounded-lg font-medium transition-colors duration-200 ${
                    activeCategory === 'auctions' 
                    ? 'bg-green-600 text-white' 
                    : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                  }`}
                >
                  Auctions
                </button>
              </div>

              {/* FAQ Items */}
              <div className="space-y-4">
                {faqCategories[activeCategory].map((faq, index) => (
                  <div key={index} className="border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow duration-200">
                    <h5 className="font-semibold text-gray-800 mb-2 flex items-center gap-2">
                      <i className="bx bx-help-circle text-green-600"></i>
                      {faq.question}
                    </h5>
                    <p className="text-gray-600 text-sm">{faq.answer}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* Safety Tips */}
            <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-6 mb-6">
              <h4 className="text-lg font-semibold text-yellow-800 mb-3 flex items-center gap-2">
                <i className="bx bx-shield-alt"></i>
                Safety Tips
              </h4>
              <ul className="text-yellow-700 space-y-2 text-sm">
                <li>• Always meet in public places for transactions</li>
                <li>• Inspect items thoroughly before payment</li>
                <li>• Never share your password or verification codes</li>
                <li>• Use secure payment methods</li>
                <li>• Report suspicious activity immediately</li>
              </ul>
            </div>

            {/* Back Button */}
            <div className="text-center pt-6 border-t border-gray-200">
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

export default Help;