import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import Navbar from '../components/Navbar';

const SellerProfile = () => {
  const { id } = useParams();
  const [seller, setSeller] = useState(null);
  const [activeAuctions, setActiveAuctions] = useState([]);
  const [endedAuctions, setEndedAuctions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('active'); // active, ended, reviews

  // Mock sellers data
  const mockSellers = [
    {
      id: 'john-motors',
      name: 'John Motors',
      rating: 4.8,
      reviewCount: 127,
      verified: true,
      memberSince: 'January 2020',
      location: 'Kampala, Uganda',
      totalAuctions: 45,
      successRate: 98,
      responseRate: 95,
      description: 'Professional car dealer specializing in quality used vehicles. All our cars come with full service history and warranty options.',
      contact: {
        phone: '+256 700 123 456',
        email: 'john@motors.ug'
      },
      stats: {
        totalSales: 42,
        repeatCustomers: 35,
        averageRating: 4.8
      }
    },
    {
      id: 'auto-elite',
      name: 'Auto Elite',
      rating: 4.9,
      reviewCount: 89,
      verified: true,
      memberSince: 'March 2019',
      location: 'Entebbe, Uganda',
      totalAuctions: 32,
      successRate: 95,
      responseRate: 92,
      description: 'Premium vehicle importer with focus on luxury and low-mileage cars. We ensure all vehicles meet our strict quality standards.',
      contact: {
        phone: '+256 700 654 321',
        email: 'sales@autoelite.ug'
      },
      stats: {
        totalSales: 30,
        repeatCustomers: 28,
        averageRating: 4.9
      }
    },
    {
      id: 'tech-hub',
      name: 'Tech Hub Uganda',
      rating: 4.7,
      reviewCount: 234,
      verified: true,
      memberSince: 'August 2018',
      location: 'Kampala, Uganda',
      totalAuctions: 156,
      successRate: 96,
      responseRate: 98,
      description: 'Leading electronics retailer offering brand new gadgets with official warranties. Best prices guaranteed.',
      contact: {
        phone: '+256 700 789 012',
        email: 'info@techhub.ug'
      },
      stats: {
        totalSales: 148,
        repeatCustomers: 112,
        averageRating: 4.7
      }
    }
  ];

  // Mock auctions data
  const mockAuctions = [
    // Active auctions
    {
      id: 1,
      sellerId: 'john-motors',
      title: 'Toyota RAV4 2018 - Excellent Condition',
      currentBid: 18500000,
      startingPrice: 15000000,
      bidCount: 8,
      location: 'Kampala',
      endTime: '2024-02-20T18:00:00',
      image: './assets/images/car1.jpg',
      condition: 'used'
    },
    {
      id: 2,
      sellerId: 'john-motors',
      title: 'Honda Civic 2019 - Low Mileage',
      currentBid: 12500000,
      startingPrice: 11000000,
      bidCount: 5,
      location: 'Kampala',
      endTime: '2024-02-22T14:00:00',
      image: './assets/images/car3.jpg',
      condition: 'used'
    },
    {
      id: 3,
      sellerId: 'auto-elite',
      title: 'Honda CR-V 2020 - Low Mileage',
      currentBid: 22500000,
      startingPrice: 20000000,
      bidCount: 12,
      location: 'Entebbe',
      endTime: '2024-02-19T14:30:00',
      image: './assets/images/car2.jpg',
      condition: 'used'
    },
    // Ended auctions
    {
      id: 4,
      sellerId: 'john-motors',
      title: 'Toyota Corolla 2017',
      currentBid: 9800000,
      startingPrice: 8500000,
      bidCount: 7,
      location: 'Kampala',
      endTime: '2024-02-10T12:00:00',
      image: './assets/images/car4.jpg',
      condition: 'used',
      status: 'ended',
      winner: 'Mike T.'
    },
    {
      id: 5,
      sellerId: 'john-motors',
      title: 'Mazda CX-5 2019',
      currentBid: 16800000,
      startingPrice: 14500000,
      bidCount: 9,
      location: 'Kampala',
      endTime: '2024-02-08T16:00:00',
      image: './assets/images/car5.jpg',
      condition: 'used',
      status: 'ended',
      winner: 'Sarah K.'
    }
  ];

  // Mock reviews data
  const mockReviews = [
    {
      id: 1,
      buyer: 'Mike T.',
      rating: 5,
      comment: 'Excellent seller! The car was exactly as described and delivery was prompt. Highly recommended!',
      date: '2024-02-15',
      item: 'Toyota RAV4 2018'
    },
    {
      id: 2,
      buyer: 'Sarah K.',
      rating: 4,
      comment: 'Good communication throughout the auction process. Vehicle was in good condition as advertised.',
      date: '2024-02-10',
      item: 'Honda Civic 2019'
    },
    {
      id: 3,
      buyer: 'David L.',
      rating: 5,
      comment: 'Professional and trustworthy seller. The transaction was smooth and the car exceeded expectations.',
      date: '2024-02-05',
      item: 'Toyota Corolla 2017'
    },
    {
      id: 4,
      buyer: 'Grace M.',
      rating: 5,
      comment: 'Outstanding service! Seller was very responsive and the vehicle was perfectly maintained.',
      date: '2024-01-28',
      item: 'Mazda CX-5 2019'
    }
  ];

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      const foundSeller = mockSellers.find(s => s.id === id);
      if (foundSeller) {
        setSeller(foundSeller);
        
        // Filter auctions by seller and status
        const sellerActiveAuctions = mockAuctions.filter(
          auction => auction.sellerId === id && !auction.status
        );
        const sellerEndedAuctions = mockAuctions.filter(
          auction => auction.sellerId === id && auction.status === 'ended'
        );
        
        setActiveAuctions(sellerActiveAuctions);
        setEndedAuctions(sellerEndedAuctions);
      }
      setLoading(false);
    };

    fetchData();
  }, [id]);

  const getTimeRemaining = (endTime) => {
    const now = new Date();
    const end = new Date(endTime);
    const diff = end - now;
    
    if (diff <= 0) return { ended: true, text: 'Ended' };
    
    const days = Math.floor(diff / (1000 * 60 * 60 * 24));
    const hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
    
    if (days > 0) return { ended: false, text: `${days}d ${hours}h` };
    if (hours > 0) return { ended: false, text: `${hours}h` };
    
    const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
    return { ended: false, text: `${minutes}m` };
  };

  const getRatingColor = (rating) => {
    if (rating >= 4.5) return 'text-green-600';
    if (rating >= 4.0) return 'text-yellow-600';
    if (rating >= 3.0) return 'text-orange-600';
    return 'text-red-600';
  };

  const getRatingText = (rating) => {
    if (rating >= 4.5) return 'Excellent';
    if (rating >= 4.0) return 'Very Good';
    if (rating >= 3.0) return 'Good';
    return 'Fair';
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Navbar />
        <div className="max-w-7xl mx-auto py-8 px-4">
          <div className="animate-pulse">
            <div className="h-8 bg-gray-300 rounded w-1/4 mb-8"></div>
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
              <div className="lg:col-span-2 space-y-4">
                <div className="h-48 bg-gray-300 rounded"></div>
              </div>
              <div className="space-y-4">
                <div className="h-32 bg-gray-300 rounded"></div>
                <div className="h-32 bg-gray-300 rounded"></div>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (!seller) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Navbar />
        <div className="max-w-7xl mx-auto py-8 px-4">
          <div className="text-center py-12">
            <i className="bx bx-user-x text-6xl text-gray-400 mb-4"></i>
            <h2 className="text-2xl font-bold text-gray-800 mb-2">Seller Not Found</h2>
            <p className="text-gray-600 mb-6">The seller profile you're looking for doesn't exist.</p>
            <Link to="/" className="bg-green-600 text-white px-6 py-3 rounded-lg hover:bg-green-700 transition-colors duration-200">
              Back to Home
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      
      <div className="max-w-7xl mx-auto py-8 px-4">
        {/* Breadcrumb */}
        <nav className="flex text-sm text-gray-500 mb-6">
          <Link to="/" className="hover:text-green-600">Home</Link>
          <span className="mx-2">/</span>
          <span className="text-gray-800 font-medium">Seller Profile</span>
        </nav>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mb-8">
          {/* Seller Information */}
          <div className="lg:col-span-2">
            <div className="bg-white rounded-lg shadow-md p-6">
              <div className="flex flex-col md:flex-row gap-6">
                {/* Seller Avatar */}
                <div className="flex-shrink-0">
                  <div className="w-24 h-24 bg-green-100 rounded-full flex items-center justify-center border-4 border-green-200">
                    <i className="bx bx-store-alt text-3xl text-green-600"></i>
                  </div>
                </div>

                {/* Seller Details */}
                <div className="flex-1">
                  <div className="flex flex-col md:flex-row md:items-center justify-between mb-4">
                    <div>
                      <h1 className="text-2xl font-bold text-gray-800 mb-1">{seller.name}</h1>
                      <div className="flex items-center gap-2 mb-2">
                        <div className={`flex items-center gap-1 ${getRatingColor(seller.rating)}`}>
                          <i className="bx bxs-star"></i>
                          <span className="font-semibold">{seller.rating}</span>
                          <span className="text-gray-600">({seller.reviewCount} reviews)</span>
                        </div>
                        {seller.verified && (
                          <span className="bg-green-100 text-green-800 px-2 py-1 rounded-full text-xs font-bold">
                            <i className="bx bx-check-shield mr-1"></i>
                            Verified Seller
                          </span>
                        )}
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="text-lg font-bold text-green-600">{getRatingText(seller.rating)}</div>
                      <div className="text-sm text-gray-600">Seller Rating</div>
                    </div>
                  </div>

                  <p className="text-gray-700 mb-4">{seller.description}</p>

                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                    <div>
                      <div className="text-gray-600">Member Since</div>
                      <div className="font-semibold">{seller.memberSince}</div>
                    </div>
                    <div>
                      <div className="text-gray-600">Location</div>
                      <div className="font-semibold">{seller.location}</div>
                    </div>
                    <div>
                      <div className="text-gray-600">Response Rate</div>
                      <div className="font-semibold text-green-600">{seller.responseRate}%</div>
                    </div>
                    <div>
                      <div className="text-gray-600">Success Rate</div>
                      <div className="font-semibold text-green-600">{seller.successRate}%</div>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Seller Stats */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-6">
              <div className="bg-white rounded-lg shadow-sm p-4 text-center border border-gray-200">
                <div className="text-2xl font-bold text-green-600">{seller.totalAuctions}</div>
                <div className="text-sm text-gray-600">Total Auctions</div>
              </div>
              <div className="bg-white rounded-lg shadow-sm p-4 text-center border border-gray-200">
                <div className="text-2xl font-bold text-blue-600">{seller.stats.totalSales}</div>
                <div className="text-sm text-gray-600">Successful Sales</div>
              </div>
              <div className="bg-white rounded-lg shadow-sm p-4 text-center border border-gray-200">
                <div className="text-2xl font-bold text-purple-600">{seller.stats.repeatCustomers}</div>
                <div className="text-sm text-gray-600">Repeat Customers</div>
              </div>
              <div className="bg-white rounded-lg shadow-sm p-4 text-center border border-gray-200">
                <div className="text-2xl font-bold text-yellow-600">{seller.stats.averageRating}</div>
                <div className="text-sm text-gray-600">Avg. Rating</div>
              </div>
            </div>
          </div>

          {/* Quick Actions & Info */}
          <div className="space-y-6">
            {/* Trust Indicators */}
            <div className="bg-white rounded-lg shadow-md p-6">
              <h3 className="text-lg font-semibold text-gray-800 mb-4">Trust & Safety</h3>
              <div className="space-y-3">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-green-100 rounded-lg flex items-center justify-center">
                    <i className="bx bx-check-shield text-green-600"></i>
                  </div>
                  <div>
                    <div className="font-medium text-gray-800">Verified Seller</div>
                    <div className="text-sm text-gray-600">Identity confirmed</div>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
                    <i className="bx bx-time text-blue-600"></i>
                  </div>
                  <div>
                    <div className="font-medium text-gray-800">Fast Response</div>
                    <div className="text-sm text-gray-600">{seller.responseRate}% response rate</div>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-purple-100 rounded-lg flex items-center justify-center">
                    <i className="bx bx-trophy text-purple-600"></i>
                  </div>
                  <div>
                    <div className="font-medium text-gray-800">High Success Rate</div>
                    <div className="text-sm text-gray-600">{seller.successRate}% auctions successful</div>
                  </div>
                </div>
              </div>
            </div>

            {/* Report Seller */}
            <button className="w-full bg-gray-200 text-gray-700 py-3 px-4 rounded-lg hover:bg-gray-300 transition-colors duration-200 font-medium flex items-center justify-center gap-2">
              <i className="bx bx-flag"></i>
              Report This Seller
            </button>
          </div>
        </div>

        {/* Tabs */}
        <div className="bg-white rounded-lg shadow-md p-4 mb-6">
          <div className="flex flex-wrap gap-2">
            <button
              onClick={() => setActiveTab('active')}
              className={`px-4 py-2 rounded-lg font-medium transition-colors duration-200 flex items-center gap-2 ${
                activeTab === 'active' 
                ? 'bg-green-600 text-white' 
                : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
              }`}
            >
              <i className="bx bx-time"></i>
              Active Auctions ({activeAuctions.length})
            </button>
            <button
              onClick={() => setActiveTab('ended')}
              className={`px-4 py-2 rounded-lg font-medium transition-colors duration-200 flex items-center gap-2 ${
                activeTab === 'ended' 
                ? 'bg-gray-600 text-white' 
                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              <i className="bx bx-check-circle"></i>
              Ended Auctions ({endedAuctions.length})
            </button>
            <button
              onClick={() => setActiveTab('reviews')}
              className={`px-4 py-2 rounded-lg font-medium transition-colors duration-200 flex items-center gap-2 ${
                activeTab === 'reviews' 
                ? 'bg-blue-600 text-white' 
                : 'bg-blue-100 text-blue-700 hover:bg-blue-200'
              }`}
            >
              <i className="bx bx-star"></i>
              Reviews ({mockReviews.length})
            </button>
          </div>
        </div>

        {/* Tab Content */}
        {activeTab === 'active' && (
          <div>
            <h3 className="text-2xl font-bold text-gray-800 mb-6">Active Auctions</h3>
            {activeAuctions.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {activeAuctions.map(auction => (
                  <Link
                    key={auction.id}
                    to={`/item/${auction.id}`}
                    className="bg-white rounded-lg shadow-md overflow-hidden hover:shadow-lg transition-shadow duration-200 group"
                  >
                    <div className="relative">
                      <div className="h-48 bg-gray-200 flex items-center justify-center">
                        <i className="bx bx-image text-4xl text-gray-400"></i>
                      </div>
                      
                      {/* Time Left Badge */}
                      <div className="absolute top-2 left-2 bg-orange-500 text-white px-2 py-1 rounded text-xs font-bold">
                        <i className="bx bx-time mr-1"></i>
                        {getTimeRemaining(auction.endTime).text}
                      </div>
                      
                      {/* Bid Count Badge */}
                      <div className="absolute bottom-2 left-2 bg-black bg-opacity-70 text-white px-2 py-1 rounded text-xs">
                        <i className="bx bx-gavel mr-1"></i>
                        {auction.bidCount} bids
                      </div>
                    </div>
                    
                    <div className="p-4">
                      <h3 className="font-semibold text-gray-800 group-hover:text-green-600 transition-colors duration-200 line-clamp-2 mb-3">
                        {auction.title}
                      </h3>
                      
                      <div className="mb-3">
                        <div className="text-sm text-gray-600 mb-1">Current Bid</div>
                        <div className="text-xl font-bold text-green-600">
                          N {auction.currentBid.toLocaleString()}
                        </div>
                      </div>

                      <div className="flex justify-between items-center text-sm text-gray-500">
                        <span>Starting Price:</span>
                        <span>N {auction.startingPrice.toLocaleString()}</span>
                      </div>
                    </div>
                  </Link>
                ))}
              </div>
            ) : (
              <div className="text-center py-12 bg-white rounded-lg shadow-md">
                <i className="bx bx-time text-6xl text-gray-400 mb-4"></i>
                <h3 className="text-xl font-semibold text-gray-800 mb-2">No Active Auctions</h3>
                <p className="text-gray-600">This seller doesn't have any active auctions at the moment.</p>
              </div>
            )}
          </div>
        )}

        {activeTab === 'ended' && (
          <div>
            <h3 className="text-2xl font-bold text-gray-800 mb-6">Ended Auctions</h3>
            {endedAuctions.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {endedAuctions.map(auction => (
                  <div key={auction.id} className="bg-white rounded-lg shadow-md overflow-hidden">
                    <div className="relative">
                      <div className="h-48 bg-gray-200 flex items-center justify-center">
                        <i className="bx bx-image text-4xl text-gray-400"></i>
                      </div>
                      
                      <div className="absolute top-2 left-2 bg-gray-500 text-white px-2 py-1 rounded text-xs font-bold">
                        Ended
                      </div>
                    </div>
                    
                    <div className="p-4">
                      <h3 className="font-semibold text-gray-800 line-clamp-2 mb-3">
                        {auction.title}
                      </h3>
                      
                      <div className="mb-3">
                        <div className="text-sm text-gray-600 mb-1">Final Price</div>
                        <div className="text-xl font-bold text-green-600">
                          N {auction.currentBid.toLocaleString()}
                        </div>
                      </div>

                      <div className="text-sm text-gray-600 mb-2">
                        Winner: <span className="font-semibold">{auction.winner}</span>
                      </div>

                      <div className="flex justify-between items-center text-sm text-gray-500">
                        <span>Total Bids:</span>
                        <span>{auction.bidCount}</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-12 bg-white rounded-lg shadow-md">
                <i className="bx bx-check-circle text-6xl text-gray-400 mb-4"></i>
                <h3 className="text-xl font-semibold text-gray-800 mb-2">No Ended Auctions</h3>
                <p className="text-gray-600">No completed auctions to display.</p>
              </div>
            )}
          </div>
        )}

        {activeTab === 'reviews' && (
          <div>
            <h3 className="text-2xl font-bold text-gray-800 mb-6">Customer Reviews</h3>
            <div className="bg-white rounded-lg shadow-md p-6">
              {mockReviews.length > 0 ? (
                <div className="space-y-6">
                  {mockReviews.map(review => (
                    <div key={review.id} className="border-b border-gray-200 pb-6 last:border-b-0 last:pb-0">
                      <div className="flex justify-between items-start mb-3">
                        <div>
                          <div className="font-semibold text-gray-800">{review.buyer}</div>
                          <div className="text-sm text-gray-600">{review.item}</div>
                        </div>
                        <div className="text-sm text-gray-500">{review.date}</div>
                      </div>
                      
                      <div className="flex items-center gap-2 mb-3">
                        <div className="flex items-center gap-1">
                          {[...Array(5)].map((_, i) => (
                            <i 
                              key={i} 
                              className={`bx ${i < review.rating ? 'bxs-star text-yellow-500' : 'bx-star text-gray-300'}`}
                            ></i>
                          ))}
                        </div>
                        <span className="text-sm text-gray-600">Rating: {review.rating}/5</span>
                      </div>
                      
                      <p className="text-gray-700">{review.comment}</p>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-8">
                  <i className="bx bx-star text-6xl text-gray-400 mb-4"></i>
                  <h3 className="text-xl font-semibold text-gray-800 mb-2">No Reviews Yet</h3>
                  <p className="text-gray-600">This seller hasn't received any reviews yet.</p>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default SellerProfile;