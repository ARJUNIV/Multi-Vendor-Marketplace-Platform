
import React, { useEffect, useState } from "react";
import {
  Search,
  ShoppingCart,
  User,
  Menu,
  ChevronDown,
  X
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
  const [loginPopup, setLoginPopup] = useState(false);
  const [profileLoading, setProfileLoading] = useState(true);

  const fetchProfile = async () => {
    try {
      const response = await axios.get(
        "/api/v1/customer/profile/",
        {
          withCredentials: true,
        }
      );

      setProfile(response.data);
      return response.data;
    } catch (error) {
      setProfile(null);
      return null;
    }
  };

  useEffect(() => {
    const loadProfile = async () => {
      setProfileLoading(true);
      await fetchProfile();
      setProfileLoading(false);
    };

    loadProfile();
  }, [location.pathname]);

  useEffect(() => {
    const handleLogin = () => {
      fetchProfile();
    };

    const handleLogoutEvent = () => {
      setProfile(null);
      setAccountOpen(false);
    };

    window.addEventListener("user-logged-in", handleLogin);
    window.addEventListener("user-logged-out", handleLogoutEvent);

    return () => {
      window.removeEventListener("user-logged-in", handleLogin);
      window.removeEventListener("user-logged-out", handleLogoutEvent);
    };
  }, []);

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

  const handleCartClick = async () => {
    if (profile) {
      navigate("/cart");
      return;
    }

    const userProfile = await fetchProfile();

    if (userProfile) {
      navigate("/cart");
    } else {
      setLoginPopup(true);
    }
  };

  const handleLogout = async () => {
    setProfile(null);
    setAccountOpen(false);

    window.dispatchEvent(new Event("user-logged-out"));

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

      {loginPopup && (
        <div
          className="login-popup-overlay"
          onClick={() => setLoginPopup(false)}
        >
          <div
            className="login-popup"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              className="login-popup-close"
              onClick={() => setLoginPopup(false)}
            >
              <X size={20} />
            </button>

            <div className="login-popup-icon">
              <ShoppingCart size={30} />
            </div>

            <h2>Login Required</h2>

            <p>
              Please login to your account to view your shopping cart.
            </p>

            <button
              type="button"
              className="login-popup-button"
              onClick={() => {
                setLoginPopup(false);
                navigate("/login", {
                  state: {
                    from: {
                      pathname: "/cart",
                    },
                  },
                });
              }}
            >
              Login Now
            </button>

            <button
              type="button"
              className="login-popup-cancel"
              onClick={() => setLoginPopup(false)}
            >
              Continue Shopping
            </button>
          </div>
        </div>
      )}

      <div className="nav-top">

        <div
          className="nav-logo"
          onClick={() => navigate("/")}
        >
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
            onClick={handleCartClick}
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
                  {getInitials(
                    profile.full_name || profile.name
                  )}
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

        <nav className="nav-links">

          <Link
            to="/"
            className={location.pathname === "/" ? "active" : ""}
            onClick={() => setOpenMenu(false)}
          >
            Home
          </Link>

          <Link
            to="/product"
            onClick={() => setOpenMenu(false)}
          >
            Shop
          </Link>

          <Link
            to="/sellers"
            onClick={() => setOpenMenu(false)}
          >
            Stores
          </Link>

          <Link
            to="/deals"
            onClick={() => setOpenMenu(false)}
          >
            Deals
          </Link>

        </nav>

      </div>

    </section>
  );
};

export default NavBar;
