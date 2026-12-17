import axios from "axios";
import React, {
  createContext,
  useContext,
  useEffect,
  useState
} from "react";

const WishlistContext = createContext();

const WISHLIST_API = "/api/v1/customer/wishlist/";
const PROFILE_API = "/api/v1/customer/profile/";

export const WishlistProvider = ({ children }) => {

  const [wishlist, setWishlist] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Get the actual product ID.
  const getProductId = (product) => {
    return String(
      product?.product_id ||
      product?.id ||
      product?.productNumber ||
      ""
    );
  };

  // Get the CSRF token from browser cookies.
  const getCSRFToken = () => {
    return document.cookie
      .split("; ")
      .find((row) => row.startsWith("csrftoken="))
      ?.split("=")[1];
  };

  // Fetch wishlist products from the backend.
  const fetchWishlist = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await axios.get(WISHLIST_API, {
        withCredentials: true,
      });

      const data = response.data;

      const items = Array.isArray(data)
        ? data
        : data.results || data.items || data.wishlist || [];

      // Convert backend wishlist data into a format
      // that can be easily used inside React components.
      const formattedWishlist = items.map((item) => {

        const product = item.product || item;

        return {
          ...product,

          // Actual product ID.
          id: item.product_id || product.id,

          // Wishlist entry ID, used when removing an item.
          wishlistId: item.id,

          productNumber: item.product_id || product.id,

          // Backend sends product_name instead of name.
          product:
            item.product_name ||
            product.name ||
            product.product ||
            product.title ||
            "",

          // Backend sends product_slug instead of slug.
          slug:
            item.product_slug ||
            product.slug ||
            "",

          // Get the product image.
          image:
            item.image ||
            product.primary_image ||
            product.image ||
            product.image_url ||
            "",

          // Get the product price.
          price: Number(
            product.min_price ||
            item.price ||
            product.price ||
            0
          ),

          // Get the category name.
          category:
            product.category?.name ||
            product.category ||
            "",
        };
      });

      setWishlist(formattedWishlist);

    } catch (error) {

      if (
        error.response?.status === 401 ||
        error.response?.status === 403
      ) {
        setWishlist([]);
        setError("");
      } else {
        setError("Unable to load wishlist.");
      }

    } finally {
      setLoading(false);
    }
  };

  // Check whether the customer is logged in.
  useEffect(() => {

    const checkLogin = async () => {
      try {

        await axios.get(PROFILE_API, {
          withCredentials: true,
        });

        await fetchWishlist();

      } catch (error) {

        setWishlist([]);
        setError("");
        setLoading(false);
      }
    };

    // Refresh wishlist after successful login.
    const handleLogin = () => {
      fetchWishlist();
    };

    // Clear wishlist when customer logs out.
    const handleLogout = () => {
      setWishlist([]);
      setError("");
      setLoading(false);
    };

    checkLogin();

    window.addEventListener("user-logged-in", handleLogin);
    window.addEventListener("user-logged-out", handleLogout);

    return () => {
      window.removeEventListener("user-logged-in", handleLogin);
      window.removeEventListener("user-logged-out", handleLogout);
    };

  }, []);

  // Add a product to the wishlist.
  const addToWishlist = async (product) => {
    try {

      const productId = getProductId(product);

      if (!productId) return;

      const alreadyExists = wishlist.some(
        (item) => getProductId(item) === productId
      );

      if (alreadyExists) return;

      const csrfToken = getCSRFToken();

      await axios.post(
        WISHLIST_API,
        {
          product_id: productId,
        },
        {
          withCredentials: true,
          headers: {
            "X-CSRFToken": csrfToken,
          },
        }
      );

      // Refresh the wishlist after adding the product.
      await fetchWishlist();

    } catch (error) {

      setError(
        error.response?.data?.detail ||
        "Unable to add product to wishlist."
      );
    }
  };

  // Remove a product using its wishlist entry ID.
  const removeFromWishlist = async (wishlistId) => {
    try {

      const csrfToken = getCSRFToken();

      await axios.delete(
        `${WISHLIST_API}${wishlistId}/`,
        {
          withCredentials: true,
          headers: {
            "X-CSRFToken": csrfToken,
          },
        }
      );

      // Remove the deleted item from the React state.
      setWishlist((previousWishlist) =>
        previousWishlist.filter(
          (item) => item.wishlistId !== wishlistId
        )
      );

    } catch (error) {

      setError(
        error.response?.data?.detail ||
        "Unable to remove product from wishlist."
      );
    }
  };

  // Add or remove a product depending on its current status.
  const toggleWishlist = async (product) => {

    const productId = getProductId(product);

    const existingItem = wishlist.find(
      (item) => getProductId(item) === productId
    );

    if (existingItem) {
      await removeFromWishlist(existingItem.wishlistId);
    } else {
      await addToWishlist(product);
    }
  };

  // Check whether a product is already in the wishlist.
  const isWishlisted = (productId) => {
    return wishlist.some(
      (item) => getProductId(item) === String(productId)
    );
  };

  return (
    <WishlistContext.Provider
      value={{
        wishlist,
        loading,
        error,
        fetchWishlist,
        addToWishlist,
        removeFromWishlist,
        toggleWishlist,
        isWishlisted,
      }}
    >
      {children}
    </WishlistContext.Provider>
  );
};

// Custom hook to access wishlist information.
export const useWishlist = () => {
  return useContext(WishlistContext);
};