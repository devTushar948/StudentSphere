import { useState } from "react";
import { NavLink, useNavigate } from "react-router-dom";
import { rules, useFormValidation } from "../validation/formValidation";

function ForgotPasswordPage() {
  const navigate = useNavigate();
  const [submitError, setSubmitError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const validationRules = {
    email: [rules.required("Email is required"), rules.email()],
  };

  const {
    values,
    errors,
    handleChange,
    handleBlur,
    handleSubmit,
    getInputClass,
  } = useFormValidation({
    initialValues: {
      email: "",
    },
    validationRules,
    onSubmit: async (formValues) => {
      setSubmitError("");
      setIsSubmitting(true);

      try {
        const response = await fetch("/api/auth/forgot-password", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            email: formValues.email.trim().toLowerCase(),
          }),
        });

        const result = await response.json();
        console.log("Response status:", response.status);
        console.log("Response data:", result);

        if (!response.ok) {
          console.error("Error response received:", result.message);
          setSubmitError(result.message || "Failed to send OTP");
          return;
        }

        // Navigate to OTP verification page
        navigate("/verify-otp", {
          state: {
            email: formValues.email.trim().toLowerCase(),
          },
        });
      } catch (error) {
        console.error("Fetch error:", error);
        setSubmitError(error.message || "Failed to send OTP");
      } finally {
        setIsSubmitting(false);
      }
    },
  });

  return (
    <main className="forgot-layout">
      <section className="forgot-art-panel">
        <div className="forgot-art-inner">
          <img
            src="https://images.unsplash.com/photo-1529156069898-49953e39b3ac?auto=format&fit=crop&w=900&q=80"
            alt="Students collaborating"
            className="forgot-art-image"
          />
          <h1 className="forgot-art-title">Unlock Your Academic Potential</h1>
          <p className="forgot-art-subtitle">
            Join thousands of students redesigning the future of academic
            collaboration and peer-to-peer learning.
          </p>
          <p className="forgot-art-footnote mb-0">Student Sphere Platform</p>
        </div>
      </section>

      <section className="forgot-form-panel">
        <div className="forgot-form-wrap">
          <p className="forgot-brand mb-2">
            <span className="student-brand-icon">✦</span> Student Sphere
          </p>
          <h2 className="forgot-title">Forgot Password</h2>
          <p className="forgot-subtitle">
            Enter your email to receive a one-time password (OTP) for verification.
          </p>

          {submitError && (
            <div className="alert alert-danger mb-3" role="alert">
              <strong>Error:</strong> {submitError}
            </div>
          )}

          <form className="d-grid gap-3" onSubmit={handleSubmit} noValidate>
            <div>
              <label className="form-label login-label">Email Address</label>
              <input
                type="email"
                name="email"
                className={getInputClass("email", "form-control login-input")}
                placeholder="name@university.edu"
                value={values.email}
                onChange={handleChange}
                onBlur={handleBlur}
              />
              {errors.email && (
                <div className="invalid-feedback d-block small text-danger">
                  {errors.email}
                </div>
              )}
            </div>

            <button 
              type="submit" 
              className="btn login-submit-btn" 
              disabled={isSubmitting}
            >
              {isSubmitting ? "Sending OTP..." : "Send OTP"}
            </button>
          </form>

          <button
            type="button"
            className="btn btn-link text-decoration-none fw-semibold forgot-back-btn"
            onClick={() => navigate("/login")}
          >
            ← Back to Sign In
          </button>

          <p className="small text-secondary mt-4 mb-0 text-center">
            We'll send a 6-digit code to your email for secure password reset.
          </p>
        </div>
      </section>
    </main>
  );
}

export default ForgotPasswordPage;
