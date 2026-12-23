import React, { useState, useEffect } from "react";
import { useAuth } from "../../context/AuthContext";
import {
  updateProfileApi,
  sendChangeEmailOtpApi,
  changeEmailApi,
  changePasswordApi,
} from "../../api/authApi";
import OtpInput from "../auth/OtpInput";

const AccountSecurityForms = ({ onToast }) => {
  const { user, checkSession, updateUser } = useAuth();

  const [nameInput, setNameInput] = useState(user?.name || "");
  const [isSavingName, setIsSavingName] = useState(false);
  const [nameFieldError, setNameFieldError] = useState("");
  const [nameSuccess, setNameSuccess] = useState("");

  useEffect(() => {
    if (user?.name) setNameInput(user.name);
  }, [user?.name]);

  const [newEmail, setNewEmail] = useState("");
  const [emailOtp, setEmailOtp] = useState("");
  const [emailStep, setEmailStep] = useState("FORM"); // "FORM" | "OTP"
  const [emailTimer, setEmailTimer] = useState(60);
  const [emailFieldError, setEmailFieldError] = useState("");
  const [emailStatus, setEmailStatus] = useState({
    loading: false,
    error: "",
    success: "",
  });

  useEffect(() => {
    if (emailStep !== "OTP" || emailTimer <= 0) return;
    const interval = setInterval(() => {
      setEmailTimer((prev) => prev - 1);
    }, 1000);
    return () => clearInterval(interval);
  }, [emailStep, emailTimer]);

  const canResendEmailOtp = emailTimer === 0;

  const [passwordData, setPasswordData] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  });
  const [showCurrentPassword, setShowCurrentPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [passwordFieldErrors, setPasswordFieldErrors] = useState({});
  const [passwordStatus, setPasswordStatus] = useState({
    loading: false,
    error: "",
    success: "",
  });

  const passwordChecks = {
    length: passwordData.newPassword.length >= 8,
    upper: /[A-Z]/.test(passwordData.newPassword),
    lower: /[a-z]/.test(passwordData.newPassword),
    number: /[0-9]/.test(passwordData.newPassword),
    special: /[!@#$%^&*(),.?":{}|<>]/.test(passwordData.newPassword),
  };
  const isPasswordSecure = Object.values(passwordChecks).every(Boolean);

  const handleSaveName = async (e) => {
    e.preventDefault();
    const trimmed = nameInput.trim();

    if (!trimmed) {
      setNameFieldError("Please enter your name.");
      return;
    }
    if (
      trimmed.length < 2 ||
      trimmed.length > 50 ||
      !/^[a-zA-Z\s'-]+$/.test(trimmed)
    ) {
      setNameFieldError(
        "Please enter a valid name (2-50 characters, letters, spaces, hyphens, and apostrophes only).",
      );
      return;
    }
    if (trimmed === user?.name) return;

    setIsSavingName(true);
    setNameFieldError("");
    setNameSuccess("");

    try {
      const res = await updateProfileApi({ name: trimmed });
      if (res.data?.success) {
        updateUser?.({ name: trimmed });
        await checkSession?.();
        setNameSuccess("Name updated successfully!");
        onToast?.("Name updated successfully!");
      }
    } catch (err) {
      const msg = err.response?.data?.message || "Failed to update name";
      setNameFieldError(msg);
      onToast?.(msg, "error");
    } finally {
      setIsSavingName(false);
    }
  };

  const handleInitiateChangeEmail = async (e) => {
    e.preventDefault();
    setEmailStatus({ loading: true, error: "", success: "" });
    setEmailFieldError("");

    const trimmed = newEmail.trim().toLowerCase();
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!trimmed) {
      setEmailStatus({ loading: false, error: "", success: "" });
      setEmailFieldError("Please enter a new email address");
      return;
    }
    if (!emailRegex.test(trimmed)) {
      setEmailStatus({ loading: false, error: "", success: "" });
      setEmailFieldError("Please provide a valid email format");
      return;
    }
    if (trimmed === user?.email?.toLowerCase()) {
      setEmailStatus({ loading: false, error: "", success: "" });
      setEmailFieldError("New email cannot be identical to your current email");
      return;
    }

    try {
      await sendChangeEmailOtpApi({ newEmail: trimmed });
      setEmailStep("OTP");
      setEmailTimer(60);
      setEmailOtp("");
      setEmailStatus({
        loading: false,
        error: "",
        success: `Verification code sent to ${trimmed}`,
      });
    } catch (err) {
      setEmailStatus({
        loading: false,
        error:
          err.response?.data?.message || "Failed to send verification code",
        success: "",
      });
    }
  };

  const handleVerifyAndUpdateEmail = async (e) => {
    e.preventDefault();
    if (emailOtp.length !== 6) {
      setEmailStatus((prev) => ({
        ...prev,
        error: "Please enter the complete 6-digit verification code",
      }));
      return;
    }

    setEmailStatus({ loading: true, error: "", success: "" });

    try {
      const res = await changeEmailApi({
        newEmail: newEmail.trim().toLowerCase(),
        otp: emailOtp,
      });
      setEmailStatus({
        loading: false,
        error: "",
        success: res.data.message || "Email updated successfully!",
      });
      onToast?.("Email address updated successfully!");
      setNewEmail("");
      setEmailOtp("");
      setEmailStep("FORM");
      await checkSession?.();
    } catch (err) {
      setEmailStatus({
        loading: false,
        error: err.response?.data?.message || "Failed to update email",
        success: "",
      });
    }
  };

  const handleResendEmailOtp = async () => {
    if (!canResendEmailOtp || emailStatus.loading) return;
    setEmailStatus({ loading: true, error: "", success: "" });

    try {
      await sendChangeEmailOtpApi({ newEmail: newEmail.trim().toLowerCase() });
      setEmailTimer(60);
      setEmailOtp("");
      setEmailStatus({
        loading: false,
        error: "",
        success: "A fresh verification code was sent to your new email",
      });
    } catch (err) {
      setEmailStatus({
        loading: false,
        error: err.response?.data?.message || "Failed to resend code",
        success: "",
      });
    }
  };

  const handlePasswordChange = async (e) => {
    e.preventDefault();
    setPasswordStatus({ loading: true, error: "", success: "" });
    const errs = {};

    if (!user?.googleId && !passwordData.currentPassword.trim()) {
      errs.currentPassword = "Please enter your current password";
    }
    if (!passwordData.newPassword) {
      errs.newPassword = "Please enter a new password";
    } else if (!isPasswordSecure) {
      errs.newPassword =
        "New password must be at least 8 characters long and contain uppercase, lowercase, numbers, and special characters.";
    }
    if (!passwordData.confirmPassword) {
      errs.confirmPassword = "Please confirm your new password";
    } else if (passwordData.newPassword !== passwordData.confirmPassword) {
      errs.confirmPassword =
        "New password and confirmation password do not match";
    }

    if (Object.keys(errs).length > 0) {
      setPasswordStatus({ loading: false, error: "", success: "" });
      setPasswordFieldErrors(errs);
      return;
    }
    setPasswordFieldErrors({});

    try {
      const res = await changePasswordApi(passwordData);
      setPasswordStatus({
        loading: false,
        error: "",
        success: res.data.message || "Password changed successfully!",
      });
      setPasswordData({
        currentPassword: "",
        newPassword: "",
        confirmPassword: "",
      });
      onToast?.("Password updated successfully!");
    } catch (err) {
      setPasswordStatus({
        loading: false,
        error: err.response?.data?.message || "Failed to change password",
        success: "",
      });
    }
  };

  return (
    <>
      {/* Update Name Card */}
      <div className="profile-security-card" style={{ marginBottom: "2rem" }}>
        <div className="security-card-header">
          <span className="editorial-eyebrow">PERSONAL DETAILS</span>
          <h2>Update Name</h2>
          <p>
            Current Name: <strong>{user?.name || "N/A"}</strong>
          </p>
        </div>

        {nameSuccess && (
          <div className="profile-status-banner success">✓ {nameSuccess}</div>
        )}

        <form onSubmit={handleSaveName} className="password-change-form">
          <div className="profile-form-group">
            <label className="profile-form-label" htmlFor="personalNameInput">
              Full Name *
            </label>
            <input
              id="personalNameInput"
              type="text"
              className={`profile-form-input ${nameFieldError ? "input-error" : ""}`}
              placeholder="Enter your full name"
              value={nameInput}
              onChange={(e) => {
                setNameInput(e.target.value);
                if (nameFieldError) setNameFieldError("");
                if (nameSuccess) setNameSuccess("");
              }}
              disabled={isSavingName}
            />
            {nameFieldError && (
              <span className="error-message">{nameFieldError}</span>
            )}
          </div>
          <div className="security-form-actions">
            <button
              type="submit"
              className="btn-update-password"
              disabled={
                isSavingName ||
                !nameInput.trim() ||
                nameInput.trim() === user?.name
              }
            >
              {isSavingName ? "Saving..." : "Save Name"}
            </button>
          </div>
        </form>
      </div>

      {/* Change Email Card */}
      <div className="profile-security-card" style={{ marginBottom: "2rem" }}>
        <div className="security-card-header">
          <span className="editorial-eyebrow">CONTACT DETAILS</span>
          <h2>Change Email Address</h2>
          <p>
            Current Email: <strong>{user?.email}</strong>
          </p>
        </div>

        {emailStatus.error && (
          <div className="profile-status-banner error">{emailStatus.error}</div>
        )}
        {emailStatus.success && (
          <div className="profile-status-banner success">
            ✓ {emailStatus.success}
          </div>
        )}

        {emailStep === "FORM" ? (
          <form
            onSubmit={handleInitiateChangeEmail}
            className="password-change-form"
          >
            <div className="profile-form-group">
              <label className="profile-form-label" htmlFor="newEmailInput">
                New Email Address *
              </label>
              <input
                id="newEmailInput"
                type="email"
                className={`profile-form-input ${emailFieldError ? "input-error" : ""}`}
                placeholder="Enter your new email address"
                value={newEmail}
                onChange={(e) => {
                  setNewEmail(e.target.value);
                  if (emailFieldError) setEmailFieldError("");
                  if (emailStatus.error)
                    setEmailStatus((prev) => ({ ...prev, error: "" }));
                }}
                disabled={emailStatus.loading}
              />
              {emailFieldError && (
                <span className="error-message">{emailFieldError}</span>
              )}
            </div>
            <div className="security-form-actions">
              <button
                type="submit"
                className="btn-update-password"
                disabled={emailStatus.loading}
              >
                {emailStatus.loading
                  ? "Sending Code..."
                  : "Send Verification Code"}
              </button>
            </div>
          </form>
        ) : (
          <form
            onSubmit={handleVerifyAndUpdateEmail}
            className="password-change-form"
          >
            <p
              style={{ fontSize: "0.9rem", color: "#666", margin: "0 0 1rem" }}
            >
              Enter the 6-digit code sent to <strong>{newEmail}</strong>
            </p>
            <OtpInput
              value={emailOtp}
              onChange={setEmailOtp}
              length={6}
              disabled={emailStatus.loading}
            />
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                marginTop: "1rem",
                fontSize: "0.85rem",
              }}
            >
              <span style={{ color: "#777" }}>
                {canResendEmailOtp
                  ? "Didn't receive code?"
                  : `Resend in ${emailTimer}s`}
              </span>
              <button
                type="button"
                onClick={handleResendEmailOtp}
                disabled={!canResendEmailOtp || emailStatus.loading}
                style={{
                  background: "none",
                  border: "none",
                  color: canResendEmailOtp ? "#111" : "#aaa",
                  fontWeight: "600",
                  cursor: canResendEmailOtp ? "pointer" : "not-allowed",
                  textDecoration: "underline",
                }}
              >
                Resend Code
              </button>
            </div>
            <div
              className="security-form-actions"
              style={{ display: "flex", gap: "1rem", marginTop: "1rem" }}
            >
              <button
                type="submit"
                className="btn-update-password"
                disabled={emailStatus.loading || emailOtp.length !== 6}
              >
                {emailStatus.loading ? "Verifying..." : "Verify & Update Email"}
              </button>
              <button
                type="button"
                onClick={() => {
                  setEmailStep("FORM");
                  setEmailOtp("");
                  setEmailStatus({ loading: false, error: "", success: "" });
                }}
                style={{
                  background: "none",
                  border: "1px solid #ddd",
                  padding: "0.75rem 1.25rem",
                  borderRadius: "4px",
                  cursor: "pointer",
                  fontWeight: "500",
                }}
              >
                Cancel
              </button>
            </div>
          </form>
        )}
      </div>

      {/* Change Password Card */}
      <section className="profile-security-card">
        <div className="security-card-header">
          <span className="editorial-eyebrow">ACCOUNT PROTECTION</span>
          <h2>Change Password</h2>
          <p>
            Ensure your account is protected by using a strong password with at
            least 8 characters.
          </p>
        </div>

        {user?.googleId && (
          <div className="google-auth-notice">
            ℹ️ You are signed in via Google. If you create a password below, you
            will also be able to sign in using your email and password.
          </div>
        )}

        {passwordStatus.error && (
          <div className="profile-status-banner error">
            {passwordStatus.error}
          </div>
        )}
        {passwordStatus.success && (
          <div className="profile-status-banner success">
            ✓ {passwordStatus.success}
          </div>
        )}

        <form onSubmit={handlePasswordChange} className="password-change-form">
          {!user?.googleId && (
            <div className="profile-form-group">
              <label className="profile-form-label" htmlFor="currentPassword">
                Current Password *
              </label>
              <div className="password-input-wrapper">
                <input
                  id="currentPassword"
                  type={showCurrentPassword ? "text" : "password"}
                  className={`profile-form-input ${passwordFieldErrors.currentPassword ? "input-error" : ""}`}
                  value={passwordData.currentPassword}
                  onChange={(e) => {
                    setPasswordData((prev) => ({
                      ...prev,
                      currentPassword: e.target.value,
                    }));
                    if (passwordFieldErrors.currentPassword)
                      setPasswordFieldErrors((prev) => ({
                        ...prev,
                        currentPassword: "",
                      }));
                  }}
                  placeholder="Enter your current password"
                />
                <button
                  type="button"
                  className="password-toggle-btn"
                  onClick={() => setShowCurrentPassword((prev) => !prev)}
                  tabIndex="-1"
                >
                  {showCurrentPassword ? "Hide" : "Show"}
                </button>
              </div>
              {passwordFieldErrors.currentPassword && (
                <span className="error-message">
                  {passwordFieldErrors.currentPassword}
                </span>
              )}
            </div>
          )}

          <div className="profile-form-group">
            <label className="profile-form-label" htmlFor="newPassword">
              New Password *
            </label>
            <div className="password-input-wrapper">
              <input
                id="newPassword"
                type={showNewPassword ? "text" : "password"}
                className={`profile-form-input ${passwordFieldErrors.newPassword ? "input-error" : ""}`}
                value={passwordData.newPassword}
                onChange={(e) => {
                  setPasswordData((prev) => ({
                    ...prev,
                    newPassword: e.target.value,
                  }));
                  if (passwordFieldErrors.newPassword)
                    setPasswordFieldErrors((prev) => ({
                      ...prev,
                      newPassword: "",
                    }));
                }}
                placeholder="At least 8 characters"
              />
              <button
                type="button"
                className="password-toggle-btn"
                onClick={() => setShowNewPassword((prev) => !prev)}
                tabIndex="-1"
              >
                {showNewPassword ? "Hide" : "Show"}
              </button>
            </div>
            {passwordFieldErrors.newPassword && (
              <span className="error-message">
                {passwordFieldErrors.newPassword}
              </span>
            )}

            <div className="profile-password-criteria">
              <div className="criteria-title">Password Requirements:</div>
              <ul className="criteria-list">
                <li
                  className={`criteria-item ${passwordChecks.length ? "valid" : ""}`}
                >
                  <span className="check-icon">
                    {passwordChecks.length ? "✓" : "○"}
                  </span>
                  <span>At least 8 characters</span>
                </li>
                <li
                  className={`criteria-item ${passwordChecks.upper ? "valid" : ""}`}
                >
                  <span className="check-icon">
                    {passwordChecks.upper ? "✓" : "○"}
                  </span>
                  <span>One uppercase letter (A-Z)</span>
                </li>
                <li
                  className={`criteria-item ${passwordChecks.lower ? "valid" : ""}`}
                >
                  <span className="check-icon">
                    {passwordChecks.lower ? "✓" : "○"}
                  </span>
                  <span>One lowercase letter (a-z)</span>
                </li>
                <li
                  className={`criteria-item ${passwordChecks.number ? "valid" : ""}`}
                >
                  <span className="check-icon">
                    {passwordChecks.number ? "✓" : "○"}
                  </span>
                  <span>One numeric digit (0-9)</span>
                </li>
                <li
                  className={`criteria-item ${passwordChecks.special ? "valid" : ""}`}
                >
                  <span className="check-icon">
                    {passwordChecks.special ? "✓" : "○"}
                  </span>
                  <span>One special character (!@#$%^&*)</span>
                </li>
              </ul>
            </div>
          </div>

          <div className="profile-form-group">
            <label className="profile-form-label" htmlFor="confirmPassword">
              Confirm New Password *
            </label>
            <div className="password-input-wrapper">
              <input
                id="confirmPassword"
                type={showConfirmPassword ? "text" : "password"}
                className={`profile-form-input ${passwordFieldErrors.confirmPassword ? "input-error" : ""}`}
                value={passwordData.confirmPassword}
                onChange={(e) => {
                  setPasswordData((prev) => ({
                    ...prev,
                    confirmPassword: e.target.value,
                  }));
                  if (passwordFieldErrors.confirmPassword)
                    setPasswordFieldErrors((prev) => ({
                      ...prev,
                      confirmPassword: "",
                    }));
                }}
                placeholder="Re-enter new password"
              />
              <button
                type="button"
                className="password-toggle-btn"
                onClick={() => setShowConfirmPassword((prev) => !prev)}
                tabIndex="-1"
              >
                {showConfirmPassword ? "Hide" : "Show"}
              </button>
            </div>
            {passwordFieldErrors.confirmPassword && (
              <span className="error-message">
                {passwordFieldErrors.confirmPassword}
              </span>
            )}
          </div>

          <div className="security-form-actions">
            <button
              type="submit"
              className="btn-update-password"
              disabled={passwordStatus.loading}
            >
              {passwordStatus.loading
                ? "Updating Password..."
                : "Update Password"}
            </button>
          </div>
        </form>
      </section>
    </>
  );
};

export default AccountSecurityForms;
