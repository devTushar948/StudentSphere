import { useEffect, useRef, useState } from "react";
import { NavLink, useNavigate } from "react-router-dom";
import Header from "../components/layout/Header";
import Footer from "../components/layout/Footer";
import { getToken, getUserRole, isAuthenticated } from "../utils/auth";

const MENTORSHIP_OPTIONS = [
  {
    value: "Career",
    title: "Career",
    description: "Get expert advice on choosing the right career path, interview prep, and growth planning.",
  },
  {
    value: "Skill",
    title: "Skill",
    description: "Enhance your technical and soft skills through guided learning and practice resources.",
  },
  {
    value: "Project",
    title: "Project",
    description: "Receive support for academic and personal projects, planning, and problem solving.",
  },
  {
    value: "Startup",
    title: "Startup",
    description: "Learn how to turn ideas into products with product thinking and validation support.",
  },
  {
    value: "Internship",
    title: "Internship",
    description: "Find the right internships, improve your profile, and get tips for applications.",
  },
  {
    value: "Academic",
    title: "Academic",
    description: "Get help with subjects, assignments, and exam preparation to improve academic performance.",
  },
  {
    value: "Technology Trends",
    title: "Technology Trends",
    description: "Stay updated with modern technologies and emerging tools shaping the future of the industry.",
  },
  {
    value: "Personal Development",
    title: "Personal Development",
    description: "Build confidence, communication, and leadership habits.",
  },
];

const defaultAvatar =
  "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=320&q=80";

function formatMentorTitle(mentor) {
  const title = mentor?.professional_title || mentor?.primary_expertise || "Mentor";
  const company = mentor?.current_organization || mentor?.company || "";

  if (title && company) return `${title} @ ${company}`;
  return title;
}

function parsePricing(pricing = {}) {
  return {
    introCall: pricing.intro_call_30m ?? "",
    standardSession: pricing.standard_session_1h ?? "",
    monthlyRetainer: pricing.monthly_retainer ?? "",
  };
}

