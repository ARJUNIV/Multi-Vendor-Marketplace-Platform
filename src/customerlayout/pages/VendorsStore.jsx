import React, { useEffect, useState } from "react";
import "./VendorsStore.css";
import { useParams, useNavigate } from "react-router-dom";
import axios from "axios";
import {
  MapPin,
  Package,
  Star,
  Store,
  Heart,
  ArrowUpRight,
  ShoppingBag,
} from "lucide-react";

import { useWishlist } from "../components/WishlistContext";

const VendorsStore = () => {
  const { slug } = useParams();
  const navigate = useNavigate();

  const { toggleWishlist, isWishlisted } = useWishlist();

  const [vendor, setVendor] = useState(null);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchStoreData = async () => {
      try {
        setLoading(true);
        setError("");

        const [vendorResponse, productsResponse] = await Promise.all([
          axios.get(`/api/v1/catalog/sellers/${slug}/`),

          axios.get("/api/v1/catalog/products/", {
            params: {
              seller: slug,
              page_size: 48,
            },
          }),
        ]);

        const vendorData = vendorResponse.data;
        const productData = productsResponse.data;

        setVendor(vendorData.results?.[0] || vendorData);

        const productList = productData.results || [];

        const formattedProducts = productList.map((item) => {
          const price = Number(item.min_price || item.price || 0);

          const originalPrice = Number(
            item.compare_at_price || item.originalPrice || 0
          );

          const discount =
            originalPrice > price
              ? Math.round(((originalPrice - price) / originalPrice) * 100)
              : 0;

          return {
            ...item,
            id: item.id,
            product: item.name || item.product_name || "Product",
            slug: item.slug,
            category:
              item.category?.name ||
              item.category ||
              "Uncategorized",
            price,
            originalPrice,
            discount,
            rating: Number(item.rating || 0),
            reviewCount: Number(item.review_count || 0),
            image:
              item.primary_image ||
              item.image ||
              item.images?.[0]?.image ||
              "",
            stock: item.has_stock,
          };
        });

        setProducts(formattedProducts);
      } catch (error) {
        setError("Unable to load this store. Please try again.");
      } finally {
        setLoading(false);
      }
    };

    fetchStoreData();
  }, [slug]);

  const formatPrice = (price) => {
    return Number(price || 0).toLocaleString("en-IN");
  };

  const handleProductClick = (product) => {
    navigate(`/product/${product.slug}`);
  };

  const handleWishlist = (e, product) => {
    e.stopPropagation();
    toggleWishlist(product);
  };

  if (error) {
    return (
      <div className="vendor-store-error">
        <Store size={45} />
        <h2>{error}</h2>
        <button onClick={() => window.location.reload()}>
          Try Again
        </button>
      </div>
    );
  }

  if (!vendor && !loading) {
    return (
      <div className="vendor-store-error">
        <Store size={45} />
        <h2>Store not found</h2>
        <p>This store may no longer be available.</p>
      </div>
    );
  }

  if (loading) {
    return null;
  }

  return (
    <div className="vendor-store-page">

      <section className="vendor-header">
        <div className="vendor-header-overlay"></div>

        <div className="vendor-header-content">

          <div className="vendor-logo">
            {vendor.logo ? (
              <img src={vendor.logo} alt={vendor.store_name} />
            ) : (
              <Store size={38} />
            )}
          </div>

          <div className="vendor-main-info">

            <span className="vendor-store-tag">
              <ShoppingBag size={15} />
              Official Store
            </span>

            <h1>
              {vendor.store_name || vendor.name || "Vendor Store"}
            </h1>

            <p className="vendor-description">
              {vendor.description ||
                "Discover quality products and explore our collection."}
            </p>

            <div className="vendor-store-info">

              <span>
                <MapPin size={17} />
                {vendor.location || "Location not available"}
              </span>

              <span>
                <Star size={17} />
                {vendor.rating ?? "Not rated"}
              </span>

              <span>
                <Package size={17} />
                {products.length} Products
              </span>

            </div>

          </div>

        </div>
      </section>

      <section className="vendor-products">

        <div className="vendor-products-heading">

          <div>
            <span className="vendor-section-label">
              EXPLORE COLLECTION
            </span>

            <h2>Our Products</h2>

            <p>
              Explore products available from{" "}
              {vendor.store_name || vendor.name}.
            </p>
          </div>

          <div className="vendor-product-count">
            <Package size={17} />
            {products.length} Products
          </div>

        </div>

        {products.length > 0 ? (

          <div className="vendor-product-grid">

            {products.map((product) => (

              <div
                className="vendor-product-card"
                key={product.id}
                onClick={() => handleProductClick(product)}
              >

                <div className="vendor-product-image">

                  {product.discount > 0 && (
                    <span className="vendor-discount-badge">
                      {product.discount}% OFF
                    </span>
                  )}

                  <button
                    className={`vendor-wishlist-btn ${
                      isWishlisted(product.id) ? "active" : ""
                    }`}
                    onClick={(e) => handleWishlist(e, product)}
                    aria-label="Add to wishlist"
                  >
                    <Heart
                      size={19}
                      fill={
                        isWishlisted(product.id)
                          ? "currentColor"
                          : "none"
                      }
                    />
                  </button>

                  <img
                    src={
                      product.image ||
                      "https://placehold.co/400x400?text=Product"
                    }
                    alt={product.product}
                    onError={(e) => {
                      e.target.src =
                        "https://placehold.co/400x400?text=Product";
                    }}
                  />

                </div>

                <div className="vendor-product-details">

                  <span className="vendor-product-category">
                    {product.category}
                  </span>

                  <h3 title={product.product}>
                    {product.product}
                  </h3>

                  <div className="vendor-product-rating">

                    <Star
                      size={15}
                      fill="#f5a623"
                      color="#f5a623"
                    />

                    <span>
                      {product.rating > 0
                        ? product.rating.toFixed(1)
                        : "New"}
                    </span>

                    <span className="vendor-review-count">
                      ({product.reviewCount} reviews)
                    </span>

                  </div>

                  <div className="vendor-product-price">

                    <span className="vendor-current-price">
                      ₹{formatPrice(product.price)}
                    </span>

                    {product.originalPrice > product.price && (
                      <span className="vendor-original-price">
                        ₹{formatPrice(product.originalPrice)}
                      </span>
                    )}

                  </div>

                  <button
                    className="vendor-view-details"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleProductClick(product);
                    }}
                  >
                    View Details
                    <ArrowUpRight size={17} />
                  </button>

                </div>

              </div>

            ))}

          </div>

        ) : (

          <div className="vendor-products-empty">
            <Package size={45} />
            <h3>No Products Available</h3>
            <p>This store has not added any products yet.</p>
          </div>

        )}

      </section>

    </div>
  );
};

export default VendorsStore;