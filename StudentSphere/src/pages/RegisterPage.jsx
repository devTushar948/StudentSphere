import { useState } from "react";
import { NavLink } from "react-router-dom";
import { rules, useFormValidation } from "../validation/formValidation";

function RegisterPage() {
  const [role, setRole] = useState("student");
  const [submitMessage, setSubmitMessage] = useState("");
  const [submitError, setSubmitError] = useState("");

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
    university: [
      rules.required("University name is required"),
      rules.minLength(3),
      rules.maxLength(100),
    ],
    yearOfStudy: [rules.required("Please select year of study")],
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
      university: "",
      yearOfStudy: "Freshman",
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
        // Prepare form data with file upload
        const formData = new FormData();
        formData.append("name", formValues.fullName);
        formData.append("email", formValues.email);
        formData.append("password", formValues.password);
        formData.append("phone_no", formValues.phoneNumber);

        if (formValues.profileImage) {
          formData.append("profile_pic", formValues.profileImage);
        }

        if (role === "student") {
          formData.append("college", formValues.university);
          const yearMap = {
            Freshman: 1,
            Sophomore: 2,
            Junior: 3,
            Senior: 4,
          };
          formData.append("year_of_study", yearMap[formValues.yearOfStudy]);
        } else {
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
          formData.append(
            "current_organization",
            formValues.currentOrganization,
          );
        }

        // Call the appropriate API endpoint
        const endpoint =
          role === "student"
            ? "/api/students/register"
            : "/api/mentors/register";

        const response = await fetch(endpoint, {
          method: "POST",
          body: formData,
        });

        const data = await response.json();

        if (!response.ok) {
          setSubmitError(data.message || `Failed to register as ${role}`);
          return;
        }

        setSubmitMessage(
          `Account created successfully as ${role}! Redirecting to login...`,
        );

        // Store token if provided
        if (data.token) {
          localStorage.setItem("token", data.token);
          localStorage.setItem("userRole", role);
        }

        // Reset form after successful submission
        setTimeout(() => {
          resetForm();
          setRole("student");
          // You can redirect to login or dashboard here
          // navigate("/login");
        }, 1500);
      } catch (error) {
        setSubmitError(error.message || `Failed to create ${role} account`);
        console.error("Registration error:", error);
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
            Compete in quizzes, share ideas, and learn from mentors. Your
            academic journey starts here.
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
          <h2 className="register-title">Create Account</h2>
          <p className="register-subtitle">
            Join our community of lifelong learners.
          </p>

          <div className="register-role-switch mb-3">
            <button
              type="button"
              className={`btn register-role-btn ${role === "student" ? "active" : ""}`}
              onClick={() => setRole("student")}
            >
              Student
            </button>
            <button
              type="button"
              className={`btn register-role-btn ${role === "mentor" ? "active" : ""}`}
              onClick={() => setRole("mentor")}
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
                placeholder="John Doe"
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
                placeholder="john@example.com"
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

            {role === "student" ? (
              <>
                <div className="col-12 col-md-6">
                  <label className="form-label register-label">
                    College / University
                  </label>
                  <input
                    type="text"
                    name="university"
                    className={getInputClass(
                      "university",
                      "form-control register-input",
                    )}
                    placeholder="Stanford University"
                    value={values.university}
                    onChange={handleChange}
                    onBlur={handleBlur}
                  />
                  {errors.university && (
                    <div className="invalid-feedback d-block small">
                      {errors.university}
                    </div>
                  )}
                </div>

                <div className="col-12 col-md-6">
                  <label className="form-label register-label">
                    Year of Study
                  </label>
                  <select
                    name="yearOfStudy"
                    className={getInputClass(
                      "yearOfStudy",
                      "form-select register-input",
                    )}
                    value={values.yearOfStudy}
                    onChange={handleChange}
                    onBlur={handleBlur}
                  >
                    <option>Freshman</option>
                    <option>Sophomore</option>
                    <option>Junior</option>
                    <option>Senior</option>
                  </select>
                  {errors.yearOfStudy && (
                    <div className="invalid-feedback d-block small">
                      {errors.yearOfStudy}
                    </div>
                  )}
                </div>
              </>
            ) : (
              <>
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
                    placeholder="Tech University or Company"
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
              </>
            )}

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
                {role === "student"
                  ? "Create Student Account →"
                  : "Create Mentor Account →"}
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

export default RegisterPage;
