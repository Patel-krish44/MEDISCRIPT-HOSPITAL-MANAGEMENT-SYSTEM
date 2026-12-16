/**
 * Component: SearchBar
 * Description: Reusable debounced search input with clear button.
 */

import React, { useState, useEffect } from "react";

const SearchBar = ({
  value,
  onChange,
  placeholder = "Search...",
  debounceMs = 300,
}) => {
  const [localValue, setLocalValue] = useState(value);

  useEffect(() => {
    const timer = setTimeout(() => {
      onChange(localValue);
    }, debounceMs);

    return () => clearTimeout(timer);
  }, [localValue, debounceMs, onChange]);

  useEffect(() => {
    setLocalValue(value);
  }, [value]);

  const handleClear = () => {
    setLocalValue("");
    onChange("");
  };

  return (
    <div style={{ position: "relative", width: "100%", maxWidth: "460px" }}>
      <div
        style={{
          position: "relative",
          display: "flex",
          alignItems: "center",
        }}
      >
        <i
          className="fas fa-search"
          style={{
            position: "absolute",
            left: "14px",
            color: "#94a3b8",
            fontSize: "15px",
            pointerEvents: "none",
          }}
        />
        <input
          type="text"
          value={localValue}
          onChange={(e) => setLocalValue(e.target.value)}
          placeholder={placeholder}
          style={{
            width: "100%",
            padding: "11px 40px 11px 40px",
            borderRadius: "12px",
            border: "1.5px solid #e2e8f0",
            fontSize: "14px",
            background: "#f8fafc",
            color: "#0f172a",
            transition: "all 0.2s",
            outline: "none",
          }}
          onFocus={(e) => {
            e.target.style.borderColor = "#4f46e5";
            e.target.style.background = "#ffffff";
            e.target.style.boxShadow = "0 0 0 3px rgba(79, 70, 229, 0.12)";
          }}
          onBlur={(e) => {
            e.target.style.borderColor = "#e2e8f0";
            e.target.style.background = "#f8fafc";
            e.target.style.boxShadow = "none";
          }}
        />
        {localValue && (
          <button
            type="button"
            onClick={handleClear}
            style={{
              position: "absolute",
              right: "10px",
              background: "none",
              border: "none",
              color: "#94a3b8",
              cursor: "pointer",
              padding: "4px 6px",
              fontSize: "15px",
              transition: "color 0.2s",
            }}
            onMouseEnter={(e) => (e.currentTarget.style.color = "#ef4444")}
            onMouseLeave={(e) => (e.currentTarget.style.color = "#94a3b8")}
            title="Clear search"
          >
            <i className="fas fa-times-circle" />
          </button>
        )}
      </div>
    </div>
  );
};

export default SearchBar;
