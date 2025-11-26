import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

const Category = () => {
  const navigate = useNavigate();
  const [categories, setCategories] = useState([]);
  const [showAll, setShowAll] = useState(false);
  const displayedCategories = showAll ? categories : categories.slice(0, 8);

  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const token = localStorage.getItem('access');
        const res = await fetch('http://127.0.0.1:8000/api/auctions/categories/', {
          method: 'GET',
          headers: token ? { 'Authorization': `Bearer ${token}` } : {}
        });

        const data = await res.json();
        console.log("RAW API:", data);

        // ----------------------------------------------
        // 1️⃣ Filter: hide categories with 0 auctions
        // 2️⃣ Sort: order by auction_count DESC
        // 3️⃣ Map to UI structure safely
        // ----------------------------------------------
        const formatted = data
          .filter(item => item.auction_count >= 1)            // SHOW ONLY >=1 ADS
          .sort((a, b) => b.auction_count - a.auction_count)   // ORDER DESC
          .map(item => ({
            cat: item.name,
            img: item.icon,
            ads: item.auction_count,       // REAL auction count
            id: item.id
          }));

        setCategories(formatted);
      } catch (error) {
        console.error("Category fetch error:", error);
      }
    };

    fetchCategories();
  }, []);

  return (
    <div className="category bg-white rounded-lg shadow-md overflow-hidden">
      
      {/* Mobile Toggle */}
      <div className="lg:hidden p-4 border-b border-gray-200">
        <button
          onClick={() => setShowAll(!showAll)}
          className="w-full bg-green-600 text-white py-2 rounded-md hover:bg-green-700 transition-colors duration-200 flex items-center justify-center gap-2"
        >
          <span>{showAll ? 'Show Less' : 'Show All Categories'}</span>
          <i className={`bx bx-chevron-${showAll ? 'up' : 'down'}`}></i>
        </button>
      </div>

      {/* Categories List */}
      <div className="max-h-96 lg:max-h-none overflow-y-auto">
        {displayedCategories.map((cat, index) => (
          <div
            onClick={() => navigate(`/category/${cat.id}`)}
            key={cat.id || index}
            className="card flex items-center p-3 md:p-4 hover:bg-gray-50 hover:cursor-pointer border-b border-gray-200 last:border-b-0 transition-colors duration-200"
          >
            <img 
              src={cat.img} 
              alt={cat.cat}
              className="w-8 h-8 md:w-10 md:h-10 object-cover mr-3 md:mr-4 shrink-0"
            />
            <div className="flex-1 min-w-0">
              <p className="text-green-600 font-medium text-sm md:text-base truncate">
                {cat.cat}
              </p>
              <p className="text-gray-500 text-xs md:text-sm">
                {cat.ads} Auctions
              </p>
            </div>
          </div>
        ))}
      </div>

      {/* Show More/Less Indicator */}
      {!showAll && categories.length > 8 && (
        <div className="lg:hidden p-3 border-t border-gray-200 bg-gray-50">
          <p className="text-center text-gray-600 text-sm">
            +{categories.length - 8} more categories
          </p>
        </div>
      )}
    </div>
  );
};

export default Category;
