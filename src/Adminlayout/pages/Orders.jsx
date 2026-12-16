import {
  CheckCircle,
  ChevronLeft,
  ChevronRight,
  Clock,
  Eye,
  Package,
  Search,
  ShoppingCart,
  X,
} from "lucide-react";
import React, { useState } from "react";
import "./Orders.css";

import {initialOrders} from "../AdminData/AdminData"



const Orders = () => {
  const [orders, setorders] = useState(initialOrders);
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("All Status");
  const [paymentFilter, setPaymentFilter] = useState("All Payments");
  const [currentPage, setCurrentPage] = useState(1);

  const [selectedOrder, setSelectedOrder] = useState(null);

  const ordersPerPage = 5;

  const filteredOrders = orders.filter((order) => {
    const matchSearch =
      order.id.toLowerCase().includes(searchTerm.toLowerCase()) ||
      order.customer.toLowerCase().includes(searchTerm.toLowerCase());

    const matchesStatus =
      statusFilter === "All Status" || order.status === statusFilter;
    const matchesPayment =
      paymentFilter === "All Payments" || order.payment === paymentFilter;

    return matchSearch && matchesStatus && matchesPayment;
  });

  const totalPages = Math.ceil(filteredOrders.length / ordersPerPage);

  const safePage = Math.min(currentPage, totalPages || 1);

  const startIndex = (safePage - 1) * ordersPerPage;

  const currentOrders = filteredOrders.slice(
    startIndex,
    startIndex + ordersPerPage,
  );

  const totalOrders = orders.length;

  const pendingOrders = orders.filter(
    (order) => order.status === "Pending",
  ).length;

  const processingOrders = orders.filter(
    (order) => order.status === "Processing",
  ).length;
  const deliveredOrders = orders.filter(
    (order) => order.status === "Delivered",
  ).length;
  // Handles search
  const handleSearch = (value) => {
    setSearchTerm(value);
    setCurrentPage(1);
  };

  // Handles status filter
  const handleStatusFilter = (value) => {
    setStatusFilter(value);
    setCurrentPage(1);
  };

  // Handles payment filter
  const handlePaymentFilter = (value) => {
    setPaymentFilter(value);
    setCurrentPage(1);
  };
  const formatAmount = (amount) => {
    return `₹${amount.toLocaleString("en-IN")}`;
  };

  return (
    <div className="mh-orders-page">
      <div className="mh-orders-header">
        <div>
          <h2>Orders</h2>
          <p>Manage and track all marketplace orders</p>
        </div>
      </div>
      <div className="mh-order-stats">
        <div className="mh-order-stat-card">
          <div className="mh-order-stat-icon total">
            <ShoppingCart size={21} />
          </div>
          <div>
            <p>Total Orders</p>
            <h3>{totalOrders}</h3>
          </div>
        </div>

        <div className="mh-order-stat-card">
          <div className="mh-order-stat-icon pending">
            <Clock size={21} />
          </div>
          <div>
            <p>Pending Orders</p>
            <h3>{pendingOrders}</h3>
          </div>
        </div>

        <div className="mh-order-stat-card">
          <div className="mh-order-stat-icon processing">
            <Package size={21} />
          </div>
          <div>
            <p>Processing</p>
            <h3>{processingOrders}</h3>
          </div>
        </div>

        <div className="mh-order-stat-card">
          <div className="mh-order-stat-icon delivered">
            <CheckCircle size={21} />
          </div>
          <div>
            <p>Delivered</p>
            <h3>{deliveredOrders}</h3>
          </div>
        </div>
      </div>

      <div className="mh-orders-content">
        {/* Search and Filters */}
        <div className="mh-orders-toolbar">
          <div className="mh-orders-search">
            <Search size={19} />

            <input
              type="text"
              placeholder="Search order ID or customer..."
              value={searchTerm}
              onChange={(e) => handleSearch(e.target.value)}
            />
          </div>

          <div className="mh-orders-filters">
            <select
              value={statusFilter}
              onChange={(e) => handleStatusFilter(e.target.value)}
            >
              <option value="All Status">All Status</option>
              <option value="Pending">Pending</option>
              <option value="Processing">Processing</option>
              <option value="Shipped">Shipped</option>
              <option value="Delivered">Delivered</option>
              <option value="Cancelled">Cancelled</option>
            </select>

            <select
              value={paymentFilter}
              onChange={(e) => handlePaymentFilter(e.target.value)}
            >
              <option value="All Payments">All Payments</option>
              <option value="Paid">Paid</option>
              <option value="Pending">Pending</option>
            </select>
          </div>
        </div>
      </div>
      <div className="mh-orders-table-wrapper">
        <table className="mh-orders-table">
          <thead>
            <tr>
              <th>Order Id</th>
              <th>Customer</th>
              <th>Date</th>
              <th>Item</th>
              <th>Amount</th>
              <th>Payment</th>
              <th>Status</th>
              <th>Action</th>
            </tr>
          </thead>
          <tbody>
            {currentOrders.length > 0 ? (
              currentOrders.map((order) => (
                <tr key={order.id}>
                  <td className="mh-order-id">{order.id}</td>
                  <td>
                    <div className="mh-order-customer">
                      <strong>{order.customer}</strong>
                      <span>{order.email}</span>
                    </div>
                  </td>
                  <td>{order.date}</td>
                  <td>{order.items}</td>
                  <td className="mh-order-amount">{order.amount}</td>
                  <td>
                    <span
                      className={`mh-order-payment-badge ${order.payment.toLowerCase()}`}
                    >
                      {order.payment}
                    </span>
                  </td>
                  <td>
                    <span
                      className={`mh-status-badge ${order.status.toLowerCase()}`}
                    >
                      {order.status}
                    </span>
                  </td>
                  <td>
                    <button
                      className="mh-order-view-btn"
                      onClick={() => setSelectedOrder(order)}
                    >
                      <Eye size={16} />
                      View
                    </button>
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan="8" className="mh-orders-empty">
                  No orders found
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
      <div className="mh-orders-pagination">
        <p>
          Showing{""}
          {filteredOrders.length === 0 ? 0 : startIndex + 1}
          {"-"} {Math.min(startIndex + ordersPerPage, filteredOrders.length)}{" "}
          {"of"} {filteredOrders.length} orders
        </p>
        <div className="mh-pagination-buttons">
          <button
            disabled={safePage === 1}
            onClick={() => setCurrentPage(safePage - 1)}
          >
            <ChevronLeft size={18} />
          </button>
          <span>
            {safePage} / {totalPages || 1}
          </span>
          <button
            disabled={safePage === totalPages || totalPages === 0}
            onClick={() => setCurrentPage(safePage + 1)}
          >
            <ChevronRight size={18} />
          </button>
        </div>
      </div>
      {selectedOrder && (
        <div
          className="mh-order-modal-overlay"
          onClick={() => setSelectedOrder(null)}
        >
          <div className="mh-order-modal" onClick={(e) => e.stopPropagation}>
            <div className="mh-order-modal-header">
              <div>
                <h3>Order Details</h3>
                <p>{selectedOrder.id}</p>
                <button onClick={() => setSelectedOrder(null)}>
                  <X size={21} />
                </button>
              </div>
              <div className="mh-order-modal-body">
                <div className="mh-order-detail">
                  <span>Customer Name</span>
                  <strong>{selectedOrder.customer}</strong>
                </div>
                <div className="mh-order-detail">
                  <span>Email Address</span>
                  <strong>{selectedOrder.email}</strong>
                </div>
                <div className="mh-order-detail">
                  <span>Order Date</span>
                  <strong>{selectedOrder.date}</strong>
                </div>
                <div className="mh-order-detail">
                  <span>Total Items</span>
                  <strong>{selectedOrder.items}</strong>
                </div>
                <div className="mh-order-details">
                  <span>Total Amount</span>
                  <strong>{formatAmount(selectedOrder.amount)}</strong>
                  <div className="mh-order-detail">
                    <span>Payment Status</span>
                    <strong>{selectedOrder.payment}</strong>
                  </div>

                  <div className="mh-order-detail">
                    <span>Order Status</span>
                    <strong>{selectedOrder.status}</strong>
                  </div>

                  <div className="mh-order-detail">
                    <span>Delivery Address</span>
                    <strong>{selectedOrder.address}</strong>
                  </div>
                  <button
                    className="mh-order-modal-close"
                    onClick={() => setSelectedOrder(null)}
                  >
                    Close
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Orders;
