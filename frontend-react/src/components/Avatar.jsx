/**
 * Component: Avatar
 * Description: Renders the Avatar UI and handles associated logic.
 * Note: Formatted automatically.
 */

import React, { useState } from "react";

/**
 * Avatar component — shows profile image if available, falls back to initial letter circle.
 * Props:
 *   name         {string}  — user's display name (used for fallback initial)
 *   profileImage {string}  — filename from DB (e.g. "abc.jpg") OR full URL
 *   size         {number}  — diameter in px (default 56)
 *   fontSize     {number}  — font size for fallback initial (default auto)
 *   style        {object}  — extra style overrides
 */
const BACKEND = "http://localhost:5000";

const Avatar = ({
  name = "",
  profileImage,
  size = 56,
  fontSize,
  style = {},
}) => {
  const [imgError, setImgError] = useState(false);

  const initial = (name || "?").charAt(0).toUpperCase();
  const fs = fontSize || Math.round(size * 0.4);

  // Build full URL: if profileImage starts with http use as-is, else prefix backend uploads path
  const src = profileImage
    ? profileImage.startsWith("http")
      ? profileImage
      : `${BACKEND}/uploads/${profileImage}`
    : null;

  const baseStyle = {
    width: size,
    height: size,
    minWidth: size,
    borderRadius: "50%",
    objectFit: "cover",
    border: "2px solid #e5e7eb",
    ...style,
  };

  if (src && !imgError) {
    return (
      <img
        src={src}
        alt={name}
        style={baseStyle}
        onError={() => setImgError(true)}
      />
    );
  }

  // Fallback: gradient circle with initial
  return (
    <div
      style={{
        ...baseStyle,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        background: "linear-gradient(135deg, #4f46e5 0%, #6366f1 100%)",
        color: "white",
        fontSize: fs,
        fontWeight: 700,
        border: "2px solid rgba(99,102,241,0.3)",
      }}
    >
      {initial}
    </div>
  );
};

export default Avatar;
