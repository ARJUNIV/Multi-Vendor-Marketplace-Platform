import axios from "axios";
import React, { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { CheckCircle2, ShoppingCart, Star, X } from "lucide-react";
import "./ProductDetails.css";

const Productdetails = () => {
  const { slug } = useParams();
  const navigate = useNavigate();

  const [product, setProduct] = useState(null);
  const [selectedImage, setSelectedImage] = useState("");
  const [selectedVariant, setSelectedVariant] = useState(null);
  const [quantity, setQuantity] = useState(1);
  const [activeTab, setActiveTab] = useState("description");

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [cartLoading, setCartLoading] = useState(false);
  const [cartMessage, setCartMessage] = useState("");

  const [reviews, setReviews] = useState([]);
  const [reviewCount, setReviewCount] = useState(0);
  const [reviewsLoading, setReviewsLoading] = useState(true);
  const [reviewsError, setReviewsError] = useState("");

  const [cartToast, setCartToast] = useState(false);

  const [loginPopup, setLoginPopup] = useState(false);
  const [loginRedirect, setLoginRedirect] = useState("/cart");

  const [reviewForm, setReviewForm] = useState({
    rating: 5,
    title: "",
    comment: ""
  });

  const [reviewSubmitting, setReviewSubmitting] = useState(false);
  const [reviewSuccess, setReviewSuccess] = useState("");
  const [reviewSubmitError, setReviewSubmitError] = useState("");

  useEffect(() => {
    const fetchProduct = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await axios.get(
          `/api/v1/catalog/products/${slug}/`
        );

        setProduct(response.data);

        const images = response.data.images || [];
        const primaryImage = images.find((image) => image.is_primary);

        if (primaryImage) {
          setSelectedImage(primaryImage.image);
        } else if (images.length > 0) {
          setSelectedImage(images[0].image);
        }

        const variants = response.data.variants || [];

        if (variants.length > 0) {
          setSelectedVariant(variants[0]);
        }
      } catch (error) {
        setError(
          error.response?.data?.detail ||
          "Unable to load product details."
        );
      } finally {
        setLoading(false);
      }
    };

    if (slug) {
      fetchProduct();
    }
  }, [slug]);

  useEffect(() => {
    const fetchReviews = async () => {
      try {
        setReviewsLoading(true);
        setReviewsError("");

        const response = await axios.get(
          `/api/v1/catalog/products/${slug}/reviews/`
        );

        setReviews(response.data.results || []);
        setReviewCount(response.data.count || 0);
      } catch (error) {
        setReviewsError("Unable to load customer reviews.");
      } finally {
        setReviewsLoading(false);
      }
    };

    if (slug) {
      fetchReviews();
    }
  }, [slug]);

  useEffect(() => {
    if (!cartToast) return;

    const timer = setTimeout(() => {
      setCartToast(false);
    }, 3500);

    return () => clearTimeout(timer);
  }, [cartToast]);

  const getCsrfToken = () => {
    const cookie = document.cookie
      .split(";")
      .map((item) => item.trim())
      .find((item) => item.startsWith("csrftoken="));

    if (!cookie) {
      return null;
    }

    return decodeURIComponent(
      cookie.substring("csrftoken=".length)
    );
  };

  const checkAuthentication = async () => {
    try {
      await axios.get("/api/v1/customer/profile/", {
        withCredentials: true
      });

      return true;
    } catch (error) {
      return false;
    }
  };

  if (loading) {
    return <h2>Loading product details...</h2>;
  }

  if (error) {
    return <h2>{error}</h2>;
  }

  if (!product) {
    return <h2>Product not found.</h2>;
  }

  const price = Number(selectedVariant?.price || 0);

  const originalPrice = Number(
    selectedVariant?.compare_at_price ||
    product.compare_at_price ||
    0
  );

  const stock = Number(selectedVariant?.stock_quantity || 0);

  const discount =
    originalPrice > price
      ? Math.round(
          ((originalPrice - price) / originalPrice) * 100
        )
      : 0;

  const increaseQuantity = () => {
    if (quantity < stock) {
      setQuantity((previousQuantity) => previousQuantity + 1);
    }
  };

  const decreaseQuantity = () => {
    if (quantity > 1) {
      setQuantity((previousQuantity) => previousQuantity - 1);
    }
  };

  const handleVariantChange = (optionName, value) => {
    const matchingVariant = product.variants.find(
      (variant) => variant.attributes?.[optionName] === value
    );

    if (matchingVariant) {
      setSelectedVariant(matchingVariant);
      setQuantity(1);
      setCartMessage("");
    }
  };

  const handleAddToCart = async () => {
    if (!selectedVariant) {
      setCartMessage("Please select a product option.");
      return;
    }

    if (stock <= 0) {
      setCartMessage("This product is out of stock.");
      return;
    }

    const isLoggedIn = await checkAuthentication();

    if (!isLoggedIn) {
      setLoginRedirect("/cart");
      setLoginPopup(true);
      return;
    }

    const csrfToken = getCsrfToken();

    if (!csrfToken) {
      setCartMessage(
        "CSRF token is missing. Please refresh the page."
      );
      return;
    }

    try {
      setCartLoading(true);
      setCartMessage("");

      await axios.post(
        "/api/v1/cart/items/",
        {
          variant_id: selectedVariant.id,
          quantity: quantity
        },
        {
          withCredentials: true,
          headers: {
            "X-CSRFToken": csrfToken,
            "Content-Type": "application/json"
          }
        }
      );

      setCartMessage("");
      setCartToast(true);
    } catch (error) {
      if (
        error.response?.status === 401 ||
        error.response?.status === 403
      ) {
        setLoginRedirect("/cart");
        setLoginPopup(true);
      } else {
        setCartMessage(
          error.response?.data?.detail ||
          error.response?.data?.message ||
          "Unable to add product to cart."
        );
      }
    } finally {
      setCartLoading(false);
    }
  };

  const handleBuyNow = async () => {
    if (!selectedVariant) {
      alert("Please select a product option.");
      return;
    }

    if (stock <= 0) {
      alert("This product is out of stock.");
      return;
    }

    const isLoggedIn = await checkAuthentication();

    if (!isLoggedIn) {
      setLoginRedirect("/checkout");
      setLoginPopup(true);
      return;
    }

    const csrfToken = getCsrfToken();

    if (!csrfToken) {
      alert(
        "CSRF token is missing. Please refresh the page and try again."
      );
      return;
    }

    try {
      setCartLoading(true);

      await axios.post(
        "/api/v1/cart/items/",
        {
          variant_id: selectedVariant.id,
          quantity: quantity
        },
        {
          withCredentials: true,
          headers: {
            "X-CSRFToken": csrfToken,
            "Content-Type": "application/json"
          }
        }
      );

      navigate("/checkout");
    } catch (error) {
      if (
        error.response?.status === 401 ||
        error.response?.status === 403
      ) {
        setLoginRedirect("/checkout");
        setLoginPopup(true);
      } else {
        alert(
          error.response?.data?.detail ||
          error.response?.data?.message ||
          "Unable to continue. Please try again."
        );
      }
    } finally {
      setCartLoading(false);
    }
  };

  const handleReviewSubmit = async (e) => {
    e.preventDefault();

    setReviewSubmitting(true);
    setReviewSuccess("");
    setReviewSubmitError("");

    try {
      const csrfToken = getCsrfToken();

      if (!csrfToken) {
        throw new Error(
          "CSRF token not found. Please refresh the page and try again."
        );
      }

      const response = await axios.post(
        `/api/v1/catalog/products/${slug}/reviews/`,
        {
          rating: Number(reviewForm.rating),
          title: reviewForm.title.trim(),
          comment: reviewForm.comment.trim()
        },
        {
          withCredentials: true,
          headers: {
            "X-CSRFToken": csrfToken,
            "Content-Type": "application/json"
          }
        }
      );

      setReviewSuccess(
        response.data.message ||
        "Your review was submitted successfully."
      );

      setReviewForm({
        rating: 5,
        title: "",
        comment: ""
      });
    } catch (error) {
      setReviewSubmitError(
        error.response?.data?.detail ||
        error.response?.data?.message ||
        error.response?.data?.error ||
        error.message ||
        "Unable to submit your review."
      );
    } finally {
      setReviewSubmitting(false);
    }
  };

  return (
    <div className="product-details-page">

      {loginPopup && (
        <div className="login-popup-overlay">
          <div className="login-popup">

            <button
              className="login-popup-close"
              onClick={() => setLoginPopup(false)}
            >
              <X size={20} />
            </button>

            <div className="login-popup-icon">
              <ShoppingCart size={30} />
            </div>

            <h2>Login Required</h2>

            <p>
              Please login to your account to continue shopping.
            </p>

            <button
              className="login-popup-button"
              onClick={() =>
                navigate("/login", {
                  state: {
                    from: {
                      pathname: loginRedirect
                    },
                    ...(loginRedirect === "/checkout"
                      ? {
                          buyNow: {
                            variant_id: selectedVariant.id,
                            quantity: quantity
                          }
                        }
                      : {})
                  }
                })
              }
            >
              Login Now
            </button>

            <button
              className="login-popup-cancel"
              onClick={() => setLoginPopup(false)}
            >
              Continue Shopping
            </button>

          </div>
        </div>
      )}

      {cartToast && (
        <div className="cart-toast">
          <div className="cart-toast-icon">
            <CheckCircle2 size={25} />
          </div>

          <div className="cart-toast-content">
            <h4>Added to your bag!</h4>
            <p>{product.name}</p>
            <span>Your item is ready for checkout.</span>

            <button onClick={() => navigate("/cart")}>
              <ShoppingCart size={15} />
              View Cart
            </button>
          </div>

          <button
            className="cart-toast-close"
            onClick={() => setCartToast(false)}
          >
            <X size={18} />
          </button>
        </div>
      )}

      <div className="product-details-container">

        <div className="product-gallery">

          <div className="product-thumbnails">
            {product.images?.map((image) => (
              <img
                key={image.id}
                src={image.image}
                alt={image.alt_text || product.name}
                onClick={() => setSelectedImage(image.image)}
                className={
                  selectedImage === image.image
                    ? "thumbnail active"
                    : "thumbnail"
                }
              />
            ))}
          </div>

          <div className="product-main-image">
            {selectedImage && (
              <img
                src={selectedImage}
                alt={product.name}
              />
            )}
          </div>

        </div>

        <div className="product-information">

          <p className="product-category">
            {product.category?.name}
          </p>

          <h1>{product.name}</h1>

          {product.brand && (
            <p className="product-brand">
              Brand: {product.brand}
            </p>
          )}

          <div className="product-rating">
            ⭐ {product.rating || 0}
            <span>
              ({product.review_count || 0} reviews)
            </span>
          </div>

          <div className="product-price-section">
            <h2>
              ₹{price.toLocaleString("en-IN")}
            </h2>

            {originalPrice > price && (
              <del>
                ₹{originalPrice.toLocaleString("en-IN")}
              </del>
            )}

            {discount > 0 && (
              <span className="discount">
                {discount}% OFF
              </span>
            )}
          </div>

          <p className="sold-count">
            {product.sold_count || 0} sold
          </p>

          {product.options?.map((option) => (
            <div
              className="product-option"
              key={option.name}
            >
              <h4>{option.name}</h4>

              <div className="option-values">
                {option.values.map((value) => (
                  <button
                    key={value}
                    onClick={() =>
                      handleVariantChange(option.name, value)
                    }
                    className={
                      selectedVariant?.attributes?.[option.name] === value
                        ? "option-button selected"
                        : "option-button"
                    }
                  >
                    {value}
                  </button>
                ))}
              </div>
            </div>
          ))}

          <p className="stock-information">
            {stock > 0
              ? `${stock} items available`
              : "Out of stock"}
          </p>

          <div className="quantity-section">
            <h4>Quantity:</h4>

            <div className="quantity-controls">
              <button
                onClick={decreaseQuantity}
                disabled={quantity <= 1}
              >
                -
              </button>

              <span>{quantity}</span>

              <button
                onClick={increaseQuantity}
                disabled={quantity >= stock}
              >
                +
              </button>
            </div>
          </div>

          <div className="total-price">
            Total:
            <strong>
              ₹{(price * quantity).toLocaleString("en-IN")}
            </strong>
          </div>

          <div className="product-action-buttons">

            <button
              className="add-cart-button"
              onClick={handleAddToCart}
              disabled={stock <= 0 || cartLoading}
            >
              {cartLoading ? "Adding..." : "Add to Cart"}
            </button>

            <button
              className="buy-now-button"
              onClick={handleBuyNow}
              disabled={stock <= 0 || cartLoading}
            >
              {cartLoading ? "Please wait..." : "Buy Now"}
            </button>

            {cartMessage && (
              <p>{cartMessage}</p>
            )}

          </div>

          {product.seller && (
            <div className="seller-information">
              <h3>Sold By</h3>
              <h4>{product.seller.store_name}</h4>
              <p>{product.seller.description}</p>
              <p>Location: {product.seller.location}</p>
              <p>Seller Rating: ⭐ {product.seller.rating}</p>
              <p>Products: {product.seller.product_count}</p>
            </div>
          )}

        </div>
      </div>

      <div className="product-extra-details">

        <div className="details-tabs">

          <button
            className={
              activeTab === "description" ? "tab-active" : ""
            }
            onClick={() => setActiveTab("description")}
          >
            Description
          </button>

          <button
            className={
              activeTab === "specification" ? "tab-active" : ""
            }
            onClick={() => setActiveTab("specification")}
          >
            Specification
          </button>

          <button
            className={
              activeTab === "reviews" ? "tab-active" : ""
            }
            onClick={() => setActiveTab("reviews")}
          >
            Reviews ({reviewCount})
          </button>

        </div>

        <div className="details-content">

          {activeTab === "description" && (
            <div>
              <h3>Product Description</h3>

              <p>
                {product.description || "No description available."}
              </p>

              {product.highlights?.length > 0 && (
                <ul>
                  {product.highlights.map((highlight, index) => (
                    <li key={index}>{highlight}</li>
                  ))}
                </ul>
              )}
            </div>
          )}

          {activeTab === "specification" && (
            <div>
              <h3>Product Specification</h3>

              {Object.keys(product.specifications || {}).length > 0 ? (
                Object.entries(product.specifications).map(
                  ([key, value]) => (
                    <div
                      className="specification-row"
                      key={key}
                    >
                      <strong>{key}</strong>
                      <span>{String(value)}</span>
                    </div>
                  )
                )
              ) : (
                <p>No specifications available.</p>
              )}
            </div>
          )}

          {activeTab === "reviews" && (
            <div className="customer-reviews">

              <h3>Customer Review</h3>

              <p className="reviews-total">
                {reviewCount} Approved Reviews
              </p>

              <div className="write-review-card">

                <h3>Write a Review</h3>

                <form onSubmit={handleReviewSubmit}>

                  <label>Your rating</label>

                  <div className="rating-selector">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <Star
                        key={star}
                        size={25}
                        onClick={() =>
                          setReviewForm({
                            ...reviewForm,
                            rating: star
                          })
                        }
                        fill={
                          star <= reviewForm.rating
                            ? "#F59E0B"
                            : "none"
                        }
                        color={
                          star <= reviewForm.rating
                            ? "#F59E0B"
                            : "#CBD5E1"
                        }
                        style={{ cursor: "pointer" }}
                      />
                    ))}
                  </div>

                  <label className="review-title">
                    Review Title
                  </label>

                  <input
                    id="review-title"
                    type="text"
                    placeholder="Enter your review"
                    value={reviewForm.title}
                    onChange={(e) =>
                      setReviewForm({
                        ...reviewForm,
                        title: e.target.value
                      })
                    }
                    required
                  />

                  <label className="review-comment">
                    Your review
                  </label>

                  <textarea
                    id="review-comment"
                    placeholder="Share your experience"
                    value={reviewForm.comment}
                    onChange={(e) =>
                      setReviewForm({
                        ...reviewForm,
                        comment: e.target.value
                      })
                    }
                    rows="5"
                    required
                  />

                  {reviewSuccess && (
                    <p className="review-success">
                      {reviewSuccess}
                    </p>
                  )}

                  {reviewSubmitError && (
                    <p className="review-error">
                      {reviewSubmitError}
                    </p>
                  )}

                  <button
                    type="submit"
                    className="submit-review-button"
                    disabled={reviewSubmitting}
                  >
                    {reviewSubmitting
                      ? "Submitting..."
                      : "Submit Review"}
                  </button>

                </form>
              </div>

              <div className="review-list">

                {reviewsLoading ? (
                  <p>Loading reviews...</p>
                ) : reviewsError ? (
                  <p className="review-error">
                    {reviewsError}
                  </p>
                ) : reviews.length === 0 ? (
                  <div className="no-reviews">
                    <h3>No reviews yet</h3>
                    <p>
                      Be the first customer to review this product.
                    </p>
                  </div>
                ) : (
                  reviews.map((review) => (
                    <div
                      className="review-card"
                      key={review.id}
                    >
                      <div className="review-user">

                        <div className="review-avatar">
                          {review.customer_name?.charAt(0).toUpperCase()}
                        </div>

                        <div className="review-user-info">
                          <h4>{review.customer_name}</h4>

                          <span className="review-date">
                            {new Date(
                              review.created_at
                            ).toLocaleDateString("en-IN")}
                          </span>
                        </div>
                      </div>

                      <div className="review-stars">
                        {[1, 2, 3, 4, 5].map((star) => (
                          <Star
                            key={star}
                            size={17}
                            fill={
                              star <= Number(review.rating)
                                ? "#F59E0B"
                                : "none"
                            }
                            color={
                              star <= Number(review.rating)
                                ? "#F59E0B"
                                : "#CBD5E1"
                            }
                          />
                        ))}
                      </div>

                      <h4 className="review-title">
                        {review.title}
                      </h4>

                      <p className="review-comment">
                        {review.comment}
                      </p>
                    </div>
                  ))
                )}

              </div>
            </div>
          )}

        </div>
      </div>

    </div>
  );
};

export default Productdetails;