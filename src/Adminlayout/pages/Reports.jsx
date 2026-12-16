import React, { useState } from "react";
import "./Reports.css";

import {
  reportData,
  salesChart,
  salesData,
  userChartData,
  orderStatusData,
} from "../AdminData/AdminData";
import { Download } from "lucide-react";
const Reports = () => {
  const [activeTab, setActiveTab] = useState("Sales Report");

  const currentreport = reportData[activeTab];
  console.log(salesChart);

  return (
    <div className="reports-container">
      <div className="reports-header">
        <div>
          <h2>Reports</h2>
          <p>View and analyze your marketplace performance.</p>
        </div>
        <button className="report-download-btn">
          <Download size={18} />
          Export Report
        </button>
      </div>
      <div className="report-tabs">
        {Object.keys(reportData).map((tab) => (
          <button
            key={tab}
            className={activeTab === tab ? "active" : ""}
            onClick={() => setActiveTab(tab)}
          >
            {tab}
          </button>
        ))}
      </div>
      <div className="report-title">
        <h3>{currentreport.title}</h3>
        <p>Overview of your marketplace data</p>
      </div>

      <div className="report-summary">
        
            <div className="report-card">
              <p>{currentreport.firstLabel}</p>
              <h2>{currentreport.firstValue}</h2>
            </div>
            {activeTab !== "Order Report" && (
          <>
            <div className="report-card">
              <p>{currentreport.secondLabel}</p>
              <h2>{currentreport.secondValue}</h2>
            </div>
            <div className="report-card">
              <p>{ activeTab==="Vendor Report"?"pending vendors":"Growth"}
                

              </p>

              <h2>{currentreport.growth}</h2>
            </div>
          </>
        )}
      </div>
      {activeTab === "Sales Report" && (
        <div className="report-chart-container">
          <h3>Monthly Sales</h3>
          <svg
            viewBox="0 0 600 220"
            className="report-chart"
            preserveAspectRatio="none"
          >
            {[30, 80, 130, 180].map((y) => (
              <line
                key={y}
                x1="0"
                y1={y}
                x2="600"
                y2={y}
                stroke="#e5e7eb"
                strokeDasharray="5 5"
              />
            ))}
            <path d={salesChart} fill="none" stroke="#007A55" strokeWidth="3" />
          </svg>
          <div className="report-chart-labels">
            {salesData.map((item) => (
              <span key={item.month}>{item.month}</span>
            ))}
          </div>
        </div>
      )}
      {activeTab === "User Report" && (
        <div className="report-chart-container">
          <h3>User Overview</h3>

          <p className="user-chart-description">
            Comparison of active and inactive users
          </p>

          <div className="user-bar-chart">
            {userChartData.map((item) => (
              <div className="user-bar-row" key={item.status}>
                <div className="user-bar-label">
                  <span>{item.status}</span>
                  <strong>{item.count}</strong>
                </div>

                <div className="user-bar-background">
                  <div
                    className={`user-bar-fill ${
                      item.status === "Active Users"
                        ? "active-users-bar"
                        : "inactive-users-bar"
                    }`}
                    style={{
                      width: `${
                        (item.count /
                          Math.max(
                            ...userChartData.map((data) => data.count),
                            1,
                          )) *
                        100
                      }%`,
                    }}
                  ></div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
      {activeTab === "Order Report" && (
        <div className="report-chart-container">
          <h3>Order Status overview</h3>
          <p className="user-chart-description">
            Overview of orders by their current status
          </p>
          <div className="user-bar-chart">
            {orderStatusData.map((item) => (
              <div className="user-bar-row" key={item.status}>
                <div className="user-bar-label">
                  <span>{item.status}</span>
                  <span>{item.count}</span>
                </div>
                <div className="user-bar-background">
                  <div
                    className={`user-bar-fill order-${item.status.toLowerCase()}-bar`}
                    style={{
                      width: `${
                        (item.count /
                          Math.max(
                            ...orderStatusData.map((data) => data.count),
                            1,
                          )) *
                        100
                      }%`,
                    }}
                  ></div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default Reports;
