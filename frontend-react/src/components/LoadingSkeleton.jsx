/**
 * Component: LoadingSkeleton
 * Description: Renders the LoadingSkeleton UI and handles associated logic.
 * Note: Formatted automatically.
 */

import React from "react";

/**
 * LoadingSkeleton Component
 * Displays animated loading placeholders
 *
 * @param {string} type - Type of skeleton (card, table, list, text)
 * @param {number} count - Number of skeleton items to show
 */
const LoadingSkeleton = ({ type = "card", count = 1 }) => {
  const skeletonStyle = {
    background: "linear-gradient(90deg, #f0f0f0 25%, #e0e0e0 50%, #f0f0f0 75%)",
    backgroundSize: "200% 100%",
    animation: "loading 1.5s infinite",
    borderRadius: "8px",
  };

  const renderCard = () => (
    <div
      style={{
        background: "white",
        padding: "1.5rem",
        borderRadius: "16px",
        boxShadow: "0 4px 6px rgba(0,0,0,0.1)",
        marginBottom: "1rem",
      }}
    >
      <div
        style={{
          ...skeletonStyle,
          height: "24px",
          width: "60%",
          marginBottom: "1rem",
        }}
      ></div>
      <div
        style={{
          ...skeletonStyle,
          height: "16px",
          width: "100%",
          marginBottom: "0.5rem",
        }}
      ></div>
      <div style={{ ...skeletonStyle, height: "16px", width: "80%" }}></div>
    </div>
  );

  const renderTable = () => (
    <div
      style={{ background: "white", borderRadius: "16px", overflow: "hidden" }}
    >
      <div
        style={{ ...skeletonStyle, height: "48px", marginBottom: "1px" }}
      ></div>
      {[...Array(5)].map((_, i) => (
        <div
          key={i}
          style={{ ...skeletonStyle, height: "56px", marginBottom: "1px" }}
        ></div>
      ))}
    </div>
  );

  const renderList = () => (
    <div style={{ background: "white", padding: "1rem", borderRadius: "16px" }}>
      {[...Array(count)].map((_, i) => (
        <div
          key={i}
          style={{ display: "flex", gap: "1rem", marginBottom: "1rem" }}
        >
          <div
            style={{
              ...skeletonStyle,
              height: "48px",
              width: "48px",
              borderRadius: "50%",
            }}
          ></div>
          <div style={{ flex: 1 }}>
            <div
              style={{
                ...skeletonStyle,
                height: "16px",
                width: "40%",
                marginBottom: "0.5rem",
              }}
            ></div>
            <div
              style={{ ...skeletonStyle, height: "14px", width: "60%" }}
            ></div>
          </div>
        </div>
      ))}
    </div>
  );

  const renderText = () => (
    <div>
      {[...Array(count)].map((_, i) => (
        <div
          key={i}
          style={{
            ...skeletonStyle,
            height: "16px",
            width: "100%",
            marginBottom: "0.5rem",
          }}
        ></div>
      ))}
    </div>
  );

  const renderSkeleton = () => {
    switch (type) {
      case "table":
        return renderTable();
      case "list":
        return renderList();
      case "text":
        return renderText();
      case "card":
      default:
        return [...Array(count)].map((_, i) => (
          <div key={i}>{renderCard()}</div>
        ));
    }
  };

  return (
    <>
      <style>{`
                @keyframes loading {
                    0% { background-position: 200% 0; }
                    100% { background-position: -200% 0; }
                }
            `}</style>
      {renderSkeleton()}
    </>
  );
};

export default LoadingSkeleton;
