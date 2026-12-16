import React, { useState, useEffect } from "react";
import "./ProductPage.css";
import { useWishlist } from "../components/WishlistContext";
import { useNavigate, useParams } from "react-router-dom";

import {
  Search,
  Heart,
  SlidersHorizontal
} from "lucide-react";

const categories = [
  "All",
  "Electronics",
  "Footwear",
  "Bags",
  "Sports",
  "Fashion",
  "Home & Living"
];

const createSlug = (name) => {
  return String(name || "")
    .toLowerCase()
    .replace(/\s*&\s*/g, "-")
    .replace(/\s+/g, "-");
};

const getCategoryName = (category) => {
  if (typeof category === "string") {
    return category;
  }

  return category?.name || category?.title || "";
};

const getCategorySlug = (category) => {
  if (typeof category === "object" && category !== null) {
    return category.slug || createSlug(category.name);
  }

  return createSlug(category);
};

const getProductImage = (product) => {
  const image =
    product.image_url ||
    product.image ||
    product.thumbnail ||
    product.primary_image ||
    product.featured_image;

  if (typeof image === "string") {
    return image;
  }

  if (image && typeof image === "object") {
    return image.url || image.image_url || image.image || "";
  }

  return "";
};

const normalizeProduct = (item) => {
  const price = Number(
    item.min_price ?? item.price ?? 0
  );

  const originalPrice = Number(
    item.compare_at_price ??
    item.original_price ??
    item.originalPrice ??
    0
  );

  const discount = Number(
    item.discount_percent ??
    item.discount ??
    (
      originalPrice > price && originalPrice > 0
        ? Math.round(
            ((originalPrice - price) / originalPrice) * 100
          )
        : 0
    )
  );

  return {
    ...item,
    id: item.id,

    productNumber:
      item.productNumber ||
      item.product_number ||
      item.id,

    product:
      item.name ||
      item.product ||
      item.title ||
      item.product_name ||
      "Unnamed Product",

    slug: item.slug,

    category: getCategoryName(item.category),

    categorySlug: getCategorySlug(item.category),

    price,
    originalPrice,
    discount,

    rating: Number(
      item.rating ||
      item.average_rating ||
      0
    ),

    reviewCount: Number(
      item.review_count ??
      item.reviewCount ??
      0
    ),

    soldCount: Number(item.sold_count || 0),

    stock: Boolean(
      item.has_stock ??
      item.in_stock ??
      (
        Number(
          item.stock_quantity ??
          item.stock ??
          item.quantity ??
          0
        ) > 0
      )
    ),

    image: getProductImage(item),

    sellerName:
      item.seller?.store_name || "Unknown Seller",

    status: item.status || "Active"
  };
};

