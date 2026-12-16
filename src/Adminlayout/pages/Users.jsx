import {
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  Pencil,
  Plus,
  Search,
  Trash2,
} from "lucide-react";
import React, { useState } from "react";
import "./User.css";

import { initialUsers } from "../AdminData/AdminData";
const Users = () => {
  const [users, setUsers] = useState(initialUsers);
  const [searchTerm, setSearchTerm] = useState("");
  const [roleFilter, setRoleFilter] = useState("All Roles");
  const [statusFilter, setStatusFilter] = useState("All Status");
  const [currentPage, setCurrentPage] = useState(1);

  const userPerPage = 5;

  const filteredUsers = users.filter((user) => {
    const matchesSearch = user.name.toLowerCase().includes(searchTerm.toLowerCase())||
    user.email.toLowerCase().includes(searchTerm.toLowerCase());

    const matchesRole = roleFilter === "All Roles" || user.role === roleFilter;
    const matchesStatus =
      statusFilter === "All Status" || user.status === statusFilter;
    return matchesSearch && matchesRole && matchesStatus;
  });

  const totalPages = Math.ceil(filteredUsers.length / userPerPage);

  const safePage = Math.min(currentPage, totalPages);
  const startindex = (safePage - 1) * userPerPage;
  const paginatedUsers = filteredUsers.slice(
    startindex,startindex + userPerPage,
  );

  const handleDelete = (id) => {
    setUsers(users.filter((user) => user.id !== id));
  };
  return (
    <div className="mh-users-page">
      <div className="mh-users-header">
        <div>
          <h2>Users</h2>
          <p>Manage all customers of markethub</p>
        </div>
        <div className="mh-user-header-actions">
          <button className="mh-btn-add-user">
            <Plus size={17} />
            <span>Add User</span>
          </button>
        </div>
      </div>
      <div className="mh-users-filter">
        <div className="mh-users-search">
          <Search size={17} color="#94a3b8" />
          <input
            type="text"
            placeholder="Search Users ...."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        <div className="mh-filter-selects">
          <select
            value={roleFilter}
            onChange={(e) => setRoleFilter(e.target.value)}
          >
            <option value="All Roles">All Roles</option>
            <option value="Customer">Customer</option>
            <option value="Vendor">Vendor</option>
            <option value="Admin">Admin</option>
          </select>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
          >
            <option value="All Status">All Status</option>
            <option value="Active">Active</option>
            <option value="Inactive">Inactive</option>
          </select>
        </div>
      </div>
      <div className="mh-users-card">
        <div className="mh-table-responsive">
          <table className="mh-users-table">
            <thead>
              <tr>
                <th>#</th>
                <th>Name</th>
                <th>Email</th>
                <th>Role</th>
                <th>Status</th>
                <th>Joined On</th>
                <th className="text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {paginatedUsers.length > 0 ? (
                paginatedUsers.map((user, index) => (
                  <tr key={user.id}>
                    <td className="mh-row-index">{startindex + index + 1}</td>
                    <td>
                      <div className="mh-user-cell">
                        <span
                          className="mh-user-avatar"
                          style={{ backgroundColor: user.avatarBg }}
                        >
                          {user.initial}
                        </span>
                        <span className="mh-user-name">{user.name}</span>
                      </div>
                    </td>
                    <td className="mh-user-email">{user.email}</td>
                    <td>
                      <span className="mh-role-badge">{user.role}</span>
                    </td>
                    <td>
                      <span
                        className={`mh-status-badge ${user.status.toLowerCase()}`}
                      >
                        {user.status}
                      </span>
                    </td>
                    <td className="mh-user-date">{user.joined}</td>
                    <td>
                      <div className="mh-action-icons">
                        <button
                          className="mh-icon-btn edit"
                          title="Edit User"
                          onClick={() => alert(`Editing ${user.name}`)}
                        >
                          <Pencil size={16} />
                        </button>
                        <button
                          className="mh-icon-btn delete"
                          title="Delete User"
                          onClick={() => handleDelete(user.id)}
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="7" className="mh-empty-users">
                    No users found matching your filters.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
      <div className="user-footer">
        <span className="mh-shwoing-text">
          Showing {filteredUsers.length === 0 ? 0 : startindex + 1}-
          {Math.min(startindex + userPerPage, filteredUsers.length)} of{" "}
          {filteredUsers.length} users
        </span>
        <div className="mh-pagination">
          <button className="mh-page-arrow"
          disabled={safePage === 1}
            onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}>
            <ChevronLeft size={16} />
          </button>
          {[1, 2, 3].map((page) => (
            <button
              key={page}
              className={`mh-page-num${safePage === page ? "active" : ""}`}
              onClick={() => setCurrentPage(page)}
            >
              {page}
            </button>
          ))}
          <button
            className="mh-page-arrow"
            disabled={safePage === totalPages}

            onClick={() => setCurrentPage((p) => Math.min(3, p + 1))}
          >
            <ChevronRight size={16} />
          </button>
        </div>
      </div>
    </div>
  );
};

export default Users;
