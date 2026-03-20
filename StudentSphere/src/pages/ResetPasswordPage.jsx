import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { rules, useFormValidation } from "../validation/formValidation";

function ResetPasswordPage() {
  const navigate = useNavigate();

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
    onSubmit: (formValues) => {
      window.alert(
        "Password reset successfully. Please sign in with your new password.",
      );
      navigate("/login", { replace: true });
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

            {errors.newPassword && (
              <div className="invalid-feedback d-block small text-danger">
                {errors.newPassword}
              </div>
            )}

            <button type="submit" className="btn login-submit-btn">
              Reset Password
            </button>
          </form>

          <button
            type="button"
            className="btn btn-link text-decoration-none fw-semibold forgot-back-btn"
            onClick={() => navigate("/login")}
          >
            ← Back to Sign In
          </button>
        </div>
      </section>
    </main>
  );
}

export default ResetPasswordPage;
