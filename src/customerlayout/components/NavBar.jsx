import React, { useEffect, useState } from "react";
import {
  Search,
  ShoppingCart,
  User,
  Menu,
  ChevronDown,
} from "lucide-react";
import "./NavBar.css";
import { Link, useLocation, useNavigate } from "react-router-dom";
import axios from "axios";
import Cookies from "js-cookie";

const NavBar = () => {
  const navigate = useNavigate();
  const location = useLocation();

  const [openMenu, setOpenMenu] = useState(false);
  const [profile, setProfile] = useState(null);
  const [accountOpen, setAccountOpen] = useState(false);

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const response = await axios.get("/api/v1/customer/profile/", {
          withCredentials: true,
        });

        setProfile(response.data);
      } catch (error) {
        setProfile(null);
      }
    };

    fetchProfile();
  }, [location.pathname]);

  const getInitials = (name) => {
    if (!name || typeof name !== "string") {
      return "U";
    }

    const words = name.trim().split(/\s+/).filter(Boolean);

    if (words.length === 0) {
      return "U";
    }

    const firstInitial = words[0][0];

    const lastInitial =
      words.length > 1
        ? words[words.length - 1][0]
        : words[0][1] || "";

    return (firstInitial + lastInitial).toUpperCase();
  };

  const handleLogout = async () => {
    setProfile(null);
    setAccountOpen(false);

    try {
      const csrftoken = Cookies.get("csrftoken");

      await axios.post(
        "/api/v1/auth/logout/",
        {},
        {
          withCredentials: true,
          headers: {
            "X-CSRFToken": csrftoken,
          },
        }
      );
    } catch (error) {
      console.error("Logout error:", error);
    } finally {
      setProfile(null);
      navigate("/login");
    }
  };

  return (
    <section className="nav-bar">
      <div className="nav-top">
        <div className="nav-logo" onClick={() => navigate("/")}>
          <h2>MarketHub</h2>
          <p>Multi-Vendor Marketplace</p>
        </div>

        <div className="nav-search-bar">
          <input
            type="text"
            placeholder="Search for products, brands or stores"
          />

          <button type="button">
            <Search size={19} />
          </button>
        </div>

        <div className="nav-actions">
          <button
            type="button"
            className="nav-icon"
            onClick={() => navigate("/cart")}
          >
            <ShoppingCart size={19} />
            <span>Cart</span>
          </button>

          <div className="account-dropdown">
            <button
              type="button"
              className="nav-icon account-button"
              onClick={() => setAccountOpen((prev) => !prev)}
            >
              {profile ? (
                <div className="navbar-avatar">
                  {getInitials(profile.full_name || profile.name)}
                </div>
              ) : (
                <User size={19} />
              )}

              <span>Account</span>
              <ChevronDown size={15} />
            </button>

            {accountOpen && (
              <div className="account-dropdown-menu">
                {profile ? (
                  <>
                    <Link
                      to="/account"
                      onClick={() => setAccountOpen(false)}
                    >
                      My Account
                    </Link>

                    <Link
                      to="/orders"
                      onClick={() => setAccountOpen(false)}
                    >
                      My Orders
                    </Link>

                    <Link
                      to="/wishlist"
                      onClick={() => setAccountOpen(false)}
                    >
                      My Wishlist
                    </Link>

                    <Link
                      to="/profile"
                      onClick={() => setAccountOpen(false)}
                    >
                      My Profile
                    </Link>

                    <button
                      type="button"
                      className="dropdown-logout"
                      onClick={handleLogout}
                    >
                      Logout
                    </button>
                  </>
                ) : (
                  <Link
                    to="/login"
                    onClick={() => setAccountOpen(false)}
                  >
                    Login
                  </Link>
                )}
              </div>
            )}
          </div>
        </div>

        <button
          type="button"
          className="menu-toggle"
          onClick={() => setOpenMenu((prev) => !prev)}
        >
          <Menu />
        </button>
      </div>

      <div className={`nav-bottom ${openMenu ? "show" : ""}`}>
        <button type="button" className="category-btn">
          <Menu size={16} />
          All Categories
          <ChevronDown size={15} />
        </button>

        <nav className="nav-links">
          <Link
            to="/"
            className={location.pathname === "/" ? "active" : ""}
          >
            Home
          </Link>

          <Link to="/product">Shop</Link>

          <Link to="/sellers">Stores</Link>

          <Link to="/deals">Deals</Link>
        </nav>
      </div>
    </section>
  );
};

export default NavBar;