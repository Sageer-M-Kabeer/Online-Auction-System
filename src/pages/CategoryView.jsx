import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import Navbar from '../components/Navbar';

const CategoryView = () => {
  const { id } = useParams(); // category id from URL
  const [category, setCategory] = useState(null); // current category
  const [categories, setCategories] = useState([]); // all categories for related categories
  const [items, setItems] = useState([]); // auctions in this category
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchCategoryData = async () => {
      setLoading(true);
      const token = localStorage.getItem('access');

      try {
        // Fetch single category
        const catRes = await fetch(`http://127.0.0.1:8000/api/auctions/categories/${id}`, {
          method: 'GET',
          headers: token ? { 'Authorization': `Bearer ${token}` } : {}
        });
        const catData = await catRes.json();

        setCategory(catData); // set single category

        // Fetch all categories for "Related Categories"
        const allCatRes = await fetch('http://127.0.0.1:8000/api/auctions/categories/', {
          method: 'GET',
          headers: token ? { 'Authorization': `Bearer ${token}` } : {}
        });
        const allCatData = await allCatRes.json();
        setCategories(allCatData);

        // Fetch auctions for this category
        const itemsRes = await fetch(`http://127.0.0.1:8000/api/auctions/categories/${id}`, {
          method: 'GET',
          headers: token ? { 'Authorization': `Bearer ${token}` } : {}
        });
        const itemsData = await itemsRes.json();
        setItems(itemsData.auctions);

      } catch (error) {
        console.error(error);
        setCategory(null);
        setItems([]);
      } finally {
        setLoading(false);
      }
    };

    fetchCategoryData();
  }, [id]);

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Navbar />
        <div className="max-w-7xl mx-auto py-8 px-4 text-center">Loading...</div>
      </div>
    );
  }

  if (!category) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Navbar />
        <div className="max-w-7xl mx-auto py-12 text-center">
          <h2 className="text-2xl font-bold text-gray-800 mb-2">Category Not Found</h2>
          <Link
            to="/"
            className="bg-green-600 text-white px-6 py-3 rounded-lg hover:bg-green-700 transition-colors duration-200"
          >
            Back to Home
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />

      <div className="max-w-7xl mx-auto py-8 px-4">
        {/* Category Header */}
        <div className="bg-white rounded-lg shadow-md p-6 mb-6 flex items-center gap-4">
          <img
            src={category.icon}
            alt={category.name}
            className="w-16 h-16 object-cover rounded-lg"
          />
          <div>
            <h1 className="text-3xl font-bold text-gray-800">{category.name} Auctions</h1>
          </div>
        </div>

        {/* Auctions Grid */}
        {items.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {items.map(item => (
              <Link
                key={item.id}
                to={`/item/${item.id}`}
                className="bg-white rounded-lg shadow-md overflow-hidden hover:shadow-lg transition-shadow duration-200 group"
              >
                <img
                  src={item.primary_photo || 'https://via.placeholder.com/300'}
                  alt={item.title}
                  className="w-full h-48 object-cover"
                />
                <div className="p-4">
                  <h3 className="font-semibold text-gray-800 group-hover:text-green-600 mb-2 line-clamp-2">{item.title}</h3>
                  <p className="text-green-600 font-bold mb-1">NGN {item.current_bid?.toLocaleString()}</p>
                  <p className="text-gray-500 text-sm">Starting: NGN {item.starting_price?.toLocaleString()}</p>
                </div>
              </Link>
            ))}
          </div>
        ) : (
          <div className="text-center py-12 bg-white rounded-lg shadow-md">
            <h3 className="text-xl font-semibold text-gray-800 mb-2">No Active Auctions</h3>
            <p className="text-gray-600">There are no active auctions in this category right now.</p>
          </div>
        )}

        {/* Related Categories */}
        <div className="mt-12">
          <h3 className="text-2xl font-bold text-gray-800 mb-6">Browse Other Categories</h3>
          <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-4">
            {categories
              .filter(cat => cat.id !== id)
              .slice(0, 5)
              .map(cat => (
                <Link
                  key={cat.id}
                  to={`/category/${cat.id}`}
                  className="bg-white rounded-lg shadow-sm p-4 text-center hover:shadow-md transition-shadow duration-200 border border-gray-200 hover:border-green-300"
                >
                  <img
                    src={cat.icon}
                    alt={cat.name}
                    className="w-12 h-12 object-cover mx-auto mb-2 rounded-lg"
                  />
                  <span className="text-sm font-medium text-gray-800">{cat.name}</span>
                </Link>
              ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default CategoryView;
