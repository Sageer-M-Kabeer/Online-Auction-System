import React, { useState, useEffect } from 'react';
import { Link, useParams, useNavigate } from 'react-router-dom';
import Navbar from '../components/Navbar';

const AuctionDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [activeImage, setActiveImage] = useState(0);
  const [bidAmount, setBidAmount] = useState('');
  const [loading, setLoading] = useState(true);
  const [bidding, setBidding] = useState(false);
  const [auction, setAuction] = useState(null);
  const [bidHistory, setBidHistory] = useState([]);
  const [sellerInfo, setSellerInfo] = useState(null);
  const [similarAuctions, setSimilarAuctions] = useState([]);

  // Fetch auction details
  useEffect(() => {
    const fetchAuctionDetails = async () => {
      try {
        setLoading(true);
        const token = localStorage.getItem('access');
        
        // Fetch auction details
        const auctionRes = await fetch(`http://127.0.0.1:8000/api/auctions/auctions/${id}/`, {
          headers: token ? { 'Authorization': `Bearer ${token}` } : {}
        });
        
        if (!auctionRes.ok) throw new Error('Failed to fetch auction');
        const auctionData = await auctionRes.json();
        setAuction(auctionData);

        // Fetch bid history
        const bidsRes = await fetch(`http://127.0.0.1:8000/api/auctions/auctions/${id}/bids/`, {
          headers: token ? { 'Authorization': `Bearer ${token}` } : {}
        });
        
        if (bidsRes.ok) {
          const bidsData = await bidsRes.json();
          setBidHistory(bidsData);
        }

        // Fetch seller info
        const sellerRes = await fetch(`http://127.0.0.1:8000/api/auctions/seller/${id}/`, {
          headers: token ? { 'Authorization': `Bearer ${token}` } : {}
        });
        
        if (sellerRes.ok) {
          const sellerData = await sellerRes.json();
          setSellerInfo(sellerData);
        }

        // Fetch similar auctions (from same category)
        if (auctionData.category_name) {
          const similarRes = await fetch(`http://127.0.0.1:8000/api/auctions/auctions/?category=${auctionData.category_name}&exclude=${id}`, {
            headers: token ? { 'Authorization': `Bearer ${token}` } : {}
          });
          
          if (similarRes.ok) {
            const similarData = await similarRes.json();
            setSimilarAuctions(similarData.slice(0, 4)); // Limit to 4 similar items
          }
        }

      } catch (error) {
        console.error('Error fetching auction details:', error);
        alert('Failed to load auction details');
      } finally {
        setLoading(false);
      }
    };

    fetchAuctionDetails();
  }, [id]);

  // Calculate time remaining
  const calculateTimeRemaining = (endTime) => {
    if (!endTime) return { ended: true, text: 'Ended' };
    
    const end = new Date(endTime);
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

  // Format time for bid history
  const formatTime = (timestamp) => {
    return new Date(timestamp).toLocaleString();
  };

  // Handle bid submission
  const handleBidSubmit = async (e) => {
    e.preventDefault();
    
    if (!bidAmount) {
      alert('Please enter a bid amount');
      return;
    }

    const token = localStorage.getItem('access');
    if (!token) {
      alert('Please login to place a bid');
      navigate('/signin');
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
        body: JSON.stringify({ amount: parseFloat(bidAmount) })
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || data.detail || 'Failed to place bid');
      }

      alert('Bid placed successfully!');
      setBidAmount('');
      
      // Refresh auction data and bid history
      const auctionRes = await fetch(`http://127.0.0.1:8000/api/auctions/auctions/${id}/`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const auctionData = await auctionRes.json();
      setAuction(auctionData);

      const bidsRes = await fetch(`http://127.0.0.1:8000/api/auctions/auctions/${id}/bids/`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const bidsData = await bidsRes.json();
      setBidHistory(bidsData);

    } catch (error) {
      alert('Error: ' + error.message);
    } finally {
      setBidding(false);
    }
  };

  // Navigate to seller profile
  const handleSellerClick = () => {
    if (sellerInfo?.seller?.id) {
      navigate(`/profile/${sellerInfo.seller.id}`);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Navbar />
        <div className="max-w-7xl mx-auto py-8 px-4">
          <div className="animate-pulse">
            <div className="h-4 bg-gray-300 rounded w-1/4 mb-6"></div>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              <div className="h-96 bg-gray-300 rounded"></div>
              <div className="space-y-4">
                <div className="h-8 bg-gray-300 rounded"></div>
                <div className="h-4 bg-gray-300 rounded"></div>
                <div className="h-12 bg-gray-300 rounded"></div>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (!auction) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Navbar />
        <div className="max-w-7xl mx-auto py-8 px-4 text-center">
          <h2 className="text-2xl font-bold text-gray-800 mb-4">Auction Not Found</h2>
          <Link to="/" className="text-green-600 hover:text-green-700">
            Return to Home
          </Link>
        </div>
      </div>
    );
  }

  const timeRemaining = calculateTimeRemaining(auction.end_time);
  const minNextBid = auction.current_bid ? (parseFloat(auction.current_bid) + parseFloat(auction.bid_increment)) : parseFloat(auction.starting_price);
  const photos = auction.photos || [];

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      
      <div className="max-w-7xl mx-auto py-8 px-4">
        {/* Breadcrumb */}
        <nav className="flex text-sm text-gray-500 mb-6">
          <Link to="/" className="hover:text-green-600">Home</Link>
          <span className="mx-2">/</span>
          <Link to={`/category/${auction.category}`} className="hover:text-green-600 capitalize">
            {auction.category_name || 'Category'}
          </Link>
          <span className="mx-2">/</span>
          <span className="text-gray-800 font-medium truncate">{auction.title}</span>
        </nav>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-12">
          {/* Image Gallery */}
          <div className="space-y-4">
            <div className="bg-white rounded-lg shadow-md overflow-hidden">
              {photos.length > 0 ? (
                <img 
                  src={photos[activeImage]?.photo1 || photos[activeImage]?.photo2 || photos[activeImage]?.photo3} 
                  alt={auction.title}
                  className="h-96 w-full object-cover"
                />
              ) : (
                <div className="h-96 bg-gray-200 flex items-center justify-center">
                  <i className="bx bx-image text-6xl text-gray-400"></i>
                </div>
              )}
            </div>
            {photos.length > 1 && (
              <div className="grid grid-cols-4 gap-2">
                {photos.map((photo, index) => (
                  <button
                    key={index}
                    onClick={() => setActiveImage(index)}
                    className={`h-20 bg-gray-200 rounded border-2 overflow-hidden ${
                      activeImage === index ? 'border-green-500' : 'border-transparent'
                    }`}
                  >
                    {photo.photo1 ? (
                      <img 
                        src={photo.photo1} 
                        alt={`${auction.title} ${index + 1}`}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <i className="bx bx-image text-xl text-gray-400"></i>
                    )}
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
                <span className="bg-orange-500 text-white px-3 py-1 rounded-full text-sm font-bold">
                  <i className="bx bx-gavel mr-1"></i>
                  {timeRemaining.ended ? 'Auction Ended' : 'Live Auction'}
                </span>
                <span className={`px-3 py-1 rounded-full text-sm font-bold ${
                  auction.condition_display?.includes('New') ? 'bg-green-500 text-white' : 'bg-gray-500 text-white'
                }`}>
                  {auction.condition_display || 'Used'}
                </span>
                {sellerInfo?.seller?.verified && (
                  <span className="bg-blue-500 text-white px-3 py-1 rounded-full text-sm font-bold">
                    Verified Seller
                  </span>
                )}
              </div>

              {/* Title */}
              <h1 className="text-2xl font-bold text-gray-800 mb-4">{auction.title}</h1>
              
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
                  ₦ {parseFloat(auction.current_bid || auction.starting_price).toLocaleString()}
                </div>
              </div>

              {/* Bid Info */}
              <div className="grid grid-cols-2 gap-4 mb-6 text-sm">
                <div>
                  <span className="text-gray-600">Starting Price:</span>
                  <div className="font-semibold">₦ {parseFloat(auction.starting_price).toLocaleString()}</div>
                </div>
                <div>
                  <span className="text-gray-600">Bid Increment:</span>
                  <div className="font-semibold">₦ {parseFloat(auction.bid_increment).toLocaleString()}</div>
                </div>
                <div>
                  <span className="text-gray-600">Total Bids:</span>
                  <div className="font-semibold">{auction.total_bids || 0} bids</div>
                </div>
                <div>
                  <span className="text-gray-600">Location:</span>
                  <div className="font-semibold">{auction.city_local_area}, {auction.state_region}</div>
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
                      step={auction.bid_increment}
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
                </div>
              )}
            </div>

            {/* Seller Info */}
            {sellerInfo && (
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
                      <span className="font-semibold text-gray-800">
                        {sellerInfo.seller?.name || sellerInfo.seller?.username || 'Unknown Seller'}
                      </span>
                      {sellerInfo.seller?.verified && (
                        <i className="bx bx-check-shield text-green-600" title="Verified Seller"></i>
                      )}
                    </div>
                    <div className="grid grid-cols-2 gap-4 text-sm text-gray-600">
                      {sellerInfo.seller?.rating && (
                        <div className="flex items-center gap-1">
                          <i className="bx bx-star text-yellow-500"></i>
                          {sellerInfo.seller.rating} ({sellerInfo.seller.reviews || 0} reviews)
                        </div>
                      )}
                      {sellerInfo.seller?.success_rate && (
                        <div>Success Rate: {sellerInfo.seller.success_rate}%</div>
                      )}
                      {sellerInfo.seller?.member_since && (
                        <div>Member since {sellerInfo.seller.member_since}</div>
                      )}
                      {sellerInfo.seller?.total_auctions && (
                        <div>{sellerInfo.seller.total_auctions} auctions</div>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Bid History */}
        <div className="bg-white rounded-lg shadow-md p-6 mb-8">
          <h3 className="text-xl font-semibold text-gray-800 mb-4">Bid History</h3>
          {bidHistory.length > 0 ? (
            <div className="space-y-3 max-h-96 overflow-y-auto">
              {bidHistory.map((bid, index) => (
                <div key={bid.id || index} className={`flex justify-between items-center p-3 rounded-lg ${
                  bid.is_winning ? 'bg-green-50 border border-green-200' : 'bg-gray-50'
                }`}>
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 bg-gray-200 rounded-full flex items-center justify-center">
                      <i className="bx bx-user text-gray-600"></i>
                    </div>
                    <div>
                      <div className="font-medium text-gray-800">{bid.bidder || 'Anonymous'}</div>
                      <div className="text-sm text-gray-500">{formatTime(bid.created_at)}</div>
                    </div>
                  </div>
                  <div className="text-lg font-bold text-green-600">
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

        {/* Description and Specifications */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mb-12">
          {/* Description */}
          <div className="lg:col-span-2 space-y-6">
            <div className="bg-white rounded-lg shadow-md p-6">
              <h3 className="text-xl font-semibold text-gray-800 mb-4">Description</h3>
              <div className="text-gray-700 whitespace-pre-line leading-relaxed">
                {auction.description}
              </div>
            </div>

            {/* Shipping Information */}
            {auction.shipping_info && (
              <div className="bg-white rounded-lg shadow-md p-6">
                <h3 className="text-xl font-semibold text-gray-800 mb-4">Shipping Information</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <span className="font-medium text-gray-600">Method:</span>
                    <div className="text-gray-800">{auction.shipping_info.method || 'Not specified'}</div>
                  </div>
                  {auction.shipping_info.buyer_amount > 0 && (
                    <div>
                      <span className="font-medium text-gray-600">Buyer Shipping Cost:</span>
                      <div className="text-gray-800">₦ {parseFloat(auction.shipping_info.buyer_amount).toLocaleString()}</div>
                    </div>
                  )}
                </div>
              </div>
            )}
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
              </ul>
            </div>

            {/* Report Button */}
            <button className="w-full bg-gray-200 text-gray-700 py-3 px-4 rounded-lg hover:bg-gray-300 transition-colors duration-200 font-medium flex items-center justify-center gap-2">
              <i className="bx bx-flag"></i>
              Report This Auction
            </button>
          </div>
        </div>

        {/* Similar Auctions */}
        {similarAuctions.length > 0 && (
          <div>
            <h3 className="text-2xl font-bold text-gray-800 mb-6">Similar Auctions</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {similarAuctions.map(similarItem => (
                <Link
                  key={similarItem.id}
                  to={`/auction/${similarItem.id}`}
                  className="bg-white rounded-lg shadow-md overflow-hidden hover:shadow-lg transition-shadow duration-200"
                >
                  <div className="h-48 bg-gray-200 flex items-center justify-center relative">
                    {similarItem.primary_photo ? (
                      <img 
                        src={similarItem.primary_photo} 
                        alt={similarItem.title}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <i className="bx bx-image text-4xl text-gray-400"></i>
                    )}
                    <div className="absolute top-2 left-2 bg-orange-500 text-white px-2 py-1 rounded text-xs font-bold">
                      <i className="bx bx-time mr-1"></i>
                      {calculateTimeRemaining(similarItem.end_time).text}
                    </div>
                  </div>
                  <div className="p-4">
                    <h4 className="font-semibold text-gray-800 line-clamp-2 mb-2">
                      {similarItem.title}
                    </h4>
                    <div className="flex justify-between items-center">
                      <span className="text-lg font-bold text-green-600">
                        ₦ {parseFloat(similarItem.current_bid || similarItem.starting_price).toLocaleString()}
                      </span>
                      <span className="text-sm text-gray-500">{similarItem.total_bids || 0} bids</span>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default AuctionDetail;