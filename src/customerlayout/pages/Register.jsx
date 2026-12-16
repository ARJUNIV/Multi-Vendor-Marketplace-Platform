import React, { useState } from "react";
import "./Register.css";
import { Link, useNavigate } from "react-router-dom";
import axios from "axios";

const Register = () => {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    full_name: "",
    phone_number: "",
    email: "",
    password: "",
    password_confirm: "",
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

  const handleSubmit = async (e) => {
    e.preventDefault();

    setLoading(true);

    setError("");
    console.log("Sending registration data:", formData);

    try {
      const response = await axios.post("/api/v1/auth/register/", formData, {
        withCredentials: true,
      });

      
      navigate("/");
    } catch (error) {
      console.log("Registration error:", error);

      console.log("Status:", error.response?.status);

      console.log("Backend error:", error.response?.data);

      setError(
        error.response?.data?.detail ||
          error.response?.data?.message ||
          "Registration failed",
      );
    } finally {
      setLoading(false);
    }
  };
  return (
    <div className="reg-container">
      <div className="reg-card">
        <h1>Create Account</h1>
        <p>Join marketHub Today</p>
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label>Name</label>
            <input
              type="text"
              name="full_name"
              value={formData.full_name}
              placeholder="Enter your Name"
              onChange={handleChange}
              required
            />
          </div>
          <div className="form-group">
            <label>Phone Number</label>
            <input
              type="tel"
              name="phone_number"
              value={formData.phone_number}
              placeholder="Enter your Phone"
              onChange={handleChange}
              required
            />
          </div>
          <div className="form-group">
            <label>Email</label>
            <input
              type="email"
              name="email"
              value={formData.email}
              placeholder="example@gmail.com"
              onChange={handleChange}
              required
            />
          </div>
          <div className="form-group">
            <label>Password</label>
            <input
              type="password"
              name="password"
              value={formData.password}
              placeholder="Create a password"
              onChange={handleChange}
              required
            />
          </div>
          <div className="form-group">
            <label>Confirm Password</label>
            <input
              type="password"
              name="password_confirm"
              value={formData.password_confirm}
              placeholder="Confirm your password"
              onChange={handleChange}
              required
            />
          </div>
          <button type="submit" disabled={loading}>
            {loading ? "Creating Account..." : "Register"}
          </button>
        </form>
        <p>already have an account ?</p>
        <Link to="/login"> Login</Link>
      </div>
    </div>
  );
};

export default Register;
