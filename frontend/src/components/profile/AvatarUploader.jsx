import React, { useState, useRef } from "react";
import { useAuth } from "../../context/AuthContext";
import { updateAvatarApi } from "../../api/authApi";

const AvatarUploader = ({ fallbackInitial = "U", onToast }) => {
  const { user, checkSession } = useAuth();
  const [isUploadingAvatar, setIsUploadingAvatar] = useState(false);
  const fileInputRef = useRef(null);

  const handleAvatarClick = () => {
    fileInputRef.current?.click();
  };

  const handleAvatarChange = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      onToast?.("Please upload a valid image file (PNG, JPG, WEBP).", "error");
      return;
    }

    const formData = new FormData();
    formData.append("avatar", file);

    try {
      setIsUploadingAvatar(true);
      await updateAvatarApi(formData);
      onToast?.("Profile photo updated successfully!");
      if (checkSession) {
        await checkSession();
      }
    } catch (err) {
      onToast?.(
        err.response?.data?.message || "Failed to upload profile picture",
        "error",
      );
    } finally {
      setIsUploadingAvatar(false);
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  };

  const avatarSrc = user?.avatar || user?.picture;

  return (
    <>
      <input
        type="file"
        ref={fileInputRef}
        onChange={handleAvatarChange}
        accept="image/*"
        className="profile-hidden-input"
      />

      <div className="profile-avatar-wrapper">
        <div
          className="profile-avatar-circle"
          onClick={handleAvatarClick}
          title="Click to change profile picture"
        >
          {avatarSrc ? (
            <img
              src={avatarSrc}
              alt={user?.name || "User"}
              className="profile-avatar-img"
            />
          ) : (
            <span>
              {(user?.name || fallbackInitial).charAt(0).toUpperCase()}
            </span>
          )}

          <div className="profile-avatar-hover-overlay">
            <svg
              width="20"
              height="20"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z" />
              <circle cx="12" cy="13" r="4" />
            </svg>
            <span>Edit</span>
          </div>

          {isUploadingAvatar && (
            <div className="avatar-uploading-overlay">
              <div className="avatar-mini-spinner"></div>
              <span>Uploading...</span>
            </div>
          )}
        </div>

        <button
          type="button"
          className="avatar-upload-badge-btn"
          onClick={handleAvatarClick}
          title="Upload new profile picture"
          aria-label="Upload new profile picture"
        >
          <svg
            width="15"
            height="15"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z" />
            <circle cx="12" cy="13" r="4" />
          </svg>
        </button>
      </div>
    </>
  );
};

export default AvatarUploader;
