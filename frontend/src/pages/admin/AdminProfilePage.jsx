import React, { useState } from "react";
import { useAuth } from "../../context/AuthContext";
import AvatarUploader from "../../components/profile/AvatarUploader";
import AccountSecurityForms from "../../components/profile/AccountSecurityForms";
import "../../styles/storefront/ProfilePage.css";

const AdminProfilePage = () => {
  const { user } = useAuth();
  const [toast, setToast] = useState(null);

  const showToast = (message, type = "success") => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3500);
  };

  return (
    <div className="profile-page-root">
      {toast && (
        <div className={`profile-floating-toast ${toast.type}`}>
          {toast.message}
        </div>
      )}

      <div className="profile-header-card">
        <AvatarUploader fallbackInitial="A" onToast={showToast} />

        <div className="profile-user-details">
          <span className="editorial-eyebrow">ADMIN ACCOUNT</span>
          <h1 className="profile-user-name">{user?.name || "Admin"}</h1>
          <p className="profile-user-email">{user?.email}</p>
          <div className="profile-meta-tags">
            <span className="profile-role-pill">{user?.role || "admin"}</span>
          </div>
        </div>
      </div>

      <AccountSecurityForms onToast={showToast} />
    </div>
  );
};

export default AdminProfilePage;