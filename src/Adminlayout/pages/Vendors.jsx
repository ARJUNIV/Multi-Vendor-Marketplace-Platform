import { ChevronLeft, ChevronRight, Pencil, Plus, Search, Trash2 } from "lucide-react";
import React, { useState } from "react";
import "./Vendors.css"

import { initialVendors } from "../AdminData/AdminData";

const Vendors = () => {
  const [vendor, setVendor] = useState(initialVendors);
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("All Status");
  const [currentPage, setCurrentPage] = useState(1);

  const vendorPage = 5;

  const filteredVendor = initialVendors.filter((vendor) => {
    const matchesSearch =
      vendor.storeName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      vendor.owner.toLowerCase().includes(searchTerm.toLowerCase()) ||
      vendor.email.toLowerCase().includes(searchTerm.toLowerCase());

      const matchesStatus =
    statusFilter === "All Status" || vendor.status === statusFilter;

  return matchesSearch && matchesStatus;
  });
  const totalPages = Math.ceil(filteredVendor.length / vendorPage);

  const safePage = Math.min(currentPage, totalPages);

  const startIndex = (safePage - 1) * vendorPage;

  const paginatedVendor = filteredVendor.slice(
    startIndex,
    startIndex + vendorPage,
  );

  const handleDeleteVendor = (id) => {
    setVendor(
      initialVendors.filter((item) => {
        item.id != id;
      }),
    );
  };
  return (
    <div className="vendors-section">
      <div className="mh-vendors-header">
        <div>
          <h2>Vendors</h2>
          <p>Manage markethub vendors</p>
        </div>
        <div className="mh-vendor-header-action">
          <button className="mh-btn-add-vendor">
            <Plus size={17} />
            <span>Add Vendor</span>
          </button>
        </div>
      </div>
      <div className="mh-vendors-filter">
        <div className="mh-vendors-search">
            <Search size={17} color="#94a3b8" />
          <input
            type="text"
            placeholder="Search Vendors ...."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        <div className="mh-vendor-filter-selects">
            <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
          >
            <option value="All Status">All Status</option>
            <option value="Approves">Approved</option>
            <option value="Pending">Pending</option>
          </select>
        </div>
      </div>
      <div className="mh-vendors-card">
        <div className="mh-vendors-table-responsive">
            <table className="mh-vendors-table">
                <thead>
  <tr>
    <th>#</th>
    <th>Store Name</th>
    <th>Owner</th>
    <th>Email</th>
    <th>Status</th>
    <th className="text-right">Actions</th>
  </tr>
</thead>
            <tbody>
                {paginatedVendor.length > 0?(
                    paginatedVendor.map((vendor, index)=>(
                        <tr key={vendor.id}>
                            <td className="mh-row-index">{startIndex+index+1}</td>
                            <td>{vendor.owner}</td>
                            <td className="mh-store-name">{vendor.storeName}</td>
                            <td className="mh-vendor-email">{vendor.email}</td>
                            <td>
                                <span className={`mh-vendor-status ${vendor.status.toLowerCase()}`}>{vendor.status}</span>
                            </td>
                            <td>
                                <div className="mh-vendors-action">
                                    <button className="mh-edit-vendors edit"
                                    title="Edit Vendor"
                                     onClick={() => alert(`Editing ${vendor.storeName}`)}><Pencil size={16} /></button>
                                     <button className="mh-delete-vendors delete"
                                     title="Delete Vendor"
                                     onClick={()=>handleDeleteVendor(vendor.id)}>
                                        <Trash2 size={16} /></button>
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
      <div className="vendor-footer">
        <div className="mh-vendors-pagination">
            <button className="mh-vendors-arrow" disabled={safePage===1}
            onClick={()=>setCurrentPage((p)=>Math.max(1, 1-p))}>
                <ChevronLeft size={16} />
            </button>
            {[1, 2, 3,4].map((page) => (
            <button
              key={page}
              className={`vendors-page-num${safePage === page ? "active" : ""}`}
              onClick={() => setCurrentPage(page)}
            >
              {page}
            </button>
          ))}
          <button
            className="mh-vendors-arrow"
            disabled={safePage === vendorPage}

            onClick={() => setCurrentPage((p) => Math.min(3, p + 1))}
          >
            <ChevronRight size={16} />
          </button>

        </div>
      </div>
    </div>
  );
};

export default Vendors;
