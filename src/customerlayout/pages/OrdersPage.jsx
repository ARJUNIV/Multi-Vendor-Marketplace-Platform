import axios from "axios";
import React, { useCallback, useEffect, useState } from "react";
import {
  ArrowLeft,
  Download,
  Eye,
  Package,
  Truck
} from "lucide-react";
import "./OrdersPage.css";

const OrdersPage = () => {
  const [orders, setOrders] = useState([]);
  const [selectedOrders, setSelectedOrders] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [detailsLoading, setDetailsLoading] = useState(false);

  const [actionModal, setActionModal] = useState({
    open: false,
    type: "",
    orderReference: "",
    reason: "",
    customerNotes: ""
  });

  const [actionLoading, setActionLoading] = useState(false);
  const [actionError, setActionError] = useState("");
  const [actionSuccess, setActionSuccess] = useState("");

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

  const getOrders = useCallback(async (showLoading = false) => {
    try {
      if (showLoading) {
        setLoading(true);
      }

      setError("");

      const response = await axios.get("/api/v1/orders/", {
        withCredentials: true
      });

      const orderResults = response.data.results ?? response.data;

      setOrders(
        Array.isArray(orderResults) ? orderResults : []
      );
    } catch (err) {
      setError(
        err.response?.data?.detail ||
        "Unable to load your orders"
      );
    } finally {
      if (showLoading) {
        setLoading(false);
      }
    }
  }, []);

  useEffect(() => {
    getOrders(true);
  }, [getOrders]);

  const handleViewDetails = async (orderReference) => {
    try {
      setDetailsLoading(true);
      setError("");
      setSelectedOrders(null);

      const response = await axios.get(
        `/api/v1/orders/${orderReference}/`,
        {
          withCredentials: true
        }
      );

      setSelectedOrders(response.data);
    } catch (err) {
      setError(
        err.response?.data?.detail ||
        "Failed to load order details"
      );
    } finally {
      setDetailsLoading(false);
    }
  };

  const handleDownloadInvoice = async (orderReference) => {
    try {
      const response = await axios.get(
        `/api/v1/orders/${orderReference}/invoice/`,
        {
          withCredentials: true,
          responseType: "blob"
        }
      );

      const fileURL = window.URL.createObjectURL(
        new Blob([response.data], {
          type: "application/pdf"
        })
      );

      const link = document.createElement("a");

      link.href = fileURL;
      link.download = `Invoice-${orderReference}.pdf`;

      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);

      setTimeout(() => {
        window.URL.revokeObjectURL(fileURL);
      }, 1000);
    } catch (err) {
      alert(
        err.response?.status === 409
          ? "Invoice is available only for paid orders."
          : "Unable to download invoice."
      );
    }
  };

  const openActionModal = (type, orderReference) => {
    setActionError("");

    setActionModal({
      open: true,
      type,
      orderReference,
      reason: "",
      customerNotes: ""
    });
  };

  const closeActionModal = () => {
    if (actionLoading) return;

    setActionModal({
      open: false,
      type: "",
      orderReference: "",
      reason: "",
      customerNotes: ""
    });

    setActionError("");
  };

  const handleOrderAction = async (e) => {
    e.preventDefault();

    if (!actionModal.reason.trim()) {
      setActionError("Please enter a reason");
      return;
    }

    try {
      setActionLoading(true);
      setActionError("");

      const isCancel = actionModal.type === "cancel";

      const endpoint = isCancel
        ? `/api/v1/orders/${actionModal.orderReference}/cancel/`
        : `/api/v1/orders/${actionModal.orderReference}/return/`;

      const payLoad = isCancel
        ? {
            reason: actionModal.reason.trim()
          }
        : {
            reason: actionModal.reason.trim(),
            customer_notes: actionModal.customerNotes.trim()
          };

      const response = await axios.post(
        endpoint,
        payLoad,
        {
          withCredentials: true,
          headers: {
            "X-CSRFToken": getCSRFToken(),
            "Content-Type": "application/json"
          }
        }
      );

      setActionSuccess(
        response.data.message ||
        (
          isCancel
            ? "Order cancelled successfully"
            : "Return request submitted successfully"
        )
      );

      setActionModal({
        open: false,
        type: "",
        orderReference: "",
        reason: "",
        customerNotes: ""
      });

      await getOrders();

      setTimeout(() => setActionSuccess(""), 3500);
    } catch (error) {
      setActionError(
        error.response?.data?.detail ||
        error.response?.data?.message ||
        "Something went wrong. Please try again."
      );
    } finally {
      setActionLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="orders-message">
        Loading your orders...
      </div>
    );
  }

  if (error && orders.length === 0) {
    return (
      <div className="orders-error">
        {error}
      </div>
    );
  }

  return (
    <div className="orders-page">

      <div className="orders-heading">
        <div>
          <h2>My Orders</h2>
          <p>View and manage your previous purchases</p>
        </div>

        <Package size={30} />
      </div>

      {error && (
        <div className="orders-error">
          {error}
        </div>
      )}

      {detailsLoading && (
        <div className="orders-message">
          Loading order details...
        </div>
      )}

      {selectedOrders ? (

        <div className="order-details">

          <button
            className="back-button"
            onClick={() => {
              setSelectedOrders(null);
              setError("");
            }}
          >
            <ArrowLeft size={17} />
            Back to Orders
          </button>

          <div className="details-header">
            <div>
              <h3>Order Details</h3>

              <p>
                Order Reference: {selectedOrders.order_reference}
              </p>
            </div>

            <span className="order-status">
              {selectedOrders.status}
            </span>
          </div>

          <div className="details-card">

            <h3>Payment Information</h3>

            <p>
              Payment Status:
              <strong>{selectedOrders.payment_status}</strong>
            </p>

            <p>
              Payment Method:
              <strong>{selectedOrders.payment_method}</strong>
            </p>

            <p>
              Coupon:
              <strong>
                {selectedOrders.coupon_code || "Not applied"}
              </strong>
            </p>

          </div>

          <div className="details-card">

            <h3>Products</h3>

            {selectedOrders.seller_orders?.map((sellerorder) => (

              <div
                className="seller-order"
                key={sellerorder.id}
              >

                <h4>{sellerorder.seller_name}</h4>

                <p>
                  Seller Status: {sellerorder.status}
                </p>

                {sellerorder.items?.map((item) => (

                  <div
                    className="order-product"
                    key={item.id}
                  >

                    <div className="order-product-info">

                      <img
                        src={
                          item.image ||
                          item.product_image ||
                          item.primary_image
                        }
                        alt={item.product_name || "Product"}
                        className="order-product-image"
                      />

                      <div>
                        <h4>{item.product_name}</h4>

                        <p>{item.variant_name}</p>

                        <p>
                          Quantity: {item.quantity}
                        </p>
                      </div>

                    </div>

                    <strong>
                      ₹{Number(item.line_total).toLocaleString("en-IN")}
                    </strong>

                  </div>

                ))}

                <div className="tracking-info">

                  <h4>
                    <Truck size={17} />
                    Tracking Information
                  </h4>

                  <p>
                    Courier:
                    {sellerorder.courier || "Not assigned"}
                  </p>

                  <p>
                    Tracking Number:
                    {sellerorder.tracking_number || "Not available"}
                  </p>

                  <p>
                    Shipping Method:
                    {sellerorder.shipping_method || "Not available"}
                  </p>

                  {sellerorder.status_history?.length > 0 && (

                    <div className="status-history">

                      <h4>Status History</h4>

                      {sellerorder.status_history.map(
                        (history, index) => (

                          <div
                            key={index}
                            className="history-item"
                          >

                            <strong>
                              {history.status}
                            </strong>

                            <p>
                              {history.notes || "Order status"}
                            </p>

                          </div>

                        )
                      )}

                    </div>

                  )}

                </div>

              </div>

            ))}

          </div>

          <div className="details-card">

            <h3>Price Summary</h3>

            <p>
              Subtotal:
              <strong>
                ₹{Number(selectedOrders.subtotal).toLocaleString("en-IN")}
              </strong>
            </p>

            <p>
              Discount:
              <strong>
                ₹{Number(selectedOrders.discount_amount).toLocaleString("en-IN")}
              </strong>
            </p>

            <p>
              Shipping:
              <strong>
                ₹{Number(selectedOrders.shipping_amount).toLocaleString("en-IN")}
              </strong>
            </p>

            <p>
              Tax:
              <strong>
                ₹{Number(selectedOrders.tax_amount).toLocaleString("en-IN")}
              </strong>
            </p>

            <h3>
              Grand Total: ₹
              {Number(selectedOrders.grand_total).toLocaleString("en-IN")}
            </h3>

          </div>

          <button
            className="invoice-button"
            onClick={() =>
              handleDownloadInvoice(selectedOrders.order_reference)
            }
            disabled={selectedOrders.payment_status !== "PAID"}
          >
            <Download size={17} />
            Download Invoice
          </button>

        </div>

      ) : (

        orders.length === 0 ? (

          <div className="empty-orders">

            <Package size={45} />

            <h3>No orders yet</h3>

            <p>
              Your previous purchases will appear here.
            </p>

          </div>

        ) : (

          <div className="orders-lists">

            {orders.map((order) => (

              <div
                className="order-card"
                key={order.id || order.order_reference}
              >

                <div className="order-card-header">

                  <div className="order-card-info">

                    {order.preview_images?.[0] && (
                      <div className="order-image-wrapper">

                        <img
                          src={order.preview_images[0]}
                          alt={order.item_names?.[0] || "Product"}
                          className="order-product-image"
                        />

                      </div>
                    )}

                    <div className="order-text-info">

                      <h3>
                        {order.item_names?.join(", ") || "Product"}
                      </h3>

                      <p>
                        {order.created_at
                          ? new Date(order.created_at).toLocaleDateString(
                              "en-IN",
                              {
                                day: "numeric",
                                month: "short",
                                year: "numeric"
                              }
                            )
                          : "Date not available"}
                      </p>

                      <span className="order-item-count">
                        {order.item_count}{" "}
                        {order.item_count === 1 ? "Item" : "Items"}
                      </span>

                    </div>

                  </div>

                  <span className="order-status">
                    {order.status}
                  </span>

                </div>

                <div className="order-card-footer">

                  <div>
                    <p>
                      Payment: {order.payment_status}
                    </p>

                    <h3>
                      ₹{Number(order.grand_total).toLocaleString("en-IN")}
                    </h3>
                  </div>

                  <div className="order-actions">

                    <button
                      className="view-details-button"
                      onClick={() =>
                        handleViewDetails(order.order_reference)
                      }
                    >
                      <Eye size={17} />
                      View Details
                    </button>

                    {["PENDING", "CONFIRMED", "PROCESSING"].includes(
                      order.status
                    ) && (

                      <button
                        className="cancel-order-button"
                        onClick={() =>
                          openActionModal("cancel", order.order_reference)
                        }
                      >
                        Cancel Order
                      </button>

                    )}

                    {order.status === "DELIVERED" && (

                      <button
                        className="return-order-button"
                        onClick={() =>
                          openActionModal("return", order.order_reference)
                        }
                      >
                        Return Order
                      </button>

                    )}

                  </div>

                </div>

              </div>

            ))}

          </div>

        )

      )}

      {actionModal.open && (

        <div
          className="order-modal-overlay"
          onClick={closeActionModal}
        >

          <div
            className="order-modal"
            onClick={(e) => e.stopPropagation()}
          >

            <button
              className="modal-close"
              onClick={closeActionModal}
              disabled={actionLoading}
            >
              ×
            </button>

            <div className={`modal-icon ${actionModal.type}`}>
              {actionModal.type === "cancel" ? "!" : "↩"}
            </div>

            <h2>
              {actionModal.type === "cancel"
                ? "Cancel Order?"
                : "Return Order?"}
            </h2>

            <p className="modal-description">
              {actionModal.type === "cancel"
                ? "Please tell us why you want to cancel this order."
                : "Please tell us why you want to return this item."}
            </p>

            <form onSubmit={handleOrderAction}>

              <label>Reason</label>

              <textarea
                placeholder="Enter your reason"
                value={actionModal.reason}
                onChange={(e) =>
                  setActionModal({
                    ...actionModal,
                    reason: e.target.value
                  })
                }
                required
              />

              {actionModal.type === "return" && (
                <>
                  <label>
                    Additional details <span>(optional)</span>
                  </label>

                  <textarea
                    placeholder="Enter additional details"
                    value={actionModal.customerNotes}
                    onChange={(e) =>
                      setActionModal({
                        ...actionModal,
                        customerNotes: e.target.value
                      })
                    }
                  />
                </>
              )}

              {actionError && (
                <div className="modal-error">
                  {actionError}
                </div>
              )}

              <div className="modal-actions">

                <button
                  type="button"
                  className="modal-cancel-button"
                  onClick={closeActionModal}
                  disabled={actionLoading}
                >
                  Go back
                </button>

                <button
                  type="submit"
                  className={`modal-submit-button ${actionModal.type}`}
                  disabled={actionLoading}
                >
                  {actionLoading
                    ? "Please wait..."
                    : actionModal.type === "cancel"
                      ? "Confirm Cancellation"
                      : "Submit Return"}
                </button>

              </div>

            </form>

          </div>

        </div>

      )}

      {actionSuccess && (
        <div className="order-success-toast">
          {actionSuccess}
        </div>
      )}

    </div>
  );
};

export default OrdersPage;