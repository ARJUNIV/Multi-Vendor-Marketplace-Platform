import React, { useEffect, useState } from "react";
import "./BottomBanner.css";
import { ArrowRight } from "lucide-react";
import axios from "axios";

const BottomBanner = () => {
  const [coupons, setCoupons] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchCoupons = async () => {
      try {
        const response = await axios.get("/api/v1/catalog/coupons/");

        const data = response.data;

        const couponList = Array.isArray(data)
          ? data
          : data.results || data.coupons || [];

        setCoupons(couponList);
      } catch (error) {
        setCoupons([]);
      } finally {
        setLoading(false);
      }
    };

    fetchCoupons();
  }, []);

  if (loading) {
    return null;
  }

  return (
    <section className="bottom-banner">
      <div className="banners">
        {coupons.slice(0, 2).map((coupon, index) => (
          <div
            className={index === 0 ? "banner1" : "banner2"}
            key={coupon.id || coupon.code || index}
          >
            <div className={index === 0 ? "contents1" : "contents2"}>
              <h3>{coupon.name || coupon.title || "Special Offer"}</h3>

              <p>
                {coupon.description ||
                  "Enjoy exclusive savings on your order"}
              </p>

              <h3>
                {coupon.discount_percent
                  ? `${coupon.discount_percent}% OFF`
                  : coupon.discount_amount
                  ? `₹${coupon.discount_amount} OFF`
                  : coupon.code}
              </h3>

              <button>
                Shop Now <ArrowRight size={18} />
              </button>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
};

export default BottomBanner;