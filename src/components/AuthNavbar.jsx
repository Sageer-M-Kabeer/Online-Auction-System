import React from 'react';
import { Link } from 'react-router-dom';

const AuthNavbar = () => {
  return (
    <nav className="flex justify-between items-center bg-[#00b824] py-4 px-4 md:px-8 shadow-md">

      {/* Typography Logo */}
      <Link to="/" className="leading-none">
        <div className="flex flex-col items-start">
          <span className="font-[League Spartan] text-2xl md:text-3xl font-bold tracking-tight text-white">
            Online<span className="align-top"></span>Auction<span className="align-top">.</span>
          </span>

          <span className="font-[Quicksand] text-[9px] md:text-[10px] tracking-[0.3em] uppercase text-white/80 mt-1 ml-1">
            Bid today, own forever
          </span>
        </div>
      </Link>

      {/* Back to Home */}
      <Link 
        to="/" 
        className="text-white hover:text-gray-200 transition-colors duration-200 flex items-center gap-2 text-sm md:text-base"
      >
        <i className="bx bx-home text-lg"></i>
        Back to Home
      </Link>
    </nav>
  );
};

export default AuthNavbar;
