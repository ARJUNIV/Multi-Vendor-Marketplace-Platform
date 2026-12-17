import axios from "axios";
import { Minus, Plus, ShoppingBag } from "lucide-react";
import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import "./CartPage.css";

const CartPage = () => {
  const navigate = useNavigate();

  const [cartlist, setCartlist] = useState([]);
  const [subtotal, setSubtotal] = useState(0);
  const [deliveryCharge, setDeliveryCharge] = useState(0);
  const [totalAmount, setTotalAmount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [loginRequired, setLoginRequired] = useState(false);
  const [loginRedirect, setLoginRedirect] = useState("/cart");

  const getCsrfToken = () => {
    return document.cookie
      .split("; ")
      .find((row) => row.startsWith("csrftoken="))
      ?.split("=")[1];
  };

  const getCart = async (showLoading = false) => {
    try {
      if (showLoading) {
        setLoading(true);
      }

      const response = await axios.get("/api/v1/cart/", {
        withCredentials: true,
        timeout: 15000,
      });
      setLoginRequired(false);
      setCartlist(response.data.items || []);
      setSubtotal(Number(response.data.subtotal || 0));
      setDeliveryCharge(Number(response.data.delivery_fee || 0));
      setTotalAmount(Number(response.data.grand_total || 0));

      setError("");
    } catch (error) {
      if (error.response?.status === 401 || error.response?.status === 403) {
        setLoginRequired(true);
        setCartlist([]);
        setError("");
      } else {
        setError("Unable to load cart");
      }
    } finally {
      if (showLoading) {
        setLoading(false);
      }
    }
  };

  useEffect(() => {
    getCart(true);
  }, []);

  const updateQuantity = async (variantId, quantity) => {
    try {
      await axios.patch(
        `/api/v1/cart/items/${variantId}/`,
        {
          quantity: quantity,
        },
        {
          withCredentials: true,
          headers: {
            "X-CSRFToken": getCsrfToken(),
          },
        },
      );

      await getCart(false);
    } catch (error) {
      setError("Unable to update quantity");
    }
  };

  const increseQuantity = (item) => {
    if (item.quantity < item.stock_quantity) {
      updateQuantity(item.variant_id, item.quantity + 1);
    }
  };

  const decreaseQuantity = (item) => {
    if (item.quantity > 1) {
      updateQuantity(item.variant_id, item.quantity - 1);
    }
  };

  const removeProduct = async (variantId) => {
    try {
      await axios.delete(`/api/v1/cart/items/${variantId}/`, {
        withCredentials: true,
        headers: {
          "X-CSRFToken": getCsrfToken(),
        },
      });

      await getCart(false);
    } catch (error) {
      setError("Unable to remove product");
    }
  };

  if (loading) {
    return <h2 className="loading-cart">Loading cart...</h2>;
  }

  if (loginRequired) {
    return (
      <div className="cart-page">
        <div className="cart-container">
          <div className="empty-cart">
            <ShoppingBag size={65} />

            <h2>Login Required</h2>

            <p>Please login to your account to view your cart.</p>

            <button onClick={() => navigate("/login")}>Login Now</button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="cart-page">
      <div className="cart-container">
        <div className="cart-heading">
          <h1>Your Cart</h1>
          <p>You have {cartlist.length} products in your cart</p>
        </div>

        {error && <p className="cart-error">{error}</p>}

        {cartlist.length === 0 ? (
          <div className="empty-cart">
            <ShoppingBag size={65} />

            <h2>Your Cart is Empty</h2>

            <p>Looks like you haven't added anything to your cart.</p>

            <button onClick={() => navigate("/product")}>
              Continue shopping
            </button>
          </div>
        ) : (
          <div className="cart-content">
            <div className="cart-products">
              <h3>Cart Items ({cartlist.length})</h3>

              {cartlist.map((item) => (
                <div className="cart-produt-cart" key={item.variant_id}>
                  <div className="cart-product-image">
                    <img src={item.image} alt={item.product_name} />
                  </div>

                  <div className="cart-product-info">
                    <h3>{item.product_name}</h3>

                    <p>{item.variant_name}</p>

                    <span className="cart-product-price">
                      ₹{Number(item.unit_price || 0).toFixed(2)}
                    </span>

                    {item.quantity >= item.stock_quantity && (
                      <p>Maximum available stock reached</p>
                    )}
                  </div>

                  <div className="cart-quantity">
                    <button
                      onClick={() => decreaseQuantity(item)}
                      disabled={item.quantity <= 1}
                    >
                      <Minus size={15} />
                    </button>

                    <span>{item.quantity}</span>

                    <button
                      onClick={() => increseQuantity(item)}
                      disabled={item.quantity >= item.stock_quantity}
                    >
                      <Plus size={15} />
                    </button>
                  </div>

                  <div className="cart-item-total">
                    <strong>₹{Number(item.line_total || 0).toFixed(2)}</strong>
                  </div>

                  <div className="cart-remove-btn">
                    <button onClick={() => removeProduct(item.variant_id)}>
                      Remove
                    </button>
                  </div>
                </div>
              ))}
            </div>

            <div className="cart-summary">
              <h3>Order summary</h3>

              <p>Subtotal: ₹{subtotal.toFixed(2)}</p>

              <p>Delivery: ₹{deliveryCharge.toFixed(2)}</p>

              <h3>Total Amount: ₹{totalAmount.toFixed(2)}</h3>

              <button onClick={() => navigate("/checkout")}>
                Proceed to Checkout
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default CartPage;
