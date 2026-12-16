import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";

import {
  MapPin,
  Package,
  Search,
  ShieldCheck,
  Star,
  Store,
  Users,
} from "lucide-react";

import "./SellersPage.css";

const SellersPage = () => {
  const navigate = useNavigate();

  const [sellers, setSellers] = useState([]);
  const [search, setSearch] = useState("");
  const [error, setError] = useState("");
  const [isFetched, setIsFetched] = useState(false);

  useEffect(() => {
    const fetchSellers = async () => {
      try {
        const response = await axios.get("/api/v1/catalog/sellers/");

        const data = response.data;

        setSellers(Array.isArray(data) ? data : data.results || []);
      } catch (error) {
        setError("Unable to load vendors. Please try again.");
      } finally {
        setIsFetched(true);
      }
    };

    fetchSellers();
  }, []);

  const filteredSellers = sellers.filter((seller) => {
    const name = seller.store_name || seller.name || "";

    return name.toLowerCase().includes(search.toLowerCase());
  });

  const handleViewStore = (seller) => {
    if (seller.store_slug) {
      navigate(`/store/${seller.store_slug}`);
    }
  };

  if (error) {
    return (
      <div className="vendor-error">
        <h2>{error}</h2>
      </div>
    );
  }

  return (
    <div className="sellers-page">
      <section className="sellers-hero">
        <div className="sellers-hero-content">
          <span className="sellers-tag">
            <Store size={16} />
          </span>

          <h1>
            Discover Our <span>trusted Vendors</span>
          </h1>

          <p>
            Explore unique stores, discover quality products, and shop from
            trusted sellers across MarketHub.
          </p>

          <div className="sellers-hero-stats">
            <div>
              <Users size={20} />

              <span>
                <strong>{sellers.length}+</strong>
                <small>Vendors</small>
              </span>
            </div>

            <div>
              <ShieldCheck size={20} />

              <span>
                <strong>Trusted</strong>
                <small>Marketplace</small>
              </span>
            </div>
          </div>
        </div>
      </section>

      <section className="sellers-container">
        <div className="sellers-heading">
          <div>
            <span className="section-label">OUR MARKETPLACE</span>

            <h2>Meet Our Vendors</h2>

            <p>
              Find your favourite stores and explore their collections.
            </p>
          </div>
        </div>

        <div className="sellers-toolbar">
          <div className="sellers-search">
            <Search size={20} />

            <input
              type="text"
              placeholder="Search vendors..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          <div className="sellers-count">
            {filteredSellers.length} vendors found
          </div>
        </div>

        {!isFetched ? null : filteredSellers.length > 0 ? (
          <div className="sellers-grid">
            {filteredSellers.map((seller) => (
              <div className="sellers-card" key={seller.id}>
                <div className="seller-image">
                  <img
                    src={
                      seller.banner ||
                      seller.logo ||
                      "https://placehold.co/400x300?text=Vendor"
                    }
                    alt={seller.store_name || seller.name || "Vendor"}
                  />
                </div>

                <div className="seller-details">
                  <h3>
                    {seller.store_name || seller.name || "Vendor"}
                  </h3>

                  <p>
                    {seller.description ||
                      "Discover quality products from this seller."}
                  </p>

                  <div className="seller-info">
                    <span>
                      <MapPin size={16} />
                      {seller.location || "Location not available"}
                    </span>

                    <span className="seller-rating">
                      <Star size={16} />
                      {seller.rating ?? "Not rated"}
                    </span>

                    <span>
                      <Package size={16} />
                      {seller.product_count ?? 0} products
                    </span>
                  </div>

                  <div className="view-store-button">
                    <button
                      className="view-store-btn"
                      onClick={() => handleViewStore(seller)}
                      disabled={!seller.store_slug}
                    >
                      View Store
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="sellers-empty">
            <Store size={45} />

            <h3>
              {sellers.length === 0
                ? "No Vendors Available"
                : "No Vendors Found"}
            </h3>

            <p>
              {sellers.length === 0
                ? "There are no vendors available at the moment."
                : "Try searching with a different vendor name."}
            </p>

            {search && (
              <button onClick={() => setSearch("")}>
                View All Vendors
              </button>
            )}
          </div>
        )}
      </section>
    </div>
  );
};

export default SellersPage;