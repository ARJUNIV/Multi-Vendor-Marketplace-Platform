import React, { useEffect, useState } from "react";
import { ArrowRight } from "lucide-react";
import { useNavigate } from "react-router-dom";
import "./FeaturedProduct.css";

const FeaturedProduct = () => {
  const navigate = useNavigate();

  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [isMobile, setIsMobile] = useState(
    window.innerWidth <= 600
  );

  const [isTablet, setIsTablet] = useState(
    window.innerWidth > 600 && window.innerWidth <= 1024
  );

  useEffect(() => {
    const fetchFeaturedProducts = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await fetch(
          "/api/v1/catalog/products/?ordering=-sold_count&page_size=6"
        );

        if (!response.ok) {
          throw new Error("Failed to fetch products");
        }

        const data = await response.json();

        const productList = Array.isArray(data)
          ? data
          : data.results || [];

        const formattedProducts = productList.map((product) => {
          const price = Number(product.min_price || 0);
          const originalPrice = Number(
            product.compare_at_price || 0
          );

          const discount =
            originalPrice > price
              ? Math.round(
                  ((originalPrice - price) / originalPrice) * 100
                )
              : 0;

          return {
            id: product.id,
            name: product.name,
            slug: product.slug,
            image: product.primary_image,
            price,
            rating: product.rating,
            reviews: product.review_count,
            discount,
          };
        });

        setProducts(formattedProducts);
      } catch (err) {
        setError("Unable to load featured products.");
      } finally {
        setLoading(false);
      }
    };

    fetchFeaturedProducts();
  }, []);

  useEffect(() => {
    const handleResize = () => {
      const width = window.innerWidth;

      setIsMobile(width <= 600);
      setIsTablet(width > 600 && width <= 1024);
    };

    window.addEventListener("resize", handleResize);

    return () => {
      window.removeEventListener("resize", handleResize);
    };
  }, []);

  const visibleProducts =
    isMobile || isTablet
      ? products.slice(0, 4)
      : products;

  const handleProductClick = (slug) => {
    navigate(`/product/${slug}`);
  };

  const handleViewAll = () => {
    navigate("/product");
  };

  return (
    <section className="featured-product">
      <div className="featured-heading">
        <h2>Featured Products</h2>

        <button onClick={handleViewAll}>
          View All <ArrowRight size={18} />
        </button>
      </div>

      {loading && (
        <p className="featured-message">
          Loading products...
        </p>
      )}

      {error && (
        <p className="featured-message">
          {error}
        </p>
      )}

      {!loading && !error && products.length === 0 && (
        <p className="featured-message">
          No products available.
        </p>
      )}

      {!loading && !error && products.length > 0 && (
        <div className="featured-cards-container">
          {visibleProducts.map((product) => (
            <div className="featured-card" key={product.id}>
              <div
                className="product-image"
                onClick={() => handleProductClick(product.slug)}
              >
                <img
                  src={product.image}
                  alt={product.name}
                />

                {product.discount > 0 && (
                  <span className="product-discount">
                    {product.discount}% OFF
                  </span>
                )}
              </div>

              <h3>{product.name}</h3>

              <p>
                ₹{product.price.toLocaleString("en-IN")}
              </p>

              <button
                onClick={() => handleProductClick(product.slug)}
              >
                View Details
              </button>
            </div>
          ))}
        </div>
      )}
    </section>
  );
};

export default FeaturedProduct;