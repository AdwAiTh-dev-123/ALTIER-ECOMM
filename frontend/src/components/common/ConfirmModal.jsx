import React from "react";
import "../../styles/common/ConfirmModal.css";

export const ConfirmModal = ({
  isOpen,
  title,
  message,
  children,
  warning = "",
  confirmText = "Confirm",
  cancelText = "Cancel",
  variant = "danger", 
  loading = false,
  onConfirm,
  onCancel,
}) => {
  if (!isOpen) return null;

  const confirmClass =
    variant === "success" ? "btn-confirm-unblock" : "btn-confirm-block";

  return (
    <div
      className="admin-modal-backdrop"
      onClick={() => {
        if (!loading) onCancel?.();
      }}
    >
      <div className="admin-modal-box" onClick={(e) => e.stopPropagation()}>
        <h3 className="admin-modal-title">{title}</h3>

        <p className="admin-modal-message">
          {children || message}
          {warning && <span className="admin-modal-warning"> {warning}</span>}
        </p>

        <div className="admin-modal-actions">
          <button
            type="button"
            className="admin-btn-secondary"
            onClick={onCancel}
            disabled={loading}
          >
            {cancelText}
          </button>
          <button
            type="button"
            className={`admin-modal-confirm-btn ${confirmClass}`}
            onClick={onConfirm}
            disabled={loading}
          >
            {loading ? "Processing..." : confirmText}
          </button>
        </div>
      </div>
    </div>
  );
};

export default ConfirmModal;
