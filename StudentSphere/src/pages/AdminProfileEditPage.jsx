import { NavLink, useNavigate } from "react-router-dom";
import { useState } from "react";
import { markUserLoggedOut } from "../utils/auth";
import { rules, useFormValidation } from "../validation/formValidation";

function AdminProfileEditPage() {
  const navigate = useNavigate();
  const [submitMessage, setSubmitMessage] = useState("");
  const [submitError, setSubmitError] = useState("");

  const handleLogout = () => {
    markUserLoggedOut();
    navigate("/home", { replace: true });
  };

  const validationRules = {
    fullName: [
      rules.required("Full name is required"),
      rules.alphabetic(),
      rules.minLength(3),
      rules.maxLength(50),
    ],
    email: [rules.required("Email is required"), rules.email()],
    phoneNumber: [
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
    about: [
      rules.minLength(10, "Bio must be at least 10 characters"),
      rules.maxLength(500, "Bio must not exceed 500 characters"),
    ],
    linkedin: [rules.maxLength(200)],
    twitter: [rules.maxLength(200)],
    website: [rules.maxLength(200)],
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
      fullName: "Alex Johnson",
      email: "alex.j@studentsphere.edu",
      phoneNumber: "+1 (555) 012-3456",
      location: "San Francisco, CA",
      about:
        "Senior Student Affairs Administrator with over 8 years of experience in higher education management. Passionate about student success and campus engagement.",
      linkedin: "linkedin.com/in/alexjohnson",
      twitter: "twitter.com/alexj_admin",
      website: "alexjohnson.me",
    },
    validationRules,
    onSubmit: (formValues) => {
      setSubmitMessage("");
      setSubmitError("");
      try {
        console.log("Admin profile updated:", formValues);
        setSubmitMessage("Admin profile changes saved successfully.");
        setTimeout(() => {
          navigate("/admin/profile");
        }, 1500);
      } catch (error) {
        setSubmitError(error.message || "Failed to save changes");
      }
    },
  });

  return (
    <div className="admin-dashboard-page">
      <aside className="admin-sidebar">
        <div>
          <div className="admin-brand-wrap">
            <div className="student-brand-icon">✦</div>
            <div>
              <p className="admin-brand-title mb-0">Student Sphere</p>
              <p className="admin-brand-subtitle mb-0">Admin Console</p>
            </div>
          </div>

          <nav className="admin-nav mt-3">
            <NavLink to="/admin/dashboard" className="btn admin-nav-item">
              ▣ Dashboard
            </NavLink>
            <NavLink to="/admin/users" className="btn admin-nav-item">
              ◌ Users
            </NavLink>
            <NavLink to="/admin/quizzes" className="btn admin-nav-item">
              ◍ Quizzes
            </NavLink>
            <NavLink to="/admin/ideas" className="btn admin-nav-item">
              ◉ Ideas Hub
            </NavLink>
            <NavLink to="/admin/profile" className="btn admin-nav-item active">
              ⚙ Settings
            </NavLink>
          </nav>
        </div>

        <div>
          <button type="button" className="btn admin-nav-item w-100 mb-3">
            ◔ Support
          </button>
          <button
            type="button"
            className="btn admin-nav-item w-100 text-danger"
            onClick={handleLogout}
          >
            ↪ Logout
          </button>
        </div>
      </aside>

      <section className="admin-main">
        <header className="admin-topbar">
          <input
            type="search"
            className="form-control admin-search"
            placeholder="Search dashboard..."
          />
          <div className="d-flex align-items-center gap-2">
            <button
              type="button"
              className="btn admin-icon-btn"
              aria-label="Notifications"
            >
              🔔
            </button>
            <button
              type="button"
              className="btn admin-icon-btn"
              aria-label="Settings"
            >
              ⚙
            </button>
            <div className="profile-dot" aria-hidden="true"></div>
          </div>
        </header>

        <main className="admin-content p-4">
          <p className="small text-secondary mb-2">
            Settings <span className="mx-2">/</span> Profile{" "}
            <span className="mx-2">/</span> Edit
          </p>
          <h1 className="fw-bold mb-4">Edit Profile</h1>

          {submitMessage && (
            <div className="alert alert-success mb-4">{submitMessage}</div>
          )}
          {submitError && (
            <div className="alert alert-danger mb-4">{submitError}</div>
          )}

          <div className="card border-0 shadow-sm admin-edit-card mb-4 admin-profile-photo-card">
            <div className="card-body p-3 p-md-4 d-flex align-items-center justify-content-between gap-3 flex-wrap">
              <div className="d-flex align-items-center gap-3">
                <div className="admin-profile-avatar-frame">
                  <div className="admin-profile-avatar-icon">👤</div>
                </div>
                <div>
                  <p className="h4 fw-bold mb-1">Profile Photo</p>
                  <p className="mb-0 text-secondary">
                    Update your photo to be recognized across the platform.
                  </p>
                </div>
              </div>
              <button type="button" className="btn admin-upload-new-btn">
                Upload New
              </button>
            </div>
          </div>

          <form
            className="card border-0 shadow-sm admin-edit-card"
            onSubmit={handleSubmit}
            noValidate
          >
            <div className="card-body p-3 p-md-4">
              <div className="row g-4">
                <div className="col-12 col-lg-6">
                  <h2 className="h4 fw-bold mb-3">Personal Information</h2>

                  <div className="mb-3">
                    <label className="form-label admin-edit-label">
                      Full Name
                    </label>
                    <input
                      name="fullName"
                      className={getInputClass(
                        "fullName",
                        "form-control admin-edit-input",
                      )}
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

                  <div className="mb-3">
                    <label className="form-label admin-edit-label">
                      Email Address
                    </label>
                    <input
                      name="email"
                      className={getInputClass(
                        "email",
                        "form-control admin-edit-input",
                      )}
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

                  <div className="mb-3">
                    <label className="form-label admin-edit-label">
                      Phone Number
                    </label>
                    <input
                      name="phoneNumber"
                      className={getInputClass(
                        "phoneNumber",
                        "form-control admin-edit-input",
                      )}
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

                  <div>
                    <label className="form-label admin-edit-label">
                      Location
                    </label>
                    <input
                      name="location"
                      className={getInputClass(
                        "location",
                        "form-control admin-edit-input",
                      )}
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

                <div className="col-12 col-lg-6">
                  <h2 className="h4 fw-bold mb-3">Bio</h2>
                  <div className="mb-3">
                    <label className="form-label admin-edit-label">
                      About You
                    </label>
                    <textarea
                      name="about"
                      className={getInputClass(
                        "about",
                        "form-control admin-edit-input admin-profile-bio",
                      )}
                      value={values.about}
                      onChange={handleChange}
                      onBlur={handleBlur}
                    />
                    {errors.about && (
                      <div className="invalid-feedback d-block small">
                        {errors.about}
                      </div>
                    )}
                  </div>

                  <h2 className="h4 fw-bold mb-3 mt-4">Social Links</h2>

                  <div className="mb-2">
                    <input
                      name="linkedin"
                      className={getInputClass(
                        "linkedin",
                        "form-control admin-edit-input",
                      )}
                      placeholder="LinkedIn URL"
                      value={values.linkedin}
                      onChange={handleChange}
                      onBlur={handleBlur}
                    />
                    {errors.linkedin && (
                      <div className="invalid-feedback d-block small">
                        {errors.linkedin}
                      </div>
                    )}
                  </div>
                  <div className="mb-2">
                    <input
                      name="twitter"
                      className={getInputClass(
                        "twitter",
                        "form-control admin-edit-input",
                      )}
                      placeholder="Twitter URL"
                      value={values.twitter}
                      onChange={handleChange}
                      onBlur={handleBlur}
                    />
                    {errors.twitter && (
                      <div className="invalid-feedback d-block small">
                        {errors.twitter}
                      </div>
                    )}
                  </div>
                  <div>
                    <input
                      name="website"
                      className={getInputClass(
                        "website",
                        "form-control admin-edit-input",
                      )}
                      placeholder="Personal Website"
                      value={values.website}
                      onChange={handleChange}
                      onBlur={handleBlur}
                    />
                    {errors.website && (
                      <div className="invalid-feedback d-block small">
                        {errors.website}
                      </div>
                    )}
                  </div>
                </div>
              </div>

              <div className="admin-profile-actions d-flex justify-content-end gap-2 mt-4 pt-4">
                <button
                  type="button"
                  className="btn btn-light border px-4"
                  onClick={() => navigate("/admin/profile")}
                >
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary px-4">
                  Save Changes
                </button>
              </div>
            </div>
          </form>
        </main>
      </section>
    </div>
  );
}

export default AdminProfileEditPage;
