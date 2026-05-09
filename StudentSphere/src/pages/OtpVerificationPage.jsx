import { useState, useRef, useEffect } from "react";
import { useNavigate, useLocation } from "react-router-dom";

function OtpVerificationPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const email = location.state?.email || "";
  const [otp, setOtp] = useState(["", "", "", "", "", ""]);
  const [submitError, setSubmitError] = useState("");
  const [submitSuccess, setSubmitSuccess] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isResending, setIsResending] = useState(false);
  const [resendTimer, setResendTimer] = useState(0);
  const [tempToken, setTempToken] = useState("");
  const otpRefs = useRef([]);

  useEffect(() => {
    // Auto-focus first input
    if (otpRefs.current[0]) {
      otpRefs.current[0].focus();
    }
  }, []);

  useEffect(() => {
    let interval;
    if (resendTimer > 0) {
      interval = setInterval(() => {
        setResendTimer((prev) => prev - 1);
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [resendTimer]);

  const handleOtpChange = (index, value) => {
    // Only allow numbers
    const numValue = value.replace(/[^0-9]/g, "");
    
    if (numValue.length > 1) {
      // If pasted multiple digits, distribute them
      const digits = numValue.split("");
      const newOtp = [...otp];
      for (let i = index; i < Math.min(index + digits.length, 6); i++) {
        newOtp[i] = digits[i - index];
      }
      setOtp(newOtp);
      // Focus on next empty or last field
      const nextIndex = Math.min(index + digits.length, 5);
      if (otpRefs.current[nextIndex]) {
        otpRefs.current[nextIndex].focus();
      }
    } else {
      const newOtp = [...otp];
      newOtp[index] = numValue;
      setOtp(newOtp);

      // Auto-move to next field
      if (numValue !== "" && index < 5) {
        otpRefs.current[index + 1].focus();
      }
    }
  };

  const handleKeyDown = (index, e) => {
    if (e.key === "Backspace") {
      if (otp[index] === "" && index > 0) {
        otpRefs.current[index - 1].focus();
      } else {
        const newOtp = [...otp];
        newOtp[index] = "";
        setOtp(newOtp);
      }
    } else if (e.key === "ArrowLeft" && index > 0) {
      otpRefs.current[index - 1].focus();
    } else if (e.key === "ArrowRight" && index < 5) {
      otpRefs.current[index + 1].focus();
    }
  };

  const handleVerifyOtp = async (e) => {
    e.preventDefault();
    setSubmitError("");
    setSubmitSuccess("");

    const otpValue = otp.join("");
    if (otpValue.length !== 6) {
      setSubmitError("Please enter all 6 digits");
      return;
    }

    setIsSubmitting(true);

    try {
      const response = await fetch("/api/auth/verify-otp", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          email: email,
          otp: otpValue,
        }),
      });

      const result = await response.json();

      if (!response.ok) {
        setSubmitError(
          result.message ||
          `Failed to verify OTP. ${result.remainingAttempts ? `Attempts remaining: ${result.remainingAttempts}` : ""}`
        );
        return;
      }

      setSubmitSuccess("OTP verified successfully! Redirecting...");
      setTempToken(result.tempToken);

      setTimeout(() => {
        navigate("/reset-password", {
          state: {
            tempToken: result.tempToken,
            email: result.email,
            role: result.role,
          },
        });
      }, 1500);
    } catch (error) {
      setSubmitError(error.message || "Failed to verify OTP");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleResendOtp = async () => {
    setSubmitError("");
    setIsResending(true);

    try {
      const response = await fetch("/api/auth/forgot-password", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ email }),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Failed to resend OTP");
      }

      setSubmitSuccess("New OTP sent successfully!");
      setOtp(["", "", "", "", "", ""]);
      setResendTimer(30);
      
      // Focus back to first input
      if (otpRefs.current[0]) {
        setTimeout(() => otpRefs.current[0].focus(), 500);
      }
    } catch (error) {
      setSubmitError(error.message || "Failed to resend OTP");
    } finally {
      setIsResending(false);
    }
  };

  if (!email) {
    return (
      <div className="forgot-layout">
        <section className="forgot-form-panel">
          <div className="forgot-form-wrap">
            <p className="text-danger mb-4">
              Please request a password reset first
            </p>
            <button
              type="button"
              className="btn login-submit-btn"
              onClick={() => navigate("/forgot-password")}
            >
              ← Back to Forgot Password
            </button>
          </div>
        </section>
      </div>
    );
  }

  return (
    <main className="forgot-layout">
      <section className="forgot-art-panel">
        <div className="forgot-art-inner">
          <img
            src="https://picsum.photos/900/800?random=1"
            alt="Student learning through laptop"
            className="forgot-art-image"
          />
          <h1 className="forgot-art-title">Verify Your Identity</h1>
          <p className="forgot-art-subtitle">
            For your security, we sent a one-time password (OTP) to your email.
            Enter it below to proceed with password reset.
          </p>
          <p className="forgot-art-footnote mb-0">Student Sphere Platform</p>
        </div>
      </section>

      <section className="forgot-form-panel">
        <div className="forgot-form-wrap">
          <p className="forgot-brand mb-2">
            <span className="student-brand-icon">✦</span> Student Sphere
          </p>
          <h2 className="forgot-title">Enter OTP</h2>
          <p className="forgot-subtitle">
            We sent a 6-digit code to <strong>{email}</strong>
          </p>

          {submitError && (
            <div className="alert alert-danger mb-3">{submitError}</div>
          )}
          {submitSuccess && (
            <div className="alert alert-success mb-3">{submitSuccess}</div>
          )}

          <form className="d-grid gap-3" onSubmit={handleVerifyOtp} noValidate>
            {/* OTP Input Fields */}
            <div>
              <label className="form-label login-label mb-3">
                One-Time Password (OTP)
              </label>
              <div className="d-flex gap-2 justify-content-center otp-input-container">
                {otp.map((digit, index) => (
                  <input
                    key={index}
                    ref={(el) => (otpRefs.current[index] = el)}
                    type="text"
                    inputMode="numeric"
                    maxLength="1"
                    value={digit}
                    onChange={(e) => handleOtpChange(index, e.target.value)}
                    onKeyDown={(e) => handleKeyDown(index, e)}
                    className="otp-input"
                    placeholder="0"
                    style={{
                      width: "45px",
                      height: "50px",
                      fontSize: "24px",
                      fontWeight: "bold",
                      textAlign: "center",
                      border: "2px solid #e0e0e0",
                      borderRadius: "8px",
                      backgroundColor: digit ? "#f0f0f0" : "white",
                      transition: "all 0.2s ease",
                      cursor: "text",
                    }}
                  />
                ))}
              </div>
              <p className="small text-secondary mt-2">
                Enter the 6-digit code sent to your email
              </p>
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              className="btn login-submit-btn"
              disabled={isSubmitting || otp.join("").length !== 6}
            >
              {isSubmitting ? "Verifying..." : "Verify OTP"}
            </button>
          </form>

          {/* Resend OTP */}
          <div className="mt-4 text-center">
            <p className="small text-secondary mb-3">Didn't receive the OTP?</p>
            <button
              type="button"
              className="btn btn-outline-secondary w-100"
              onClick={handleResendOtp}
              disabled={isResending || resendTimer > 0}
            >
              {resendTimer > 0
                ? `Resend in ${resendTimer}s`
                : isResending
                  ? "Sending..."
                  : "Resend OTP"}
            </button>
          </div>

          {/* Back Button */}
          <button
            type="button"
            className="btn btn-link text-decoration-none fw-semibold forgot-back-btn mt-4"
            onClick={() => navigate("/forgot-password")}
          >
            ← Back to Forgot Password
          </button>

          {/* Info Box */}
          <div
            className="alert alert-info mt-4 mb-0"
            style={{ fontSize: "0.85rem" }}
          >
            <strong>🔒 Security Tips:</strong>
            <ul className="mb-0 mt-2" style={{ paddingLeft: "1.5rem" }}>
              <li>OTP is valid for 10 minutes</li>
              <li>You have 5 attempts to enter the correct OTP</li>
              <li>Never share your OTP with anyone</li>
            </ul>
          </div>
        </div>
      </section>
    </main>
  );
}

export default OtpVerificationPage;
