import React, { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import logo from "../assets/logo.png";

const Navbar = () => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    const token = localStorage.getItem("access");
    setIsLoggedIn(!!token);
  }, []);

  const handleLogout = () => {
    localStorage.removeItem("access");
    setIsLoggedIn(false);
    setIsMenuOpen(false);
    navigate("/signin");
  };

  return (
    <nav className="flex justify-between items-center bg-[#00b824] sticky top-0 shadow-md py-4 px-4 md:py-0 md:px-8 z-50">

      {/* Logo */}
       <Link to="/" onClick={() => setIsMenuOpen(false)}>
        <div className="flex flex-col items-start leading-none">
          <span className="font-[League Spartan] text-3xl md:text-4xl font-bold tracking-tight text-white">
            Online<span className="align-top"></span>Auction<span className="align-top">.</span>
          </span>

          <span className="font-[Quicksand] text-[10px] md:text-xs tracking-[0.35em] uppercase text-white/80 mt-1 ml-1">
            Bid today, own forever
          </span>
        </div>
      </Link>

      {/* DESKTOP NAVIGATION */}
      <div className="hidden md:flex gap-6 lg:gap-8 items-center text-white">

        {!isLoggedIn ? (
          <>
            <Link to="/signin" className="hover:text-gray-200 flex items-center gap-2">
              <i className="bx bx-log-in"></i> Sign In
            </Link>
            <Link to="/register" className="hover:text-gray-200 flex items-center gap-2">
              <i className="bx bx-user-plus"></i> Register
            </Link>
          </>
        ) : (
          <>
            <Link to="/profile" className="hover:text-gray-200 flex items-center gap-2">
              <i className="bx bx-user"></i> My Profile
            </Link>
            <button onClick={handleLogout} className="hover:text-gray-200 flex items-center gap-2">
              <i className="bx bx-log-out"></i> Logout
            </button>
          </>
        )}

        {/* SELL / POST AUCTION */}
        {isLoggedIn && (
          <Link 
            to="/seller-gate"
            className="bg-orange-500 py-2 px-4 rounded hover:bg-orange-600 flex items-center gap-2"
          >
            <i className="bx bx-plus-circle"></i>
            Post Auction
          </Link>
        )}

      </div>

      {/* MOBILE MENU BUTTON */}
      <button 
        className="md:hidden bg-green-700 text-white p-3 rounded-xl shadow-lg border-2 border-white/20"
        onClick={() => setIsMenuOpen(!isMenuOpen)}
        aria-label="Toggle menu"
      >
        <i className="bx bx-menu text-2xl"></i>
      </button>

      {/* MOBILE NAVIGATION */}
      <div className={`fixed top-0 right-0 h-full w-80 bg-[#00b824] md:hidden shadow-2xl transition-transform duration-300 z-50 ${
        isMenuOpen ? "translate-x-0" : "translate-x-full"
      }`}>

        {/* HEADER */}
        <div className="flex justify-between items-center p-6 bg-green-700 border-b border-green-600">
          <div className="flex items-center gap-3">
            <img src={logo} className="w-10 h-10 rounded-full" alt="" />
            <span className="text-white font-bold text-lg">Online Auction</span>
          </div>
          <button 
            onClick={() => setIsMenuOpen(false)}
            className="text-white p-3 bg-green-800 rounded-xl border border-white/20"
          >
            <i className="bx bx-x text-2xl"></i>
          </button>
        </div>

        {/* LINKS */}
        <div className="flex flex-col p-6 space-y-3 h-[calc(100vh-80px)] overflow-y-auto">

          <Link 
            to="/" 
            onClick={() => setIsMenuOpen(false)}
            className="text-white hover:bg-green-700 p-4 rounded-xl flex items-center gap-4"
          >
            <i className="bx bx-home text-xl"></i> Home
          </Link>

          <Link 
            to="/categories" 
            onClick={() => setIsMenuOpen(false)}
            className="text-white hover:bg-green-700 p-4 rounded-xl flex items-center gap-4"
          >
            <i className="bx bx-category text-xl"></i> Categories
          </Link>

          {/* AUTH SECTION */}
          {!isLoggedIn ? (
            <>
              <Link 
                to="/signin"
                onClick={() => setIsMenuOpen(false)}
                className="text-white hover:bg-green-700 p-4 rounded-xl flex items-center gap-4"
              >
                <i className="bx bx-log-in text-xl"></i> Sign In
              </Link>

              <Link 
                to="/register"
                onClick={() => setIsMenuOpen(false)}
                className="text-white hover:bg-green-700 p-4 rounded-xl flex items-center gap-4"
              >
                <i className="bx bx-user-plus text-xl"></i> Register
              </Link>
            </>
          ) : (
            <>
              <Link 
                to="/profile"
                onClick={() => setIsMenuOpen(false)}
                className="text-white hover:bg-green-700 p-4 rounded-xl flex items-center gap-4"
              >
                <i className="bx bx-user text-xl"></i> My Profile
              </Link>

              <button
                onClick={handleLogout}
                className="text-white hover:bg-green-700 p-4 rounded-xl flex items-center gap-4 text-left"
              >
                <i className="bx bx-log-out text-xl"></i> Logout
              </button>

              {/* POST AUCTION BUTTON (MOBILE) */}
              <Link 
                to="/seller-gate"
                onClick={() => setIsMenuOpen(false)}
                className="bg-orange-500 text-white py-4 px-4 rounded-xl flex items-center gap-4 justify-center text-lg font-bold mt-2"
              >
                <i className="bx bx-plus-circle text-2xl"></i>
                Post Auction
              </Link>
            </>
          )}

          {/* EXTRA LINKS */}
          <div className="border-t border-green-600 pt-5 mt-auto">
            <div className="grid grid-cols-2 gap-3">

              <Link to="/saved-items" onClick={() => setIsMenuOpen(false)}
                className="text-white hover:bg-green-700 p-3 rounded-lg flex items-center gap-3">
                <i className="bx bx-bookmark text-xl"></i> Saved
              </Link>

              <Link to="/about" onClick={() => setIsMenuOpen(false)}
                className="text-white hover:bg-green-700 p-3 rounded-lg flex items-center gap-3">
                <i className="bx bx-info-circle text-xl"></i> About
              </Link>

              <Link to="/help" onClick={() => setIsMenuOpen(false)}
                className="text-white hover:bg-green-700 p-3 rounded-lg flex items-center gap-3">
                <i className="bx bx-help-circle text-xl"></i> Help
              </Link>

            </div>
          </div>
        </div>
      </div>

      {/* BACKDROP */}
      {isMenuOpen && (
        <div 
          className="fixed inset-0 bg-black bg-opacity-10 backdrop-blur-sm z-40 md:hidden"
          onClick={() => setIsMenuOpen(false)}
        />
      )}
    </nav>
  );
};

export default Navbar;
