import React, { createContext, useContext, useState } from "react";

const defaultBanners = [
  {
    _id: "banner-1",
    title: "Sharp Lines, Zero Effort",
    subtitle:
      "Washed linen and crisp cotton oxford—cut loose to move with you from morning coffee to late nights.",
    image: "/images/banner 1 shirt.webp",
    category: "all",
    buttonText: "Shop Shirts",
    isActive: true,
    order: 1,
  },
  {
    _id: "banner-2",
    title: "Built Heavy. Worn Daily.",
    subtitle:
      "Boxy, heavyweight combed cotton that holds its structure and only gets better with every wash.",
    image: "/images/banner 2 t shirt.webp",
    category: "all",
    buttonText: "Shop Essentials",
    isActive: true,
    order: 2,
  },
  {
    _id: "banner-3",
    title: "The Art of the Layer",
    subtitle:
      "Structured blazers, textured overshirts, and pleated trousers engineered for effortless depth.",
    image: "/images/banner 3.webp",
    category: "all",
    buttonText: "Shop Outerwear",
    isActive: true,
    order: 3,
  },
];

const BannerContext = createContext();

export const BannerProvider = ({ children }) => {
  const [banners, setBanners] = useState(defaultBanners);

  const addBanner = (newBanner) => {
    const banner = {
      ...newBanner,
      _id: `banner-${Date.now()}`,
      isActive: true,
      order: banners.length + 1,
    };
    setBanners((prev) => [banner, ...prev]);
    return banner;
  };

  const updateBanner = (id, updatedFields) => {
    setBanners((prev) =>
      prev.map((b) => (b._id === id ? { ...b, ...updatedFields } : b)),
    );
  };

  const deleteBanner = (id) => {
    setBanners((prev) => prev.filter((b) => b._id !== id));
  };

  const toggleBannerStatus = (id) => {
    setBanners((prev) =>
      prev.map((b) => (b._id === id ? { ...b, isActive: !b.isActive } : b)),
    );
  };

  return (
    <BannerContext.Provider
      value={{
        banners,
        activeBanners: banners.filter((b) => b.isActive),
        addBanner,
        updateBanner,
        deleteBanner,
        toggleBannerStatus,
      }}
    >
      {children}
    </BannerContext.Provider>
  );
};

export const useBanners = () => useContext(BannerContext);
