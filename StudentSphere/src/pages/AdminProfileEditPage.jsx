import { NavLink, useNavigate } from "react-router-dom";
import { useEffect, useState, useRef } from "react";
import { getToken, getUserRole, markUserLoggedOut } from "../utils/auth";
import { rules, useFormValidation } from "../validation/formValidation";

const defaultAvatar = "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=240&q=80";

function AdminProfileEditPage() {
  const navigate = useNavigate();
  const hasLoadedRef = useRef(false);
  const fileInputRef = useRef(null);
  const previewObjectUrlRef = useRef(null);
  const [submitMessage, setSubmitMessage] = useState("");
  const [submitError, setSubmitError] = useState("");
  const [profileFile, setProfileFile] = useState(null);
  const [profilePreview, setProfilePreview] = useState(defaultAvatar);

  const phoneNumberRule = (value) => {
    if (!value || !value.trim()) return "Phone number is required";

    const normalizedPhone = value.replace(/[\s()-]/g, "");
    if (!/^\+?[0-9]{10,15}$/.test(normalizedPhone)) {
      return "Please enter a valid phone number";
    }

    return "";
  };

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
      phoneNumberRule,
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
    setFieldValue,
    handleChange,
    handleBlur,
    handleSubmit,
    getInputClass,
  } = useFormValidation({
    initialValues: {
      fullName: "",
      email: "",
      phoneNumber: "",
      location: "",
      about: "",
      linkedin: "",
      twitter: "",
      website: "",
    },
    validationRules,
    onSubmit: async (formValues) => {
      setSubmitMessage("");
      setSubmitError("");
      try {
        const token = getToken();
        let response;

        if (profileFile) {
          // Use FormData when uploading a file
          const payload = new FormData();
          payload.append("name", formValues.fullName);
          payload.append("email", formValues.email);
          payload.append("phone_no", formValues.phoneNumber.replace(/[\s()-]/g, ""));
          payload.append("location", formValues.location);
          payload.append("bio", formValues.about);
          payload.append("social_links", JSON.stringify({
            linkedin: formValues.linkedin,
            twitter: formValues.twitter,
            website: formValues.website,
          }));
          payload.append("profile_pic", profileFile);

          response = await fetch("/api/admins/profile", {
            method: "PUT",
            headers: {
              Authorization: `Bearer ${token}`,
            },
            body: payload,
          });
        } else {
          // Use JSON when no file is selected
          response = await fetch("/api/admins/profile", {
            method: "PUT",
            headers: {
              "Content-Type": "application/json",
              Authorization: `Bearer ${token}`,
            },
            body: JSON.stringify({
              name: formValues.fullName,
              email: formValues.email,
              phone_no: formValues.phoneNumber.replace(/[\s()-]/g, ""),
              location: formValues.location,
              bio: formValues.about,
              social_links: {
                linkedin: formValues.linkedin,
                twitter: formValues.twitter,
                website: formValues.website,
              },
            }),
          });
        }

        const data = await response.json();
        if (!response.ok) {
          throw new Error(data.message || "Failed to save changes");
        }

        setSubmitMessage("Admin profile changes saved successfully.");
        if (previewObjectUrlRef.current) {
          URL.revokeObjectURL(previewObjectUrlRef.current);
          previewObjectUrlRef.current = null;
        }
        setTimeout(() => {
          navigate("/admin/profile");
        }, 1500);
      } catch (error) {
        setSubmitError(error.message || "Failed to save changes");
      }
    },
  });

  useEffect(() => {
    if (hasLoadedRef.current) return;
    hasLoadedRef.current = true;
    
    const fetchAdminProfile = async () => {
      try {
        const token = getToken();
        const role = getUserRole();

        if (!token || role !== "admin") {
          navigate("/login");
          return;
        }

        const response = await fetch("/api/admins/profile", {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        const data = await response.json();
        if (!response.ok) {
          throw new Error(data.message || "Failed to load profile");
        }

        const profile = data.admin || {};
        setFieldValue("fullName", profile.name || "");
        setFieldValue("email", profile.email || "");
        setFieldValue("phoneNumber", profile.phone_no || "");
        setFieldValue("location", profile.location || "");
        setFieldValue("about", profile.bio || "");
        setFieldValue("linkedin", profile.social_links?.linkedin || "");
        setFieldValue("twitter", profile.social_links?.twitter || "");
        setFieldValue("website", profile.social_links?.website || "");
        if (profile.profile_pic) {
          setProfilePreview(`/uploads/profilePics/${profile.profile_pic}`);
        }
      } catch (error) {
        setSubmitError(error.message || "Failed to load profile");
      }
    };

    fetchAdminProfile();
  }, []);

  return (
    <div className="admin-dashboard-page">
      <aside className="admin-sidebar">
        <div>
          <NavLink to="/home" className="admin-brand-wrap text-decoration-none">
            <div className="student-brand-icon">✦</div>
            <div>
              <p className="admin-brand-title mb-0">Student Sphere</p>
              <p className="admin-brand-subtitle mb-0">Admin Console</p>
            </div>
          </NavLink>

          <nav className="admin-nav mt-3">
            <NavLink to="/admin/dashboard" className="btn admin-nav-item">▣ Dashboard</NavLink>
            <NavLink to="/admin/users" className="btn admin-nav-item">◌ Users</NavLink>
            <NavLink to="/admin/quizzes" className="btn admin-nav-item">◍ Quizzes</NavLink>
            <NavLink to="/admin/ideas" className="btn admin-nav-item">◉ Ideas Hub</NavLink>
            <NavLink to="/admin/profile" className="btn admin-nav-item active">⚙ Settings</NavLink>
          </nav>
        </div>

        <div>
          <button type="button" className="btn admin-nav-item w-100 text-danger" onClick={handleLogout}>↪ Logout</button>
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
            <button type="button" className="btn admin-icon-btn" aria-label="Notifications">🔔</button>
            <button type="button" className="btn admin-icon-btn" aria-label="Settings">⚙</button>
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
                <div className="admin-profile-avatar-frame" style={{ overflow: "hidden" }}>
                  <img
                    src={profilePreview}
                    alt="Profile"
                    style={{ width: "100%", height: "100%", objectFit: "cover", borderRadius: "50%" }}
                  />
                </div>
                <div>
                  <p className="h4 fw-bold mb-1">Profile Photo</p>
                  <p className="mb-0 text-secondary">
                    Update your photo to be recognized across the platform.
                  </p>
                </div>
              </div>
              <div className="d-flex align-items-center gap-2">
                <button
                  type="button"
                  className="btn admin-upload-new-btn"
                  onClick={() => fileInputRef.current?.click()}
                >
                  Upload New
                </button>
                {profileFile && (
                  <button
                    type="button"
                    className="btn btn-sm btn-outline-secondary"
                    onClick={() => {
                      setProfileFile(null);
                      if (previewObjectUrlRef.current) {
                        URL.revokeObjectURL(previewObjectUrlRef.current);
                        previewObjectUrlRef.current = null;
                      }
                      setProfilePreview(defaultAvatar);
                      if (fileInputRef.current) fileInputRef.current.value = "";
                    }}
                  >
                    Remove
                  </button>
                )}
              </div>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                className="d-none"
                onChange={(e) => {
                  const file = e.target.files?.[0] || null;
                  if (previewObjectUrlRef.current) {
                    URL.revokeObjectURL(previewObjectUrlRef.current);
                    previewObjectUrlRef.current = null;
                  }
                  if (file) {
                    const url = URL.createObjectURL(file);
                    previewObjectUrlRef.current = url;
                    setProfilePreview(url);
                  }
                  setProfileFile(file);
                }}
              />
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
                      className="form-control admin-edit-input bg-light text-muted"
                      value={values.email}
                      readOnly
                      disabled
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
