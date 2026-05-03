import { useEffect, useRef, useState } from "react";
import Header from "../components/layout/Header";
import Footer from "../components/layout/Footer";
import { NavLink, useNavigate } from "react-router-dom";
import { getToken, getUserRole, isAuthenticated } from "../utils/auth";

const defaultAvatar =
  "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=240&q=80";

function EditProfilePage() {
  const navigate = useNavigate();
  const fileInputRef = useRef(null);
  const previewObjectUrlRef = useRef(null);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [submitMessage, setSubmitMessage] = useState("");
  const [submitError, setSubmitError] = useState("");
  const [originalValues, setOriginalValues] = useState(null);
  const [originalPreview, setOriginalPreview] = useState(defaultAvatar);
  const [profilePreview, setProfilePreview] = useState(defaultAvatar);
  const [values, setValues] = useState({
    fullName: "",
    email: "",
    phone: "",
    location: "",
    bio: "",
    university: "",
    field: "",
    year: "1",
    profileImage: null,
  });

  const fieldsForStrength = [
    values.fullName,
    values.email,
    values.phone,
    values.location,
    values.bio,
    values.university,
    values.field,
    values.year,
  ];

  const hasProfileImage =
    Boolean(values.profileImage) ||
    (Boolean(profilePreview) && profilePreview !== defaultAvatar);
  const totalStrengthFields = fieldsForStrength.length + 1;
  const completedStrengthFields =
    fieldsForStrength.filter((fieldValue) => Boolean(fieldValue?.trim?.() || fieldValue)).length +
    (hasProfileImage ? 1 : 0);
  const profileStrength = Math.round(
    (completedStrengthFields / totalStrengthFields) * 100,
  );
  const remainingStrengthFields = totalStrengthFields - completedStrengthFields;

  useEffect(() => {
    const fetchStudentProfile = async () => {
      try {
        if (!isAuthenticated()) {
          navigate("/login", { state: { from: "/edit-profile" } });
          return;
        }

        if (getUserRole() !== "student") {
          navigate("/profile");
          return;
        }

        const token = getToken();
        const response = await fetch("/api/students/profile", {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        if (!response.ok) {
          if (response.status === 401) {
            navigate("/login", { state: { from: "/edit-profile" } });
            return;
          }

          throw new Error("Failed to load profile data");
        }

        const data = await response.json();
        const student = data.student;

        const nextValues = {
          fullName: student?.name || "",
          email: student?.email || "",
          phone: student?.phone_no || "",
          location: student?.location || "",
          bio: student?.bio || "",
          university: student?.college || "",
          field: student?.field_of_study || "",
          year: student?.year_of_study ? String(student.year_of_study) : "1",
          profileImage: null,
        };

        setValues(nextValues);
        setOriginalValues(nextValues);
        setOriginalPreview(
          student?.profile_pic
            ? `/uploads/profilePics/${student.profile_pic}`
            : defaultAvatar,
        );
        setProfilePreview(
          student?.profile_pic
            ? `/uploads/profilePics/${student.profile_pic}`
            : defaultAvatar,
        );
      } catch (error) {
        setSubmitError(error.message || "Failed to load profile data");
      } finally {
        setLoading(false);
      }
    };

    fetchStudentProfile();

    return () => {
      if (previewObjectUrlRef.current) {
        URL.revokeObjectURL(previewObjectUrlRef.current);
      }
    };
  }, [navigate]);

  const handleChange = (event) => {
    const { name, value } = event.target;
    setValues((previous) => ({ ...previous, [name]: value }));
  };

  const handleFileChange = (event) => {
    const file = event.target.files?.[0] || null;

    if (previewObjectUrlRef.current) {
      URL.revokeObjectURL(previewObjectUrlRef.current);
      previewObjectUrlRef.current = null;
    }

    if (file) {
      const previewUrl = URL.createObjectURL(file);
      previewObjectUrlRef.current = previewUrl;
      setProfilePreview(previewUrl);
    } else if (originalValues) {
      setProfilePreview(defaultAvatar);
    }

    setValues((previous) => ({ ...previous, profileImage: file }));
  };

  const handleImageButtonClick = () => {
    fileInputRef.current?.click();
  };

  const handleCancel = () => {
    if (originalValues) {
      setValues({ ...originalValues, profileImage: null });
      setProfilePreview(originalPreview);
      setSubmitMessage("");
      setSubmitError("");

      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }
    }
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setSubmitMessage("");
    setSubmitError("");
    setSaving(true);

    try {
      const token = getToken();
      const payload = new FormData();

      payload.append("name", values.fullName.trim());
      payload.append("email", values.email.trim());
      payload.append("phone_no", values.phone.trim());
      payload.append("location", values.location.trim());
      payload.append("bio", values.bio.trim());
      payload.append("college", values.university.trim());
      payload.append("field_of_study", values.field.trim());
      payload.append("year_of_study", values.year);

      if (values.profileImage) {
        payload.append("profile_pic", values.profileImage);
      }

      const response = await fetch("/api/students/profile", {
        method: "PUT",
        headers: {
          Authorization: `Bearer ${token}`,
        },
        body: payload,
      });

      const data = await response.json().catch(() => ({}));

      if (!response.ok) {
        throw new Error(data.message || "Failed to update profile");
      }

      setSubmitMessage("Profile updated successfully!");
      setOriginalValues({ ...values, profileImage: null });

      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }

      if (previewObjectUrlRef.current) {
        URL.revokeObjectURL(previewObjectUrlRef.current);
        previewObjectUrlRef.current = null;
      }

      setTimeout(() => {
        navigate("/profile");
      }, 900);
    } catch (error) {
      setSubmitError(error.message || "Failed to update profile");
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="edit-profile-page d-flex flex-column min-vh-100">
        <Header variant="main" showRegister={false} />
        <section className="edit-profile-content py-4 py-md-5">
          <div className="container py-5">
            <div className="text-center">
              <div className="spinner-border" role="status">
                <span className="visually-hidden">Loading...</span>
              </div>
              <p className="mt-3 text-secondary">Loading profile data...</p>
            </div>
          </div>
        </section>
        <Footer variant="main" />
      </div>
    );
  }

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
                        src={profilePreview}
                        alt={values.fullName || "Profile photo"}
                        className="edit-avatar"
                      />
                      <button
                        type="button"
                        className="edit-avatar-badge"
                        aria-label="Change profile photo"
                        onClick={handleImageButtonClick}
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
                          onClick={handleImageButtonClick}
                        >
                          Change Image
                        </button>
                        <button
                          type="button"
                          className="btn btn-sm btn-link text-secondary text-decoration-none p-0"
                          onClick={() => {
                            setValues((previous) => ({ ...previous, profileImage: null }));
                            if (previewObjectUrlRef.current) {
                              URL.revokeObjectURL(previewObjectUrlRef.current);
                              previewObjectUrlRef.current = null;
                            }
                            setProfilePreview(originalPreview);
                            if (fileInputRef.current) {
                              fileInputRef.current.value = "";
                            }
                          }}
                        >
                          Remove
                        </button>
                      </div>
                    </div>
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept="image/*"
                      className="d-none"
                      onChange={handleFileChange}
                    />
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
                        className="form-control edit-input"
                        type="text"
                        value={values.fullName}
                        onChange={handleChange}
                      />
                    </div>
                    <div className="col-12 col-md-6">
                      <label htmlFor="email" className="form-label edit-label">
                        Email Address
                      </label>
                      <input
                        id="email"
                        name="email"
                        className="form-control edit-input"
                        type="email"
                        value={values.email}
                        onChange={handleChange}
                      />
                    </div>
                    <div className="col-12 col-md-6">
                      <label htmlFor="phone" className="form-label edit-label">
                        Phone Number
                      </label>
                      <input
                        id="phone"
                        name="phone"
                        className="form-control edit-input"
                        type="tel"
                        value={values.phone}
                        onChange={handleChange}
                      />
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
                        className="form-control edit-input"
                        type="text"
                        value={values.location}
                        onChange={handleChange}
                      />
                    </div>
                    <div className="col-12">
                      <label htmlFor="bio" className="form-label edit-label">
                        Bio
                      </label>
                      <textarea
                        id="bio"
                        name="bio"
                        className="form-control edit-input"
                        rows="3"
                        value={values.bio}
                        onChange={handleChange}
                      />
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
                        className="form-control edit-input"
                        type="text"
                        value={values.university}
                        onChange={handleChange}
                      />
                    </div>
                    <div className="col-12 col-md-6">
                      <label htmlFor="field" className="form-label edit-label">
                        Field of Study
                      </label>
                      <input
                        id="field"
                        name="field"
                        className="form-control edit-input"
                        type="text"
                        value={values.field}
                        onChange={handleChange}
                      />
                    </div>
                    <div className="col-12 col-md-6">
                      <label htmlFor="year" className="form-label edit-label">
                        Year of Study
                      </label>
                      <select
                        id="year"
                        name="year"
                        className="form-select edit-input"
                        value={values.year}
                        onChange={handleChange}
                      >
                        <option value="1">Freshman (Year 1)</option>
                        <option value="2">Sophomore (Year 2)</option>
                        <option value="3">Junior (Year 3)</option>
                        <option value="4">Senior (Year 4)</option>
                      </select>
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
                    aria-valuenow={profileStrength}
                    aria-valuemin="0"
                    aria-valuemax="100"
                  >
                    <div
                      className="progress-bar"
                      style={{ width: `${profileStrength}%` }}
                    ></div>
                  </div>
                  <p className="small text-secondary mb-0">
                    {profileStrength === 100
                      ? "Your profile is 100% complete. Great job keeping everything updated!"
                      : `Your profile is ${profileStrength}% complete. Complete ${remainingStrengthFields} more field${remainingStrengthFields > 1 ? "s" : ""} to reach 100%.`}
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
                  onClick={handleCancel}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="btn btn-primary px-4 edit-save-btn"
                  disabled={saving}
                >
                  {saving ? "Saving..." : "Save Changes"}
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
