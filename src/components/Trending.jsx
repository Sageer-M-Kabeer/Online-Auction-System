import React, { useState, useEffect } from 'react';

const Trending = () => {
  const [recommendedItems, setRecommendedItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [visibleItems, setVisibleItems] = useState(4);
  const [userLocation, setUserLocation] = useState('Yobe');

  useEffect(() => {
    const fetchRecommendedItems = async () => {
      try {
        const token = localStorage.getItem('access');
        
        // Use Yobe as the fixed location
        const location = 'Yobe';
        setUserLocation(location);
        
        // Use the enhanced recommendations endpoint
        const response = await fetch(`http://127.0.0.1:8000/api/recommendations/items/enhanced/?location=${location}&limit=20`, {
          headers: token ? { 'Authorization': `Bearer ${token}` } : {}
        });

        if (response.ok) {
          const data = await response.json();
          if (data.success) {
            setRecommendedItems(data.items || []);
          } else {
            // Fallback to basic recommendations
            await fetchBasicRecommendations(location);
          }
        } else {
          // Fallback: Fetch basic recommendations if enhanced endpoint fails
          await fetchBasicRecommendations(location);
        }
      } catch (error) {
        console.error('Error fetching enhanced recommendations:', error);
        // Fallback to basic recommendations
        await fetchBasicRecommendations('Yobe');
      } finally {
        setLoading(false);
      }
    };

    const fetchBasicRecommendations = async (location) => {
      try {
        const token = localStorage.getItem('access');
        const response = await fetch(`http://127.0.0.1:8000/api/recommendations/items/recommended/?location=${location}&limit=20`, {
          headers: token ? { 'Authorization': `Bearer ${token}` } : {}
        });

        if (response.ok) {
          const data = await response.json();
          setRecommendedItems(data.items || []);
        } else {
          // Final fallback: Fetch active auctions
          await fetchActiveAuctions();
        }
      } catch (error) {
        console.error('Error fetching basic recommendations:', error);
        await fetchActiveAuctions();
      }
    };

    const fetchActiveAuctions = async () => {
      try {
        const token = localStorage.getItem('access');
        const response = await fetch('http://127.0.0.1:8000/api/auctions/auctions/', {
          headers: token ? { 'Authorization': `Bearer ${token}` } : {}
        });

        if (response.ok) {
          const data = await response.json();
          // Convert to recommended items format
          const items = data.results ? data.results.map(auction => ({
            id: auction.id,
            title: auction.title,
            current_bid: auction.current_bid || auction.starting_price,
            seller_name: auction.seller_name || `${auction.seller?.first_name} ${auction.seller?.last_name}` || 'Unknown Seller',
            seller_rating: auction.seller?.profile?.seller_rating || 3.5,
            is_seller_verified: auction.seller?.profile?.is_seller_verified || false,
            location: `${auction.city_local_area}, ${auction.state_region}`,
            image_url: auction.photos?.[0] || auction.primary_photo || './assets/images/default-item.jpg',
            total_bids: auction.bid_count || auction.total_bids || 0,
            is_risky: !auction.seller?.profile?.is_seller_verified || (auction.seller?.profile?.seller_rating < 3.0),
            recommendation_reasons: ['Active auction'],
            risk_flags: !auction.seller?.profile?.is_seller_verified ? ['Seller not verified'] : 
                       (auction.seller?.profile?.seller_rating < 3.0 ? ['Low seller rating'] : [])
          })) : [];
          setRecommendedItems(items.slice(0, 8));
        }
      } catch (error) {
        console.error('Error fetching active auctions:', error);
        // Set empty array as final fallback
        setRecommendedItems([]);
      }
    };

    fetchRecommendedItems();
  }, []);

  const loadMore = () => {
    setVisibleItems(prev => prev + 4);
  };

  const displayedItems = recommendedItems.slice(0, visibleItems);

  const getRiskLevel = (item) => {
    if (!item.is_risky) return 'low';
    if (item.seller_rating < 3.0 || item.risk_flags?.some(flag => flag.includes('High Risk'))) return 'high';
    if (item.seller_rating < 4.0 || item.risk_flags?.some(flag => flag.includes('Low seller rating'))) return 'medium';
    return 'low';
  };

  const getRiskBadge = (item) => {
    const riskLevel = getRiskLevel(item);
    const riskConfig = {
      high: { color: 'bg-red-500', text: 'High Risk', border: 'border-l-red-500' },
      medium: { color: 'bg-yellow-500', text: 'Medium Risk', border: 'border-l-yellow-500' },
      low: { color: 'bg-green-500', text: 'Low Risk', border: 'border-l-green-500' }
    };
    return riskConfig[riskLevel];
  };

  const formatPrice = (price) => {
    if (!price) return '₦0';
    return `₦${parseFloat(price).toLocaleString()}`;
  };

  const getSellerInitials = (sellerName) => {
    if (!sellerName) return 'US';
    return sellerName.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2);
  };

  if (loading) {
    return (
      <div className="trending">
        <div className="flex justify-between items-center mb-4 md:mb-6">
          <div>
            <h4 className="text-xl md:text-2xl lg:text-3xl font-bold text-gray-800">Smart Recommendations</h4>
            <p className="text-gray-600 text-sm mt-1">
              Analyzing seller reputation and item quality for {userLocation}...
            </p>
          </div>
        </div>
        <div className="grid grid-cols-1 xs:grid-cols-2 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-6">
          {[...Array(8)].map((_, index) => (
            <div key={index} className="animate-pulse bg-white rounded-lg shadow-md overflow-hidden">
              <div className="bg-gray-200 h-48 rounded-lg"></div>
              <div className="p-4">
                <div className="h-4 bg-gray-200 rounded mb-2"></div>
                <div className="h-3 bg-gray-200 rounded w-3/4 mb-3"></div>
                <div className="flex justify-between">
                  <div className="h-4 bg-gray-200 rounded w-1/3"></div>
                  <div className="h-4 bg-gray-200 rounded w-1/4"></div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="trending">
      <div className="flex justify-between items-center mb-4 md:mb-6">
        <div>
          <h4 className="text-xl md:text-2xl lg:text-3xl font-bold text-gray-800">Smart Recommendations</h4>
          <p className="text-gray-600 text-sm mt-1">
            Based on AI analysis of seller reputation, item quality, and location in {userLocation}
          </p>
        </div>
        {visibleItems < recommendedItems.length && (
          <button
            onClick={loadMore}
            className="text-green-600 hover:text-green-700 font-medium text-sm md:text-base flex items-center gap-1 bg-green-50 px-3 py-2 rounded-lg transition-colors duration-200"
          >
            View More
            <i className="bx bx-chevron-right text-lg"></i>
          </button>
        )}
      </div>
      
      {recommendedItems.length > 0 ? (
        <>
          <div className="grid grid-cols-1 xs:grid-cols-2 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-6">
            {displayedItems.map((item, index) => {
              const riskBadge = getRiskBadge(item);
              const isLocal = item.location && item.location.toLowerCase().includes(userLocation.toLowerCase());
              
              return (
                <div 
                  key={item.id || index} 
                  className={`item-card bg-white rounded-lg shadow-md overflow-hidden hover:shadow-xl transition-all duration-300 hover:-translate-y-2 border-l-4 ${riskBadge.border}`}
                >
                  <div className="relative h-40 sm:h-48 md:h-52 lg:h-56 overflow-hidden">
                    <img 
                      src={item.image_url || './assets/images/default-item.jpg'} 
                      alt={item.title}
                      className="w-full h-full object-cover hover:scale-105 transition-transform duration-300"
                      onError={(e) => {
                        e.target.src = './assets/images/default-item.jpg';
                      }}
                    />
                    
                    {/* Risk Badge */}
                    {item.is_risky && (
                      <div className={`absolute top-2 left-2 ${riskBadge.color} text-white text-xs px-2 py-1 rounded flex items-center gap-1`}>
                        <i className="bx bx-shield-x"></i>
                        {riskBadge.text}
                      </div>
                    )}
                    
                    {/* Seller Verification Badge */}
                    {item.is_seller_verified && (
                      <div className="absolute top-2 right-2 bg-blue-500 text-white text-xs px-2 py-1 rounded flex items-center gap-1">
                        <i className="bx bx-check-shield"></i>
                        Verified
                      </div>
                    )}
                    
                    {/* Location Badge */}
                    {isLocal && (
                      <div className="absolute bottom-2 left-2 bg-green-500 text-white text-xs px-2 py-1 rounded flex items-center gap-1">
                        <i className="bx bx-map"></i>
                        Local
                      </div>
                    )}
                    
                    {/* Rating Badge */}
                    <div className="absolute bottom-2 right-2 flex items-center gap-1 bg-black bg-opacity-70 text-white text-xs px-2 py-1 rounded">
                      <i className="bx bx-star text-yellow-400"></i>
                      {item.seller_rating?.toFixed(1) || 'N/A'}
                    </div>

                    {/* Bids Count */}
                    {item.total_bids > 0 && (
                      <div className="absolute top-2 left-2 bg-purple-500 text-white text-xs px-2 py-1 rounded">
                        {item.total_bids} bid{item.total_bids !== 1 ? 's' : ''}
                      </div>
                    )}
                  </div>
                  
                  <div className="card-content p-3 md:p-4">
                    <h4 className="text-sm md:text-base lg:text-lg font-semibold text-gray-800 line-clamp-2 mb-2 min-h-[3rem] hover:text-green-600 transition-colors duration-200">
                      {item.title}
                    </h4>
                    
                    <div className="flex justify-between items-center mb-3">
                      <span className="text-lg font-bold text-green-600">
                        {formatPrice(item.current_bid)}
                      </span>
                      <div className="flex items-center gap-2">
                        {item.matching_rules_count > 0 && (
                          <span className="text-xs bg-blue-100 text-blue-600 px-2 py-1 rounded">
                            {item.matching_rules_count} rules
                          </span>
                        )}
                      </div>
                    </div>
                    
                    <div className="flex items-center gap-2 mb-3">
                      <div className="w-6 h-6 bg-gray-300 rounded-full flex items-center justify-center text-xs font-semibold text-gray-700">
                        {getSellerInitials(item.seller_name)}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-gray-600 text-xs font-medium line-clamp-1">
                          {item.seller_name}
                        </p>
                        <p className="text-gray-500 text-xs line-clamp-1 flex items-center gap-1">
                          <i className="bx bx-map"></i>
                          {item.location}
                        </p>
                      </div>
                    </div>
                    
                    {/* Recommendation Reasons */}
                    {item.recommendation_reasons && item.recommendation_reasons.length > 0 && (
                      <div className="mb-2 p-2 bg-green-50 rounded-lg">
                        <p className="text-green-700 text-xs font-semibold mb-1 flex items-center gap-1">
                          <i className="bx bx-bulb"></i>
                          Why recommended:
                        </p>
                        <ul className="text-xs text-green-600">
                          {item.recommendation_reasons.slice(0, 2).map((reason, idx) => (
                            <li key={idx} className="line-clamp-1 flex items-center gap-1">
                              <i className="bx bx-check text-green-500"></i>
                              {reason}
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}
                    
                    {/* Risk Warnings */}
                    {item.risk_flags && item.risk_flags.length > 0 && (
                      <div className="mb-2 p-2 bg-red-50 rounded-lg">
                        <p className="text-red-700 text-xs font-semibold mb-1 flex items-center gap-1">
                          <i className="bx bx-info-circle"></i>
                          Considerations:
                        </p>
                        <ul className="text-xs text-red-600">
                          {item.risk_flags.slice(0, 2).map((risk, idx) => (
                            <li key={idx} className="line-clamp-1 flex items-center gap-1">
                              <i className="bx bx-error text-red-500"></i>
                              {risk}
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}
                    
                    <button 
                      onClick={() => window.location.href = `/auction/${item.id}`}
                      className="w-full mt-2 bg-gradient-to-r from-green-600 to-green-700 text-white py-2 px-4 rounded-lg hover:from-green-700 hover:to-green-800 transition-all duration-200 font-medium text-sm flex items-center justify-center gap-2 shadow-md hover:shadow-lg"
                    >
                      <i className="bx bx-gavel"></i>
                      View Auction
                    </button>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Load More Button */}
          {visibleItems < recommendedItems.length && (
            <div className="flex justify-center mt-8">
              <button
                onClick={loadMore}
                className="bg-gradient-to-r from-green-600 to-green-700 text-white px-8 py-3 rounded-lg hover:from-green-700 hover:to-green-800 transition-all duration-200 font-medium flex items-center gap-2 shadow-lg hover:shadow-xl"
              >
                <i className="bx bx-plus"></i>
                Load More Items ({recommendedItems.length - visibleItems} remaining)
              </button>
            </div>
          )}
        </>
      ) : (
        <div className="text-center py-12 bg-gray-50 rounded-lg">
          <i className="bx bx-package text-6xl text-gray-400 mb-4"></i>
          <h3 className="text-xl font-semibold text-gray-600 mb-2">No Recommendations Available</h3>
          <p className="text-gray-500 mb-4">We're analyzing the market to find the best deals for you.</p>
          <button 
            onClick={() => window.location.reload()}
            className="bg-green-600 text-white px-6 py-2 rounded-lg hover:bg-green-700 transition-colors duration-200 font-medium"
          >
            Refresh Recommendations
          </button>
        </div>
      )}
    </div>
  );
};

export default Trending;