const ProductsPage = () => {
  const navigate = useNavigate();
  const { slug } = useParams();

  const { toggleWishlist, isWishlisted } = useWishlist();

  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [search, setSearch] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [sortBy, setSortBy] = useState("featured");
  const [currentPage, setCurrentPage] = useState(1);
  const [productsPerPage, setProductsPerPage] = useState(6);

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await fetch(
          "/api/v1/catalog/products/?page_size=48"
        );

        if (!response.ok) {
          throw new Error(
            `Failed to fetch products. Status: ${response.status}`
          );
        }

        const data = await response.json();

        const apiProducts = Array.isArray(data)
          ? data
          : data.results || [];

        setProducts(apiProducts.map(normalizeProduct));
      } catch (error) {
        setError(error.message);
      } finally {
        setLoading(false);
      }
    };

    fetchProducts();
  }, []);

  useEffect(() => {
    const matchingCategory = categories.find(
      (category) => createSlug(category) === slug
    );

    setSelectedCategory(matchingCategory || "All");
    setCurrentPage(1);
  }, [slug]);

  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth <= 1024) {
        setProductsPerPage(4);
      } else {
        setProductsPerPage(6);
      }
    };

    handleResize();

    window.addEventListener("resize", handleResize);

    return () => {
      window.removeEventListener("resize", handleResize);
    };
  }, []);

  const filteredProducts = products.filter((item) => {
    const matchSearch = item.product
      .toLowerCase()
      .includes(search.toLowerCase());

    const matchesCategory =
      !slug || item.categorySlug === slug;

    return matchSearch && matchesCategory;
  });

  const sortedProducts = [...filteredProducts].sort((a, b) => {
    if (sortBy === "price-low") {
      return a.price - b.price;
    }

    if (sortBy === "price-high") {
      return b.price - a.price;
    }

    if (sortBy === "name") {
      return a.product.localeCompare(b.product);
    }

    if (sortBy === "rating") {
      return b.rating - a.rating;
    }

    if (sortBy === "bestselling") {
      return b.soldCount - a.soldCount;
    }

    if (sortBy === "newest") {
      return (
        new Date(b.created_at || 0) -
        new Date(a.created_at || 0)
      );
    }

    return 0;
  });

  const totalPages = Math.ceil(
    sortedProducts.length / productsPerPage
  );

  const lastProduct = currentPage * productsPerPage;
  const firstProduct = lastProduct - productsPerPage;

  const currentProducts = sortedProducts.slice(
    firstProduct,
    lastProduct
  );

  const handleCategoryChange = (category) => {
    setCurrentPage(1);

    if (category === "All") {
      navigate("/product");
    } else {
      navigate(`/category/${createSlug(category)}`);
    }
  };

  const handleSearch = (e) => {
    setSearch(e.target.value);
    setCurrentPage(1);
  };

  const handleSort = (e) => {
    setSortBy(e.target.value);
    setCurrentPage(1);
  };

  const handleWishlist = (product) => {
    toggleWishlist(product);
  };

  const handleProductClick = (product) => {
    navigate(
      `/product/${product.slug || createSlug(product.product)}`
    );
  };

  if (loading) {
    return (
      <div className="shop-page">
        <h2>Loading products...</h2>
      </div>
    );
  }

  if (error) {
    return (
      <div className="shop-page">
        <h2>Unable to load products</h2>

        <p>{error}</p>

        <button onClick={() => window.location.reload()}>
          Try Again
        </button>
      </div>
    );
  }

  return (
    <div className="shop-page">

      <div className="shop-header">
        <h1>
          {selectedCategory === "All"
            ? "All Products"
            : selectedCategory}
        </h1>

        <p>
          Discover products you will love.
        </p>
      </div>

      <div className="shop-container">

        <aside className="shop-sidebar">

          <h3>Categories</h3>

          <div className="category-list">

            {categories.map((category) => (
              <button
                key={category}
                className={
                  selectedCategory === category
                    ? "category-btn active"
                    : "category-btn"
                }
                onClick={() => handleCategoryChange(category)}
              >
                {category}
              </button>
            ))}

          </div>

        </aside>

        <main className="products-content">

          <div className="products-toolbar">

            <div className="search-box">

              <Search size={18} />

              <input
                type="text"
                placeholder="Search products..."
                value={search}
                onChange={handleSearch}
              />

            </div>

            <div className="sort-box">

              <SlidersHorizontal size={18} />

              <select
                value={sortBy}
                onChange={handleSort}
              >
                <option value="featured">Featured</option>
                <option value="price-low">Price: Low to High</option>
                <option value="price-high">Price: High to Low</option>
                <option value="name">Name: A to Z</option>
                <option value="rating">Top Rated</option>
                <option value="bestselling">Bestselling</option>
                <option value="newest">Newest</option>
              </select>

            </div>

          </div>

          <div className="products-count">
            <p>
              {sortedProducts.length} Products Found
            </p>
          </div>

          {currentProducts.length > 0 ? (

            <div className="products-grid">

              {currentProducts.map((item) => (
                <div
                  className="product-card"
                  key={item.id}
                >

                  <div
                    className="product-image"
                    onClick={() => handleProductClick(item)}
                  >

                    {item.image && (
                      <img
                        src={item.image}
                        alt={item.product}
                        onError={(e) => {
                          e.currentTarget.style.display = "none";
                        }}
                      />
                    )}

                    {item.discount > 0 && (
                      <span className="discount-badge">
                        {item.discount}% OFF
                      </span>
                    )}

                    <button
                      className={
                        isWishlisted(item.id)
                          ? "wishlist-btn active"
                          : "wishlist-btn"
                      }
                      onClick={(e) => {
                        e.stopPropagation();
                        handleWishlist(item);
                      }}
                    >
                      <Heart
                        size={20}
                        fill={
                          isWishlisted(item.id)
                            ? "currentColor"
                            : "none"
                        }
                      />
                    </button>

                  </div>

                  <div className="product-details">

                    <h3
                      onClick={() => handleProductClick(item)}
                    >
                      {item.product}
                    </h3>

                    <p className="product-seller">
                      Sold by: {item.sellerName}
                    </p>

                    <div className="product-rating">
                      <span>★</span>
                      {item.rating}

                      <small>
                        ({item.reviewCount} reviews)
                      </small>
                    </div>

                    <div className="product-price">

                      <strong>
                        ₹{item.price.toLocaleString("en-IN")}
                      </strong>

                      {item.originalPrice > item.price && (
                        <del>
                          ₹{item.originalPrice.toLocaleString("en-IN")}
                        </del>
                      )}

                    </div>

                    <p
                      className={
                        item.stock
                          ? "product-stock available"
                          : "product-stock unavailable"
                      }
                    >
                      {item.stock ? "In Stock" : "Out of Stock"}
                    </p>

                    <button
                      className="add-cart-btn"
                      onClick={() => handleProductClick(item)}
                    >
                      View Details
                    </button>

                  </div>

                </div>
              ))}

            </div>

          ) : (

            <div className="no-products">

              <h3>No Products Found</h3>

              <p>
                Try searching with a different product name.
              </p>

              <button
                onClick={() => {
                  setSearch("");
                  navigate("/product");
                }}
              >
                View All Products
              </button>

            </div>

          )}

          {totalPages > 1 && (

            <div className="pagination">

              <button
                disabled={currentPage === 1}
                onClick={() =>
                  setCurrentPage((prev) => prev - 1)
                }
              >
                Previous
              </button>

              {Array.from(
                { length: totalPages },
                (_, index) => index + 1
              ).map((page) => (
                <button
                  key={page}
                  className={
                    currentPage === page ? "active" : ""
                  }
                  onClick={() => setCurrentPage(page)}
                >
                  {page}
                </button>
              ))}

              <button
                disabled={currentPage === totalPages}
                onClick={() =>
                  setCurrentPage((prev) => prev + 1)
                }
              >
                Next
              </button>

            </div>

          )}

        </main>

      </div>

    </div>
  );
};

export default ProductsPage;