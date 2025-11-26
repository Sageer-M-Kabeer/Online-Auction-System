import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import Navbar from '../components/Navbar';

const ItemView = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [item, setItem] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeImage, setActiveImage] = useState(0);
  const [bidAmount, setBidAmount] = useState('');
  const [bidHistory, setBidHistory] = useState([]);
  const [bidding, setBidding] = useState(false);
  const [winningBid, setWinningBid] = useState(null);
  const token = localStorage.getItem('access');

  const transformSellerItem = (db) => {
    if (!db) return null;
    
    console.log('Raw seller data for transformation:', db);
    
    // Handle the actual structure from your API response
    return {
        name: db.name || "Unknown Seller",
        rating: db.rating || 0,
        reviews: db.reviews || 0,
        verified: db.verified || false,
        memberSince: db.memberSince || "Unknown",
        totalAuctions: db.totalAuctions || 0,
        successRate: db.successRate || 0,
        id: db.id // Add seller ID for navigation
    };
  };

  const transformAuctionItem = (db) => {
    if (!db) return null;
    
    console.log('Raw auction data:', db);
    
    // Extract photos from the photos array - handle the structure from your serializer
    const images = [];
    if (db.photos && Array.isArray(db.photos)) {
      db.photos.forEach(photoObj => {
        // Each photoObj has structure: {photo1: url, photo2: url, ...}
        Object.values(photoObj).forEach(photoUrl => {
          if (photoUrl && typeof photoUrl === 'string') {
            images.push(photoUrl);
          }
        });
      });
    }
    
    // If no photos extracted, try primary_photo
    if (images.length === 0 && db.primary_photo) {
      images.push(db.primary_photo);
    }

    const transformed = {
      id: db.id,
      category: db.category_name || "uncategorized",
      title: db.title,
      description: db.description,
      currentBid: Number(db.current_bid || db.starting_price),
      startingPrice: Number(db.starting_price),
      bidIncrement: db.bid_increment ? Number(db.bid_increment) : 1000,
      bidCount: db.total_bids || 0,
      location: `${db.city_local_area || ''}, ${db.state_region || ''}`.replace(/^,\s*|\s*,$/g, ''),
      endTime: db.end_time,
      timeRemaining: db.time_remaining,
      images: images,
      condition: db.condition_display || "used",
      shipping_info: db.shipping_info,
      is_ended: db.is_ended,
      is_active: db.is_active,
      created_at: db.created_at,
      seller_name: db.seller_name,
      min_next_bid: db.min_next_bid,
      reserve_price: db.reserve_price,
      buy_now_price: db.buy_now_price,
      seller_id: db.seller?.id // Add seller ID from auction data
    };

    console.log('Transformed auction:', transformed);
    return transformed;
  };

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        
        // Fetch auction details
        const auctionRes = await fetch(`http://127.0.0.1:8000/api/auctions/auctions/${id}/`, {
          method: 'GET',
          headers: token ? { 'Authorization': `Bearer ${token}` } : {}
        });
        
        if (!auctionRes.ok) {
          throw new Error(`Failed to fetch auction: ${auctionRes.status}`);
        }
        
        const auctionData = await auctionRes.json();
        console.log('Auction API Response:', auctionData);

        // Fetch seller info
        let sellerData = null;
        try {
          const sellerRes = await fetch(`http://127.0.0.1:8000/api/auctions/seller/${id}/`, {
            method: 'GET',
            headers: token ? { 'Authorization': `Bearer ${token}` } : {}
          });
          
          if (sellerRes.ok) {
            sellerData = await sellerRes.json();
            console.log('Seller API Response:', sellerData);
          } else {
            console.log('Seller API failed:', sellerRes.status);
          }
        } catch (sellerError) {
          console.error('Error fetching seller:', sellerError);
        }

        // Fetch bid history
        let bidHistoryData = [];
        try {
          const bidsRes = await fetch(`http://127.0.0.1:8000/api/auctions/auctions/${id}/bids/`, {
            method: 'GET',
            headers: token ? { 'Authorization': `Bearer ${token}` } : {}
          });
          
          if (bidsRes.ok) {
            bidHistoryData = await bidsRes.json();
            console.log('Bid History API Response:', bidHistoryData);
          } else {
            console.log('Bid history API failed:', bidsRes.status);
          }
        } catch (bidError) {
          console.error('Error fetching bid history:', bidError);
        }

        // Fetch winning bid if auction has ended
        let winningBidData = null;
        if (auctionData.is_ended) {
          try {
            const winnerRes = await fetch(`http://127.0.0.1:8000/api/auctions/auctions/${id}/winner/`, {
              method: 'GET',
              headers: token ? { 'Authorization': `Bearer ${token}` } : {}
            });
            
            if (winnerRes.ok) {
              winningBidData = await winnerRes.json();
              console.log('Winning Bid API Response:', winningBidData);
            } else {
              console.log('Winning bid API failed:', winnerRes.status);
            }
          } catch (winnerError) {
            console.error('Error fetching winning bid:', winnerError);
          }
        }

        // Transform and combine data
        const auctionTransformed = transformAuctionItem(auctionData);
        
        // Transform seller data - handle the actual structure from your API
        let sellerTransformed = null;
        if (sellerData) {
          // Check if seller data is nested under 'seller' property
          if (sellerData.seller) {
            sellerTransformed = transformSellerItem(sellerData.seller);
          } else {
            // If seller data is at the root level
            sellerTransformed = transformSellerItem(sellerData);
          }
        }
        
        if (auctionTransformed) {
          if (sellerTransformed) {
            auctionTransformed.seller = sellerTransformed;
          }
          setItem(auctionTransformed);
        } else {
          setItem(null);
        }
        
        setBidHistory(bidHistoryData);
        setWinningBid(winningBidData);

      } catch (error) {
        console.error('Error fetching data:', error);
        setItem(null);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [id, token]);

  // Use the time_remaining from backend instead of calculating
  const getTimeRemaining = (item) => {
    if (!item) return { ended: true, text: 'Ended' };
    
    // Use the time_remaining from serializer if available
    if (item.timeRemaining && item.timeRemaining !== "Not set") {
      return {
        ended: item.timeRemaining === "Ended" || item.is_ended,
        text: item.timeRemaining
      };
    }
    
    // Fallback to end_time calculation
    if (!item.endTime) {
      return { ended: true, text: 'Ended' };
    }
    
    const end = new Date(item.endTime);
    const now = new Date();
    const diff = end - now;

    if (diff <= 0) {
      return { ended: true, text: 'Ended' };
    }

    const days = Math.floor(diff / (1000 * 60 * 60 * 24));
    const hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
    const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));

    return {
      ended: false,
      text: `${days}d ${hours}h ${minutes}m`
    };
  };

  const handleBidSubmit = async (e) => {
    e.preventDefault();
    
    if (!token) {
      alert('Please login to place a bid');
      navigate('/signin');
      return;
    }

    const minBid = item.min_next_bid || (item.currentBid + item.bidIncrement);
    
    if (!bidAmount || parseFloat(bidAmount) < minBid) {
      alert(`Bid must be at least ₦ ${minBid.toLocaleString()}`);
      return;
    }

    try {
      setBidding(true);
      
      const res = await fetch(`http://127.0.0.1:8000/api/auctions/auctions/${id}/bid/`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          amount: parseFloat(bidAmount)
        })
      });

      const data = await res.json();
      
      if (!res.ok) {
        throw new Error(data.error || data.detail || 'Failed to place bid');
      }

      alert(`Bid of ₦ ${parseFloat(bidAmount).toLocaleString()} placed successfully!`);
      
      // Refresh all data
      const auctionRes = await fetch(`http://127.0.0.1:8000/api/auctions/auctions/${id}/`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      
      if (auctionRes.ok) {
        const auctionData = await auctionRes.json();
        const auctionTransformed = transformAuctionItem(auctionData);
        if (item.seller && auctionTransformed) {
          auctionTransformed.seller = item.seller;
        }
        setItem(auctionTransformed);
      }

      // Refresh bid history
      const bidsRes = await fetch(`http://127.0.0.1:8000/api/auctions/auctions/${id}/bids/`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      
      if (bidsRes.ok) {
        const bidHistoryData = await bidsRes.json();
        setBidHistory(bidHistoryData);
      }
      
      setBidAmount('');

    } catch (error) {
      alert('Error: ' + error.message);
      console.error('Bid error:', error);
    } finally {
      setBidding(false);
    }
  };

  const formatTime = (timeString) => {
    if (!timeString) return 'Unknown time';
    return new Date(timeString).toLocaleString();
  };

  const handleSellerClick = () => {
    // Use seller_id from auction data or seller object
    const sellerId = item.seller?.id;
    if (sellerId) {
      navigate(`/seller/${sellerId}`);
    } else {
      alert('Seller profile not available');
    }
  };

  // Check if a bid is the winning bid
  const isWinningBid = (bid) => {
    if (!winningBid) return false;
    return bid.id === winningBid.id || 
           (bid.bidder === winningBid.bidder && bid.amount === winningBid.amount);
  };

  // Get condition badge color
  const getConditionBadgeColor = (condition) => {
    if (!condition) return 'bg-gray-500';
    
    const conditionLower = condition.toLowerCase();
    if (conditionLower.includes('new') || conditionLower.includes('brand')) {
      return 'bg-green-500';
    } else if (conditionLower.includes('like new') || conditionLower.includes('open box')) {
      return 'bg-blue-500';
    } else if (conditionLower.includes('used') || conditionLower.includes('fair')) {
      return 'bg-orange-500';
    } else if (conditionLower.includes('repair') || conditionLower.includes('not working')) {
      return 'bg-red-500';
    }
    return 'bg-gray-500';
  };

  // Get condition description
  const getConditionDescription = (condition) => {
    if (!condition) return 'Item condition information not available.';
    
    const conditionLower = condition.toLowerCase();
    if (conditionLower.includes('brand_new')) return 'This item is brand new and never used.';
    if (conditionLower.includes('open_box')) return 'This item is like new, only opened for inspection.';
    if (conditionLower.includes('used_like_new')) return 'This item is used but in excellent condition.';
    if (conditionLower.includes('used_fair')) return 'This item shows signs of use but functions properly.';
    if (conditionLower.includes('needs_repair')) return 'This item requires repair to function properly.';
    if (conditionLower.includes('not_working')) return 'This item is not working and sold for parts.';
    
    return 'Item condition information not available.';
  };

  // Format condition display text
  const formatConditionText = (condition) => {
    if (!condition) return 'Used';
    
    const conditionMap = {
      'brand_new': 'Brand New',
      'open_box': 'Open Box',
      'used_like_new': 'Like New',
      'used_fair': 'Used - Fair',
      'needs_repair': 'Needs Repair',
      'not_working': 'Not Working'
    };
    
    return conditionMap[condition] || condition.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase());
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Navbar />
        <div className="max-w-7xl mx-auto py-8 px-4">
          <div className="animate-pulse">
            <div className="h-4 bg-gray-300 rounded w-1/4 mb-6"></div>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              <div className="h-96 bg-gray-300 rounded-lg"></div>
              <div className="space-y-4">
                <div className="h-8 bg-gray-300 rounded w-3/4"></div>
                <div className="h-6 bg-gray-300 rounded w-1/2"></div>
                <div className="h-20 bg-gray-300 rounded"></div>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (!item) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Navbar />
        <div className="max-w-7xl mx-auto py-8 px-4">
          <div className="text-center py-12">
            <i className="bx bx-error-circle text-6xl text-gray-400 mb-4"></i>
            <h2 className="text-2xl font-bold text-gray-800 mb-2">Auction Not Found</h2>
            <p className="text-gray-600 mb-6">The auction you're looking for doesn't exist or has ended.</p>
            <button
              onClick={() => navigate('/')}
              className="bg-green-600 text-white px-6 py-3 rounded-lg hover:bg-green-700 transition-colors duration-200"
            >
              Back to Auctions
            </button>
          </div>
        </div>
      </div>
    );
  }

  const timeRemaining = getTimeRemaining(item);
  const minNextBid = item.min_next_bid || (item.currentBid + item.bidIncrement);
  const auctionEnded = timeRemaining.ended;
  const conditionText = formatConditionText(item.condition);
  const conditionDescription = getConditionDescription(item.condition);

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar/>
      <div className="max-w-7xl mx-auto py-8 px-4">
        {/* Breadcrumb */}
        <nav className="flex text-sm text-gray-500 mb-6">
          <Link to="/" className="hover:text-green-600">Home</Link>
          <span className="mx-2">/</span>
          <Link to={`/category/${item.category}`} className="hover:text-green-600 capitalize">
            {item.category}
          </Link>
          <span className="mx-2">/</span>
          <span className="text-gray-800 font-medium truncate">{item.title}</span>
        </nav>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-12">
          {/* Image Gallery */}
          <div className="space-y-4">
            <div className="bg-white rounded-lg shadow-md overflow-hidden">
              {item.images && item.images.length > 0 ? (
                <img 
                  src={item.images[activeImage]} 
                  alt={item.title}
                  className="h-96 w-full object-cover"
                />
              ) : (
                <div className="h-96 bg-gray-200 flex items-center justify-center">
                  <i className="bx bx-image text-6xl text-gray-400"></i>
                </div>
              )}
            </div>

            {/* Image Thumbnails */}
            {item.images && item.images.length > 1 && (
              <div className="grid grid-cols-4 gap-2">
                {item.images.map((image, index) => (
                  <button
                    key={index}
                    onClick={() => setActiveImage(index)}
                    className={`h-20 bg-gray-200 rounded border-2 overflow-hidden ${
                      activeImage === index ? 'border-green-500' : 'border-transparent'
                    }`}
                  >
                    <img 
                      src={image} 
                      alt={`${item.title} ${index + 1}`}
                      className="w-full h-full object-cover"
                    />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Auction Details */}
          <div className="space-y-6">
            <div className="bg-white rounded-lg shadow-md p-6">
              {/* Badges */}
              <div className="flex flex-wrap gap-2 mb-4">
                <span className={`px-3 py-1 rounded-full text-sm font-bold ${
                  timeRemaining.ended ? 'bg-red-500' : 'bg-orange-500'
                } text-white`}>
                  <i className="bx bx-gavel mr-1"></i>
                  {timeRemaining.ended ? 'Auction Ended' : 'Live Auction'}
                </span>
                
                {/* Item Condition Badge */}
                <span className={`px-3 py-1 rounded-full text-sm font-bold ${getConditionBadgeColor(item.condition)} text-white`}>
                  <i className="bx bx-package mr-1"></i>
                  {conditionText}
                </span>
                
                {item.seller?.verified && (
                  <span className="bg-blue-500 text-white px-3 py-1 rounded-full text-sm font-bold">
                    <i className="bx bx-check-shield mr-1"></i>
                    Verified Seller
                  </span>
                )}
                {winningBid && (
                  <span className="bg-purple-500 text-white px-3 py-1 rounded-full text-sm font-bold">
                    <i className="bx bx-trophy mr-1"></i>
                    Winner Declared
                  </span>
                )}
              </div>

              {/* Title */}
              <h1 className="text-2xl font-bold text-gray-800 mb-4">{item.title}</h1>
              
              {/* Time Remaining */}
              <div className={`mb-4 p-3 rounded-lg ${
                timeRemaining.ended ? 'bg-red-100 border border-red-200' : 'bg-orange-100 border border-orange-200'
              }`}>
                <div className="flex items-center justify-between">
                  <span className={`font-semibold ${timeRemaining.ended ? 'text-red-800' : 'text-orange-800'}`}>
                    {timeRemaining.ended ? 'Auction Ended' : 'Time Left'}
                  </span>
                  <span className={`text-lg font-bold ${timeRemaining.ended ? 'text-red-800' : 'text-orange-800'}`}>
                    {timeRemaining.text}
                  </span>
                </div>
              </div>

              {/* Current Bid */}
              <div className="mb-4">
                <div className="text-sm text-gray-600 mb-1">Current Bid</div>
                <div className="text-3xl font-bold text-green-600">
                  ₦ {item.currentBid.toLocaleString()}
                </div>
                {winningBid && (
                  <div className="text-sm text-purple-600 font-semibold mt-1">
                    <i className="bx bx-trophy mr-1"></i>
                    Winning Bid: ₦ {parseFloat(winningBid.amount).toLocaleString()}
                  </div>
                )}
              </div>

              {/* Bid Info */}
              <div className="grid grid-cols-2 gap-4 mb-6 text-sm">
                <div>
                  <span className="text-gray-600">Starting Price:</span>
                  <div className="font-semibold">₦ {item.startingPrice.toLocaleString()}</div>
                </div>
                <div>
                  <span className="text-gray-600">Bid Increment:</span>
                  <div className="font-semibold">₦ {item.bidIncrement.toLocaleString()}</div>
                </div>
                <div>
                  <span className="text-gray-600">Total Bids:</span>
                  <div className="font-semibold">{item.bidCount} bids</div>
                </div>
                <div>
                  <span className="text-gray-600">Location:</span>
                  <div className="font-semibold">{item.location}</div>
                </div>
              </div>

              {/* Item Condition Details */}
              <div className="mb-4 p-3 bg-gray-50 rounded-lg">
                <h4 className="font-semibold text-gray-800 mb-2 flex items-center gap-2">
                  <i className="bx bx-info-circle text-green-600"></i>
                  Item Condition: {conditionText}
                </h4>
                <p className="text-gray-700 text-sm">
                  {conditionDescription}
                </p>
              </div>

              {/* Description */}
              <div className="mb-6">
                <h3 className="text-lg font-semibold text-gray-800 mb-3">Description</h3>
                <div className="text-gray-700 whitespace-pre-line leading-relaxed">
                  {item.description || 'No description available.'}
                </div>
              </div>

              {/* Bid Form */}
              {!timeRemaining.ended ? (
                <form onSubmit={handleBidSubmit} className="space-y-3">
                  <div className="flex gap-2">
                    <input
                      type="number"
                      value={bidAmount}
                      onChange={(e) => setBidAmount(e.target.value)}
                      placeholder={`Enter bid (min: ₦ ${minNextBid.toLocaleString()})`}
                      className="flex-1 px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500"
                      min={minNextBid}
                      step={item.bidIncrement}
                    />
                    <button
                      type="submit"
                      disabled={bidding}
                      className="bg-orange-500 text-white px-6 py-3 rounded-lg hover:bg-orange-600 transition-colors duration-200 font-semibold disabled:opacity-50"
                    >
                      {bidding ? 'Placing...' : 'Place Bid'}
                    </button>
                  </div>
                  <p className="text-sm text-gray-500">
                    Next minimum bid: ₦ {minNextBid.toLocaleString()}
                  </p>
                </form>
              ) : (
                <div className="bg-red-100 border border-red-200 rounded-lg p-4 text-center">
                  <div className="text-red-800 font-semibold">This auction has ended</div>
                  {winningBid && (
                    <div className="mt-2 text-purple-700 font-medium">
                      <i className="bx bx-trophy mr-1"></i>
                      Winner: {winningBid.bidder || 'Unknown'} - ₦ {parseFloat(winningBid.amount).toLocaleString()}
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Seller Info */}
            {item.seller && (
              <div className="bg-white rounded-lg shadow-md p-6">
                <h3 className="text-lg font-semibold text-gray-800 mb-4">Seller Information</h3>
                <div 
                  className="flex items-center gap-4 cursor-pointer hover:bg-gray-50 p-2 rounded-lg transition-colors"
                  onClick={handleSellerClick}
                >
                  <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center">
                    <i className="bx bx-user text-xl text-green-600"></i>
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <span className="font-semibold text-gray-800">{item.seller.name}</span>
                      {item.seller.verified && (
                        <i className="bx bx-check-shield text-green-600" title="Verified Seller"></i>
                      )}
                    </div>
                    <div className="grid grid-cols-2 gap-4 text-sm text-gray-600">
                      <div className="flex items-center gap-1">
                        <i className="bx bx-star text-yellow-500"></i>
                        {item.seller.rating} ({item.seller.reviews} reviews)
                      </div>
                      <div>Success Rate: {item.seller.successRate}%</div>
                      <div>Member since {item.seller.memberSince}</div>
                      <div>{item.seller.totalAuctions} auctions</div>
                    </div>
                  </div>
                </div>
                <button
                  onClick={handleSellerClick}
                  className="w-full mt-4 bg-green-600 text-white py-2 px-4 rounded-lg hover:bg-green-700 transition-colors duration-200 font-medium"
                >
                  View Seller Profile
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Bid History */}
        <div className="bg-white rounded-lg shadow-md p-6 mb-8">
          <div className="flex justify-between items-center mb-4">
            <h3 className="text-xl font-semibold text-gray-800">Bid History</h3>
            {winningBid && (
              <div className="bg-purple-100 text-purple-800 px-3 py-1 rounded-full text-sm font-semibold">
                <i className="bx bx-trophy mr-1"></i>
                Winning Bid: {winningBid.bidder} - ₦ {parseFloat(winningBid.amount).toLocaleString()}
              </div>
            )}
          </div>
          {bidHistory.length > 0 ? (
            <div className="space-y-3 max-h-96 overflow-y-auto">
              {bidHistory.map((bid, index) => (
                <div key={bid.id || index} className={`flex justify-between items-center p-3 rounded-lg ${
                  isWinningBid(bid) 
                    ? 'bg-purple-50 border-2 border-purple-300' 
                    : bid.is_winning 
                      ? 'bg-green-50 border border-green-200' 
                      : 'bg-gray-50'
                }`}>
                  <div className="flex items-center gap-3">
                    <div className={`w-8 h-8 rounded-full flex items-center justify-center ${
                      isWinningBid(bid) ? 'bg-purple-100' : 'bg-gray-200'
                    }`}>
                      {isWinningBid(bid) ? (
                        <i className="bx bx-trophy text-purple-600"></i>
                      ) : (
                        <i className="bx bx-user text-gray-600"></i>
                      )}
                    </div>
                    <div>
                      <div className="font-medium text-gray-800 flex items-center gap-2">
                        {bid.bidder || 'Anonymous'}
                        {isWinningBid(bid) && (
                          <span className="bg-purple-500 text-white px-2 py-1 rounded text-xs font-bold">
                            WINNER
                          </span>
                        )}
                      </div>
                      <div className="text-sm text-gray-500">{formatTime(bid.created_at)}</div>
                    </div>
                  </div>
                  <div className={`text-lg font-bold ${
                    isWinningBid(bid) ? 'text-purple-600' : 'text-green-600'
                  }`}>
                    ₦ {parseFloat(bid.amount).toLocaleString()}
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-8 text-gray-500">
              <i className="bx bx-gavel text-4xl mb-2"></i>
              <p>No bids yet. Be the first to bid!</p>
            </div>
          )}
        </div>

        {/* Additional Information */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mb-12">
          {/* Shipping Information */}
          <div className="lg:col-span-2 space-y-6">
            {item.shipping_info && (
              <div className="bg-white rounded-lg shadow-md p-6">
                <h3 className="text-xl font-semibold text-gray-800 mb-4">Shipping Information</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <span className="font-medium text-gray-600">Method:</span>
                    <div className="text-gray-800">{item.shipping_info.method || 'Not specified'}</div>
                  </div>
                  {item.shipping_info.buyer_amount > 0 && (
                    <div>
                      <span className="font-medium text-gray-600">Buyer Shipping Cost:</span>
                      <div className="text-gray-800">₦ {parseFloat(item.shipping_info.buyer_amount).toLocaleString()}</div>
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* Additional Details */}
            <div className="bg-white rounded-lg shadow-md p-6">
              <h3 className="text-xl font-semibold text-gray-800 mb-4">Auction Details</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <span className="font-medium text-gray-600">Buy Now Price:</span>
                  <div className="text-gray-800">
                    {item.buy_now_price ? `₦ ${parseFloat(item.buy_now_price).toLocaleString()}` : 'Not available'}
                  </div>
                </div>
                <div>
                  <span className="font-medium text-gray-600">Auction Created:</span>
                  <div className="text-gray-800">{formatTime(item.created_at)}</div>
                </div>
                <div>
                  <span className="font-medium text-gray-600">Auction Status:</span>
                  <div className="text-gray-800">
                    <span className={`px-2 py-1 rounded text-sm font-medium ${
                      item.is_active ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
                    }`}>
                      {item.is_active ? 'Active' : 'Inactive'}
                    </span>
                  </div>
                </div>
                <div>
                  <span className="font-medium text-gray-600">Item Condition:</span>
                  <div className="text-gray-800">
                    <span className={`px-2 py-1 rounded text-sm font-medium ${getConditionBadgeColor(item.condition)} text-white`}>
                      {conditionText}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Auction Rules */}
          <div className="space-y-6">
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-6">
              <h4 className="text-lg font-semibold text-blue-800 mb-3 flex items-center gap-2">
                <i className="bx bx-info-circle"></i>
                Auction Rules
              </h4>
              <ul className="text-blue-700 space-y-2 text-sm">
                <li>• All bids are binding and cannot be withdrawn</li>
                <li>• You must have sufficient funds to complete purchase</li>
                <li>• Highest bidder wins when auction ends</li>
                <li>• Payment must be completed within 24 hours</li>
                <li>• Item must be collected within 3 days</li>
                <li>• Reserve price must be met for sale to complete</li>
                
              </ul>
            </div>
          </div>
        </div>

        {/* Similar Auctions Section */}
        <div className="bg-white rounded-lg shadow-md p-6">
          <h3 className="text-xl font-semibold text-gray-800 mb-4">You Might Also Like</h3>
          <div className="text-center py-8 text-gray-500">
            <i className="bx bx-search text-4xl mb-2"></i>
            <p>Similar auctions will be shown here</p>
            <Link 
              to="/auctions" 
              className="text-green-600 hover:text-green-700 font-medium mt-2 inline-block"
            >
              Browse all auctions
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ItemView;