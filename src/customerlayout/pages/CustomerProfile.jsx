import axios from "axios";
import React, { useEffect, useState } from "react";
import "./CustomerProfile.css";

const CustomerProfile = () => {
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const response = await axios.get(
          "/api/v1/customer/profile/",
          {
            withCredentials: true,
          }
        );

        setProfile(response.data);
      } catch (error) {
        setError("Unable to load customer profile");
      } finally {
        setLoading(false);
      }
    };

    fetchProfile();
  }, []);

  const getInitials = (name) => {
    if (!name || typeof name !== "string") {
      return "U";
    }

    const words = name.trim().split(/\s+/).filter(Boolean);

    if (words.length === 0) {
      return "U";
    }

    const firstInitials = words[0][0];

    const lastInitials =
      words.length > 1
        ? words[words.length - 1][0]
        : words[0][1] || "";

    return (firstInitials + lastInitials).toUpperCase();
  };

  if (loading) {
    return <h2>Loading Profile...</h2>;
  }

  if (error) {
    return <p>{error}</p>;
  }

  return (
    <div className="customer-profile">
      <div className="profile-card">
        <div className="profile-avatar">
          {getInitials(profile?.full_name || profile?.name)}
        </div>

        <h2>
          {profile?.full_name || profile?.name || "Customer"}
        </h2>

        <p>{profile?.email || "No email available"}</p>

        <div className="profile-divider"></div>

        <div className="profile-details">
          <div className="profile-row">
            <label>Full Name</label>
            <p>
              {profile?.full_name ||
                profile?.name ||
                "Not available"}
            </p>
          </div>

          <div className="profile-row">
            <label>Email Address</label>
            <p>{profile?.email || "Not available"}</p>
          </div>

          <div className="profile-row">
            <label>Phone Number</label>
            <p>
              {profile?.contact_phone ||
                profile?.phone_number ||
                "Not available"}
            </p>
          </div>

          <div className="profile-row">
            <label>Joined Date</label>
            <p>
              {profile?.date_joined
                ? new Date(
                    profile.date_joined
                  ).toLocaleDateString()
                : "Not available"}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CustomerProfile;