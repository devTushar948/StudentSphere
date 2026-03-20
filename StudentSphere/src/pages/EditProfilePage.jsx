import Header from "../components/layout/Header";
import Footer from "../components/layout/Footer";
import { NavLink } from "react-router-dom";
import { rules, useFormValidation } from "../validation/formValidation";
import { useState } from "react";

function EditProfilePage() {
  const [submitMessage, setSubmitMessage] = useState("");
  const [submitError, setSubmitError] = useState("");

  const validationRules = {
    fullName: [
      rules.required("Full name is required"),
      rules.alphabetic(),
      rules.minLength(3),
      rules.maxLength(50),
    ],
    email: [rules.required("Email is required"), rules.email()],
    phone: [
      rules.required("Phone number is required"),
      rules.numeric(),
      rules.minLength(10),
      rules.maxLength(15),
    ],
    location: [
      rules.required("Location is required"),
      rules.minLength(3),
      rules.maxLength(100),
    ],
    university: [
      rules.required("University is required"),
      rules.minLength(3),
      rules.maxLength(100),
    ],
    field: [
      rules.required("Field of study is required"),
      rules.minLength(3),
      rules.maxLength(100),
    ],
    year: [rules.required("Please select year of study")],
    profileImage: [],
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
      fullName: "Alex Henderson",
      email: "alex.henderson@university.edu",
      phone: "+1 (555) 012-3456",
      location: "New York, USA",
      university: "Global Metropolitan University",
      field: "Computer Science & AI",
      year: "Junior (Year 3)",
      profileImage: null,
    },
    validationRules,
    onSubmit: (formValues) => {
      setSubmitMessage("");
      setSubmitError("");
      try {
        console.log("Profile updated:", formValues);
        setSubmitMessage("Profile updated successfully!");
        setTimeout(() => {
          setSubmitMessage("");
        }, 3000);
      } catch (error) {
        setSubmitError(error.message || "Failed to update profile");
      }
    },
  });

  return (
    <div className="edit-profile-page d-flex flex-column min-vh-100">
      <Header variant="main" showRegister={false} />

      <section className="edit-profile-content py-4 py-md-5">
        <div className="container">
          <div className="d-flex align-items-start justify-content-between gap-3 flex-wrap mb-4">
            <div>
              <h1 className="h2 fw-bold mb-1">Edit Profile</h1>
              <p className="text-secondary mb-0">
                Manage your academic identity and account settings
              </p>
            </div>
            <NavLink to="/profile" className="btn btn-sm edit-back-btn px-3">
              ← Back to Profile
            </NavLink>
          </div>

          <form className="row g-3 g-lg-4" onSubmit={handleSubmit} noValidate>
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

            <div className="col-12 col-lg-8">
              <div className="card border-0 shadow-sm edit-block-card mb-3">
                <div className="card-body p-3 p-md-4">
                  <h2 className="h5 fw-bold mb-3">◌ Personal Information</h2>

                  <div className="d-flex align-items-center gap-3 mb-4 flex-wrap">
                    <div className="edit-avatar-wrap">
                      <img
                        src="https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=240&q=80"
                        alt="Alex Henderson"
                        className="edit-avatar"
                      />
                      <button
                        type="button"
                        className="edit-avatar-badge"
                        aria-label="Change profile photo"
                      >
                        ✎
                      </button>
                    </div>
                    <div>
                      <p className="fw-semibold mb-1">Profile Photo</p>
                      <p className="small text-secondary mb-2">
                        Upload a new photo to update your public profile. Max
                        size: 2MB.
                      </p>
                      <div className="d-flex align-items-center gap-3">
                        <button
                          type="button"
                          className="btn btn-sm edit-chip-btn"
                        >
                          Change Image
                        </button>
                        <button
                          type="button"
                          className="btn btn-sm btn-link text-secondary text-decoration-none p-0"
                        >
                          Remove
                        </button>
                      </div>
                    </div>
                  </div>

                  <div className="row g-3">
                    <div className="col-12 col-md-6">
                      <label
                        htmlFor="fullName"
                        className="form-label edit-label"
                      >
                        Full Name
                      </label>
                      <input
                        id="fullName"
                        name="fullName"
                        className={getInputClass(
                          "fullName",
                          "form-control edit-input",
                        )}
                        type="text"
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
                    <div className="col-12 col-md-6">
                      <label htmlFor="email" className="form-label edit-label">
                        Email Address
                      </label>
                      <input
                        id="email"
                        name="email"
                        className={getInputClass(
                          "email",
                          "form-control edit-input",
                        )}
                        type="email"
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
                      <label htmlFor="phone" className="form-label edit-label">
                        Phone Number
                      </label>
                      <input
                        id="phone"
                        name="phone"
                        className={getInputClass(
                          "phone",
                          "form-control edit-input",
                        )}
                        type="tel"
                        value={values.phone}
                        onChange={handleChange}
                        onBlur={handleBlur}
                      />
                      {errors.phone && (
                        <div className="invalid-feedback d-block small">
                          {errors.phone}
                        </div>
                      )}
                    </div>
                    <div className="col-12 col-md-6">
                      <label
                        htmlFor="location"
                        className="form-label edit-label"
                      >
                        Location
                      </label>
                      <input
                        id="location"
                        name="location"
                        className={getInputClass(
                          "location",
                          "form-control edit-input",
                        )}
                        type="text"
                        value={values.location}
                        onChange={handleChange}
                        onBlur={handleBlur}
                      />
                      {errors.location && (
                        <div className="invalid-feedback d-block small">
                          {errors.location}
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </div>

              <div className="card border-0 shadow-sm edit-block-card mb-3">
                <div className="card-body p-3 p-md-4">
                  <h2 className="h5 fw-bold mb-3">◈ Academic Details</h2>
                  <div className="row g-3">
                    <div className="col-12">
                      <label
                        htmlFor="university"
                        className="form-label edit-label"
                      >
                        University / College
                      </label>
                      <input
                        id="university"
                        name="university"
                        className={getInputClass(
                          "university",
                          "form-control edit-input",
                        )}
                        type="text"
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
                      <label htmlFor="field" className="form-label edit-label">
                        Field of Study
                      </label>
                      <input
                        id="field"
                        name="field"
                        className={getInputClass(
                          "field",
                          "form-control edit-input",
                        )}
                        type="text"
                        value={values.field}
                        onChange={handleChange}
                        onBlur={handleBlur}
                      />
                      {errors.field && (
                        <div className="invalid-feedback d-block small">
                          {errors.field}
                        </div>
                      )}
                    </div>
                    <div className="col-12 col-md-6">
                      <label htmlFor="year" className="form-label edit-label">
                        Year of Study
                      </label>
                      <select
                        id="year"
                        name="year"
                        className={getInputClass(
                          "year",
                          "form-select edit-input",
                        )}
                        value={values.year}
                        onChange={handleChange}
                        onBlur={handleBlur}
                      >
                        <option>Freshman (Year 1)</option>
                        <option>Sophomore (Year 2)</option>
                        <option>Junior (Year 3)</option>
                        <option>Senior (Year 4)</option>
                      </select>
                      {errors.year && (
                        <div className="invalid-feedback d-block small">
                          {errors.year}
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </div>

              <div className="card border-0 shadow-sm edit-block-card">
                <div className="card-body p-3 p-md-4 d-flex align-items-center justify-content-between flex-wrap gap-3">
                  <div>
                    <h2 className="h5 fw-bold mb-1">◈ Account Security</h2>
                    <p className="mb-0 fw-semibold">Password</p>
                    <p className="small text-secondary mb-0">
                      Last changed 3 months ago
                    </p>
                  </div>
                  <button
                    type="button"
                    className="btn btn-sm edit-chip-btn px-3"
                  >
                    Change Password
                  </button>
                </div>
              </div>
            </div>

            <div className="col-12 col-lg-4">
              <div className="card border-0 shadow-sm edit-side-card mb-3">
                <div className="card-body p-3 p-md-4">
                  <h3 className="h6 fw-bold mb-3">Profile Strength</h3>
                  <div
                    className="progress edit-progress mb-2"
                    role="progressbar"
                    aria-label="Profile strength"
                    aria-valuenow="85"
                    aria-valuemin="0"
                    aria-valuemax="100"
                  >
                    <div
                      className="progress-bar"
                      style={{ width: "85%" }}
                    ></div>
                  </div>
                  <p className="small text-secondary mb-0">
                    Your profile is 85% complete. Add a bio to reach 100%.
                  </p>
                </div>
              </div>

              <div className="card border-0 shadow-sm edit-side-tip mb-3">
                <div className="card-body p-3 p-md-4">
                  <h3 className="h6 fw-bold edit-tip-title mb-2">
                    Academic Tip
                  </h3>
                  <p className="small mb-0 text-secondary">
                    Keeping your university and field of study updated helps our
                    AI match you with the best mentors and relevant study
                    groups.
                  </p>
                </div>
              </div>

              <div className="card border-0 shadow-sm edit-side-card">
                <div className="card-body p-3 p-md-4">
                  <h3 className="h6 fw-bold mb-3">Quick Links</h3>
                  <ul className="list-unstyled mb-0 d-grid gap-2 small">
                    <li className="text-secondary">◌ Privacy Settings</li>
                    <li className="text-secondary">
                      ◌ Notification Preferences
                    </li>
                    <li className="text-secondary">◌ Connected Accounts</li>
                  </ul>
                </div>
              </div>
            </div>

            <div className="col-12">
              <div className="d-flex justify-content-center justify-content-md-end align-items-center gap-3 mt-2">
                <button
                  type="button"
                  className="btn btn-link text-secondary text-decoration-none px-2"
                  onClick={() => resetForm()}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="btn btn-primary px-4 edit-save-btn"
                >
                  Save Changes
                </button>
              </div>
            </div>
          </form>
        </div>
      </section>

      <Footer variant="main" />
    </div>
  );
}

export default EditProfilePage;
