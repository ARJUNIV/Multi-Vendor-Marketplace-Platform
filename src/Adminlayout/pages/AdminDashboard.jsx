import React from "react";

import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  PieChart,
  Pie,
  Cell,
} from "recharts";

import {
  ArrowRight,
  ChartNoAxesColumn,
  Package,
  ShoppingBag,
  ShoppingCart,
  Store,
  Users,
} from "lucide-react";

import "./AdminDashboard.css";

import {
  salesData,
  dashboardStats,
  orderStatusData,
  topVendors,
  recentActivities,
} from "../AdminData/AdminData";

const AdminDashboard = () => {
  return (
    <div className="mh-dashboard-section">
      {/* Dashboard Header */}
      <div className="mh-dashboard-header">
        <div>
          <h1>Dashboard</h1>
          <p>Overview of your MarketHub</p>
        </div>
      </div>

      {/* Dashboard Statistics Cards */}
      <section className="mh-kpi-grid">
        {dashboardStats.map((item) => (
          <div
            key={item.label}
            className="mh-kpi-card"
            style={{ backgroundColor: item.background }}
          >
            <div
              className="mh-kpi-icon"
              style={{
                backgroundColor: item.iconColor,
                color: "#ffffff",
              }}
            >
              {item.icon === "users" && <Users size={22} />}
              {item.icon === "store" && <Store size={22} />}
              {item.icon === "package" && <Package size={22} />}
              {item.icon === "cart" && <ShoppingCart size={22} />}
            </div>

            <div className="mh-kpi-text">
              <h3>{item.value}</h3>
              <span>{item.label}</span>
            </div>
          </div>
        ))}
      </section>

      {/* Sales Chart and Order Status */}
      <section className="mh-dashboard-middle">
        {/* Sales Overview Section */}
        <div className="mh-chart-session">
          <div className="mh-chart-header">
            <div>
              <h2>
                <ChartNoAxesColumn size={20} />
                Sales Overview
              </h2>
              <p>Monthly sales performance</p>
            </div>

            <select>
              <option>Last 12 Months</option>
              <option>Last 6 Months</option>
              <option>Last 30 Days</option>
            </select>
          </div>

          {/* Sales Area Chart */}
          <div className="mh-chart-container">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={salesData}>
                <defs>
                  <linearGradient
                    id="salesGradient"
                    x1="0"
                    y1="0"
                    x2="0"
                    y2="1"
                  >
                    <stop offset="0%" stopColor="#007A55" stopOpacity={0.25} />

                    <stop offset="95%" stopColor="#007A55" stopOpacity={0} />
                  </linearGradient>
                </defs>

                <CartesianGrid strokeDasharray="3 3" vertical={false} />

                <XAxis
                  dataKey="month"
                  interval={0}
                  tick={{ fontSize: 12, fill: "#64748b" }}
                />

                <YAxis
                  tickFormatter={(value) =>
                    value === 0 ? "0" : `${value / 1000}k`
                  }
                  tick={{ fontSize: 12, fill: "#64748b" }}
                />

                <Tooltip />

                <Area
                  type="monotone"
                  dataKey="sales"
                  stroke="#007A55"
                  strokeWidth={3}
                  fill="url(#salesGradient)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Order Status Section */}
        <div className="mh-order-donut">
          <div className="mh-donut-header">
            <h2>Order Status</h2>
            <p>Overview of all orders</p>
          </div>

          {/* Donut Chart */}
          <div className="mh-donut-content">
            <div className="mh-donut-chart">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={orderStatusData}
                    dataKey="value"
                    nameKey="name"
                    cx="50%"
                    cy="50%"
                    innerRadius={65}
                    outerRadius={95}
                    paddingAngle={3}
                  >
                    {orderStatusData.map((item, index) => (
                      <Cell key={`cell-${index}`} fill={item.color} />
                    ))}
                  </Pie>

                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>

              {/* Donut Center Text */}
              <div className="mh-donut-center">
                <h3>
                  {orderStatusData
                    .reduce((total, item) => total + item.value, 0)
                    .toLocaleString()}
                </h3>
                <span>Total Orders</span>
              </div>
            </div>

            {/* Order Status Details */}
            <div className="mh-order-details">
              {orderStatusData.map((item) => (
                <div className="mh-order-item" key={item.name}>
                  <div className="mh-order-label">
                    <span
                      className="mh-order-dot"
                      style={{ backgroundColor: item.color }}
                    ></span>

                    <span>{item.name}</span>
                  </div>

                  <strong>{item.value}</strong>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>
      <section className="dashboard-bottom">
        {/* Top Vendors Card */}
        <div className="top-vendors-section">
          <div className="top-vendors-header">
            <h2>Top Vendors</h2>
            <a href="#vendors" className="mh-view-all">
              <span>View All</span>
              <ArrowRight size={15} />
            </a>
          </div>

          <div className="top-vendors-wrapper">
            <table className="top-vendors-table">
              <thead>
                <tr>
                  <th>Vendors</th>
                  <th>Total Sales</th>
                  <th>Orders</th>
                </tr>
              </thead>
              <tbody>
                {topVendors.map((vendor) => (
                  <tr key={vendor.name}>
                    <td>
                      <div className="mh-vendor-info">
                        <span
                          className="mh-vendor-avatar"
                          style={{ backgroundColor: vendor.badgeBg }}
                        >
                          {vendor.initial}
                        </span>
                        <span className="mh-vendor-name">{vendor.name}</span>
                      </div>
                    </td>
                    <td className="mh-vendor-sales">{vendor.sales}</td>
                    <td className="mh-vendor-orders">
                      {vendor.orders} <span className="mh-trend-up">↑</span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
        <div className="recent-activity-section">
          <div className="top-vendors-header">
            <h2>Recent Activity</h2>
          </div>

          <ul className="mh-activity-list">
            {recentActivities.map((item) => (
              <li key={item.id} className="mh-activity-row">
                <div
                  className="mh-activity-badge"
                  style={{ backgroundColor: item.bg, color: item.color }}
                >
                  {item.icon}
                </div>
                <p className="mh-activity-msg">{item.text}</p>
                <span className="mh-activity-time">{item.time}</span>
              </li>
            ))}
          </ul>
        </div>
      </section>
    </div>
  );
};

export default AdminDashboard;
