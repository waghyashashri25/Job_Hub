import React, { useState, useEffect } from "react";
import { paymentService } from "../services/apiService";
import "../styles/premium-modal.css";

const PremiumModal = ({ isOpen, onClose, onSuccess }) => {
  const [plan, setPlan] = useState("MONTHLY");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);

  // Dynamically load Razorpay SDK
  useEffect(() => {
    if (!window.Razorpay) {
      const script = document.createElement("script");
      script.src = "https://checkout.razorpay.com/v1/checkout.js";
      script.async = true;
      document.body.appendChild(script);
    }
  }, []);

  if (!isOpen) return null;

  const handleSubscribe = async (simulateDirect = false) => {
    setLoading(true);
    setError("");

    try {
      // 1. Create order on backend
      const response = await paymentService.createOrder(plan);
      const order = response.data;

      // Sandbox One-Click Instant Simulation
      if (simulateDirect || !window.Razorpay) {
        const verifyRes = await paymentService.verifyPayment({
          razorpayOrderId: order.orderId,
          razorpayPaymentId: "pay_test_" + Date.now(),
          razorpaySignature: "test_sig",
          plan: plan,
        });

        localStorage.setItem("isPremium", "true");
        localStorage.setItem("userPlan", verifyRes.data.plan);
        setSuccess(true);
        setTimeout(() => {
          if (onSuccess) onSuccess(verifyRes.data);
          onClose();
        }, 1800);
        return;
      }

      // 2. Open standard Razorpay Checkout Modal
      const options = {
        key: order.keyId,
        amount: order.amount,
        currency: order.currency || "INR",
        name: "JobHub AI Platform",
        description: order.description || "JobHub Pro Subscription",
        image: "/logo.png",
        order_id: order.orderId,
        prefill: {
          name: order.userName || "Candidate",
          email: order.userEmail || "",
          contact: order.userPhone || "9876543210",
        },
        theme: {
          color: "#4f46e5",
        },
        handler: async function (paymentResponse) {
          try {
            setLoading(true);
            const verifyRes = await paymentService.verifyPayment({
              razorpayOrderId: paymentResponse.razorpay_order_id || order.orderId,
              razorpayPaymentId: paymentResponse.razorpay_payment_id,
              razorpaySignature: paymentResponse.razorpay_signature || "test_sig",
              plan: plan,
            });

            localStorage.setItem("isPremium", "true");
            localStorage.setItem("userPlan", verifyRes.data.plan);
            setSuccess(true);
            setTimeout(() => {
              if (onSuccess) onSuccess(verifyRes.data);
              onClose();
            }, 1800);
          } catch (err) {
            setError(err.message || "Payment verification failed.");
          } finally {
            setLoading(false);
          }
        },
        modal: {
          ondismiss: function () {
            setLoading(false);
          },
        },
      };

      const razorpayInstance = new window.Razorpay(options);
      razorpayInstance.on("payment.failed", function (failResponse) {
        setError(failResponse.error.description || "Payment failed in Razorpay modal.");
        setLoading(false);
      });
      razorpayInstance.open();
    } catch (err) {
      console.error("Payment initiation error:", err);
      setError(err.response?.data?.message || err.message || "Failed to start payment.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="premium-modal-backdrop" onClick={onClose}>
      <div className="premium-modal-content" onClick={(e) => e.stopPropagation()}>
        <button className="premium-modal-close" onClick={onClose} aria-label="Close">
          &times;
        </button>

        {success ? (
          <div className="premium-success-state">
            <div className="premium-success-icon">🎉</div>
            <h2 className="premium-success-title">Welcome to JobHub Pro!</h2>
            <p className="premium-success-subtitle">
              Your account has been upgraded. Real-Time Global Job Aggregation and AI ATS Booster are now active!
            </p>
          </div>
        ) : (
          <>
            {/* Header */}
            <div className="premium-header">
              <span className="premium-badge-pill">👑 JOBHUB PRO MEMBERSHIP</span>
              <h2 className="premium-title">Supercharge Your Job Hunt</h2>
              <p className="premium-subtitle">
                Access exclusive live aggregations across 20+ global job boards, bypass gatekeepers, and unlock priority AI career tools.
              </p>
            </div>

            {error && <div className="premium-error-banner">{error}</div>}

            {/* Plan Selector */}
            <div className="premium-plans-grid">
              <div
                className={`premium-plan-card ${plan === "MONTHLY" ? "selected" : ""}`}
                onClick={() => setPlan("MONTHLY")}
              >
                <div className="plan-name">Monthly Pro</div>
                <div className="plan-price">
                  <span className="currency">₹</span>199
                  <span className="period">/month</span>
                </div>
                <div className="plan-hint">Billed monthly • Cancel anytime</div>
              </div>

              <div
                className={`premium-plan-card popular ${plan === "ANNUAL" ? "selected" : ""}`}
                onClick={() => setPlan("ANNUAL")}
              >
                <div className="popular-badge">⭐ BEST VALUE (SAVE 58%)</div>
                <div className="plan-name">Annual Pro</div>
                <div className="plan-price">
                  <span className="currency">₹</span>999
                  <span className="period">/year</span>
                </div>
                <div className="plan-hint">Just ₹83/month • 12 months full access</div>
              </div>
            </div>

            {/* Perks list */}
            <div className="premium-features-list">
              <div className="feature-item">
                <span className="feature-icon">⚡</span>
                <div className="feature-text">
                  <strong>Live Multi-Platform Aggregation</strong>
                  <span>Instant live search from LinkedIn, Indeed, Glassdoor & Adzuna feeds.</span>
                </div>
              </div>
              <div className="feature-item">
                <span className="feature-icon">🎯</span>
                <div className="feature-text">
                  <strong>AI ATS Resume Match Booster</strong>
                  <span>Unlimited deep resume audits and custom job-tailored suggestions.</span>
                </div>
              </div>
              <div className="feature-item">
                <span className="feature-icon">🚀</span>
                <div className="feature-text">
                  <strong>Direct Recruiter Reach</strong>
                  <span>Featured candidate badge with priority application review.</span>
                </div>
              </div>
              <div className="feature-item">
                <span className="feature-icon">🔔</span>
                <div className="feature-text">
                  <strong>Real-Time Smart Job Alerts</strong>
                  <span>Instant high-match job delivery to your verified email & dashboard.</span>
                </div>
              </div>
            </div>

            {/* Test Sandbox Security Notice */}
            <div className="premium-security-notice">
              🔒 <strong>Safe Sandbox Mode:</strong> Uses Razorpay Test Environment. 0% real money deducted. Zero privacy risk.
            </div>

            {/* Action Buttons */}
            <div className="premium-actions">
              <button
                className="btn-pay-primary"
                onClick={() => handleSubscribe(false)}
                disabled={loading}
              >
                {loading ? "Connecting to Razorpay..." : `Upgrade Now • Pay ${plan === "MONTHLY" ? "₹199" : "₹999"}`}
              </button>

              <button
                className="btn-pay-simulate"
                onClick={() => handleSubscribe(true)}
                disabled={loading}
                title="Instant test without opening checkout modal"
              >
                ⚡ Instant Test Sandbox Activation
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
};

export default PremiumModal;
