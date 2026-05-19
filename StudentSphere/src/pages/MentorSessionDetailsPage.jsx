import { NavLink, useLocation, useNavigate, useParams } from "react-router-dom";
import { useRef, useState } from "react";
import Header from "../components/layout/Header";
import Footer from "../components/layout/Footer";
import { rules, useFormValidation } from "../validation/formValidation";
import { bookMentorSession, uploadSessionAttachment } from "../utils/mentorSessionApi";

const mentorFallback = {
  name: "Mentor",
  role: "Senior Mentor",
  rating: "N/A",
  reviews: 0,
  image: "https://images.unsplash.com/photo-1560250097-0b93528c311a?auto=format&fit=crop&w=300&q=80",
};

function MentorSessionDetailsPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const { mentorSlug } = useParams();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [attachmentFile, setAttachmentFile] = useState(null);
  const attachmentInputRef = useRef(null);

  const bookingSelection = location.state?.bookingSelection || {
    dateLabel: new Date().toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" }),
    time: "09:00 AM",
  };

  const mentor = location.state?.mentor || mentorFallback;
  const sessionFee = Number(
    location.state?.sessionDetails?.sessionFee ?? mentor?.sessionFee ?? mentor?.hourlyRate ?? 50,
  );
  const durationMinutes = location.state?.sessionDetails?.durationMinutes ?? 60;
  const sessionTypeLabel = location.state?.sessionDetails?.sessionTypeLabel || 'Standard Session';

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
    onSubmit: async (formValues) => {
      setSubmitMessage("");
      try {
        setIsSubmitting(true);

        // Parse the date and time
        const dateObj = new Date(bookingSelection.dateLabel);
        const [startTime, ampm] = bookingSelection.time.split(" ");

        let attachmentUrl = null;
        if (attachmentFile) {
          const uploadedAttachment = await uploadSessionAttachment(attachmentFile);
          attachmentUrl = uploadedAttachment?.url || null;
        }

        // Prepare session data
        const sessionData = {
          mentorId: mentor.id,
          sessionDate: dateObj.toISOString(),
          startTime: bookingSelection.time,
          endTime: bookingSelection.time, // Will be calculated on backend
          sessionGoal: formValues.goal,
          topicsDescription: formValues.topics,
          communicationTool: formValues.tool,
          sessionFee: sessionFee,
          attachmentUrl,
        };

        // Book the session
        const response = await bookMentorSession(sessionData);

        if (response.success) {
          // Navigate to payment page with session details
          navigate(`/mentor/${mentorSlug}/book-session/payment`, {
            state: {
              mentor,
              bookingSelection,
              sessionDetails: {
                goal: formValues.goal,
                topics: formValues.topics,
                tool: formValues.tool,
                attachmentName: formValues.attachmentName,
                durationMinutes,
                sessionFee,
                sessionTypeLabel,
              },
              sessionId: response.data?._id,
            },
          });
        } else {
          setSubmitMessage(response.message || "Failed to book session. Please try again.");
        }
      } catch (error) {
        console.error("Error booking session:", error);
        setSubmitMessage(error.message || "Failed to proceed. Please try again.");
      } finally {
        setIsSubmitting(false);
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
                      <input
                        ref={attachmentInputRef}
                        type="file"
                        className="d-none"
                        accept=".pdf,.doc,.docx,.zip"
                        onChange={(event) => {
                          const selectedFile = event.target.files?.[0] || null;
                          setAttachmentFile(selectedFile);
                          handleChange({
                            target: {
                              name: "attachmentName",
                              value: selectedFile ? selectedFile.name : "",
                            },
                          });
                        }}
                      />
                      <button
                        type="button"
                        className="btn session-upload-box w-100"
                        onClick={() => {
                          attachmentInputRef.current?.click();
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
                      disabled={isSubmitting}
                    >
                      {isSubmitting ? "Processing..." : "Proceed to Payment"}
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
                        {bookingSelection.dateLabel}
                      </p>
                    </div>
                    <div>
                      <p className="small text-secondary text-uppercase mb-1">
                        Time
                      </p>
                      <p className="mb-0 fw-semibold">
                        {bookingSelection.time}
                      </p>
                    </div>
                    <div>
                      <p className="small text-secondary text-uppercase mb-1">
                        Price
                      </p>
                      <p className="mb-0 fw-semibold">₹{sessionFee} / hour</p>
                    </div>
                  </div>

                  <p className="small text-secondary text-center mb-0">
                    Fill the details above and click Proceed to Payment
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
