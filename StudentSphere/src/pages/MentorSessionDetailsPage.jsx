import { NavLink, useLocation, useNavigate, useParams } from "react-router-dom";
import { useState } from "react";
import Header from "../components/layout/Header";
import Footer from "../components/layout/Footer";
import { rules, useFormValidation } from "../validation/formValidation";

const mentorFallback = {
  name: "Sarah Jenkins",
  role: "Senior Product Designer @ Meta",
  rating: "4.9",
  reviews: 124,
  image:
    "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=300&q=80",
};

function formatSlugName(slug) {
  return (slug || "")
    .split("-")
    .filter(Boolean)
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(" ");
}

function MentorSessionDetailsPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const { mentorSlug } = useParams();

  const bookingSelection = location.state?.bookingSelection || {
    day: 24,
    dateLabel: "October 24, 2023",
    time: "10:00 AM - 11:00 AM",
  };

  const mentor = location.state?.mentor || {
    ...mentorFallback,
    name: formatSlugName(mentorSlug) || mentorFallback.name,
  };

  const [submitMessage, setSubmitMessage] = useState("");

  const validationRules = {
    goal: [rules.required("Please select your session goal")],
    topics: [
      rules.required("Please describe your questions or topics"),
      rules.minLength(10, "Please provide at least 10 characters"),
      rules.maxLength(2000, "Topics cannot exceed 2000 characters"),
    ],
    tool: [rules.required("Please select a communication tool")],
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
      goal: "",
      topics: "",
      tool: "Google Meet",
      attachmentName: "",
    },
    validationRules,
    onSubmit: (formValues) => {
      setSubmitMessage("");
      try {
        navigate(`/mentor/${mentorSlug}/book-session/payment`, {
          state: {
            mentor,
            bookingSelection,
            sessionDetails: {
              goal: formValues.goal,
              topics: formValues.topics,
              tool: formValues.tool,
              attachmentName: formValues.attachmentName,
              durationMinutes: 60,
              sessionFee: 50,
            },
          },
        });
      } catch {
        setSubmitMessage("Failed to proceed. Please try again.");
      }
    },
  });

  return (
    <div className="mentor-session-details-page bg-body-tertiary min-vh-100 d-flex flex-column">
      <Header variant="main" />

      <main className="py-4 py-md-5 flex-grow-1">
        <div className="container">
          <p className="small text-secondary mb-3">
            <NavLink
              to="/mentor"
              className="text-decoration-none text-secondary"
            >
              Mentors
            </NavLink>
            <span className="mx-2">›</span>
            <NavLink
              to={`/mentor/${mentorSlug}`}
              className="text-decoration-none text-secondary"
            >
              {mentor.name}
            </NavLink>
            <span className="mx-2">›</span>
            <span className="text-primary fw-semibold">Session Details</span>
          </p>

          <div className="row g-3 g-lg-4 align-items-start">
            <div className="col-12 col-lg-8">
              <div className="card border-0 shadow-sm session-stepper-card mb-3">
                <div className="card-body p-3 p-md-4 d-flex justify-content-between align-items-center session-stepper-wrap">
                  <div className="session-step done">
                    <span className="session-step-dot">✓</span>
                    <p className="small mb-0">Calendar</p>
                  </div>
                  <div className="session-step active">
                    <span className="session-step-dot">⋯</span>
                    <p className="small mb-0">Details</p>
                  </div>
                  <div className="session-step">
                    <span className="session-step-dot">💳</span>
                    <p className="small mb-0">Payment</p>
                  </div>
                </div>
              </div>

              <div className="card border-0 shadow-sm session-form-card">
                <div className="card-body p-3 p-md-4 p-xl-5">
                  <h1 className="h3 fw-bold mb-2">
                    Tell {mentor.name.split(" ")[0]} about your session
                  </h1>
                  <p className="small text-secondary mb-4">
                    Providing clear context helps your mentor prepare and
                    ensures you get the most out of your time together.
                  </p>

                  <form
                    className="d-grid gap-3"
                    onSubmit={handleSubmit}
                    noValidate
                  >
                    {submitMessage && (
                      <div className="alert alert-danger mb-0">
                        {submitMessage}
                      </div>
                    )}

                    <div>
                      <label className="form-label session-label">
                        What is your primary goal for this session?
                      </label>
                      <select
                        name="goal"
                        className={getInputClass(
                          "goal",
                          "form-select session-input",
                        )}
                        value={values.goal}
                        onChange={handleChange}
                        onBlur={handleBlur}
                      >
                        <option value="">Select a goal</option>
                        <option>Interview preparation</option>
                        <option>Project architecture review</option>
                        <option>Career roadmap guidance</option>
                        <option>Portfolio feedback</option>
                      </select>
                      {errors.goal && (
                        <div className="invalid-feedback d-block small mt-2">
                          {errors.goal}
                        </div>
                      )}
                    </div>

                    <div>
                      <label className="form-label session-label">
                        Specific Questions or Topics
                      </label>
                      <textarea
                        name="topics"
                        className={getInputClass(
                          "topics",
                          "form-control session-input",
                        )}
                        rows="4"
                        placeholder="List specific questions or describe the project you'd like to discuss..."
                        value={values.topics}
                        onChange={handleChange}
                        onBlur={handleBlur}
                      ></textarea>
                      {errors.topics && (
                        <div className="invalid-feedback d-block small mt-2">
                          {errors.topics}
                        </div>
                      )}
                    </div>

                    <div>
                      <label className="form-label session-label">
                        Preferred Communication Tool
                      </label>
                      <select
                        name="tool"
                        className={getInputClass(
                          "tool",
                          "form-select session-input",
                        )}
                        value={values.tool}
                        onChange={handleChange}
                        onBlur={handleBlur}
                      >
                        <option>Google Meet</option>
                        <option>Zoom</option>
                        <option>Microsoft Teams</option>
                      </select>
                      {errors.tool && (
                        <div className="invalid-feedback d-block small mt-2">
                          {errors.tool}
                        </div>
                      )}
                    </div>

                    <div>
                      <label className="form-label session-label">
                        Attachments (Resume, Portfolio, Project Files)
                      </label>
                      <button
                        type="button"
                        className="btn session-upload-box w-100"
                        onClick={() => {
                          const newAttachment = values.attachmentName
                            ? ""
                            : "session-notes.pdf";
                          handleChange({
                            target: {
                              name: "attachmentName",
                              value: newAttachment,
                            },
                          });
                        }}
                      >
                        Click to upload or drag and drop
                        <small>
                          {values.attachmentName ||
                            "PDF, DOCX, or ZIP (max 10MB)"}
                        </small>
                      </button>
                    </div>

                    <button
                      type="submit"
                      className="btn btn-primary w-100 mt-3"
                    >
                      Proceed to Payment
                    </button>
                  </form>
                </div>
              </div>
            </div>

            <div className="col-12 col-lg-4">
              <div className="card border-0 shadow-sm session-summary-card mb-3">
                <div className="card-body p-3 p-md-4">
                  <h2 className="h5 fw-bold mb-3">Booking Summary</h2>
                  <div className="d-flex align-items-center gap-2 mb-3 pb-3 border-bottom">
                    <img
                      src={mentor.image}
                      alt={mentor.name}
                      className="session-summary-avatar"
                    />
                    <div>
                      <p className="mb-0 fw-semibold">{mentor.name}</p>
                      <p className="small text-secondary mb-0">{mentor.role}</p>
                      <p className="small text-primary mb-0">
                        ★ {mentor.rating} ({mentor.reviews} reviews)
                      </p>
                    </div>
                  </div>

                  <div className="d-grid gap-3 mb-3">
                    <div>
                      <p className="small text-secondary text-uppercase mb-1">
                        Date
                      </p>
                      <p className="mb-0 fw-semibold">
                        {bookingSelection.dateLabel ||
                          `October ${bookingSelection.day}, 2023`}
                      </p>
                    </div>
                    <div>
                      <p className="small text-secondary text-uppercase mb-1">
                        Time
                      </p>
                      <p className="mb-0 fw-semibold">
                        {bookingSelection.time} (EST)
                      </p>
                    </div>
                    <div>
                      <p className="small text-secondary text-uppercase mb-1">
                        Price
                      </p>
                      <p className="mb-0 fw-semibold">$45.00 / hour</p>
                    </div>
                  </div>

                  <p className="small text-secondary text-center mb-0">
                    Fill the details above and click Proceed to Payment
                  </p>
                </div>
              </div>

              <div className="card border-0 shadow-sm session-help-card">
                <div className="card-body p-3 p-md-4">
                  <p className="fw-semibold text-primary mb-1">Need help?</p>
                  <p className="small text-secondary mb-0">
                    Check our Booking Guide for tips on how to prepare for your
                    first mentorship session.
                  </p>
                </div>
              </div>
            </div>
          </div>

          <div className="mt-4">
            <button
              type="button"
              className="btn btn-light border"
              onClick={() => navigate(`/mentor/${mentorSlug}/book-session`)}
            >
              ← Back to Calendar
            </button>
          </div>
        </div>
      </main>

      <Footer variant="main" />
    </div>
  );
}

export default MentorSessionDetailsPage;
