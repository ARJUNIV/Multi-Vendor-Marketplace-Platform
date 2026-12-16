import React, { useState } from "react";
import "./Commission.css";

const Commission = () => {
  const [commissionType, setCommissionType] = useState("percentage");
  const [commissionRate, setCommissionRate] = useState(12);
  const [minimumPayout, setMinimumPayout] = useState(1000);
  const [saved, setSaved] = useState(false);

  const sampleOrder = 2500;

  const platformFee =
    commissionType === "percentage"
      ? (sampleOrder * commissionRate) / 100
      : Math.min(sampleOrder, commissionRate);

  const vendorPayout = sampleOrder - platformFee;

  const handleSave = (e) => {
    e.preventDefault();
    setSaved(true);

    setTimeout(() => {
      setSaved(false);
    }, 2500);
  };

  return (
    <div className="commission-page">
      <div className="commission-header">
        <div>
          <h2>Commission</h2>
          <p>Configure marketplace commission rate and preview payouts</p>
        </div>
      </div>

      <form className="commission-card" onSubmit={handleSave}>
        <div className="commission-grid">
          <div className="commission-controls">
            <div className="form-group">
              <label>Commission Type</label>

              <select
                value={commissionType}
                onChange={(e) => setCommissionType(e.target.value)}
              >
                <option value="percentage">Percentage (%)</option>
                <option value="flat">Flat Fee (₹)</option>
              </select>
            </div>

            <div className="form-group">
              <label>
                {commissionType === "percentage"
                  ? "Commission Rate (%)"
                  : "Flat Fee (₹)"}
              </label>

              <input
                type="number"
                min="0"
                max={commissionType === "percentage" ? 100 : undefined}
                value={commissionRate}
                onChange={(e) => setCommissionRate(Number(e.target.value))}
              />
            </div>

            <div className="form-group">
              <label>Minimum Payout (₹)</label>

              <input
                type="number"
                min="0"
                value={minimumPayout}
                onChange={(e) => setMinimumPayout(Number(e.target.value))}
              />
            </div>
          </div>

          <div className="commission-preview-wrapper">
            <div className="preview-box">
              <h3>Payout Preview</h3>

              <div className="preview-row">
                <span>Sample Order</span>
                <span>₹{sampleOrder.toLocaleString("en-IN")}</span>
              </div>

              <div className="preview-row">
                <span>Platform Fee</span>
                <span>-₹{platformFee.toLocaleString("en-IN")}</span>
              </div>

              <div className="preview-total">
                <span>Vendor Payout</span>
                <span>₹{vendorPayout.toLocaleString("en-IN")}</span>
              </div>
            </div>
          </div>
        </div>

        <div className="commission-footer">
          {saved && (
            <span className="save">
              ✓ Settings Saved
            </span>
          )}

          <button type="submit" className="btn-save">
            Save Commission
          </button>
        </div>
      </form>
    </div>
  );
};

export default Commission;