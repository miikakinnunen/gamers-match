import React, { useState } from "react";

import "../css/Avatar.css"

function Avatar({ src, alt, name, size = 50, online }) {
  const [imageError, setImageError] = useState(false);


  // Fallback image if the src fails to load
  const fallbackImage = "/profile-photo/placeholder.png"; // Replace with your fallback image path

  // Get user initials from their name
  const getInitials = (name) => {
    if (!name) return "";
    const nameParts = name.split(' ');
    const initials = nameParts.map((part) => part[0].toUpperCase()).slice(0, 2).join('');
    return initials;
  };

  return (
    <div className={online ? "avatar-online" : "avatar"} style={{ width: size, height: size }}>
      {src && !imageError ? (
        <img
          src={src}
          alt={alt || name}
          className="avatar-img"
          onError={() => setImageError(true)} // If image fails, show fallback
          style={{ width: size, height: size }}
        />
      ) : (
        <div className="avatar-fallback" style={{ width: size, height: size }}>
          {name ? getInitials(name) : <img src={fallbackImage} alt="fallback-avatar" />}
        </div>
      )}
    </div>
  );
}

export default Avatar;