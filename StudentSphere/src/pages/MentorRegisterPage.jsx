import { useState } from "react";
import { NavLink, useNavigate } from "react-router-dom";
import { rules, useFormValidation } from "../validation/formValidation";

function MentorRegisterPage() {
  const navigate = useNavigate();
  const [submitMessage, setSubmitMessage] = useState("");
  const [submitError, setSubmitError] = useState("");

  // Only mentor validation rules
  const validationRules = {
    fullName: [
      rules.required("Full name is required"),
      rules.alphabetic(),
      rules.minLength(3, "Name must be at least 3 characters"),
      rules.maxLength(50, "Name must not exceed 50 characters"),
    ],
    email: [rules.required("Email is required"), rules.email()],
    password: [rules.required("Password is required"), rules.strongPassword()],
    confirmPassword: [
      rules.required("Please confirm your password"),
      rules.matchField("password", "Passwords do not match"),
    ],
    phoneNumber: [
      rules.required("Phone number is required"),
      rules.numeric(),
      rules.minLength(10, "Phone number must be at least 10 digits"),
      rules.maxLength(15, "Phone number must not exceed 15 digits"),
    ],
    primaryExpertise: [
      rules.required("Primary expertise is required"),
      rules.minLength(3),
      rules.maxLength(100),
    ],
    yearsOfExperience: [rules.required("Please select years of experience")],
    currentOrganization: [
      rules.required("Current organization is required"),
      rules.minLength(3),
      rules.maxLength(100),
    ],
    profileImage: [
      rules.required("Profile image is required"),
      rules.fileTypes(
        ["image/jpeg", "image/png"],
        "Only JPG and PNG are allowed",
      ),
      rules.fileSize(5, "Image must be smaller than 5MB"),
    ],
    acceptTerms: [
      rules.required("You must accept Terms of Service and Privacy Policy"),
    ],
  };

  const {
    values,
    errors,
    handleChange,
    handleBlur,
    handleSubmit,
    getInputClass,
    resetForm,
  } = useFormValidation({
    initialValues: {
      fullName: "",
      email: "",
      password: "",
      confirmPassword: "",
      phoneNumber: "",
      primaryExpertise: "",
      yearsOfExperience: "3+ years",
      currentOrganization: "",
      profileImage: null,
      acceptTerms: false,
    },
    validationRules,
    onSubmit: async (formValues) => {
      setSubmitMessage("");
      setSubmitError("");
      try {
        const formData = new FormData();
        formData.append("name", formValues.fullName);
        formData.append("email", formValues.email);
        formData.append("password", formValues.password);
        formData.append("phone_no", formValues.phoneNumber);
        formData.append("primary_expertise", formValues.primaryExpertise);

        const experienceMap = {
          "1-2 years": 2,
          "3+ years": 3,
          "5+ years": 5,
          "10+ years": 10,
        };
        formData.append(
          "years_of_experience",
          experienceMap[formValues.yearsOfExperience],
        );
        formData.append("current_organization", formValues.currentOrganization);

        if (formValues.profileImage) {
          formData.append("profile_pic", formValues.profileImage);
        }

        const response = await fetch("/api/mentors/register", {
          method: "POST",
          body: formData,
        });

        // Check if response is ok before parsing JSON
        if (!response.ok) {
          const contentType = response.headers.get("content-type");
          let errorMessage = "Registration failed";

          if (contentType && contentType.includes("application/json")) {
            try {
              const data = await response.json();
              errorMessage = data.message || errorMessage;
              console.error("Backend registration error:", {
                status: response.status,
                message: data.message,
                errors: data.errors,
                fullResponse: data,
              });
            } catch {
              errorMessage = `Registration failed with status ${response.status}`;
              console.error("Failed to parse error response:", response.status);
            }
          } else {
            errorMessage = `Registration failed with status ${response.status}`;
            console.error("Non-JSON error response:", response.status);
          }

          setSubmitError(errorMessage);
          return;
        }

        const data = await response.json();

        setSubmitMessage(
          "Account created successfully! Redirecting to login...",
        );

        if (data.token) {
          localStorage.setItem("token", data.token);
          localStorage.setItem("userRole", "mentor");
        }

        setTimeout(() => {
          resetForm();
          navigate("/login");
        }, 2000);
      } catch (error) {
        console.error("Registration error caught:", {
          message: error.message,
          stack: error.stack,
          error: error,
        });
        setSubmitError(
          error.message || "Failed to create account. Please try again.",
        );
      }
    },
  });

  return (
    <main className="register-layout">
      <section className="register-art-panel">
        <div className="register-overlay"></div>
        <div className="register-art-content">
          <div className="register-badge">✦</div>
          <h1 className="register-art-title">Join Student Sphere</h1>
          <p className="register-art-subtitle">
            Share your knowledge, mentor students, and build your professional
            network. Your expertise matters here.
          </p>

          <div className="row g-2 register-stats mt-2">
            <div className="col-4">
              <div className="register-stat-box">
                <p className="register-stat-value mb-0">50k+</p>
                <p className="register-stat-label mb-0">Students</p>
              </div>
            </div>
            <div className="col-4">
              <div className="register-stat-box">
                <p className="register-stat-value mb-0">1.2k</p>
                <p className="register-stat-label mb-0">Mentors</p>
              </div>
            </div>
            <div className="col-4">
              <div className="register-stat-box">
                <p className="register-stat-value mb-0">4.9</p>
                <p className="register-stat-label mb-0">Rating</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="register-form-panel">
        <div className="register-form-wrap">
          <h2 className="register-title">Mentor Registration</h2>
          <p className="register-subtitle">
            Join our community of mentors and guide the next generation of
            learners.
          </p>

          <div className="register-role-switch mb-3">
            <NavLink to="/register-student" className="btn register-role-btn">
              Student
            </NavLink>
            <button
              type="button"
              className="btn register-role-btn active"
              disabled
            >
              Mentor
            </button>
          </div>

          <form className="row g-3" onSubmit={handleSubmit} noValidate>
            {submitMessage && (
              <div className="col-12">
                <div className="alert alert-success mb-0">{submitMessage}</div>
              </div>
            )}
            {submitError && (
              <div className="col-12">
                <div className="alert alert-danger mb-0">{submitError}</div>
              </div>
            )}

            <div className="col-12">
              <label className="form-label register-label">Full Name</label>
              <input
                type="text"
                name="fullName"
                className={getInputClass(
                  "fullName",
                  "form-control register-input",
                )}
                placeholder="Jane Smith"
                value={values.fullName}
                onChange={handleChange}
                onBlur={handleBlur}
              />
              {errors.fullName && (
                <div className="invalid-feedback d-block small">
                  {errors.fullName}
                </div>
              )}
            </div>

            <div className="col-12">
              <label className="form-label register-label">Email Address</label>
              <input
                type="email"
                name="email"
                className={getInputClass(
                  "email",
                  "form-control register-input",
                )}
                placeholder="jane@example.com"
                value={values.email}
                onChange={handleChange}
                onBlur={handleBlur}
              />
              {errors.email && (
                <div className="invalid-feedback d-block small">
                  {errors.email}
                </div>
              )}
            </div>

            <div className="col-12 col-md-6">
              <label className="form-label register-label">Password</label>
              <input
                type="password"
                name="password"
                className={getInputClass(
                  "password",
                  "form-control register-input",
                )}
                placeholder="••••••••"
                value={values.password}
                onChange={handleChange}
                onBlur={handleBlur}
              />
              {errors.password && (
                <div className="invalid-feedback d-block small">
                  {errors.password}
                </div>
              )}
            </div>

            <div className="col-12 col-md-6">
              <label className="form-label register-label">
                Confirm Password
              </label>
              <input
                type="password"
                name="confirmPassword"
                className={getInputClass(
                  "confirmPassword",
                  "form-control register-input",
                )}
                placeholder="••••••••"
                value={values.confirmPassword}
                onChange={handleChange}
                onBlur={handleBlur}
              />
              {errors.confirmPassword && (
                <div className="invalid-feedback d-block small">
                  {errors.confirmPassword}
                </div>
              )}
            </div>

            <div className="col-12">
              <label className="form-label register-label">Phone Number</label>
              <input
                type="tel"
                name="phoneNumber"
                className={getInputClass(
                  "phoneNumber",
                  "form-control register-input",
                )}
                placeholder="+1 (555) 000-0000"
                value={values.phoneNumber}
                onChange={handleChange}
                onBlur={handleBlur}
              />
              {errors.phoneNumber && (
                <div className="invalid-feedback d-block small">
                  {errors.phoneNumber}
                </div>
              )}
            </div>

            <div className="col-12 col-md-6">
              <label className="form-label register-label">
                Primary Expertise
              </label>
              <input
                type="text"
                name="primaryExpertise"
                className={getInputClass(
                  "primaryExpertise",
                  "form-control register-input",
                )}
                placeholder="Machine Learning"
                value={values.primaryExpertise}
                onChange={handleChange}
                onBlur={handleBlur}
              />
              {errors.primaryExpertise && (
                <div className="invalid-feedback d-block small">
                  {errors.primaryExpertise}
                </div>
              )}
            </div>

            <div className="col-12 col-md-6">
              <label className="form-label register-label">
                Years of Experience
              </label>
              <select
                name="yearsOfExperience"
                className={getInputClass(
                  "yearsOfExperience",
                  "form-select register-input",
                )}
                value={values.yearsOfExperience}
                onChange={handleChange}
                onBlur={handleBlur}
              >
                <option>1-2 years</option>
                <option>3+ years</option>
                <option>5+ years</option>
                <option>10+ years</option>
              </select>
              {errors.yearsOfExperience && (
                <div className="invalid-feedback d-block small">
                  {errors.yearsOfExperience}
                </div>
              )}
            </div>

            <div className="col-12">
              <label className="form-label register-label">
                Current Organization
              </label>
              <input
                type="text"
                name="currentOrganization"
                className={getInputClass(
                  "currentOrganization",
                  "form-control register-input",
                )}
                placeholder="Tech Company or University"
                value={values.currentOrganization}
                onChange={handleChange}
                onBlur={handleBlur}
              />
              {errors.currentOrganization && (
                <div className="invalid-feedback d-block small">
                  {errors.currentOrganization}
                </div>
              )}
            </div>

            <div className="col-12">
              <label className="form-label register-label">
                Upload Profile Image
              </label>
              <button
                type="button"
                className={`btn register-upload-box w-100 ${errors.profileImage ? "border-danger" : ""}`}
                onClick={() =>
                  document.getElementById("profileImageInput").click()
                }
              >
                {values.profileImage
                  ? values.profileImage.name
                  : "Drag & drop or browse"}
                <small>JPG, PNG up to 5MB</small>
              </button>
              <input
                id="profileImageInput"
                type="file"
                name="profileImage"
                style={{ display: "none" }}
                accept="image/jpeg,image/png"
                onChange={handleChange}
                onBlur={handleBlur}
              />
              {errors.profileImage && (
                <div className="invalid-feedback d-block small">
                  {errors.profileImage}
                </div>
              )}
            </div>

            <div className="col-12">
              <label className="d-flex gap-2 align-items-start register-terms">
                <input
                  type="checkbox"
                  name="acceptTerms"
                  className="form-check-input mt-1"
                  checked={values.acceptTerms}
                  onChange={handleChange}
                  onBlur={handleBlur}
                />
                <span>
                  I agree to the <NavLink to="#">Terms of Service</NavLink> and{" "}
                  <NavLink to="#">Privacy Policy</NavLink>.
                </span>
              </label>
              {errors.acceptTerms && (
                <div className="invalid-feedback d-block small">
                  {errors.acceptTerms}
                </div>
              )}
            </div>

            <div className="col-12">
              <button type="submit" className="btn register-submit-btn w-100">
                Create Mentor Account →
              </button>
            </div>
          </form>

          <p className="register-login-line mb-0">
            Already have an account?{" "}
            <NavLink to="/login" className="text-decoration-none fw-semibold">
              Login
            </NavLink>
          </p>
        </div>
      </section>
    </main>
  );
}

export default MentorRegisterPage;
