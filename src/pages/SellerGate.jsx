// src/pages/SellerGate.jsx
import React, { useEffect, useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";

const SellerGate = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const checkVerification = async () => {
      try {
        const token = localStorage.getItem("access");

        const response = await axios.get(
          "http://127.0.0.1:8000/api/users/check-verification/",
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        );

        // Delay to show animation properly
        setTimeout(() => {
          if (response.data.is_verified) {
            navigate("/post-auction");
          } else {
            navigate("/verify-seller");
          }
          setLoading(false);
        }, 1200);

      } catch (error) {
        console.error("Error checking verification:", error);
        setLoading(false);
      }
    };

    checkVerification();
  }, [navigate]);

  if (!loading) return null;

  return (
    <div className="flex items-center justify-center min-h-screen bg-gray-100 animate-fadeIn">
      <div className="bg-white shadow-xl rounded-2xl p-10 flex flex-col items-center space-y-6 w-[350px] animate-scaleUp">
        
        {/* Loading Spinner */}
        <div className="w-14 h-14 border-4 border-blue-500 border-t-transparent rounded-full animate-spin"></div>

        <h2 className="text-xl font-semibold text-gray-800 text-center">
          Checking Your Seller Verification…
        </h2>

        <p className="text-gray-500 text-center text-sm">
          Please wait while we confirm your verification status.
        </p>

      </div>

      {/* Tailwind custom animations */}
      <style>{`
        @keyframes fadeIn {
          from { opacity: 0 }
          to { opacity: 1 }
        }
        .animate-fadeIn {
          animation: fadeIn 0.5s ease-in-out;
        }

        @keyframes scaleUp {
          0% {
            opacity: 0;
            transform: scale(.8);
          }
          100% {
            opacity: 1;
            transform: scale(1);
          }
        }
        .animate-scaleUp {
          animation: scaleUp 0.4s ease-out;
        }
      `}</style>
    </div>
  );
};

export default SellerGate;
