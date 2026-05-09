import { useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { rules, useFormValidation } from "../validation/formValidation";

function ResetPasswordPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const { tempToken, email } = location.state || {};
  const [submitMessage, setSubmitMessage] = useState("");
  const [submitError, setSubmitError] = useState("");

  const validationRules = {
    newPassword: [
      rules.required("New password is required"),
      rules.strongPassword(),
    ],
    confirmPassword: [
      rules.required("Please confirm your new password"),
      rules.matchField("newPassword", "Passwords do not match"),
    ],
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
      newPassword: "",
      confirmPassword: "",
    },
    validationRules,
    onSubmit: async (formValues) => {
      setSubmitMessage("");
      setSubmitError("");
      
      if (!tempToken || !email) {
        setSubmitError("Session expired. Please verify OTP again.");
        setTimeout(() => navigate("/forgot-password"), 2000);
        return;
      }

      try {
        const response = await fetch("/api/auth/reset-password", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            tempToken,
            email,
            password: formValues.newPassword,
          }),
        });

        if (!response.ok) {
          const contentType = response.headers.get("content-type");
          let errorMessage = "Failed to reset password";

          if (contentType && contentType.includes("application/json")) {
            try {
              const data = await response.json();
              errorMessage = data.message || errorMessage;
            } catch {
              errorMessage = `Failed with status ${response.status}`;
            }
          } else {
            errorMessage = `Failed with status ${response.status}`;
          }

          setSubmitError(errorMessage);
          return;
        }

        setSubmitMessage(
          "Password reset successfully! Redirecting to login...",
        );

        setTimeout(() => {
          navigate("/login", { replace: true });
        }, 2000);
      } catch (error) {
        console.error("Reset password error:", error);
        setSubmitError(
          error.message || "Failed to reset password. Please try again.",
        );
      }
    },
  });

  const hasMinLength = values.newPassword.length >= 8;
  const hasUppercase = /[A-Z]/.test(values.newPassword);
  const hasLowercase = /[a-z]/.test(values.newPassword);
  const hasNumber = /\d/.test(values.newPassword);
  const hasSpecial = /[^A-Za-z0-9]/.test(values.newPassword);

  const checklist = [
    { label: "8+ characters", ok: hasMinLength },
    { label: "Uppercase letter", ok: hasUppercase },
    { label: "Lowercase letter", ok: hasLowercase },
    { label: "One number", ok: hasNumber },
    { label: "Special character", ok: hasSpecial },
  ];

  if (!tempToken || !email) {
    return (
      <main className="forgot-layout">
        <section className="forgot-form-panel">
          <div className="forgot-form-wrap">
            <p className="text-danger mb-4">
              Session expired or invalid. Please start the password reset process again.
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
      </main>
    );
  }

  return (
    <main className="forgot-layout">
      <section className="forgot-art-panel">
        <div className="forgot-art-inner">
          <img
            src="https://images.unsplash.com/photo-1515879218367-8466d910aaa4?auto=format&fit=crop&w=900&q=80"
            alt="Cyber security illustration"
            className="forgot-art-image"
          />
          <h1 className="forgot-art-title">Secure Your Account</h1>
          <p className="forgot-art-subtitle">
            Create a strong password to keep your academic data safe and
            private. Join thousands of students securing their future.
          </p>
        </div>
      </section>

      <section className="forgot-form-panel">
        <div className="forgot-form-wrap">
          <p className="forgot-brand mb-2">
            <span className="student-brand-icon">✦</span> Student Sphere
          </p>

          <h2 className="forgot-title">Reset Password</h2>
          <p className="forgot-subtitle">
            Please enter your new security credentials below
          </p>

          <form className="d-grid gap-3" onSubmit={handleSubmit} noValidate>
            {submitMessage && (
              <div className="alert alert-success mb-0">{submitMessage}</div>
            )}
            {submitError && (
              <div className="alert alert-danger mb-0">{submitError}</div>
            )}

            <div>
              <label className="form-label login-label">New Password</label>
              <input
                type="password"
                name="newPassword"
                className={getInputClass(
                  "newPassword",
                  "form-control login-input",
                )}
                placeholder="Enter your new password"
                value={values.newPassword}
                onChange={handleChange}
                onBlur={handleBlur}
              />
              {errors.newPassword && (
                <div className="invalid-feedback d-block small text-danger">
                  {errors.newPassword}
                </div>
              )}
            </div>

            <div>
              <label className="form-label login-label">
                Confirm New Password
              </label>
              <input
                type="password"
                name="confirmPassword"
                className={getInputClass(
                  "confirmPassword",
                  "form-control login-input",
                )}
                placeholder="Re-enter your new password"
                value={values.confirmPassword}
                onChange={handleChange}
                onBlur={handleBlur}
              />
              {errors.confirmPassword && (
                <div className="invalid-feedback d-block small text-danger">
                  {errors.confirmPassword}
                </div>
              )}
            </div>

            <div className="reset-checklist-box">
              <p className="mb-2 fw-bold reset-checklist-title">
                Security Checklist
              </p>
              <div className="row g-2">
                {checklist.map((item) => (
                  <div className="col-6" key={item.label}>
                    <p
                      className={`mb-0 reset-check-item ${item.ok ? "ok" : ""}`}
                    >
                      ○ {item.label}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            <button type="submit" className="btn login-submit-btn">
              Reset Password
            </button>
          </form>

          <button
            type="button"
            className="btn btn-link text-decoration-none fw-semibold forgot-back-btn"
            onClick={() => navigate("/forgot-password")}
          >
            ← Back to Forgot Password
          </button>
        </div>
      </section>
    </main>
  );
}

export default ResetPasswordPage;
