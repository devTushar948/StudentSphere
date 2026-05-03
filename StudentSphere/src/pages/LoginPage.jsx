import { useState } from "react";
import { NavLink } from "react-router-dom";
import { useLocation, useNavigate } from "react-router-dom";
import { markUserLoggedIn } from "../utils/auth";
import { rules, useFormValidation } from "../validation/formValidation";

function LoginPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const [submitError, setSubmitError] = useState("");
  const loginNotice = location.state?.message;

  const validationRules = {
    email: [rules.required("Email is required"), rules.email()],
    password: [rules.required("Password is required"), rules.minLength(3)],
    rememberMe: [],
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
      password: "",
      rememberMe: false,
    },
    validationRules,
    onSubmit: async (formValues) => {
      setSubmitError("");
      try {
        const loginData = {
          email: formValues.email.trim().toLowerCase(),
          password: formValues.password,
        };

        // Try student login first
        let response = await fetch("/api/students/login", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(loginData),
        });

        let data = await response.json();

        // If student login fails, try mentor login
        if (!response.ok) {
          response = await fetch("/api/mentors/login", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(loginData),
          });

          data = await response.json();
        }

        // If mentor login fails, try admin login
        if (!response.ok) {
          response = await fetch("/api/admins/login", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(loginData),
          });

          data = await response.json();
        }

        if (!response.ok) {
          setSubmitError(data.message || "Invalid email or password");
          return;
        }

        setSubmitError("");
        
        // Store token and user role
        if (data.token) {
          localStorage.setItem("token", data.token);
          if (data.student) {
            localStorage.setItem("userRole", "student");
            localStorage.setItem("userId", data.student.id);
            markUserLoggedIn("student");
          } else if (data.mentor) {
            localStorage.setItem("userRole", "mentor");
            localStorage.setItem("userId", data.mentor.id);
            markUserLoggedIn("mentor");
          } else if (data.admin) {
            localStorage.setItem("userRole", "admin");
            localStorage.setItem("userId", data.admin.id);
            markUserLoggedIn("admin");
          }
        }

        // Determine redirect destination
        let destination = location.state?.from;

        if (data.mentor) {
          localStorage.setItem("userRole", "mentor");
          localStorage.setItem("userId", data.mentor.id);
          markUserLoggedIn("mentor");
          destination = destination || "/mentor/me";
        } else if (data.student) {
          localStorage.setItem("userRole", "student");
          localStorage.setItem("userId", data.student.id);
          markUserLoggedIn("student");
          destination = destination || "/profile";
        } else if (data.admin) {
          localStorage.setItem("userRole", "admin");
          localStorage.setItem("userId", data.admin.id);
          markUserLoggedIn("admin");
          destination = destination || "/admin/dashboard";
        }

        navigate(destination, { replace: true });
      } catch (error) {
        setSubmitError(error.message || "Failed to login. Please try again.");
        console.error("Login error:", error);
      }
    },
  });

  return (
    <main className="login-layout">
      <section className="login-art-panel">
        <div className="login-art-inner">
          <img
            src="https://images.unsplash.com/photo-1531482615713-2afd69097998?auto=format&fit=crop&w=920&q=80"
            alt="Student learning illustration"
            className="login-art-image"
          />
          <h1 className="login-art-title">Unlock Your Potential</h1>
          <p className="login-art-subtitle">
            Join thousands of students managing their academic journey with ease
            and precision.
          </p>
        </div>
      </section>

      <section className="login-form-panel">
        <div className="login-form-wrap">
          <p className="login-brand mb-2">
            <span className="student-brand-icon">✦</span> Student Sphere
          </p>
          <h2 className="login-title">Welcome back</h2>
          <p className="login-subtitle">
            Enter your credentials to access your student dashboard
          </p>

          {loginNotice && (
            <p className="small text-primary mb-3">{loginNotice}</p>
          )}

          <form className="d-grid gap-3" onSubmit={handleSubmit} noValidate>
            <div>
              <label className="form-label login-label">Email Address</label>
              <input
                type="email"
                name="email"
                className={getInputClass("email", "form-control login-input")}
                placeholder="student@university.edu"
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

            <div>
              <label className="form-label login-label">Password</label>
              <input
                type="password"
                name="password"
                className={getInputClass(
                  "password",
                  "form-control login-input",
                )}
                placeholder="••••••••"
                value={values.password}
                onChange={handleChange}
                onBlur={handleBlur}
              />
              {errors.password && (
                <div className="invalid-feedback d-block small text-danger">
                  {errors.password}
                </div>
              )}
            </div>

            <div className="d-flex justify-content-between align-items-center login-meta-row">
              <label className="d-flex align-items-center gap-2 small text-secondary">
                <input
                  type="checkbox"
                  name="rememberMe"
                  className="form-check-input m-0"
                  checked={values.rememberMe}
                  onChange={handleChange}
                />
                Remember me
              </label>
              <NavLink
                to="/forgot-password"
                className="btn btn-link p-0 small text-decoration-none fw-semibold"
              >
                Forgot Password?
              </NavLink>
            </div>

            {submitError && (
              <p className="small text-danger mb-0">{submitError}</p>
            )}

            <button type="submit" className="btn login-submit-btn">
              Sign In →
            </button>

            <p className="login-divider mb-0">Or continue with</p>

            <div className="row g-2">
              <div className="col-6">
                <button type="button" className="btn login-social-btn w-100">
                  Google
                </button>
              </div>
              <div className="col-6">
                <button type="button" className="btn login-social-btn w-100">
                  Apple
                </button>
              </div>
            </div>
          </form>

          <div className="small text-secondary mt-4 mb-2">
            <p className="mb-0">
              Use the email and password you registered with to login.
            </p>
          </div>

          <p className="login-create-account mb-0">
            Don't have an account?{" "}
            <NavLink
              to="/register"
              className="fw-semibold text-decoration-none"
            >
              Create Account
            </NavLink>
          </p>
        </div>
      </section>
    </main>
  );
}

export default LoginPage;
