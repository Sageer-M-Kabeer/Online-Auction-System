import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import Navbar from '../components/Navbar';

const SavedItems = () => {
  const [savedItems, setSavedItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('active'); // active, ended, watching

  // Mock saved items data
  const mockSavedItems = [
    {
      id: 1,
      category: 'vehicles',
      title: 'Toyota RAV4 2018 - Excellent Condition',
      currentBid: 18500000,
      startingPrice: 15000000,
      bidCount: 8,
      location: 'Kampala',
      endTime: '2024-02-20T18:00:00',
      image: './assets/images/car1.jpg',
      condition: 'used',
      savedAt: '2024-02-15T10:30:00',
      status: 'active',
      myBid: 18000000
    },
    {
      id: 2,
      category: 'mobile',
      title: 'iPhone 13 Pro Max 256GB - Brand New',
      currentBid: 2800000,
      startingPrice: 2500000,
      bidCount: 15,
      location: 'Kampala',
      endTime: '2024-02-18T20:00:00',
      image: './assets/images/phone1.jpg',
      condition: 'new',
      savedAt: '2024-02-14T14:20:00',
      status: 'active',
      myBid: null
    },
    {
      id: 3,
      category: 'electronics',
      title: 'MacBook Pro 2023 M2 Chip',
      currentBid: 3800000,
      startingPrice: 3500000,
      bidCount: 9,
      location: 'Kampala',
      endTime: '2024-02-21T16:45:00',
      image: './assets/images/laptop1.jpg',
      condition: 'new',
      savedAt: '2024-02-13T09:15:00',
      status: 'active',
      myBid: 3700000
    },
    {
      id: 4,
      category: 'vehicles',
      title: 'Honda Civic 2019 - Low Mileage',
      currentBid: 16500000,
      startingPrice: 14000000,
      bidCount: 6,
      location: 'Entebbe',
      endTime: '2024-02-10T12:00:00',
      image: './assets/images/car3.jpg',
      condition: 'used',
      savedAt: '2024-02-08T11:45:00',
      status: 'ended',
      winner: 'Sarah K.',
      finalPrice: 16800000
    },
    {
      id: 5,
      category: 'fashion',
      title: 'Designer Handbag - Authentic',
      currentBid: 450000,
      startingPrice: 300000,
      bidCount: 12,
      location: 'Kampala',
      endTime: '2024-02-09T15:30:00',
      image: './assets/images/bag1.jpg',
      condition: 'new',
      savedAt: '2024-02-07T16:20:00',
      status: 'ended',
      winner: 'You',
      finalPrice: 480000
    },
    {
      id: 6,
      category: 'electronics',
      title: 'Sony 55" 4K Smart TV',
      currentBid: 950000,
      startingPrice: 800000,
      bidCount: 4,
      location: 'Mbarara',
      endTime: '2024-02-25T12:00:00',
      image: './assets/images/tv1.jpg',
      condition: 'used',
      savedAt: '2024-02-12T13:10:00',
      status: 'watching',
      myBid: null
    }
  ];

  useEffect(() => {
    // Simulate API call
    const fetchSavedItems = async () => {
      setLoading(true);
      await new Promise(resolve => setTimeout(resolve, 1000));
      setSavedItems(mockSavedItems);
      setLoading(false);
    };

    fetchSavedItems();
  }, []);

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

  const removeSavedItem = (itemId) => {
    setSavedItems(prev => prev.filter(item => item.id !== itemId));
  };

  const getFilteredItems = () => {
    switch (activeTab) {
      case 'active':
        return savedItems.filter(item => item.status === 'active');
      case 'ended':
        return savedItems.filter(item => item.status === 'ended');
      case 'watching':
        return savedItems.filter(item => item.status === 'watching');
      default:
        return savedItems;
    }
  };

  const getStatusBadge = (item) => {
    switch (item.status) {
      case 'active':
        const timeRemaining = getTimeRemaining(item.endTime);
        return (
          <span className={`px-2 py-1 rounded text-xs font-bold ${
            timeRemaining.ended ? 'bg-red-500 text-white' : 'bg-orange-500 text-white'
          }`}>
            <i className="bx bx-time mr-1"></i>
            {timeRemaining.text}
          </span>
        );
      case 'ended':
        return (
          <span className="bg-gray-500 text-white px-2 py-1 rounded text-xs font-bold">
            Ended
          </span>
        );
      case 'watching':
        return (
          <span className="bg-blue-500 text-white px-2 py-1 rounded text-xs font-bold">
            Watching
          </span>
        );
      default:
        return null;
    }
  };

  const getStats = () => {
    const activeItems = savedItems.filter(item => item.status === 'active').length;
    const endedItems = savedItems.filter(item => item.status === 'ended').length;
    const watchingItems = savedItems.filter(item => item.status === 'watching').length;
    const wonItems = savedItems.filter(item => item.winner === 'You').length;

    return { activeItems, endedItems, watchingItems, wonItems };
  };

  const stats = getStats();
  const filteredItems = getFilteredItems();

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Navbar />
        <div className="max-w-7xl mx-auto py-8 px-4">
          <div className="animate-pulse">
            <div className="h-8 bg-gray-300 rounded w-1/4 mb-8"></div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {[...Array(6)].map((_, i) => (
                <div key={i} className="bg-white rounded-lg shadow-md p-4">
                  <div className="h-48 bg-gray-300 rounded mb-4"></div>
                  <div className="h-4 bg-gray-300 rounded mb-2"></div>
                  <div className="h-4 bg-gray-300 rounded w-3/4"></div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      
      <div className="max-w-7xl mx-auto py-8 px-4">
        {/* Header */}
        <div className="bg-white rounded-lg shadow-md p-6 mb-6">
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
            <div>
              <h1 className="text-3xl font-bold text-gray-800 mb-2">Saved Items</h1>
              <p className="text-gray-600">Track your favorite auctions and bidding activity</p>
            </div>
            <div className="flex items-center gap-2 text-sm text-gray-500">
              <i className="bx bx-bookmark text-green-600"></i>
              <span>{savedItems.length} saved items</span>
            </div>
          </div>
        </div>

        {/* Stats Overview */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
          <div className="bg-white rounded-lg shadow-sm p-4 text-center border border-gray-200">
            <div className="text-2xl font-bold text-green-600">{stats.activeItems}</div>
            <div className="text-sm text-gray-600">Active Auctions</div>
          </div>
          <div className="bg-white rounded-lg shadow-sm p-4 text-center border border-gray-200">
            <div className="text-2xl font-bold text-blue-600">{stats.watchingItems}</div>
            <div className="text-sm text-gray-600">Watching</div>
          </div>
          <div className="bg-white rounded-lg shadow-sm p-4 text-center border border-gray-200">
            <div className="text-2xl font-bold text-gray-600">{stats.endedItems}</div>
            <div className="text-sm text-gray-600">Ended</div>
          </div>
          <div className="bg-white rounded-lg shadow-sm p-4 text-center border border-gray-200">
            <div className="text-2xl font-bold text-orange-600">{stats.wonItems}</div>
            <div className="text-sm text-gray-600">Won</div>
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
              Active ({stats.activeItems})
            </button>
            <button
              onClick={() => setActiveTab('watching')}
              className={`px-4 py-2 rounded-lg font-medium transition-colors duration-200 flex items-center gap-2 ${
                activeTab === 'watching' 
                ? 'bg-blue-600 text-white' 
                : 'bg-blue-100 text-blue-700 hover:bg-blue-200'
              }`}
            >
              <i className="bx bx-show"></i>
              Watching ({stats.watchingItems})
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
              Ended ({stats.endedItems})
            </button>
          </div>
        </div>

        {/* Saved Items Grid */}
        {filteredItems.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredItems.map(item => (
              <div key={item.id} className="bg-white rounded-lg shadow-md overflow-hidden hover:shadow-lg transition-shadow duration-200 group">
                <div className="relative">
                  <div className="h-48 bg-gray-200 flex items-center justify-center">
                    <i className="bx bx-image text-4xl text-gray-400"></i>
                  </div>
                  
                  {/* Status Badge */}
                  <div className="absolute top-2 left-2">
                    {getStatusBadge(item)}
                  </div>

                  {/* Remove Button */}
                  <button
                    onClick={() => removeSavedItem(item.id)}
                    className="absolute top-2 right-2 bg-white bg-opacity-90 hover:bg-red-500 hover:text-white text-gray-600 w-8 h-8 rounded-full flex items-center justify-center transition-colors duration-200"
                    title="Remove from saved"
                  >
                    <i className="bx bx-trash text-sm"></i>
                  </button>

                  {/* Bid Count */}
                  <div className="absolute bottom-2 left-2 bg-black bg-opacity-70 text-white px-2 py-1 rounded text-xs">
                    <i className="bx bx-gavel mr-1"></i>
                    {item.bidCount} bids
                  </div>

                  {/* My Bid Indicator */}
                  {item.myBid && (
                    <div className="absolute bottom-2 right-2 bg-green-500 text-white px-2 py-1 rounded text-xs font-bold">
                      Your Bid
                    </div>
                  )}
                </div>
                
                <div className="p-4">
                  <Link to={`/item/${item.id}`}>
                    <h3 className="font-semibold text-gray-800 group-hover:text-green-600 transition-colors duration-200 line-clamp-2 mb-3">
                      {item.title}
                    </h3>
                  </Link>
                  
                  {/* Current Bid */}
                  <div className="mb-3">
                    <div className="text-sm text-gray-600 mb-1">
                      {item.status === 'ended' ? 'Final Price' : 'Current Bid'}
                    </div>
                    <div className="text-xl font-bold text-green-600">
                      N {item.currentBid.toLocaleString()}
                    </div>
                  </div>

                  {/* Starting Price */}
                  <div className="flex justify-between items-center text-sm text-gray-500 mb-3">
                    <span>Starting Price:</span>
                    <span>N {item.startingPrice.toLocaleString()}</span>
                  </div>

                  {/* Additional Info based on status */}
                  {item.status === 'ended' && item.winner && (
                    <div className={`text-sm font-semibold mb-2 ${
                      item.winner === 'You' ? 'text-green-600' : 'text-red-600'
                    }`}>
                      {item.winner === 'You' ? '🎉 You won this auction!' : `Winner: ${item.winner}`}
                    </div>
                  )}

                  {item.myBid && (
                    <div className="text-sm text-blue-600 mb-2">
                      Your bid: N {item.myBid.toLocaleString()}
                    </div>
                  )}
                  
                  {/* Location and Saved Date */}
                  <div className="flex justify-between items-center text-sm text-gray-500 border-t pt-3">
                    <span className="flex items-center gap-1">
                      <i className="bx bx-map"></i>
                      {item.location}
                    </span>
                    <span className="text-xs">
                      Saved {new Date(item.savedAt).toLocaleDateString()}
                    </span>
                  </div>

                  {/* Action Buttons */}
                  <div className="flex gap-2 mt-4">
                    {item.status === 'active' ? (
                      <>
                        <Link
                          to={`/item/${item.id}`}
                          className="flex-1 bg-green-600 text-white py-2 px-3 rounded text-center text-sm font-medium hover:bg-green-700 transition-colors duration-200"
                        >
                          Place Bid
                        </Link>
                        <button className="bg-gray-200 text-gray-700 py-2 px-3 rounded text-sm font-medium hover:bg-gray-300 transition-colors duration-200">
                          <i className="bx bx-bell"></i>
                        </button>
                      </>
                    ) : item.status === 'ended' && item.winner === 'You' ? (
                      <button className="flex-1 bg-orange-500 text-white py-2 px-3 rounded text-center text-sm font-medium hover:bg-orange-600 transition-colors duration-200">
                        Complete Purchase
                      </button>
                    ) : (
                      <Link
                        to={`/item/${item.id}`}
                        className="flex-1 bg-blue-600 text-white py-2 px-3 rounded text-center text-sm font-medium hover:bg-blue-700 transition-colors duration-200"
                      >
                        View Details
                      </Link>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-12 bg-white rounded-lg shadow-md">
            <div className="w-24 h-24 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <i className="bx bx-bookmark text-4xl text-gray-400"></i>
            </div>
            <h3 className="text-xl font-semibold text-gray-800 mb-2">
              {activeTab === 'active' && 'No Active Saved Auctions'}
              {activeTab === 'ended' && 'No Ended Auctions'}
              {activeTab === 'watching' && 'No Watched Items'}
            </h3>
            <p className="text-gray-600 mb-6">
              {activeTab === 'active' && 'Save active auctions to track them here'}
              {activeTab === 'ended' && 'Auctions you save will appear here when they end'}
              {activeTab === 'watching' && 'Mark items as watching to track them without bidding'}
            </p>
            <Link
              to="/"
              className="bg-green-600 text-white px-6 py-3 rounded-lg hover:bg-green-700 transition-colors duration-200 inline-flex items-center gap-2"
            >
              <i className="bx bx-search"></i>
              Browse Auctions
            </Link>
          </div>
        )}

        {/* Quick Tips */}
        {savedItems.length > 0 && (
          <div className="mt-8 bg-blue-50 border border-blue-200 rounded-lg p-6">
            <h4 className="text-lg font-semibold text-blue-800 mb-3 flex items-center gap-2">
              <i className="bx bx-info-circle"></i>
              Managing Your Saved Items
            </h4>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm text-blue-700">
              <div className="flex items-start gap-2">
                <i className="bx bx-bell text-blue-600 mt-1"></i>
                <div>
                  <strong>Set Reminders</strong>
                  <p>Get notified when auctions are about to end</p>
                </div>
              </div>
              <div className="flex items-start gap-2">
                <i className="bx bx-gavel text-blue-600 mt-1"></i>
                <div>
                  <strong>Track Your Bids</strong>
                  <p>Monitor auctions where you've placed bids</p>
                </div>
              </div>
              <div className="flex items-start gap-2">
                <i className="bx bx-time text-blue-600 mt-1"></i>
                <div>
                  <strong>Watch Items</strong>
                  <p>Save items to watch without bidding immediately</p>
                </div>
              </div>
              <div className="flex items-start gap-2">
                <i className="bx bx-trash text-blue-600 mt-1"></i>
                <div>
                  <strong>Clean Up</strong>
                  <p>Remove ended auctions to keep your list organized</p>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default SavedItems;