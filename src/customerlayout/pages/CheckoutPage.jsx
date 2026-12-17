import React, { useEffect, useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";

import {
  MapPin,
  Plus,
  CreditCard,
  Truck,
  ShieldCheck,
  CheckCircle,
  ChevronRight,
  ChevronLeft,
  Trash2,
  Tag,
  ShoppingBag,
  LoaderCircle,
} from "lucide-react";

import "./CheckoutPage.css";

const CheckoutPage = () => {
  const navigate = useNavigate();

  const [currentStep, setCurrentStep] = useState(1);

  const [cartItems, setCartItems] = useState([]);
  const [cartLoading, setCartLoading] = useState(true);
  const [cartError, setCartError] = useState("");

  const [addresses, setAddresses] = useState([]);
  const [selectedAddressId, setSelectedAddressId] = useState("");

  const [addressLoading, setAddressLoading] = useState(false);
  const [showAddressForm, setShowAddressForm] = useState(false);
  const [editingAddressId, setEditingAddressId] = useState(null);

  const [addressForm, setAddressForm] = useState({
    full_name: "",
    phone_number: "",
    address_line1: "",
    address_line2: "",
    city: "",
    state: "",
    postal_code: "",
    is_default: false,
  });

  const [addressError, setAddressError] = useState("");

  const [deliveryMethod, setDeliveryMethod] = useState("standard");

  const [paymentMethod, setPaymentMethod] = useState(
    "ONLINE_RAZORPAY"
  );

  const [couponCode, setCouponCode] = useState("");
  const [couponData, setCouponData] = useState(null);
  const [couponLoading, setCouponLoading] = useState(false);
  const [couponError, setCouponError] = useState("");

  const [checkoutLoading, setCheckoutLoading] = useState(false);
  const [checkoutError, setCheckoutError] = useState("");

  // Store the order details after creating an order
  const [orderReference, setOrderReference] = useState("");
  const [orderData, setOrderData] = useState(null);

  const [showCoupons, setShowCoupons] = useState(false);

  const getCSRFToken = () => {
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

  const getRequestHeaders = () => {
    const csrfToken = getCSRFToken();

    if (!csrfToken) {
      throw new Error("CSRF token is missing.");
    }

    return {
      "X-CSRFToken": csrfToken,
      "Content-Type": "application/json",
    };
  };

  useEffect(() => {
    axios.defaults.xsrfCookieName = "csrftoken";
    axios.defaults.xsrfHeaderName = "X-CSRFToken";
    axios.defaults.withXSRFToken = true;
  }, []);

  const getCartItems = async () => {
    try {
      setCartLoading(true);
      setCartError("");

      const response = await axios.get("/api/v1/cart/", {
        withCredentials: true,
      });

      setCartItems(response.data.items || []);
    } catch (error) {
      setCartError(
        error.response?.data?.detail ||
          "Unable to load your cart."
      );
    } finally {
      setCartLoading(false);
    }
  };

  const getAddresses = async () => {
    try {
      setAddressLoading(true);
      setAddressError("");

      const response = await axios.get(
        "/api/v1/customer/addresses/",
        {
          withCredentials: true,
        }
      );

      const addressList = Array.isArray(response.data)
        ? response.data
        : response.data.results || response.data.data || [];

      setAddresses(addressList);

      const defaultAddress = addressList.find(
        (address) => address.is_default
      );

      if (defaultAddress) {
        setSelectedAddressId(defaultAddress.id);
      } else if (addressList.length > 0) {
        setSelectedAddressId(addressList[0].id);
      }
    } catch (error) {
      setAddressError(
        error.response?.data?.detail ||
          "Unable to load saved addresses."
      );
    } finally {
      setAddressLoading(false);
    }
  };

  useEffect(() => {
    getCartItems();
    getAddresses();
  }, []);

  const itemsTotal = cartItems.reduce((total, item) => {
    return (
      total +
      Number(
        item.line_total ||
          Number(item.unit_price || 0) * Number(item.quantity || 0)
      )
    );
  }, 0);

  const shippingCost =
    deliveryMethod === "express" ? 99 : 0;

  const discountAmount = couponData?.is_valid
    ? Number(couponData.discount_amount || 0)
    : 0;

  const grandTotal =
    couponData?.is_valid && couponData.grand_total
      ? Number(couponData.grand_total)
      : itemsTotal + shippingCost - discountAmount;

  const handleAddressChange = (event) => {
    const { name, value, checked, type } = event.target;

    setAddressForm((previous) => ({
      ...previous,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  const resetAddressForm = () => {
    setAddressForm({
      full_name: "",
      phone_number: "",
      address_line1: "",
      address_line2: "",
      city: "",
      state: "",
      postal_code: "",
      is_default: false,
    });

    setEditingAddressId(null);
    setShowAddressForm(false);
    setAddressError("");
  };

  const handleAddAddress = () => {
    resetAddressForm();
    setShowAddressForm(true);
  };

  const handleEditAddress = (address) => {
    setAddressForm({
      full_name: address.full_name || "",
      phone_number: address.phone_number || "",
      address_line1: address.address_line1 || "",
      address_line2: address.address_line2 || "",
      city: address.city || "",
      state: address.state || "",
      postal_code: address.postal_code || "",
      is_default: address.is_default || false,
    });

    setEditingAddressId(address.id);
    setShowAddressForm(true);
  };

  const handleSaveAddress = async (event) => {
    event.preventDefault();

    try {
      setAddressLoading(true);
      setAddressError("");

      if (editingAddressId) {
        setAddressError(
          "Address editing needs a backend update endpoint."
        );
        return;
      }

      const headers = getRequestHeaders();

      const payload = {
        ...addressForm,
        address_type: "SHIPPING",
      };

      await axios.post(
        "/api/v1/customer/addresses/",
        payload,
        {
          withCredentials: true,
          headers,
        }
      );

      resetAddressForm();

      await getAddresses();
    } catch (error) {
      setAddressError(
        error.response?.data?.detail ||
          error.response?.data?.message ||
          error.message ||
          "Unable to save address."
      );
    } finally {
      setAddressLoading(false);
    }
  };

  const handleDeleteAddress = async (addressId) => {
    const confirmDelete = window.confirm(
      "Are you sure you want to delete this address?"
    );

    if (!confirmDelete) return;

    try {
      setAddressLoading(true);
      setAddressError("");

      const headers = getRequestHeaders();

      await axios.delete(
        `/api/v1/customer/addresses/${addressId}/`,
        {
          withCredentials: true,
          headers,
        }
      );

      if (selectedAddressId === addressId) {
        setSelectedAddressId("");
      }

      await getAddresses();
    } catch (error) {
      setAddressError(
        error.response?.data?.detail ||
          error.message ||
          "Unable to delete address."
      );
    } finally {
      setAddressLoading(false);
    }
  };

  const handleApplyCoupon = async () => {
    if (!couponCode.trim()) {
      setCouponError("Please enter a coupon code.");
      return;
    }

    try {
      setCouponLoading(true);
      setCouponError("");
      setCouponData(null);

      const headers = getRequestHeaders();

      const response = await axios.post(
        "/api/v1/checkout/apply-coupon/",
        {
          coupon_code: couponCode.trim(),
        },
        {
          withCredentials: true,
          headers,
        }
      );

      if (response.data.is_valid) {
        setCouponData(response.data);
        setCouponError("");
      } else {
        setCouponData(null);

        setCouponError(
          response.data.message || "Invalid coupon code."
        );
      }
    } catch (error) {
      setCouponError(
        error.response?.data?.message ||
          error.response?.data?.detail ||
          error.message ||
          "Unable to apply coupon."
      );
    } finally {
      setCouponLoading(false);
    }
  };

  const handleRemoveCoupon = () => {
    setCouponCode("");
    setCouponData(null);
    setCouponError("");
  };

  const validateCheckout = async () => {
    try {
      setCheckoutLoading(true);
      setCheckoutError("");

      if (!selectedAddressId) {
        setCheckoutError(
          "Please select a shipping address."
        );
        return false;
      }

      const headers = getRequestHeaders();

      const response = await axios.post(
        "/api/v1/checkout/validate/",
        {
          shipping_address_id: selectedAddressId,
          coupon_code: couponData?.is_valid
            ? couponData.coupon_code
            : "",
        },
        {
          withCredentials: true,
          headers,
        }
      );

      if (
        !response.data.is_valid ||
        !response.data.is_ready_for_checkout
      ) {
        setCheckoutError(
          response.data.errors?.join(", ") ||
            "Please check your checkout details."
        );

        return false;
      }

      return true;
    } catch (error) {
      setCheckoutError(
        error.response?.data?.detail ||
          error.message ||
          "Checkout validation failed."
      );

      return false;
    } finally {
      setCheckoutLoading(false);
    }
  };

  const handleContinue = async () => {
    setCheckoutError("");

    if (currentStep === 1) {
      if (!selectedAddressId) {
        setCheckoutError(
          "Please select a shipping address."
        );
        return;
      }

      if (addresses.length === 0) {
        setCheckoutError(
          "Please add a shipping address first."
        );
        return;
      }

      setCurrentStep(2);
      return;
    }

    if (currentStep === 2) {
      setCurrentStep(3);
      return;
    }

    if (currentStep === 3) {
      const isValid = await validateCheckout();

      if (isValid) {
        await handleCreateOrder();
      }
    }
  };

  // Load Razorpay checkout script only when the customer needs to pay
  const loadRazorpayScript = () => {
    return new Promise((resolve) => {
      if (window.Razorpay) {
        resolve(true);
        return;
      }

      const script = document.createElement("script");

      script.src =
        "https://checkout.razorpay.com/v1/checkout.js";

      script.onload = () => resolve(true);
      script.onerror = () => resolve(false);

      document.body.appendChild(script);
    });
  };

  // Create the order first and then start the payment process
  const handleCreateOrder = async () => {
    try {
      setCheckoutLoading(true);
      setCheckoutError("");

      const headers = {
        ...getRequestHeaders(),
        "Idempotency-Key": crypto.randomUUID(),
      };

      const response = await axios.post(
        "/api/v1/orders/create/",
        {
          shipping_address_id: selectedAddressId,
          payment_method: paymentMethod,
          customer_notes: "",
          coupon_code: couponData?.is_valid
            ? couponData.coupon_code
            : "",
        },
        {
          withCredentials: true,
          headers,
        }
      );

      // Get the order details returned by the backend
      const createdOrder = response.data.data;

      if (!createdOrder?.order_reference) {
        throw new Error(
          "Order reference was not returned by the backend."
        );
      }

      setOrderReference(createdOrder.order_reference);
      setOrderData(createdOrder);

      // COD orders don't need Razorpay payment
      if (paymentMethod === "COD") {
        setCurrentStep(4);

        await getCartItems();

        return;
      }

      // Start Razorpay only for online payments
      if (paymentMethod === "ONLINE_RAZORPAY") {
        await handleRazorpayPayment(
          createdOrder.order_reference
        );
      }
    } catch (error) {
      setCheckoutError(
        error.response?.data?.detail ||
          error.response?.data?.message ||
          error.message ||
          "Unable to create order."
      );
    } finally {
      setCheckoutLoading(false);
    }
  };

  // This function handles the complete Razorpay payment process
  const handleRazorpayPayment = async (reference) => {
    try {
      // Load the Razorpay script before opening the payment window
      const scriptLoaded = await loadRazorpayScript();

      if (!scriptLoaded) {
        throw new Error(
          "Unable to load Razorpay checkout."
        );
      }

      // Ask the backend to create a Razorpay order
      const headers = getRequestHeaders();

      const orderResponse = await axios.post(
        "/api/v1/payments/razorpay/create-order/",
        {
          order_reference: reference,
        },
        {
          withCredentials: true,
          headers,
        }
      );

      const razorpayData = orderResponse.data;

      // These details are used to open the Razorpay payment window
      const options = {
        key: razorpayData.key_id,
        amount: razorpayData.amount,
        currency: razorpayData.currency,
        name: "MarketHub",
        description: `Payment for ${reference}`,
        order_id: razorpayData.razorpay_order_id,

        // This function runs after the customer completes payment
        handler: async (paymentResponse) => {
          try {
            const csrfHeaders = getRequestHeaders();

            // Send the payment details to the backend for verification
            const verifyResponse = await axios.post(
              "/api/v1/payments/razorpay/verify/",
              {
                razorpay_order_id:
                  paymentResponse.razorpay_order_id,

                razorpay_payment_id:
                  paymentResponse.razorpay_payment_id,

                razorpay_signature:
                  paymentResponse.razorpay_signature,
              },
              {
                withCredentials: true,
                headers: csrfHeaders,
              }
            );

            // Show success only after backend verification
            if (
              verifyResponse.data.status === "SUCCESS" &&
              verifyResponse.data.payment_status === "SUCCESS"
            ) {
              setOrderData((previous) => ({
                ...previous,
                order_reference: verifyResponse.data.order_reference,
                payment_status: verifyResponse.data.payment_status,
                status: verifyResponse.data.order_status,
              }));

              setCurrentStep(4);

              // Refresh the cart after successful payment
              await getCartItems();
            } else {
              setCheckoutError(
                verifyResponse.data.message ||
                  "Payment verification was unsuccessful."
              );
            }
          } catch (error) {
            setCheckoutError(
              error.response?.data?.detail ||
                error.message ||
                "Payment verification failed."
            );
          }
        },

        // Show a message if the customer closes the payment window
        modal: {
          ondismiss: () => {
            setCheckoutError(
              "Payment was not completed. Your order may remain pending."
            );
          },
        },

        theme: {
          color: "#007A55",
        },
      };

      // Create the Razorpay payment window
      const razorpay = new window.Razorpay(options);

      // Handle payment failure
      razorpay.on("payment.failed", (response) => {
        setCheckoutError(
          response.error?.description ||
            "Payment failed. Please try again."
        );
      });

      // Open the payment window
      razorpay.open();
    } catch (error) {
      setCheckoutError(
        error.response?.data?.detail ||
          error.message ||
          "Unable to start payment."
      );
    }
  };

  const handleBack = () => {
    setCheckoutError("");

    if (currentStep > 1 && currentStep < 4) {
      setCurrentStep((previous) => previous - 1);
    }
  };

  const formatPrice = (price) => {
    return Number(price || 0).toLocaleString("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 2,
    });
  };

  if (cartLoading) {
    return (
      <div className="checkout-page">
        <div className="checkout-container checkout-loading">
          <LoaderCircle className="loading-icon" size={40} />
          <p>Loading checkout...</p>
        </div>
      </div>
    );
  }

  if (cartError) {
    return (
      <div className="checkout-page">
        <div className="checkout-container">
          <p className="checkout-error">{cartError}</p>

          <button
            className="primary-green-btn"
            onClick={getCartItems}
          >
            Try Again
          </button>
        </div>
      </div>
    );
  }

  if (cartItems.length === 0 && currentStep !== 4) {
    return (
      <div className="checkout-page">
        <div className="checkout-container empty-cart">
          <ShoppingBag size={45} />

          <h2>Your cart is empty</h2>

          <button
            className="primary-green-btn"
            onClick={() => navigate("/")}
          >
            Continue Shopping
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="checkout-page">
      <div className="checkout-container">
        <div className="checkout-stepper">
          {["Shipping", "Payment", "Review", "Done"].map(
            (step, index) => {
              const stepNumber = index + 1;

              return (
                <React.Fragment key={step}>
                  <div
                    className={`step-item ${
                      currentStep >= stepNumber ? "active" : ""
                    }`}
                  >
                    <div className="step-circle">
                      {currentStep > stepNumber ? (
                        <CheckCircle size={18} />
                      ) : (
                        stepNumber
                      )}
                    </div>

                    <span className="step-label">{step}</span>
                  </div>

                  {index !== 3 && (
                    <div
                      className={`step-line ${
                        currentStep > stepNumber ? "active" : ""
                      }`}
                    />
                  )}
                </React.Fragment>
              );
            }
          )}
        </div>

        {currentStep === 4 ? (
          <div className="order-done-card">
            <div className="done-icon-wrap">
              <CheckCircle size={55} />
            </div>

            <h2>Order Placed Successfully!</h2>

            <p className="order-id-text">
              Order ID: {orderReference}
            </p>

            <p className="done-subtext">
              {paymentMethod === "COD"
                ? "Thank you for shopping with MarketHub. Please pay when your order is delivered."
                : "Thank you for shopping with MarketHub. Your payment has been verified."}
            </p>

            {orderData && (
              <div className="order-final-total">
                <h3>
                  {paymentMethod === "COD"
                    ? "Order Total: "
                    : "Total Paid: "}

                  {formatPrice(orderData.grand_total)}
                </h3>
              </div>
            )}

            <button
              className="primary-green-btn"
              onClick={() => navigate("/")}
            >
              Continue Shopping
            </button>
          </div>
        ) : (
          <div className="check-out-grid">
            <div className="checkout-left-col">
              {currentStep === 1 && (
                <>
                  <div className="section-heading">
                    <MapPin size={22} />
                    <h2>Shipping Address</h2>
                  </div>

                  {addressLoading && (
                    <p>Loading addresses...</p>
                  )}

                  {addresses.map((address) => (
                    <div
                      className={`address-card ${
                        selectedAddressId === address.id
                          ? "selected"
                          : ""
                      }`}
                      key={address.id}
                      onClick={() =>
                        setSelectedAddressId(address.id)
                      }
                    >
                      <div className="address-card-left">
                        <input
                          type="radio"
                          checked={
                            selectedAddressId === address.id
                          }
                          onChange={() =>
                            setSelectedAddressId(address.id)
                          }
                        />

                        <div className="address-pin-badge">
                          <MapPin size={20} />
                        </div>

                        <div className="address-info">
                          <h3>{address.full_name}</h3>

                          <p>{address.address_line1}</p>

                          {address.address_line2 && (
                            <p>{address.address_line2}</p>
                          )}

                          <p>
                            {address.city}, {address.state} -{" "}
                            {address.postal_code}
                          </p>

                          <p>{address.phone_number}</p>

                          {address.is_default && (
                            <span className="default-address">
                              Default Address
                            </span>
                          )}
                        </div>
                      </div>

                      <div className="address-actions">
                        <button
                          type="button"
                          className="edit-address-btn"
                          onClick={(event) => {
                            event.stopPropagation();
                            handleEditAddress(address);
                          }}
                        >
                          Edit
                        </button>

                        <button
                          type="button"
                          className="delete-address-btn"
                          onClick={(event) => {
                            event.stopPropagation();
                            handleDeleteAddress(address.id);
                          }}
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </div>
                  ))}

                  <button
                    className="add-address-btn"
                    onClick={handleAddAddress}
                  >
                    <Plus size={18} />
                    Add New Address
                  </button>

                  {showAddressForm && (
                    <form
                      className="address-edit-card"
                      onSubmit={handleSaveAddress}
                    >
                      <h3>
                        {editingAddressId
                          ? "Edit Address"
                          : "Add New Address"}
                      </h3>

                      <input
                        type="text"
                        name="full_name"
                        placeholder="Full Name"
                        value={addressForm.full_name}
                        onChange={handleAddressChange}
                        required
                      />

                      <input
                        type="tel"
                        name="phone_number"
                        placeholder="Phone Number"
                        value={addressForm.phone_number}
                        onChange={handleAddressChange}
                        required
                      />

                      <input
                        type="text"
                        name="address_line1"
                        placeholder="Address Line 1"
                        value={addressForm.address_line1}
                        onChange={handleAddressChange}
                        required
                      />

                      <input
                        type="text"
                        name="address_line2"
                        placeholder="Address Line 2"
                        value={addressForm.address_line2}
                        onChange={handleAddressChange}
                      />

                      <input
                        type="text"
                        name="city"
                        placeholder="City"
                        value={addressForm.city}
                        onChange={handleAddressChange}
                        required
                      />

                      <input
                        type="text"
                        name="state"
                        placeholder="State"
                        value={addressForm.state}
                        onChange={handleAddressChange}
                        required
                      />

                      <input
                        type="text"
                        name="postal_code"
                        placeholder="Postal Code"
                        value={addressForm.postal_code}
                        onChange={handleAddressChange}
                        required
                      />

                      <label className="default-address-checkbox">
                        <input
                          type="checkbox"
                          name="is_default"
                          checked={addressForm.is_default}
                          onChange={handleAddressChange}
                        />

                        Set as default address
                      </label>

                      <div className="address-form-actions">
                        <button
                          type="submit"
                          className="save-addrs-btn"
                          disabled={addressLoading}
                        >
                          {addressLoading
                            ? "Saving..."
                            : "Save Address"}
                        </button>

                        <button
                          type="button"
                          className="cancel-addrs-btn"
                          onClick={resetAddressForm}
                        >
                          Cancel
                        </button>
                      </div>
                    </form>
                  )}

                  {addressError && (
                    <p className="checkout-error">
                      {addressError}
                    </p>
                  )}

                  <div className="delievry-section-heading">
                    <Truck size={22} />
                    <h2>Delivery Method</h2>
                  </div>

                  <div className="delivery-options">
                    <label className="delivery-option">
                      <input
                        type="radio"
                        name="delivery"
                        checked={deliveryMethod === "standard"}
                        onChange={() =>
                          setDeliveryMethod("standard")
                        }
                      />

                      <div>
                        <h3>Standard Delivery</h3>
                        <p>Regular delivery</p>
                      </div>

                      <strong>Free</strong>
                    </label>

                    <label className="delivery-option">
                      <input
                        type="radio"
                        name="delivery"
                        checked={deliveryMethod === "express"}
                        onChange={() =>
                          setDeliveryMethod("express")
                        }
                      />

                      <div>
                        <h3>Express Delivery</h3>
                        <p>Faster delivery</p>
                      </div>

                      <strong>₹99</strong>
                    </label>
                  </div>
                </>
              )}

              {currentStep === 2 && (
                <>
                  <div className="section-heading">
                    <CreditCard size={22} />
                    <h2>Payment Method</h2>
                  </div>

                  <div className="payment-options">
                    <label className="payment-option">
                      <input
                        type="radio"
                        name="payment"
                        checked={
                          paymentMethod === "ONLINE_RAZORPAY"
                        }
                        onChange={() =>
                          setPaymentMethod("ONLINE_RAZORPAY")
                        }
                      />

                      <CreditCard size={25} />

                      <div>
                        <h3>Pay Online</h3>
                        <p>
                          UPI, Credit Card, Debit Card and more
                        </p>
                      </div>
                    </label>

                    <label className="payment-option">
                      <input
                        type="radio"
                        name="payment"
                        checked={paymentMethod === "COD"}
                        onChange={() =>
                          setPaymentMethod("COD")
                        }
                      />

                      <Truck size={25} />

                      <div>
                        <h3>Cash on Delivery</h3>
                        <p>
                          Pay when your order is delivered.
                        </p>
                      </div>
                    </label>
                  </div>

                  {paymentMethod === "ONLINE_RAZORPAY" ? (
                    <div className="card-details-form">
                      <ShieldCheck size={25} />

                      <p>
                        You will be redirected to the secure
                        Razorpay payment window to complete
                        your payment.
                      </p>
                    </div>
                  ) : (
                    <div className="card-details-form">
                      <Truck size={25} />

                      <p>
                        You can pay the order amount when your
                        product is delivered.
                      </p>
                    </div>
                  )}
                </>
              )}

              {currentStep === 3 && (
                <>
                  <div className="section-heading">
                    <ShoppingBag size={22} />
                    <h2>Review Your Order</h2>
                  </div>

                  <div className="review-card">
                    <h3>Shipping Address</h3>

                    {addresses
                      .filter(
                        (address) =>
                          address.id === selectedAddressId
                      )
                      .map((address) => (
                        <div key={address.id}>
                          <p>{address.full_name}</p>
                          <p>{address.address_line1}</p>

                          <p>
                            {address.city}, {address.state} -{" "}
                            {address.postal_code}
                          </p>

                          <p>{address.phone_number}</p>
                        </div>
                      ))}
                  </div>

                  <div className="review-card">
                    <h3>Payment Method</h3>

                    <p>
                      {paymentMethod === "ONLINE_RAZORPAY"
                        ? "Online Payment - Razorpay"
                        : "Cash on Delivery"}
                    </p>
                  </div>

                  <div className="review-card">
                    <h3>Products</h3>

                    {cartItems.map((item) => (
                      <div
                        className="review-product"
                        key={item.id}
                      >
                        <img
                          src={item.image}
                          alt={item.product_name}
                        />

                        <div>
                          <h4>{item.product_name}</h4>
                          <p>{item.variant_name}</p>
                          <p>Quantity: {item.quantity}</p>
                        </div>

                        <strong>
                          {formatPrice(item.line_total)}
                        </strong>
                      </div>
                    ))}
                  </div>
                </>
              )}

              {checkoutError && (
                <p className="checkout-error">
                  {checkoutError}
                </p>
              )}

              <div className="checkout-navigation">
                {currentStep > 1 && (
                  <button
                    className="back-step-btn"
                    onClick={handleBack}
                    disabled={checkoutLoading}
                  >
                    <ChevronLeft size={18} />
                    Back
                  </button>
                )}

                <button
                  className="continue-green-btn"
                  onClick={handleContinue}
                  disabled={checkoutLoading}
                >
                  {checkoutLoading
                    ? "Please wait..."
                    : currentStep === 3
                    ? "Place Order"
                    : "Continue"}

                  {!checkoutLoading && (
                    <ChevronRight size={18} />
                  )}
                </button>
              </div>
            </div>

            <div className="checkout-right-col">
              <div className="checkout-summary">
                <h2>Order Summary</h2>

                <div className="summary-products">
                  {cartItems.map((item) => (
                    <div
                      className="summary-product"
                      key={item.id}
                    >
                      <div>
                        <h4>{item.product_name}</h4>
                        <p>Qty: {item.quantity}</p>
                      </div>

                      <strong>
                        {formatPrice(item.line_total)}
                      </strong>
                    </div>
                  ))}
                </div>

                <div className="summary-row">
                  <span>Subtotal</span>
                  <strong>{formatPrice(itemsTotal)}</strong>
                </div>

                <div className="summary-row">
                  <span>Delivery</span>

                  <strong>
                    {shippingCost === 0
                      ? "Free"
                      : formatPrice(shippingCost)}
                  </strong>
                </div>

                {couponData?.is_valid && (
                  <div className="summary-row discount-row">
                    <span>Discount</span>

                    <strong>
                      -{formatPrice(discountAmount)}
                    </strong>
                  </div>
                )}

                <div className="summary-total">
                  <span>Total</span>
                  <strong>{formatPrice(grandTotal)}</strong>
                </div>

                <div className="coupon-section">
                  <div className="coupon-heading">
                    <Tag size={18} />
                    <h3>Have a Coupon?</h3>
                  </div>

                  <div className="coupon-input-group">
                    <input
                      type="text"
                      placeholder="Enter coupon code"
                      value={couponCode}
                      onChange={(event) =>
                        setCouponCode(event.target.value)
                      }
                    />

                    <button
                      onClick={handleApplyCoupon}
                      disabled={couponLoading}
                    >
                      {couponLoading
                        ? "Applying..."
                        : "Apply"}
                    </button>
                  </div>

                  {couponError && (
                    <p className="coupon-error">
                      {couponError}
                    </p>
                  )}

                  {couponData?.is_valid && (
                    <div className="coupon-success">
                      <p>
                        Coupon {couponData.coupon_code} applied!
                      </p>

                      <button onClick={handleRemoveCoupon}>
                        Remove
                      </button>
                    </div>
                  )}

                  <button
                    className="show-coupons-btn"
                    onClick={() =>
                      setShowCoupons((previous) => !previous)
                    }
                  >
                    {showCoupons
                      ? "Hide Coupons"
                      : "View Coupons"}
                  </button>

                  {showCoupons && (
                    <div className="coupon-available-card">
                      <Tag size={20} />

                      <div className="coupon-info">
                        <strong>SAVE10</strong>

                        <p>
                          Enter SAVE10 to check whether this
                          coupon is valid for your order.
                        </p>
                      </div>

                      <button
                        onClick={() => {
                          setCouponCode("SAVE10");
                          setShowCoupons(false);
                        }}
                      >
                        Use
                      </button>
                    </div>
                  )}
                </div>

                <div className="secure-checkout">
                  <ShieldCheck size={20} />
                  <span>Secure Checkout</span>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default CheckoutPage;