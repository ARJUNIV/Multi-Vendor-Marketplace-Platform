import React, { useState } from "react";
import { initialVendors } from "../AdminData/AdminData";
import { Check, Search, X } from "lucide-react";
import "./Approval.css"
const Approval = () => {
  const [vendors, setVendors] = useState(initialVendors);
  const [search, setSearch] = useState("");
  const [activeTab, setActiveTab] = useState("All");

  const handleApprove = (id) => {
    setVendors(
      vendors.map((vendor) =>
        vendor.id === id ? { ...vendor, status: "Approved" } : vendor,
      ),
    );
  };

  const handleReject = (id) => {
    setVendors(
      vendors.map((vendor) =>
        vendor.id === id ? { ...vendor, status: "Rejected" } : vendor,
      ),
    );
  };

  const filteredVendors = vendors.filter((vendor) => {
    const matchSearch =
      vendor.storeName.toLowerCase().includes(search.toLowerCase()) ||
      vendor.owner.toLowerCase().includes(search.toLowerCase()) ||
      vendor.email.toLowerCase().includes(search.toLowerCase());

    const matchStatus = activeTab === "All" || vendor.status === activeTab;

    return matchSearch && matchStatus;
  });
  return (
    <div className="Approval-container">
      <div className="approval-header">
        <div>
          <h2>Vendor Approvals</h2>
          <p>Review and manage vendor applications</p>
        </div>
      </div>
      <div className="approval-summary">
        <div className="approval-card">
          <p>Total Vendors</p>
          <h2>{vendors.length}</h2>
        </div>
        <div className="approval-card-pending">
          <p>Pending Approvals</p>
          <h2>{vendors.filter((v) => v.status === "Pending").length}</h2>
        </div>
        <div className="approval-card-rejected">
          <p>Rejected Vendors</p>
          <h2>{vendors.filter((v) => v.status === "Rejected").length}</h2>
        </div>
      </div>
      <div className="approval-controls">
        <div className="approval-search">
          <Search size={18} />
          <input
            type="text"
            placeholder="search-vendors..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <div className="approval-tabs">
          {["All", "Approved", "Pending", "Rejected"].map((tab) => (
            <button
              key={tab}
              className={activeTab === tab ? "active" : ""}
              onClick={() => setActiveTab(tab)}
            >
              {tab}
            </button>
          ))}
        </div>
      </div>
      <div className="approval-table-container">
        <table className="approval-table">
          <thead>
            <tr>
              <th>Vendor Id</th>
              <th>Store Name</th>
              <th>Owner</th>
              <th>Email</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {filteredVendors.length > 0 ? (
              filteredVendors.map((vendor) => (
                <tr key={vendor.id}>
                  <td>{vendor.id}</td>
                  <td>{vendor.storeName}</td>
                  <td>{vendor.owner}</td>
                  <td>{vendor.email}</td>

                  <td>
                    <span
                      className={`approval-status ${vendor.status.toLowerCase()}`}
                    >
                      {vendor.status}
                    </span>
                  </td>

                  <td>
                    <div className="approval-action">
                      {vendor.status === "Pending" ? (
                        <>
                          <button
                            className="approve-btn"
                            onClick={() => handleApprove(vendor.id)}
                            title="Approve"
                          >
                            <Check size={17} />
                          </button>

                          <button
                            className="reject-btn"
                            onClick={() => handleReject(vendor.id)}
                            title="Reject"
                          >
                            <X size={17} />
                          </button>
                        </>
                      ) : (
                        <span className="no-action">No Action</span>
                      )}
                    </div>
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan="6">No vendors found.</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default Approval;
