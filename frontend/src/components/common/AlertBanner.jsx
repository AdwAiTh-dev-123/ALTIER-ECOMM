import React from "react";

export const AlertBanner = ({
  message,
  type = "success",
  onClose,
  className = "",
  style,
}) => {
  if (!message) return null;

  const variantClass = type === "error" ? "alert-danger" : "alert-success";

  return (
    <div
      className={`admin-alert-banner ${variantClass} ${className}`.trim()}
      style={style}
      role="alert"
    >
      <span>{message}</span>
      {onClose && (
        <button
          type="button"
          onClick={onClose}
          aria-label="Dismiss message"
          style={{
            background: "none",
            border: "none",
            cursor: "pointer",
            marginLeft: "12px",
            fontWeight: "bold",
          }}
        >
          ×
        </button>
      )}
    </div>
  );
};

export default AlertBanner;
