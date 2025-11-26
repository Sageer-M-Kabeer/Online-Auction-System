import React, { useState, useEffect } from 'react';
import Trending from './Trending';

const Others = () => {
  const [auctions, setAuctions] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchAuctions = async () => {
      try {
        const token = localStorage.getItem('access');
        const response = await fetch('http://127.0.0.1:8000/api/auctions/auctions/', {
          headers: token ? { 'Authorization': `Bearer ${token}` } : {}
        });

        if (response.ok) {
          const data = await response.json();
          // Get only active auctions and limit to 8 for display
          const activeAuctions = data.filter(auction => auction.is_active).slice(0, 8);
          setAuctions(activeAuctions);
        }
      } catch (error) {
        console.error('Error fetching auctions:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchAuctions();
  }, []);

  if (loading) {
    return (
      <div className="others space-y-6 md:space-y-8">
        <div className="top-others flex flex-col sm:flex-row gap-4 md:gap-6">
          <div className="ads flex-1 bg-white rounded-lg shadow-md overflow-hidden">
            <div className="w-full h-32 sm:h-40 md:h-48 lg:h-56 bg-gray-200 animate-pulse"></div>
          </div>
          <div className="post flex-1 bg-white rounded-lg shadow-md overflow-hidden">
            <div className="w-full h-32 sm:h-40 md:h-48 lg:h-56 bg-gray-200 animate-pulse"></div>
          </div>
        </div>
        <div className="animate-pulse">
          <div className="h-8 bg-gray-300 rounded w-1/4 mb-4"></div>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {[...Array(4)].map((_, i) => (
              <div key={i} className="bg-gray-200 h-64 rounded-lg"></div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="others space-y-6 md:space-y-8">
      {/* Ads Section */}
      {/* <div className="top-others flex flex-col sm:flex-row gap-4 md:gap-6">
        <div className="ads flex-1 bg-white rounded-lg shadow-md overflow-hidden hover:shadow-lg transition-shadow duration-300">
          <img 
            src="./assets/how to buy.png" 
            alt="How to buy" 
            className="w-full h-32 sm:h-40 md:h-48 lg:h-56 object-cover hover:scale-105 transition-transform duration-300"
          />
        </div>
        <div className="post flex-1 bg-white rounded-lg shadow-md overflow-hidden hover:shadow-lg transition-shadow duration-300">
          <img 
            src="./assets/selling.png" 
            alt="Selling" 
            className="w-full h-32 sm:h-40 md:h-48 lg:h-56 object-cover hover:scale-105 transition-transform duration-300"
          />
        </div>
      </div> */}

      {/* Live Auctions Section */}
      {auctions.length > 0 && (
        <div className="live-auctions">
          <div className="flex justify-between items-center mb-4 md:mb-6">
            <h4 className="text-xl md:text-2xl lg:text-3xl font-bold text-gray-800">Live Auctions</h4>
            <a 
              href="/auctions"
              className="text-green-600 hover:text-green-700 font-medium text-sm md:text-base flex items-center gap-1"
            >
              View All
              <i className="bx bx-chevron-right"></i>
            </a>
          </div>
          
          <div className="grid grid-cols-1 xs:grid-cols-2 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-6">
            {auctions.map((auction) => (
              <a 
                key={auction.id}
                href={`/item/${auction.id}`}
                className="auction-card bg-white rounded-lg shadow-md overflow-hidden hover:shadow-lg transition-all duration-300 hover:-translate-y-1 block"
              >
                <div className="relative h-40 sm:h-48 md:h-52 lg:h-56 overflow-hidden">
                  {auction.primary_photo ? (
                    <img 
                      src={auction.primary_photo} 
                      alt={auction.title}
                      className="w-full h-full object-cover hover:scale-110 transition-transform duration-300"
                    />
                  ) : (
                    <div className="w-full h-full bg-gray-200 flex items-center justify-center">
                      <i className="bx bx-image text-4xl text-gray-400"></i>
                    </div>
                  )}
                  <div className="absolute top-2 left-2 bg-orange-500 text-white text-xs px-2 py-1 rounded">
                    Live
                  </div>
                </div>
                <div className="card-content p-3 md:p-4">
                  <h4 className="text-sm md:text-base lg:text-lg font-semibold text-gray-800 line-clamp-2 mb-2">
                    {auction.title}
                  </h4>
                  <p className="text-green-600 font-bold text-base md:text-lg lg:text-xl">
                    ₦ {parseFloat(auction.current_bid || auction.starting_price).toLocaleString()}
                  </p>
                  <div className="flex justify-between items-center mt-2 text-xs text-gray-500">
                    <span>{auction.total_bids || 0} bids</span>
                    <span>{auction.city_local_area}</span>
                  </div>
                </div>
              </a>
            ))}
          </div>
        </div>
      )}

      {/* Trending Section */}
      <Trending />
    </div>
  );
};

export default Others;