function MentorProfileEditPage() {
  const navigate = useNavigate();
  const fileInputRef = useRef(null);
  const previewObjectUrlRef = useRef(null);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [submitError, setSubmitError] = useState("");
  const [submitMessage, setSubmitMessage] = useState("");
  const [originalImage, setOriginalImage] = useState(defaultAvatar);
  const [profilePreview, setProfilePreview] = useState(defaultAvatar);
  const [selectedAreas, setSelectedAreas] = useState([]);
  const [formValues, setFormValues] = useState({
    fullName: "",
    company: "",
    professionalTitle: "",
    yearsOfExperience: "",
    hourlyRate: "",
    experienceDescription: "",
    universityInstitute: "",
    fieldOfStudy: "",
    graduationYear: "",
    bio: "",
    specialties: "",
    introCall: "",
    standardSession: "",
    monthlyRetainer: "",
  });

  const fieldsForStrength = [
    formValues.fullName,
    formValues.company,
    formValues.professionalTitle,
    formValues.yearsOfExperience,
    formValues.hourlyRate,
    formValues.experienceDescription,
    formValues.universityInstitute,
    formValues.fieldOfStudy,
    formValues.graduationYear,
    formValues.bio,
    formValues.specialties,
    formValues.introCall,
    formValues.standardSession,
    formValues.monthlyRetainer,
  ];

  const hasProfileImage =
    Boolean(fileInputRef.current?.files?.[0]) ||
    (Boolean(profilePreview) && profilePreview !== defaultAvatar);
  const hasMentorshipAreas = selectedAreas.length > 0;
  const totalStrengthFields = fieldsForStrength.length + 2;
  const completedStrengthFields =
    fieldsForStrength.filter((fieldValue) => Boolean(fieldValue?.toString?.().trim?.() || fieldValue)).length +
    (hasProfileImage ? 1 : 0) +
    (hasMentorshipAreas ? 1 : 0);
  const profileStrength = Math.round(
    (completedStrengthFields / totalStrengthFields) * 100,
  );
  const remainingStrengthFields = totalStrengthFields - completedStrengthFields;

  useEffect(() => {
    const loadMentor = async () => {
      try {
        if (!isAuthenticated() || getUserRole() !== "mentor") {
          navigate("/login", { state: { from: "/mentor/edit-profile" } });
          return;
        }

        const token = getToken();
        const response = await fetch("/api/mentors/profile", {
          headers: { Authorization: `Bearer ${token}` },
        });

        if (!response.ok) {
          if (response.status === 401) {
            navigate("/login", { state: { from: "/mentor/edit-profile" } });
            return;
          }
          throw new Error("Failed to load mentor profile");
        }

        const data = await response.json();
        const mentor = data.mentor || {};
        const pricing = parsePricing(mentor.session_pricing || {});

        setFormValues({
          fullName: mentor.name || "",
          company: mentor.current_organization || "",
          professionalTitle: mentor.professional_title || mentor.primary_expertise || "",
          yearsOfExperience: mentor.years_of_experience !== undefined && mentor.years_of_experience !== null ? String(mentor.years_of_experience) : "",
          hourlyRate: mentor.hourly_rate !== undefined && mentor.hourly_rate !== null ? String(mentor.hourly_rate) : "",
          experienceDescription: mentor.experience_description || "",
          universityInstitute: mentor.education_institute || "",
          fieldOfStudy: mentor.education_field_of_study || "",
          graduationYear: mentor.education_status || "",
          bio: mentor.bio || "",
          specialties: Array.isArray(mentor.specialties) ? mentor.specialties.join(", ") : "",
          introCall: pricing.introCall,
          standardSession: pricing.standardSession,
          monthlyRetainer: pricing.monthlyRetainer,
        });

        const nextAreas = Array.isArray(mentor.mentorship_areas) ? mentor.mentorship_areas : [];
        setSelectedAreas(nextAreas);

        const imageUrl = mentor.profile_pic
          ? `/uploads/profilePics/${mentor.profile_pic}`
          : defaultAvatar;
        setProfilePreview(imageUrl);
        setOriginalImage(imageUrl);
      } catch (error) {
        setSubmitError(error.message || "Failed to load mentor profile");
      } finally {
        setLoading(false);
      }
    };

    loadMentor();

    return () => {
      if (previewObjectUrlRef.current) {
        URL.revokeObjectURL(previewObjectUrlRef.current);
      }
    };
  }, [navigate]);

  const handleChange = (event) => {
    const { name, value } = event.target;
    setFormValues((previous) => ({ ...previous, [name]: value }));
  };

  const handleAreaToggle = (value) => {
    setSelectedAreas((previous) =>
      previous.includes(value)
        ? previous.filter((item) => item !== value)
        : [...previous, value],
    );
  };

  const handleImageSelect = (event) => {
    const file = event.target.files?.[0] || null;

    if (previewObjectUrlRef.current) {
      URL.revokeObjectURL(previewObjectUrlRef.current);
      previewObjectUrlRef.current = null;
    }

    if (file) {
      const previewUrl = URL.createObjectURL(file);
      previewObjectUrlRef.current = previewUrl;
      setProfilePreview(previewUrl);
    } else {
      setProfilePreview(originalImage);
    }
  };

  const handleUploadClick = () => {
    fileInputRef.current?.click();
  };

  const handleReset = () => {
    setSubmitError("");
    setSubmitMessage("");
    setProfilePreview(originalImage);
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setSubmitError("");
    setSubmitMessage("");
    setSaving(true);

    try {
      const token = getToken();
      const payload = new FormData();

      payload.append("name", formValues.fullName.trim());
      payload.append("current_organization", formValues.company.trim());
      payload.append("professional_title", formValues.professionalTitle.trim());
      payload.append("years_of_experience", formValues.yearsOfExperience);
      payload.append("hourly_rate", formValues.hourlyRate);
      payload.append("experience_description", formValues.experienceDescription.trim());
      payload.append("education_institute", formValues.universityInstitute.trim());
      payload.append("education_field_of_study", formValues.fieldOfStudy.trim());
      payload.append("education_status", formValues.graduationYear.trim());
      payload.append("bio", formValues.bio.trim());
      payload.append("specialties", formValues.specialties.trim());
      payload.append("session_pricing", JSON.stringify({
        intro_call_30m: formValues.introCall,
        standard_session_1h: formValues.standardSession,
        monthly_retainer: formValues.monthlyRetainer,
      }));
      payload.append("mentorship_areas", JSON.stringify(selectedAreas));

      if (fileInputRef.current?.files?.[0]) {
        payload.append("profile_pic", fileInputRef.current.files[0]);
      }

      const response = await fetch("/api/mentors/profile", {
        method: "PUT",
        headers: { Authorization: `Bearer ${token}` },
        body: payload,
      });

      const data = await response.json().catch(() => ({}));

      if (!response.ok) {
        throw new Error(data.message || "Failed to update mentor profile");
      }

      setSubmitMessage("Profile updated successfully!");

      if (previewObjectUrlRef.current) {
        URL.revokeObjectURL(previewObjectUrlRef.current);
        previewObjectUrlRef.current = null;
      }

      setOriginalImage(profilePreview);

      setTimeout(() => {
        navigate("/mentor/me");
      }, 900);
    } catch (error) {
      setSubmitError(error.message || "Failed to update mentor profile");
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="mentor-edit-page d-flex flex-column min-vh-100 bg-body-tertiary">
        <Header variant="main" />
        <div className="container py-5 flex-grow-1 text-center">
          <div className="spinner-border" role="status">
            <span className="visually-hidden">Loading...</span>
          </div>
          <p className="mt-3 text-secondary">Loading mentor profile...</p>
        </div>
        <Footer variant="main" />
      </div>
    );
  }

  return (
    <div className="mentor-edit-page d-flex flex-column min-vh-100 bg-body-tertiary">
      <Header variant="main" />

      <main className="mentor-edit-content py-4 py-md-5 flex-grow-1">
        <div className="container">
          <p className="small text-secondary mb-3">
            <NavLink to="/mentor" className="text-decoration-none text-secondary">
              Mentors
            </NavLink>
            <span className="mx-2">›</span>
            <NavLink to="/mentor/me" className="text-decoration-none text-secondary">
              {formValues.fullName || "Mentor"}
            </NavLink>
            <span className="mx-2">›</span>
            <span className="text-primary fw-semibold">Edit Profile</span>
          </p>

          <div className="d-flex align-items-center justify-content-between gap-3 flex-wrap mb-4">
            <h1 className="mentor-edit-title mb-0">Edit Profile</h1>
          </div>

          {submitError && (
            <div className="alert alert-danger">{submitError}</div>
          )}
          {submitMessage && (
            <div className="alert alert-success">{submitMessage}</div>
          )}

          <form className="row g-3 g-lg-4 align-items-start" onSubmit={handleSubmit}>
            <div className="col-12 col-lg-3">
              <div className="card mentor-edit-side-card border-0 shadow-sm mb-3">
                <div className="card-body p-3 p-md-4 text-center">
                  <h2 className="h6 fw-bold mb-3 text-start">Profile Picture</h2>
                  <div className="mentor-edit-avatar-wrap mx-auto mb-3">
                    <img src={profilePreview} alt={formValues.fullName || "Mentor"} className="mentor-edit-avatar" />
                  </div>
                  <input ref={fileInputRef} type="file" accept="image/*" className="d-none" onChange={handleImageSelect} />
                  <button type="button" className="btn btn-light border w-100 mentor-edit-upload-btn" onClick={handleUploadClick}>
                    Upload New Photo
                  </button>
                </div>
              </div>

              <div className="card mentor-edit-side-card border-0 shadow-sm mb-3">
                <div className="card-body p-3 p-md-4">
                  <h2 className="h6 fw-bold mb-3">Profile Strength</h2>
                  <div
                    className="progress edit-progress mb-2"
                    role="progressbar"
                    aria-label="Profile strength"
                    aria-valuenow={profileStrength}
                    aria-valuemin="0"
                    aria-valuemax="100"
                  >
                    <div className="progress-bar" style={{ width: `${profileStrength}%` }}></div>
                  </div>
                  <p className="small text-secondary mb-0">
                    {profileStrength === 100
                      ? "Your profile is 100% complete. Great job keeping everything updated!"
                      : `Your profile is ${profileStrength}% complete. Complete ${remainingStrengthFields} more field${remainingStrengthFields > 1 ? "s" : ""} to reach 100%.`}
                  </p>
                </div>
              </div>

              <div className="card mentor-edit-side-card border-0 shadow-sm">
                <div className="card-body p-3 p-md-4">
                  <h2 className="h6 fw-bold mb-2">Security</h2>
                  <p className="small text-secondary mb-3">
                    Ensure your account is using a long, random password to stay secure.
                  </p>
                  <button type="button" className="btn btn-outline-warning w-100 mentor-edit-password-btn">
                    Change Password
                  </button>
                </div>
              </div>
            </div>

            <div className="col-12 col-lg-9">
              <div className="card mentor-edit-card border-0 shadow-sm mb-4">
                <div className="card-body p-3 p-md-4 p-lg-4">
                  <h2 className="h6 fw-bold mb-4">General Information</h2>
                  <div className="row g-3">
                    <div className="col-12 col-md-6">
                      <label className="form-label mentor-edit-label">Full Name</label>
                      <input className="form-control mentor-edit-input" name="fullName" value={formValues.fullName} onChange={handleChange} />
                    </div>
                    <div className="col-12 col-md-6">
                      <label className="form-label mentor-edit-label">Company</label>
                      <input className="form-control mentor-edit-input" name="company" value={formValues.company} onChange={handleChange} />
                    </div>
                    <div className="col-12">
                      <label className="form-label mentor-edit-label">Professional Title</label>
                      <input className="form-control mentor-edit-input" name="professionalTitle" value={formValues.professionalTitle} onChange={handleChange} />
                    </div>
                    <div className="col-12 col-md-6">
                      <label className="form-label mentor-edit-label">Years of Experience</label>
                      <input type="number" min="0" className="form-control mentor-edit-input" name="yearsOfExperience" value={formValues.yearsOfExperience} onChange={handleChange} />
                      <div className="form-text mentor-edit-help">Shown as &quot;x years&quot; on your profile</div>
                    </div>
                    <div className="col-12 col-md-6">
                      <label className="form-label mentor-edit-label">Hourly Rate (₹)</label>
                      <input type="number" min="0" className="form-control mentor-edit-input" name="hourlyRate" value={formValues.hourlyRate} onChange={handleChange} />
                      <div className="form-text mentor-edit-help">Intro call shown at half this rate</div>
                    </div>
                    <div className="col-12">
                      <label className="form-label mentor-edit-label">Experience Description</label>
                      <textarea rows="4" className="form-control mentor-edit-input" name="experienceDescription" value={formValues.experienceDescription} onChange={handleChange} />
                      <div className="form-text mentor-edit-help">Shown in the Experience section of your profile</div>
                    </div>
                  </div>
                </div>
              </div>

              <div className="card mentor-edit-card border-0 shadow-sm mb-4">
                <div className="card-body p-3 p-md-4 p-lg-4">
                  <h2 className="h6 fw-bold mb-4">Education Information</h2>
                  <div className="row g-3">
                    <div className="col-12">
                      <label className="form-label mentor-edit-label">University / Institute</label>
                      <input className="form-control mentor-edit-input" name="universityInstitute" value={formValues.universityInstitute} onChange={handleChange} />
                    </div>
                    <div className="col-12 col-md-6">
                      <label className="form-label mentor-edit-label">Field of Study</label>
                      <input className="form-control mentor-edit-input" name="fieldOfStudy" value={formValues.fieldOfStudy} onChange={handleChange} />
                    </div>
                    <div className="col-12 col-md-6">
                      <label className="form-label mentor-edit-label">Status / Graduation Year</label>
                      <input className="form-control mentor-edit-input" name="graduationYear" value={formValues.graduationYear} onChange={handleChange} />
                    </div>
                  </div>
                </div>
              </div>

              <div className="card mentor-edit-card border-0 shadow-sm mb-4">
                <div className="card-body p-3 p-md-4 p-lg-4">
                  <h2 className="h6 fw-bold mb-4">About Me</h2>
                  <label className="form-label mentor-edit-label">Bio</label>
                  <textarea rows="4" className="form-control mentor-edit-input" name="bio" value={formValues.bio} onChange={handleChange} />
                </div>
              </div>

              <div className="card mentor-edit-card border-0 shadow-sm mb-4">
                <div className="card-body p-3 p-md-4 p-lg-4">
                  <h2 className="h6 fw-bold mb-4">Skills & Badges</h2>
                  <label className="form-label mentor-edit-label">Specialties (Comma Separated)</label>
                  <input className="form-control mentor-edit-input" name="specialties" value={formValues.specialties} onChange={handleChange} />
                </div>
              </div>

              <div className="card mentor-edit-card border-0 shadow-sm mb-4">
                <div className="card-body p-3 p-md-4 p-lg-4">
                  <h2 className="h6 fw-bold mb-4">Session Pricing (₹)</h2>
                  <div className="row g-3">
                    <div className="col-12 col-md-4">
                      <label className="form-label mentor-edit-label">1:1 Intro Call (30 min)</label>
                      <input type="number" min="0" className="form-control mentor-edit-input" name="introCall" value={formValues.introCall} onChange={handleChange} />
                    </div>
                    <div className="col-12 col-md-4">
                      <label className="form-label mentor-edit-label">Standard Session (1 hr)</label>
                      <input type="number" min="0" className="form-control mentor-edit-input" name="standardSession" value={formValues.standardSession} onChange={handleChange} />
                    </div>
                    <div className="col-12 col-md-4">
                      <label className="form-label mentor-edit-label">Monthly Retainer</label>
                      <input type="number" min="0" className="form-control mentor-edit-input" name="monthlyRetainer" value={formValues.monthlyRetainer} onChange={handleChange} />
                    </div>
                  </div>
                </div>
              </div>

              <div className="card mentor-edit-card border-0 shadow-sm mb-4">
                <div className="card-body p-3 p-md-4 p-lg-4">
                  <h2 className="h6 fw-bold mb-3">Mentorship Areas</h2>
                  <p className="small text-secondary mb-4">
                    Select the areas where you can guide students. These will appear on your public profile.
                  </p>
                  <div className="row g-3">
                    {MENTORSHIP_OPTIONS.map((area) => {
                      const checked = selectedAreas.includes(area.value);

                      return (
                        <div className="col-12 col-md-6" key={area.value}>
                          <label className={`mentor-area-tile ${checked ? "is-selected" : ""}`}>
                            <input
                              type="checkbox"
                              className="form-check-input mentor-area-check"
                              checked={checked}
                              onChange={() => handleAreaToggle(area.value)}
                            />
                            <div>
                              <div className="fw-semibold small mb-1">{area.title}</div>
                              <div className="small text-secondary">{area.description}</div>
                            </div>
                          </label>
                        </div>
                      );
                    })}
                  </div>

                  <div className="d-flex justify-content-end gap-2 mt-4 flex-wrap">
                    <button type="button" className="btn btn-light border px-4" onClick={handleReset}>
                      Cancel
                    </button>
                    <button type="submit" className="btn btn-primary px-4 mentor-edit-save-btn" disabled={saving}>
                      {saving ? "Saving..." : "Save Changes"}
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </form>
        </div>
      </main>

      <Footer variant="main" />
    </div>
  );
}

export default MentorProfileEditPage;