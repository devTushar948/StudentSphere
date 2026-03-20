import { useState } from "react";
import { NavLink, useNavigate } from "react-router-dom";
import { rules, useFormValidation } from "../validation/formValidation";

function ForgotPasswordPage() {
  const navigate = useNavigate();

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
    onSubmit: (formValues) => {
      const normalizedEmail = formValues.email.trim().toLowerCase();
      const adminEmails = ["admin@gamil.com", "admin@studentsphere.com"];
      const resetPath = adminEmails.includes(normalizedEmail)
        ? "/admin/reset-password"
        : "/reset-password";

      navigate("/forgot-password/check-email", {
        state: {
          email: normalizedEmail,
          resetPath,
        },
      });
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
            Enter your student email to receive a secure password reset link.
          </p>

          <form className="d-grid gap-3" onSubmit={handleSubmit} noValidate>
            <div>
              <label className="form-label login-label">Student Email</label>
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

            <button type="submit" className="btn login-submit-btn">
              Send Reset Link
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
            Need help?{" "}
            <NavLink to="/login" className="text-decoration-none">
              Contact academic support
            </NavLink>
          </p>
        </div>
      </section>
    </main>
  );
}

export default ForgotPasswordPage;
