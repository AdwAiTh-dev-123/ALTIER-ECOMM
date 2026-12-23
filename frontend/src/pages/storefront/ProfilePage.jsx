import React, { useState, useEffect, useCallback } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import AvatarUploader from "../../components/profile/AvatarUploader";
import AccountSecurityForms from "../../components/profile/AccountSecurityForms";
import {
  getAddressesApi,
  addAddressApi,
  updateAddressApi,
  deleteAddressApi,
  setDefaultAddressApi,
} from "../../api/shopApi";
import { updateProfileApi } from "../../api/authApi";
import AddressModal from "../../components/common/AddressModal";
import "../../styles/storefront/ProfilePage.css";
import {
  getWalletApi,
  createWalletTopupOrderApi,
  verifyWalletTopupApi,
} from "../../api/shopApi";

const loadRazorpayScript = () => {
  return new Promise((resolve) => {
    if (document.getElementById("razorpay-checkout-script")) {
      return resolve(true);
    }

    const script = document.createElement("script");
    script.id = "razorpay-checkout-script";
    script.src = "https://checkout.razorpay.com/v1/checkout.js";
    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });
};

export const ProfilePage = () => {
  const { user, checkSession, updateUser } = useAuth();
  const isAdmin = user?.role === "admin";

  // Tab navigation: "addresses" | "security"
  const [activeTab, setActiveTab] = useState("addresses");

  // Username / Name state
  const [isEditingName, setIsEditingName] = useState(false);
  const [nameInput, setNameInput] = useState(user?.name || "");
  const [isSavingName, setIsSavingName] = useState(false);
  const [nameFieldError, setNameFieldError] = useState("");

  useEffect(() => {
    if (user?.name) {
      setNameInput(user.name);
    }
  }, [user?.name]);

  const handleSaveName = async (e) => {
    if (e) e.preventDefault();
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

    if (trimmed === user?.name) {
      setIsEditingName(false);
      return;
    }

    setIsSavingName(true);
    setNameFieldError("");

    try {
      const res = await updateProfileApi({ name: trimmed });
      if (res.data?.success) {
        showToast("Username updated successfully!");
        if (updateUser) {
          updateUser({ name: trimmed });
        }
        if (checkSession) {
          await checkSession();
        }
        setIsEditingName(false);
      }
    } catch (err) {
      const msg = err.response?.data?.message || "Failed to update username";
      setNameFieldError(msg);
      showToast(msg, "error");
    } finally {
      setIsSavingName(false);
    }
  };

  //Wallet State
  const [wallet, setWallet] = useState(null);
  const [isLoadingWallet, setIsLoadingWallet] = useState(false);
  const [topupAmount, setTopupAmount] = useState("");
  const [isProcessingTopup, setIsProcessingTopup] = useState(false);

  // Address state
  const [addresses, setAddresses] = useState([]);
  const [isLoadingAddresses, setIsLoadingAddresses] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingAddress, setEditingAddress] = useState(null);

  const [walletFieldError, setWalletFieldError] = useState("");

  // Global toast
  const [toast, setToast] = useState(null);

  const showToast = (message, type = "success") => {
    setToast({ message, type });
    setTimeout(() => {
      setToast(null);
    }, 3500);
  };

  // 1. Fetch Addresses
  const fetchAddresses = useCallback(async () => {
    if (isAdmin) {
      setIsLoadingAddresses(false);
      return;
    }

    try {
      setIsLoadingAddresses(true);
      const res = await getAddressesApi();
      if (res.data.success) {
        setAddresses(res.data.addresses || []);
      }
    } catch (err) {
      showToast(
        err.response?.data?.message || "Failed to load addresses",
        "error",
      );
    } finally {
      setIsLoadingAddresses(false);
    }
  }, [isAdmin]);

  useEffect(() => {
    if (!isAdmin) {
      fetchAddresses();
    } else {
      setIsLoadingAddresses(false);
    }
  }, [fetchAddresses, isAdmin]);

  // 2. Address Handlers
  const handleOpenAddModal = () => {
    setEditingAddress(null);
    setIsModalOpen(true);
  };

  const handleOpenEditModal = (addr) => {
    setEditingAddress(addr);
    setIsModalOpen(true);
  };

  const handleSaveAddress = async (formData) => {
    if (editingAddress) {
      await updateAddressApi(editingAddress._id, formData);
      showToast("Address updated successfully");
    } else {
      await addAddressApi(formData);
      showToast("Address added successfully");
    }
    setIsModalOpen(false);
    setEditingAddress(null);
    await fetchAddresses();
  };

  const handleDeleteAddress = async (id) => {
    const confirmed = window.confirm(
      "Are you sure you want to remove this address?",
    );
    if (!confirmed) return;

    try {
      await deleteAddressApi(id);
      showToast("Address removed successfully");
      await fetchAddresses();
    } catch (err) {
      showToast(
        err.response?.data?.message || "Failed to delete address",
        "error",
      );
    }
  };

  const handleSetDefault = async (id) => {
    try {
      await setDefaultAddressApi(id);
      showToast("Default address updated");
      await fetchAddresses();
    } catch (err) {
      showToast(
        err.response?.data?.message || "Failed to set default address",
        "error",
      );
    }
  };

  const fetchWallet = useCallback(async () => {
    if (isAdmin) return;
    try {
      setIsLoadingWallet(true);
      const res = await getWalletApi();

      if (res.data.success) {
        setWallet(res.data.wallet);
      }
    } catch (err) {
      showToast(
        err.response?.data?.message || "Failed to load wallet",
        "error",
      );
    } finally {
      setIsLoadingWallet(false);
    }
  }, [isAdmin]);

  useEffect(() => {
    if (activeTab === "wallet") {
      fetchWallet();
    }
  }, [activeTab, fetchWallet]);

  const handleAddMoney = async (e) => {
    e.preventDefault();
    setWalletFieldError("");

    const trimmed = String(topupAmount).trim();
    if (!trimmed) {
      setWalletFieldError("Please enter an amount.");
      return;
    }

    const amountNum = parseFloat(trimmed);
    if (isNaN(amountNum) || amountNum < 1) {
      setWalletFieldError("Please enter a valid amount (minimum ₹1).");
      return;
    }

    if (amountNum > 50000) {
      setWalletFieldError(
        "Maximum wallet recharge limit is ₹50,000 per transaction.",
      );
      return;
    }

    try {
      setIsProcessingTopup(true);

      const isScriptLoaded = await loadRazorpayScript();
      if (!isScriptLoaded) {
        showToast(
          "Failed to load payment gateway. Please check your connection",
          "error",
        );
        return;
      }

      const res = await createWalletTopupOrderApi(amountNum);
      if (!res.data.success) {
        showToast(res.data.message || "Failed to initiate top-up", "error");
        return;
      }
      const { keyId, razorpayOrderId, amount, currency } = res.data;

      const options = {
        key: keyId,
        amount,
        currency,
        name: "ALTIER WALLET TOP-UP",
        description: `Add ₹${amountNum} to Wallet`,
        order_id: razorpayOrderId,
        prefill: {
          name: user?.name || "",
          email: user?.email || "",
        },
        theme: { color: "#111111" },
        handler: async (response) => {
          try {
            const verifyRes = await verifyWalletTopupApi({
              amount: amountNum,
              razorpayOrderId: response.razorpay_order_id,
              razorpayPaymentId: response.razorpay_payment_id,
              razorpaySignature: response.razorpay_signature,
            });

            if (verifyRes.data.success) {
              setWallet(verifyRes.data.wallet);
              setTopupAmount("");
              setWalletFieldError("");
              showToast(`₹${amountNum} added to your wallet!`, "success");
            }
          } catch (err) {
            showToast(
              err.response?.data?.message || "Payment verification failed",
              "error",
            );
          }
        },
      };

      const razorpay = new window.Razorpay(options);
      razorpay.open();
    } catch (err) {
      showToast(err.response?.data?.message || "Something went wrong", "error");
    } finally {
      setIsProcessingTopup(false);
    }
  };

  return (
    <div className="profile-page-root">
      {/* Toast Notification */}
      {toast && (
        <div className={`profile-floating-toast ${toast.type}`}>
          {toast.message}
        </div>
      )}

      {/* Profile Header Card */}
      <div className="profile-header-card">
        {/* Avatar with Camera badge */}
        <AvatarUploader fallbackInitial="U" onToast={showToast} />

        <div className="profile-user-details">
          <span className="editorial-eyebrow">ACCOUNT OVERVIEW</span>
          {isEditingName ? (
            <form
              onSubmit={handleSaveName}
              className="profile-inline-name-form"
            >
              <input
                type="text"
                className={`profile-inline-name-input ${nameFieldError ? "input-error" : ""}`}
                value={nameInput}
                onChange={(e) => {
                  setNameInput(e.target.value);
                  if (nameFieldError) setNameFieldError("");
                }}
                disabled={isSavingName}
                autoFocus
                placeholder="Enter full name"
                aria-label="Edit Full Name"
              />
              <button
                type="submit"
                className="profile-inline-save-btn"
                disabled={isSavingName}
              >
                {isSavingName ? "Saving..." : "Save"}
              </button>
              <button
                type="button"
                className="profile-inline-cancel-btn"
                onClick={() => {
                  setIsEditingName(false);
                  setNameInput(user?.name || "");
                  setNameFieldError("");
                }}
                disabled={isSavingName}
              >
                Cancel
              </button>
              {nameFieldError && (
                <div
                  className="error-message"
                  style={{
                    width: "100%",
                    marginTop: "4px",
                    fontSize: "0.8rem",
                    color: "#dc2626",
                  }}
                >
                  {nameFieldError}
                </div>
              )}
            </form>
          ) : (
            <div className="profile-name-row">
              <h1 className="profile-user-name">{user?.name || "Customer"}</h1>
              <button
                type="button"
                className="profile-edit-name-btn"
                onClick={() => {
                  setNameInput(user?.name || "");
                  setNameFieldError("");
                  setIsEditingName(true);
                }}
                title="Change username"
                aria-label="Change username"
              >
                <svg
                  width="13"
                  height="13"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M17 3a2.828 2.828 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5L17 3z" />
                </svg>
                <span>Edit</span>
              </button>
            </div>
          )}
          <p className="profile-user-email">{user?.email}</p>
          <div className="profile-meta-tags">
            <span className="profile-role-pill">
              {user?.role || "customer"}
            </span>
            {user?.googleId && (
              <span className="profile-google-pill">Connected via Google</span>
            )}
          </div>
        </div>
      </div>

      {/* Main Content: Admin View vs Customer Profile Sections */}
      {isAdmin ? (
        <section className="profile-admin-notice-card">
          <div className="admin-notice-icon">🛡️</div>
          <h2>Administrator Account</h2>
          <p>
            Delivery addresses are only applicable to customer accounts for
            checkout. As an administrator, you manage orders, stock, categories,
            and users from the Admin Console.
          </p>
          <Link to="/admin" className="btn btn-primary">
            Open Admin Console &rarr;
          </Link>
        </section>
      ) : (
        <>
          {/* Navigation Tabs */}
          <div className="profile-nav-tabs">
            <button
              type="button"
              className={`profile-tab-button ${activeTab === "addresses" ? "active" : ""}`}
              onClick={() => setActiveTab("addresses")}
            >
              <span>Saved Addresses</span>
              <span className="tab-count-badge">{addresses.length}</span>
            </button>

            <button
              type="button"
              className={`profile-tab-button ${activeTab === "security" ? "active" : ""}`}
              onClick={() => setActiveTab("security")}
            >
              <span>Security & Password</span>
            </button>

            <button
              type="button"
              className={`profile-tab-button ${activeTab === "wallet" ? "active" : ""}`}
              onClick={() => setActiveTab("wallet")}
            >
              <span>My Wallet</span>
              {wallet && (
                <span className="tab-count-badge">₹{wallet.balance}</span>
              )}
            </button>
          </div>

          {/* TAB 1: Saved Addresses */}
          {activeTab === "addresses" && (
            <section className="profile-addresses-section">
              <div className="section-header-row">
                <h2>Saved Delivery Addresses</h2>
                <button
                  type="button"
                  className="btn btn-primary"
                  onClick={handleOpenAddModal}
                >
                  + Add New Address
                </button>
              </div>

              {isLoadingAddresses ? (
                <div className="profile-loading-state">
                  <div className="profile-spinner"></div>
                  <p>Loading your saved addresses...</p>
                </div>
              ) : addresses.length === 0 ? (
                <div className="empty-addresses-card">
                  <p>You have not added any delivery addresses yet.</p>
                  <button
                    type="button"
                    className="btn btn-secondary"
                    onClick={handleOpenAddModal}
                  >
                    Add Your First Address
                  </button>
                </div>
              ) : (
                <div className="address-grid">
                  {addresses.map((addr) => (
                    <div
                      key={addr._id}
                      className={`address-card ${addr.isDefault ? "is-default" : ""}`}
                    >
                      <div className="address-card-header">
                        <h3 className="address-name">{addr.name}</h3>
                        {addr.isDefault && (
                          <span className="default-badge">Default</span>
                        )}
                      </div>

                      <div className="address-body">
                        <div>{addr.street}</div>
                        <div>
                          {addr.city}, {addr.state} - {addr.zipCode}
                        </div>
                        <div>{addr.country}</div>
                        <div className="address-phone">Phone: {addr.phone}</div>
                      </div>

                      <div className="address-card-actions">
                        {!addr.isDefault && (
                          <button
                            type="button"
                            className="card-action-btn"
                            onClick={() => handleSetDefault(addr._id)}
                          >
                            Set Default
                          </button>
                        )}
                        <button
                          type="button"
                          className="card-action-btn"
                          onClick={() => handleOpenEditModal(addr)}
                        >
                          Edit
                        </button>
                        <button
                          type="button"
                          className="card-action-btn delete-action"
                          onClick={() => handleDeleteAddress(addr._id)}
                        >
                          Delete
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </section>
          )}

          {/* TAB 2: Security & Password */}
          {activeTab === "security" && (
            <AccountSecurityForms onToast={showToast} />
          )}

          {/* TAB 3: My Wallet */}
          {activeTab === "wallet" && (
            <section className="profile-wallet-section">
              <div className="wallet-overview-grid">
                {/* Balance Card */}
                <div
                  style={{
                    padding: "1.5rem",
                    border: "1px solid #e5e5e5",
                    borderRadius: "8px",
                    background: "#fdfdfd",
                  }}
                >
                  <span
                    style={{
                      fontSize: "0.85rem",
                      textTransform: "uppercase",
                      color: "#666",
                      letterSpacing: "1px",
                    }}
                  >
                    Available Balance
                  </span>
                  <h1
                    style={{
                      fontSize: "2.5rem",
                      margin: "0.5rem 0",
                      color: "#111",
                    }}
                  >
                    ₹{wallet?.balance?.toLocaleString("en-IN") || 0}
                  </h1>
                  <p style={{ fontSize: "0.85rem", color: "#888" }}>
                    Use your wallet for instant 1-click checkouts and automatic
                    return refunds.
                  </p>
                </div>

                {/* Add Funds Form */}
                <div
                  style={{
                    padding: "1.5rem",
                    border: "1px solid #e5e5e5",
                    borderRadius: "8px",
                  }}
                >
                  <h3 style={{ margin: "0 0 1rem 0" }}>Add Money to Wallet</h3>
                  <form
                    onSubmit={handleAddMoney}
                    noValidate
                    className="wallet-topup-form"
                    style={{
                      display: "flex",
                      gap: "0.75rem",
                      alignItems: "flex-start",
                    }}
                  >
                    <div style={{ flex: 1, width: "100%" }}>
                      <input
                        type="number"
                        step="any"
                        placeholder="Enter amount (₹)"
                        value={topupAmount}
                        onChange={(e) => {
                          setTopupAmount(e.target.value);
                          if (walletFieldError) setWalletFieldError("");
                        }}
                        className={`wallet-topup-input ${walletFieldError ? "input-error" : ""}`}
                        style={{
                          width: "100%",
                          padding: "0.6rem 0.8rem",
                          border: "1px solid #ccc",
                          borderRadius: "4px",
                          boxSizing: "border-box",
                        }}
                      />
                      {walletFieldError && (
                        <span className="error-message">
                          {walletFieldError}
                        </span>
                      )}
                    </div>
                    <button
                      type="submit"
                      disabled={isProcessingTopup}
                      className="btn btn-primary"
                    >
                      {isProcessingTopup ? "Processing..." : "+ Add Money"}
                    </button>
                  </form>
                  <div
                    style={{
                      display: "flex",
                      gap: "0.5rem",
                      marginTop: "0.75rem",
                    }}
                  >
                    {[500, 1000, 2000].map((quickAmt) => (
                      <button
                        key={quickAmt}
                        type="button"
                        onClick={() => {
                          setTopupAmount(quickAmt);
                          if (walletFieldError) setWalletFieldError("");
                        }}
                        style={{
                          padding: "0.3rem 0.6rem",
                          border: "1px solid #ddd",
                          background: "#fff",
                          borderRadius: "4px",
                          fontSize: "0.8rem",
                          cursor: "pointer",
                        }}
                      >
                        +₹{quickAmt}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* Transactions History */}
              <div style={{ marginTop: "2rem" }}>
                <h3>Transaction History</h3>
                {isLoadingWallet ? (
                  <p>Loading transactions...</p>
                ) : !wallet?.transactions ||
                  wallet.transactions.length === 0 ? (
                  <p style={{ color: "#777", marginTop: "1rem" }}>
                    No transactions found.
                  </p>
                ) : (
                  <div
                    style={{
                      border: "1px solid #e5e5e5",
                      borderRadius: "8px",
                      overflow: "hidden",
                      marginTop: "1rem",
                    }}
                  >
                    <div className="wallet-table-container">
                      <table
                        style={{
                          width: "100%",
                          borderCollapse: "collapse",
                          textAlign: "left",
                          fontSize: "0.9rem",
                        }}
                      >
                        <thead
                          style={{
                            background: "#f8f8f8",
                            borderBottom: "1px solid #e5e5e5",
                          }}
                        >
                          <tr>
                            <th style={{ padding: "0.75rem 1rem" }}>Date</th>
                            <th style={{ padding: "0.75rem 1rem" }}>
                              Description
                            </th>
                            <th style={{ padding: "0.75rem 1rem" }}>Type</th>
                            <th
                              style={{
                                padding: "0.75rem 1rem",
                                textAlign: "right",
                              }}
                            >
                              Amount
                            </th>
                          </tr>
                        </thead>
                        <tbody>
                          {wallet.transactions.map((tx) => (
                            <tr
                              key={tx._id || tx.transactionId}
                              style={{ borderBottom: "1px solid #f0f0f0" }}
                            >
                              <td
                                style={{
                                  padding: "0.75rem 1rem",
                                  color: "#666",
                                }}
                              >
                                {new Date(tx.date).toLocaleDateString()}
                              </td>
                              <td style={{ padding: "0.75rem 1rem" }}>
                                {tx.description}
                                {tx.orderId && (
                                  <span
                                    style={{
                                      color: "#888",
                                      display: "block",
                                      fontSize: "0.8rem",
                                    }}
                                  >
                                    Order ID: {tx.orderId}
                                  </span>
                                )}
                              </td>
                              <td style={{ padding: "0.75rem 1rem" }}>
                                <span
                                  style={{
                                    display: "inline-block",
                                    padding: "0.2rem 0.5rem",
                                    borderRadius: "4px",
                                    fontSize: "0.75rem",
                                    fontWeight: "600",
                                    background:
                                      tx.type === "CREDIT"
                                        ? "#e6f4ea"
                                        : "#fce8e6",
                                    color:
                                      tx.type === "CREDIT"
                                        ? "#137333"
                                        : "#c5221f",
                                  }}
                                >
                                  {tx.type}
                                </span>
                              </td>
                              <td
                                style={{
                                  padding: "0.75rem 1rem",
                                  textAlign: "right",
                                  fontWeight: "600",
                                  color:
                                    tx.type === "CREDIT" ? "#137333" : "#111",
                                }}
                              >
                                {tx.type === "CREDIT"
                                  ? `+₹${tx.amount}`
                                  : `-₹${tx.amount}`}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                )}
              </div>
            </section>
          )}

          {/* Reusable Address Modal for Customers */}
          <AddressModal
            isOpen={isModalOpen}
            onClose={() => {
              setIsModalOpen(false);
              setEditingAddress(null);
            }}
            onSave={handleSaveAddress}
            editAddress={editingAddress}
          />
        </>
      )}
    </div>
  );
};

export default ProfilePage;
