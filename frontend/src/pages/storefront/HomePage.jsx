import React, { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { getStorefrontProducts } from "../../api/shopApi";
import { ProductCard } from "../../components/product/ProductCard";
import { BannerSlider } from "../../components/common/BannerSlider";
import "../../styles/storefront/HomePage.css";

export const HomePage = () => {
  const [newArrivals, setNewArrivals] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    async function loadHomeData() {
      setLoading(true);
      try {
        const productsRes = await getStorefrontProducts({
          limit: 8,
          sortBy: "newest",
        }); // Fetch only 8 newest pieces
        setNewArrivals(productsRes.data?.data || []);
      } catch (err) {
        console.error("Failed to load home page data:", err);
      } finally {
        setLoading(false);
      }
    }
    loadHomeData();
  }, []);

  const handleBannerCategorySelect = (categoryId) => {
    if (categoryId && categoryId !== "all") {
      navigate(`/collections?category=${categoryId}`);
    } else {
      navigate("/collections");
    }
  };

  return (
    <div className="home-page-root">
      {/* 1. Hero Banner Slider */}
      <section className="home-hero-section">
        <BannerSlider onSelectCategory={handleBannerCategorySelect} />
      </section>

      {/* 2. Circular Gender Pills (Right below the hero) */}
      <section
        className="circle-cats-section"
        id="collections"
        aria-label="Shop by gender"
      >
        <div className="circle-cats-inner">
          <div className="circle-cats-header">
            <span className="circle-cats-kicker">Shop by Gender</span>
            <Link to="/collections" className="view-all-btn">
              View All
            </Link>
          </div>

          <div className="circle-cats-track">
            {[
              { label: "Mens", gender: "Men", image: "/images/men.webp" },
              { label: "Womens", gender: "Women", image: "/images/women.webp" },
              { label: "Kids", gender: "Kids", image: "/images/kids.webp" },
            ].map((item) => (
              <Link
                key={item.gender}
                to={`/collections?gender=${encodeURIComponent(item.gender)}`}
                className="circle-cat-btn"
              >
                <div className="circle-ring">
                  <div className="circle-img-wrap">
                    <img src={item.image} alt={item.label} loading="lazy" />
                  </div>
                </div>
                <span className="circle-cat-label">{item.label}</span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* 3. Brand Value Proposition Ribbon */}
      <section className="home-values-strip">
        <div className="value-pill">
          <span className="value-icon">✦</span>
          <div>
            <strong>Small-Batch Production</strong>
            <p>Consciously designed in limited runs</p>
          </div>
        </div>
        <div className="value-pill">
          <span className="value-icon">◈</span>
          <div>
            <strong>Natural Fibers Only</strong>
            <p>100% French linen & organic combed cotton</p>
          </div>
        </div>
        <div className="value-pill">
          <span className="value-icon">❖</span>
          <div>
            <strong>Complimentary Express Shipping</strong>
            <p>Free pan-India delivery on orders above ₹1,500</p>
          </div>
        </div>
      </section>

      {/* 4. New Arrivals (Small curated count: 8 items) */}
      <section className="home-section home-new-arrivals-section">
        <div className="section-header-compact">
          <div>
            <span className="section-eyebrow">JUST RELEASED</span>
            <h2 className="section-title">New Arrivals</h2>
            <p className="section-subtitle">
              The latest additions to our permanent and seasonal collections.
            </p>
          </div>
          <Link to="/collections" className="btn btn-secondary btn-sm">
            Explore All Collections &rarr;
          </Link>
        </div>

        {loading ? (
          <div className="home-loading-box">
            <p>Loading latest arrivals...</p>
          </div>
        ) : newArrivals.length > 0 ? (
          <>
            <div className="products-grid">
              {newArrivals.map((product) => (
                <ProductCard key={product._id} product={product} />
              ))}
            </div>

            <div className="home-cta-center">
              <Link
                to="/collections"
                className="btn btn-primary btn-lg home-view-all-btn"
              >
                Browse Full Catalog &rarr;
              </Link>
            </div>
          </>
        ) : (
          <div className="empty-results-box">
            <p>No new products available right now. Check back soon!</p>
          </div>
        )}
      </section>
    </div>
  );
};

export default HomePage;
