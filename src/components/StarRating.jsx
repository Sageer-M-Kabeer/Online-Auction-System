import React, { useState } from "react";

const StarRating = ({ onRating }) => {
  const [rating, setRating] = useState(0);
  const [hover, setHover] = useState(0);

  return (
    <div style={{ display: "flex", justifyContent: "center", gap: 10 }}>
      {[1, 2, 3, 4, 5].map((star) => (
        <span
          key={star}
          onClick={() => {
            setRating(star);
            onRating(star);
          }}
          onMouseEnter={() => setHover(star)}
          onMouseLeave={() => setHover(0)}
          style={{
            fontSize: 45,
            cursor: "pointer",
            color: (hover || rating) >= star ? "#fbbc04" : "#ced4da",
            transition: "0.2s",
          }}
        >
          ★
        </span>
      ))}
    </div>
  );
};

export default StarRating;
