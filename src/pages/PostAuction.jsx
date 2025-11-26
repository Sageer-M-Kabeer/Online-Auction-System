import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import AuthNavbar from '../components/AuthNavbar';

const PostAuction = () => {
  const categories = [
    { id: "51a2d668-bc37-4691-a4d4-64a24f8da95d", name: "Laptops" },
    { id: "0fa5b5f5-1306-4c32-923d-533676a1a60f", name: "Electronics" },
    { id: "e5486f73-3b99-47a0-bef0-59149c20bfea", name: "Mobile Phone" }
  ];

  const conditions = [
    { id: "e295df51-613c-4d31-8218-d0b340dcdffb", value: "brand_new", label: "Brand New" },
    { id: "cbc81b9a-7842-48bf-9f44-55cb63f2b472", value: "open_box", label: "Open Box" },
    { id: "48bbe37b-e0c6-4178-a190-908596d67494", value: "used_like_new", label: "Used - Like New" },
    { id: "31a20b6a-653e-4e3b-8af4-dcb3363f7448", value: "used_fair", label: "Used - Fair" },
    { id: "0f3f8322-9554-4f06-b577-e3fba73b9c39", value: "needs_repair", label: "Needs Repair" },
    { id: "e2c8b1f1-3b8e-4bfd-ac1e-8edee7b675d8", value: "not_working", label: "Not Working" }
  ];

  const durations = [
    { value: "1", label: "1 Day" },
    { value: "3", label: "3 Days" },
    { value: "7", label: "7 Days" },
    { value: "14", label: "14 Days" },
    { value: "30", label: "30 Days" }
  ];

  const nigerianStates = [
    { value: "abia", label: "Abia" },
    { value: "adamawa", label: "Adamawa" },
    { value: "akwa_ibom", label: "Akwa Ibom" },
    { value: "anambra", label: "Anambra" },
    { value: "bauchi", label: "Bauchi" },
    { value: "bayelsa", label: "Bayelsa" },
    { value: "benue", label: "Benue" },
    { value: "borno", label: "Borno" },
    { value: "cross_river", label: "Cross River" },
    { value: "delta", label: "Delta" },
    { value: "ebonyi", label: "Ebonyi" },
    { value: "edo", label: "Edo" },
    { value: "ekiti", label: "Ekiti" },
    { value: "enugu", label: "Enugu" },
    { value: "gombe", label: "Gombe" },
    { value: "imo", label: "Imo" },
    { value: "jigawa", label: "Jigawa" },
    { value: "kaduna", label: "Kaduna" },
    { value: "kano", label: "Kano" },
    { value: "katsina", label: "Katsina" },
    { value: "kebbi", label: "Kebbi" },
    { value: "kogi", label: "Kogi" },
    { value: "kwara", label: "Kwara" },
    { value: "lagos", label: "Lagos" },
    { value: "nasarawa", label: "Nasarawa" },
    { value: "niger", label: "Niger" },
    { value: "ogun", label: "Ogun" },
    { value: "ondo", label: "Ondo" },
    { value: "osun", label: "Osun" },
    { value: "oyo", label: "Oyo" },
    { value: "plateau", label: "Plateau" },
    { value: "rivers", label: "Rivers" },
    { value: "sokoto", label: "Sokoto" },
    { value: "taraba", label: "Taraba" },
    { value: "yobe", label: "Yobe" },
    { value: "zamfara", label: "Zamfara" },
    { value: "fct", label: "Federal Capital Territory" }
  ];

  const shippingOptions = [
    { value: "pickup_only", label: "Pick Up Only" },
    { value: "buyer_pays", label: "Buyer Pays Shipping" },
    { value: "seller_pays", label: "Seller Pays Shipping" }
  ];

  const paymentMethods = [
    { value: "pay_on_delivery", label: "Pay on Delivery" },
    { value: "pay_through_site", label: "Pay Through Site" }
  ];

  const MAX_PHOTOS = 5;

  const [formData, setFormData] = useState({
    title: '',
    category: '',
    description: '',
    photos: [],
    condition: 'e295df51-613c-4d31-8218-d0b340dcdffb',
    startingPrice: '',
    bidIncrement: '',
    reservePrice: '',
    buyNowPrice: '',
    auctionDuration: '7',
    state: '',
    city: '',
    shippingOption: 'pickup_only',
    shippingCost: '',
    paymentMethod: 'pay_on_delivery',
    customEndDate: ''
  });

  const [currentStep, setCurrentStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [imagePreviews, setImagePreviews] = useState([]);

  const handleImageChange = (e) => {
    const files = Array.from(e.target.files);
    const selectedFiles = files.slice(0, MAX_PHOTOS);
    
    // Create previews
    const previews = selectedFiles.map(file => ({
      file,
      preview: URL.createObjectURL(file)
    }));
    
    setFormData(prev => ({ 
      ...prev, 
      photos: selectedFiles 
    }));
    setImagePreviews(previews);
  };

  const removeImage = (index) => {
    const newPhotos = [...formData.photos];
    const newPreviews = [...imagePreviews];
    
    // Revoke the object URL to avoid memory leaks
    URL.revokeObjectURL(newPreviews[index].preview);
    
    newPhotos.splice(index, 1);
    newPreviews.splice(index, 1);
    
    setFormData(prev => ({ ...prev, photos: newPhotos }));
    setImagePreviews(newPreviews);
  };

  const handleChange = (e) => {
    const { name, value, type, files } = e.target;

    if (type === 'file') {
      // Handled by handleImageChange
      return;
    } else {
      setFormData(prev => ({ ...prev, [name]: value }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    // Basic client-side validation
    if (!formData.title || !formData.description || !formData.startingPrice) {
      alert('Please fill required fields.');
      return;
    }
    if (formData.photos.length === 0) {
      alert('Please upload at least one photo.');
      return;
    }

    const fd = new FormData();
    fd.append('title', formData.title);
    fd.append('description', formData.description);
    fd.append('category_id', formData.category);
    fd.append('condition_id', formData.condition);
    fd.append('starting_price', formData.startingPrice);
    fd.append('bid_increment', formData.bidIncrement);
    if (formData.reservePrice) fd.append('reserve_price', formData.reservePrice);
    if (formData.buyNowPrice) fd.append('buy_now_price', formData.buyNowPrice);
    fd.append('duration', formData.auctionDuration);
    fd.append('state_region', formData.state);
    fd.append('city_local_area', formData.city);
    fd.append('shipping_method', formData.shippingOption);
    if (formData.shippingCost) {
      if (formData.shippingOption === 'buyer_pays') {
        fd.append('buyer_shipping_cost', formData.shippingCost);
      } else if (formData.shippingOption === 'seller_pays') {
        fd.append('seller_shipping_cost', formData.shippingCost);
      }
    }
    fd.append('payment_method', formData.paymentMethod);

    // Append photos with correct field names (photo1, photo2, photo3, photo4, photo5)
    formData.photos.forEach((file, index) => {
      fd.append(`photo${index + 1}`, file);
    });

    console.log('FormData being sent:');
    for (let [key, value] of fd.entries()) {
      console.log(key, value);
    }

    setLoading(true);
    try {
      const token = localStorage.getItem('access');
      const res = await fetch('http://127.0.0.1:8000/api/auctions/api/auctions/create/', {
        method: 'POST',
        headers: token ? { 'Authorization': `Bearer ${token}` } : {},
        body: fd
      });

      const payload = await res.json();
      setLoading(false);

      if (!res.ok) {
        const err = payload.detail || payload.error || JSON.stringify(payload);
        alert('Error: ' + err);
        return;
      }

      alert('Auction posted successfully! ID: ' + (payload.id || payload.auction_id || '—'));
      // Clear form after successful submission
      setFormData({
        title: '',
        category: '',
        description: '',
        photos: [],
        condition: 'e295df51-613c-4d31-8218-d0b340dcdffb',
        startingPrice: '',
        bidIncrement: '',
        reservePrice: '',
        buyNowPrice: '',
        auctionDuration: '7',
        state: '',
        city: '',
        shippingOption: 'pickup_only',
        shippingCost: '',
        paymentMethod: 'pay_on_delivery',
        customEndDate: ''
      });
      // Clear image previews
      imagePreviews.forEach(preview => URL.revokeObjectURL(preview.preview));
      setImagePreviews([]);
      
    } catch (err) {
      setLoading(false);
      alert('Network error: ' + err.message);
      console.error(err);
    }
  };

  const nextStep = () => setCurrentStep(prev => Math.min(3, prev + 1));
  const prevStep = () => setCurrentStep(prev => Math.max(1, prev - 1));

  const renderStep1 = () => (
    <div className="space-y-6">
      <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
        <h3 className="font-semibold text-blue-800 mb-2">Item Information</h3>
        <p className="text-blue-700 text-sm">Tell us about the item you want to auction.</p>
      </div>

      <div className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Title *
          </label>
          <input
            type="text"
            name="title"
            value={formData.title}
            onChange={handleChange}
            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500"
            placeholder="e.g., iPhone 13 Pro Max 256GB - Like New"
            required
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Category *
          </label>
          <select
            name="category"
            value={formData.category}
            onChange={handleChange}
            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500"
            required
          >
            <option value="">Select Category</option>
            {categories.map(cat => (
              <option key={cat.id} value={cat.id}>{cat.name}</option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Condition *
          </label>
          <div className="grid grid-cols-2 gap-3">
            {conditions.map(condition => (
              <label key={condition.id} className="flex items-center p-3 border border-gray-300 rounded-lg cursor-pointer hover:bg-gray-50">
                <input
                  type="radio"
                  name="condition"
                  value={condition.id}
                  checked={formData.condition === condition.id}
                  onChange={handleChange}
                  className="text-green-600 focus:ring-green-500"
                />
                <span className="ml-2 text-sm">{condition.label}</span>
              </label>
            ))}
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Description *
          </label>
          <textarea
            name="description"
            value={formData.description}
            onChange={handleChange}
            rows="4"
            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500"
            placeholder="Describe your item in detail... Include features, specifications, any defects, and reason for selling."
            required
          ></textarea>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Photos * (At least 1 required, up to 5)
          </label>
          
          {/* Image Previews */}
          {imagePreviews.length > 0 && (
            <div className="mb-4">
              <div className="grid grid-cols-2 md:grid-cols-3 gap-4 mb-3">
                {imagePreviews.map((preview, index) => (
                  <div key={index} className="relative group">
                    <img 
                      src={preview.preview} 
                      alt={`Preview ${index + 1}`}
                      className="w-full h-32 object-cover rounded-lg border-2 border-gray-300"
                    />
                    <button
                      type="button"
                      onClick={() => removeImage(index)}
                      className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full w-6 h-6 flex items-center justify-center text-xs opacity-0 group-hover:opacity-100 transition-opacity hover:bg-red-600"
                    >
                      ×
                    </button>
                    <span className="absolute bottom-2 left-2 bg-black bg-opacity-70 text-white text-xs px-2 py-1 rounded">
                      Photo {index + 1}
                    </span>
                  </div>
                ))}
              </div>
              <p className="text-sm text-green-600 font-medium">
                {imagePreviews.length} photo(s) selected • {MAX_PHOTOS - imagePreviews.length} more can be added
              </p>
            </div>
          )}
          
          {/* File Upload Area */}
          <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center hover:border-green-500 transition-colors duration-200">
            <input
              type="file"
              name="photos"
              onChange={handleImageChange}
              multiple
              accept="image/*"
              className="hidden"
              id="photos"
            />
            <label htmlFor="photos" className="cursor-pointer block">
              <i className="bx bx-camera text-3xl text-gray-400 mb-2"></i>
              <p className="font-medium text-gray-600">Click to upload photos</p>
              <p className="text-sm text-gray-500">or drag and drop</p>
              <p className="text-xs text-gray-400 mt-2">PNG, JPG, JPEG up to 5MB each • Max {MAX_PHOTOS} photos</p>
            </label>
          </div>
          {formData.photos.length === 0 && (
            <p className="text-sm text-red-600 mt-2">
              At least one photo is required
            </p>
          )}
        </div>
      </div>
    </div>
  );

  const renderStep2 = () => (
    <div className="space-y-6">
      <div className="bg-purple-50 border border-purple-200 rounded-lg p-4">
        <h3 className="font-semibold text-purple-800 mb-2">Auction Settings</h3>
        <p className="text-purple-700 text-sm">Configure your auction parameters.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Starting Price (NGN) *
          </label>
          <div className="relative">
            <span className="absolute left-3 top-3 text-gray-500">₦</span>
            <input
              type="number"
              name="startingPrice"
              value={formData.startingPrice}
              onChange={handleChange}
              className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500"
              placeholder="0.00"
              min="0"
              step="0.01"
              required
            />
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Bid Increment (NGN) *
          </label>
          <div className="relative">
            <span className="absolute left-3 top-3 text-gray-500">₦</span>
            <input
              type="number"
              name="bidIncrement"
              value={formData.bidIncrement}
              onChange={handleChange}
              className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500"
              placeholder="500"
              min="100"
              required
            />
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Reserve Price (NGN)
          </label>
          <div className="relative">
            <span className="absolute left-3 top-3 text-gray-500">₦</span>
            <input
              type="number"
              name="reservePrice"
              value={formData.reservePrice}
              onChange={handleChange}
              className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500"
              placeholder="Optional"
              min="0"
              step="0.01"
            />
          </div>
          <p className="text-xs text-gray-500 mt-1">Minimum price you're willing to accept</p>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Buy Now Price (NGN)
          </label>
          <div className="relative">
            <span className="absolute left-3 top-3 text-gray-500">₦</span>
            <input
              type="number"
              name="buyNowPrice"
              value={formData.buyNowPrice}
              onChange={handleChange}
              className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500"
              placeholder="Optional"
              min="0"
              step="0.01"
            />
          </div>
          <p className="text-xs text-gray-500 mt-1">Price for instant purchase</p>
        </div>
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Auction Duration *
        </label>
        <select
          name="auctionDuration"
          value={formData.auctionDuration}
          onChange={handleChange}
          className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500"
          required
        >
          {durations.map(duration => (
            <option key={duration.value} value={duration.value}>
              {duration.label}
            </option>
          ))}
        </select>
      </div>

      {formData.auctionDuration === 'custom' && (
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Custom End Date & Time *
          </label>
          <input
            type="datetime-local"
            name="customEndDate"
            value={formData.customEndDate}
            onChange={handleChange}
            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500"
            required
          />
        </div>
      )}
    </div>
  );

  const renderStep3 = () => (
    <div className="space-y-6">
      <div className="bg-green-50 border border-green-200 rounded-lg p-4">
        <h3 className="font-semibold text-green-800 mb-2">Location & Shipping</h3>
        <p className="text-green-700 text-sm">Where is the item located and how will it be delivered?</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            State/Region *
          </label>
          <select
            name="state"
            value={formData.state}
            onChange={handleChange}
            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500"
            required
          >
            <option value="">Select State</option>
            {nigerianStates.map(state => (
              <option key={state.value} value={state.value}>
                {state.label}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            City/Local Area *
          </label>
          <input
            type="text"
            name="city"
            value={formData.city}
            onChange={handleChange}
            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500"
            placeholder="e.g., Ikeja"
            required
          />
        </div>
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-3">
          Shipping Options *
        </label>
        <div className="space-y-3">
          {shippingOptions.map(option => (
            <label key={option.value} className="flex items-center p-4 border border-gray-300 rounded-lg cursor-pointer hover:bg-gray-50">
              <input
                type="radio"
                name="shippingOption"
                value={option.value}
                checked={formData.shippingOption === option.value}
                onChange={handleChange}
                className="text-green-600 focus:ring-green-500"
              />
              <div className="ml-3">
                <span className="font-medium">{option.label}</span>
                <p className="text-sm text-gray-500">
                  {option.value === 'pickup_only' && "Buyer must pick up the item"}
                  {option.value === 'buyer_pays' && "Buyer pays for shipping costs"}
                  {option.value === 'seller_pays' && "You pay for shipping costs"}
                </p>
              </div>
            </label>
          ))}
        </div>
      </div>

      {formData.shippingOption !== 'pickup_only' && (
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Shipping Cost (NGN) {formData.shippingOption === 'seller_pays' ? '(Estimated)' : '*'}
          </label>
          <div className="relative">
            <span className="absolute left-3 top-3 text-gray-500">₦</span>
            <input
              type="number"
              name="shippingCost"
              value={formData.shippingCost}
              onChange={handleChange}
              className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500"
              placeholder="0.00"
              min="0"
              step="0.01"
              required={formData.shippingOption === 'buyer_pays'}
            />
          </div>
        </div>
      )}

      <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
        <div className="flex items-start">
          <i className="bx bx-info-circle text-yellow-600 text-xl mr-3 mt-1"></i>
          <div>
            <h4 className="font-medium text-yellow-800">Auction Rules</h4>
            <ul className="text-yellow-700 text-sm mt-2 space-y-1">
              <li>• Once a bid is placed, it cannot be withdrawn</li>
              <li>• You must sell to the highest bidder if reserve price is met</li>
              <li>• All auctions are binding agreements</li>
              <li>• We charge a 5% commission on successful auctions</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-gray-50">
      <AuthNavbar />
      
      <div className="max-w-4xl mx-auto py-8 px-4">
        <div className="bg-white rounded-lg shadow-md overflow-hidden">
          {/* Header */}
          <div className="bg-green-600 py-6 px-6">
            <h2 className="text-2xl font-bold text-white text-center">Post an Auction</h2>
            <p className="text-green-100 text-center mt-2">Step {currentStep} of 3</p>
          </div>

          {/* Progress Bar */}
          <div className="bg-gray-200 h-2">
            <div 
              className="bg-green-600 h-2 transition-all duration-300"
              style={{ width: `${(currentStep / 3) * 100}%` }}
            ></div>
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit} className="p-6">
            {currentStep === 1 && renderStep1()}
            {currentStep === 2 && renderStep2()}
            {currentStep === 3 && renderStep3()}

            {/* Navigation Buttons */}
            <div className="flex justify-between mt-8 pt-6 border-t border-gray-200">
              {currentStep > 1 ? (
                <button
                  type="button"
                  onClick={prevStep}
                  className="px-6 py-3 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors duration-200 font-medium"
                >
                  <i className="bx bx-chevron-left mr-2"></i>
                  Back
                </button>
              ) : (
                <Link
                  to="/"
                  className="px-6 py-3 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors duration-200 font-medium"
                >
                  <i className="bx bx-home mr-2"></i>
                  Home
                </Link>
              )}

              {currentStep < 3 ? (
                <button
                  type="button"
                  onClick={nextStep}
                  className="px-6 py-3 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors duration-200 font-medium"
                >
                  Continue
                  <i className="bx bx-chevron-right ml-2"></i>
                </button>
              ) : (
                <button
                  type="submit"
                  disabled={loading}
                  className="px-6 py-3 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors duration-200 font-medium disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {loading ? (
                    'Posting...'
                  ) : (
                    <>
                      <i className="bx bx-gavel mr-2"></i>
                      Post Auction
                    </>
                  )}
                </button>
              )}
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default PostAuction;