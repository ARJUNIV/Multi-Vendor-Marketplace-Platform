import axios from "axios";
import React, {
  createContext,
  useContext,
  useEffect,
  useState
} from "react";

const WishlistContext = createContext();

const WISHLIST_API = "/api/v1/customer/wishlist/";

export const WishlistProvider = ({ children }) => {

  const [wishlist, setWishlist] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");


  // Get the product ID
  const getProductId = (product) => {
    return String(product.id || product.productNumber);
  };


  // Get wishlist products from API
  const fetchWishlist = async () => {

    try {

      setLoading(true);
      setError("");

      const response = await axios.get(
        WISHLIST_API,
        {
          withCredentials: true
        }
      );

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
          image: product.primary_image || product.image || product.image_url,
          price: Number(product.min_price || product.price || 0),
          slug: product.slug,
          category: product.category?.name || product.category || ""
        };

      });

      setWishlist(formattedWishlist);

    } catch (error) {

      setError(
        error.response?.data?.detail ||
        "Unable to load wishlist."
      );

    } finally {

      setLoading(false);

    }
  };


  // Fetch wishlist when the provider loads
  useEffect(() => {
    fetchWishlist();

    const handleLogin=()=>{
      fetchWishlist()
    }

    window.addEventListener("user-logged-in",handleLogin)

    return()=>{
      window.removeEventListener("user-logged-in",handleLogin)
    }
  }, []);


  // Add product to wishlist
  const addToWishlist = async (product) => {

    try {

      const productId = getProductId(product);

      const alreadyExists = wishlist.some(
        (item) => getProductId(item) === productId
      );

      if (alreadyExists) {
        return;
      }
      const csrfToken = document.cookie
    .split("; ")
    .find((row) => row.startsWith("csrftoken="))
    ?.split("=")[1];

await axios.post(
    WISHLIST_API,
    { product_id: productId },
    {
        withCredentials: true,
        headers: {
            "X-CSRFToken": csrfToken
        }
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


  // Remove product from wishlist
  const removeFromWishlist = async (productId) => {

    try {

      await axios.delete(
        `${WISHLIST_API}${productId}/`,
        {
          withCredentials: true,
          withXSRFToken: true
        }
      );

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


  // Add or remove product depending on its current status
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


  // Check whether a product is already in the wishlist
  const isWishlisted = (productId) => {

    return wishlist.some(
      (item) => getProductId(item) === String(productId)
    );

  };


  // Share wishlist data and functions with other components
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
        isWishlisted
      }}
    >
      {children}
    </WishlistContext.Provider>
  );

};


// Custom hook to access WishlistContext
export const useWishlist = () => {
  return useContext(WishlistContext);
};