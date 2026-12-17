import axios from "axios";
import React, { createContext, useContext, useEffect, useState } from "react";

const WishlistContext = createContext();

const WISHLIST_API = "/api/v1/customer/wishlist/";
const PROFILE_API = "/api/v1/customer/profile/";

export const WishlistProvider = ({ children }) => {
  const [wishlist, setWishlist] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const getProductId = (product) => {
    return String(product?.id || product?.productNumber || "");
  };

  const getCSRFToken = () => {
    return document.cookie
      .split("; ")
      .find((row) => row.startsWith("csrftoken="))
      ?.split("=")[1];
  };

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

      const formattedWishlist = items.map((item) => {
        const product = item.product || item;

        return {
          ...product,
          id: product.id,
          productNumber: product.id || product.productNumber,
          product: product.name || product.product || product.title,
          image:
            product.primary_image ||
            product.image ||
            product.image_url,
          price: Number(product.min_price || product.price || 0),
          slug: product.slug,
          category: product.category?.name || product.category || "",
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

    const handleLogin = () => {
      fetchWishlist();
    };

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

      await fetchWishlist();
    } catch (error) {
      setError(
        error.response?.data?.detail ||
          "Unable to add product to wishlist."
      );
    }
  };

  const removeFromWishlist = async (productId) => {
    try {
      const csrfToken = getCSRFToken();

      await axios.delete(`${WISHLIST_API}${productId}/`, {
        withCredentials: true,
        headers: {
          "X-CSRFToken": csrfToken,
        },
      });

      setWishlist((previousWishlist) =>
        previousWishlist.filter(
          (item) => getProductId(item) !== String(productId)
        )
      );
    } catch (error) {
      setError(
        error.response?.data?.detail ||
          "Unable to remove product from wishlist."
      );
    }
  };

  const toggleWishlist = async (product) => {
    const productId = getProductId(product);

    const alreadyExists = wishlist.some(
      (item) => getProductId(item) === productId
    );

    if (alreadyExists) {
      await removeFromWishlist(productId);
    } else {
      await addToWishlist(product);
    }
  };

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
export const useWishlist = () => {
  return useContext(WishlistContext);
};