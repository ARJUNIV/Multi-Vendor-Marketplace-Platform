import axios from "axios";
import React, { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import "./Login.css";

const Login = () => {
  const navigate = useNavigate();
  const location = useLocation();

  const from = location.state?.from?.pathname || "/";

  const [formData, setFormData] = useState({
    email: "",
    password: "",
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData({
      ...formData,
      [name]: value,
    });
  };

  const getCsrfToken = () => {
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

  const handleSubmit = async (e) => {
    e.preventDefault();

    setLoading(true);
    setError("");

    try {
      await axios.post(
        "/api/v1/auth/login/",
        formData,
        {
          withCredentials: true,
        }
      );

      window.dispatchEvent(new Event("user-logged-in"));

      const buyNow = location.state?.buyNow;

      if (buyNow) {
        const csrfToken = getCsrfToken();

        if (!csrfToken) {
          throw new Error(
            "CSRF token is missing. Please refresh and try again."
          );
        }

        await axios.post(
          "/api/v1/cart/items/",
          {
            variant_id: buyNow.variant_id,
            quantity: buyNow.quantity,
          },
          {
            withCredentials: true,
            headers: {
              "X-CSRFToken": csrfToken,
              "Content-Type": "application/json",
            },
          }
        );

        navigate("/checkout", { replace: true });
      } else {
        navigate(from, { replace: true });
      }
    } catch (error) {
      const data = error.response?.data;

      setError(
        data?.detail ||
          data?.message ||
          data?.non_field_errors?.join(", ") ||
          error.message ||
          "Login failed. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-container">
      <div className="login-card">
        <h1>Welcome Back</h1>
        <p>Login to your Account</p>

        <form onSubmit={handleSubmit}>
          {error && <p className="auth-error">{error}</p>}

          <div className="login-form-group">
            <label>Email</label>

            <input
              type="email"
              name="email"
              value={formData.email}
              placeholder="Enter your email"
              onChange={handleChange}
              required
            />
          </div>

          <div className="login-form-group">
            <label>Password</label>

            <input
              type="password"
              name="password"
              value={formData.password}
              placeholder="Enter your password"
              onChange={handleChange}
              required
            />
          </div>

          <button type="submit" disabled={loading}>
            {loading ? "Logging in..." : "Login"}
          </button>
        </form>

        <div className="forgot-password">
          <Link to="/forgot-password">
            Forgot Password?
          </Link>

          <div className="create-account">
            <p>Don't have an account?</p>
            <Link to="/register">Create Account</Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Login;