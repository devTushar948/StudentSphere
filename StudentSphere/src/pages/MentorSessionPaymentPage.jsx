import { useMemo, useState } from "react";
import { NavLink, useLocation, useNavigate, useParams } from "react-router-dom";
import { useFormValidation } from "../validation/formValidation";
import Header from "../components/layout/Header";
import Footer from "../components/layout/Footer";
import { createPaymentOrder, verifyPayment } from "../utils/paymentApi";

const fallbackMentor = {
  name: "Dr. Aris Thorne",
  role: "Computer Science • Senior Developer",
  image:
    "https://images.unsplash.com/photo-1570295999919-56ceb5ecca61?auto=format&fit=crop&w=300&q=80",
};

function formatSlugName(slug) {
  return (slug || "")
    .split("-")
    .filter(Boolean)
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(" ");
}

function MentorSessionPaymentPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const { mentorSlug } = useParams();
  const [submitMessage, setSubmitMessage] = useState("");
  const [submitError, setSubmitError] = useState("");

  const mentor = location.state?.mentor || {
    ...fallbackMentor,
    name: formatSlugName(mentorSlug) || fallbackMentor.name,
  };
  const sessionFee = Number(
    location.state?.sessionDetails?.sessionFee ?? mentor?.sessionFee ?? 50,
  );

  // Generate unique ID if sessionId not provided
  const [uniqueSessionId] = useState(
    () => location.state?.sessionId || `temp_session_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`
  );
  const sessionId = uniqueSessionId;

  const bookingSelection = location.state?.bookingSelection || {
    day: 24,
    dateLabel: "October 24, 2023",
    time: "10:00 AM - 11:00 AM",
  };

  const sessionDetails = location.state?.sessionDetails || {
    goal: "Interview preparation",
    topics: "System design interview preparation for senior backend roles",
    tool: "Google Meet",
    attachmentName: "",
    durationMinutes: 60,
    sessionFee,
  };

  const initialValues = {
    paypalEmail: "",
  };

  const {
    values,
    errors,
    handleChange,
    handleBlur,
    handleSubmit,
    getInputClass,
  } = useFormValidation({
    initialValues,
    validationRules: {},
    onSubmit: async () => {
      setSubmitMessage("");
      setSubmitError("");
      try {
        if (!window.Razorpay) {
          throw new Error("Razorpay checkout is not available. Please reload the page and try again.");
        }

        if (!totalAmount || totalAmount <= 0) {
          throw new Error("Invalid payment amount. Please try again.");
        }

        const orderResponse = await createPaymentOrder({
          amount: totalAmount,
          sessionId: sessionId || undefined,
        });

        const { order, keyId } = orderResponse;

        const options = {
          key: keyId,
          amount: order.amount,
          currency: order.currency,
          name: "StudentSphere",
          description: "Mentor session payment",
          order_id: order.id,
          handler: async (response) => {
            try {
              await verifyPayment({
                razorpay_order_id: response.razorpay_order_id,
                razorpay_payment_id: response.razorpay_payment_id,
                razorpay_signature: response.razorpay_signature,
                sessionId,
              });

              setSubmitMessage(
                "Payment successful. Your session has been confirmed.",
              );

              setTimeout(() => {
                navigate("/mentor");
              }, 1500);
            } catch (verifyError) {
              setSubmitError(
                verifyError.message || "Payment verification failed",
              );
            }
          },
          prefill: {
            name: mentor.name,
          },
          theme: {
            color: "#0d6efd",
          },
          modal: {
            ondismiss: () => {
              setSubmitError("Payment was cancelled.");
            },
          },
        };

        const razorpayInstance = new window.Razorpay(options);
        razorpayInstance.on("payment.failed", (response) => {
          setSubmitError(
            response?.error?.description || "Payment failed. Please try again.",
          );
        });
        razorpayInstance.open();
      } catch (error) {
        setSubmitError(error.message || "Failed to process payment");
      }
    },
  });

  const serviceFee = useMemo(
    () => Number((Number(sessionDetails.sessionFee) * 0.05).toFixed(2)),
    [sessionDetails.sessionFee],
  );
  const totalAmount = useMemo(
    () => Number((Number(sessionDetails.sessionFee) + serviceFee).toFixed(2)),
    [sessionDetails.sessionFee, serviceFee],
  );

  return (
    <div className="mentor-payment-page bg-body-tertiary min-vh-100 d-flex flex-column">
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
            <span className="text-primary fw-semibold">Review & Pay</span>
          </p>

          <div className="row g-3 g-lg-4 align-items-start">
            <div className="col-12 col-lg-8">
              <h1 className="h2 fw-bold mb-1">Review & Pay</h1>
              <p className="text-secondary mb-4">
                Almost there! Review your session details.
              </p>

              <div className="card border-0 shadow-sm payment-session-card mb-3">
                <div className="card-body p-3 p-md-4">
                  <p className="small text-uppercase text-secondary fw-semibold mb-2">
                    Mentorship Session
                  </p>
                  <div className="d-flex align-items-center gap-2 mb-3">
                    <img
                      src={mentor.image || fallbackMentor.image}
                      alt={mentor.name}
                      className="payment-mentor-avatar"
                      onError={(e) => {
                        e.target.src = fallbackMentor.image;
                      }}
                    />
                    <div>
                      <p className="fw-semibold mb-0">{mentor.name}</p>
                      <p className="small text-primary mb-0">{mentor.role}</p>
                    </div>
                  </div>

                  <div className="row g-2">
                    <div className="col-6 col-md-3">
                      <p className="small text-secondary mb-1">Date</p>
                      <p className="fw-semibold mb-0">
                        {bookingSelection.dateLabel ||
                          `Oct ${bookingSelection.day}, 2023`}
                      </p>
                    </div>
                    <div className="col-6 col-md-3">
                      <p className="small text-secondary mb-1">Time</p>
                      <p className="fw-semibold mb-0">
                        {bookingSelection.time}
                      </p>
                    </div>
                    <div className="col-6 col-md-3">
                      <p className="small text-secondary mb-1">Session Type</p>
                      <p className="fw-semibold mb-0">
                        {sessionDetails.sessionTypeLabel || 'Standard Session'}
                      </p>
                    </div>
                    <div className="col-6 col-md-3">
                      <p className="small text-secondary mb-1">Price</p>
                      <p className="fw-semibold mb-0">
                        ₹{sessionDetails.sessionFee.toFixed(2)}
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              {submitError && (
                <div className="alert alert-danger mb-3">{submitError}</div>
              )}

              <div className="card border-0 shadow-sm payment-form-card">
                <div className="card-body p-3 p-md-4">
                  <form
                    className="row g-3"
                    onSubmit={handleSubmit}
                    noValidate
                  >
                    <div className="col-12">
                      <label className="form-label payment-label">
                        PayPal Email
                      </label>
                      <input
                        name="paypalEmail"
                        className={getInputClass(
                          "paypalEmail",
                          "form-control payment-input",
                        )}
                        placeholder="you@example.com"
                        value={values.paypalEmail}
                        onChange={handleChange}
                        onBlur={handleBlur}
                      />
                      {errors.paypalEmail && (
                        <div className="invalid-feedback d-block small">
                          {errors.paypalEmail}
                        </div>
                      )}
                    </div>

                    <div className="col-12 mt-3">
                      <button type="submit" className="btn btn-primary w-100">
                        Continue to PayPal
                      </button>
                    </div>
                  </form>
                </div>
              </div>
            </div>

            <div className="col-12 col-lg-4">
              <div className="card border-0 shadow-sm payment-summary-card">
                <div className="card-body p-3 p-md-4">
                  <h2 className="h4 fw-bold mb-3">Summary</h2>

                  <div className="d-flex justify-content-between small mb-2">
                    <span className="text-secondary">Session Fee</span>
                    <strong>₹{sessionDetails.sessionFee.toFixed(2)}</strong>
                  </div>
                  <div className="d-flex justify-content-between small mb-3">
                    <span className="text-secondary">Service Fee</span>
                    <strong>₹{serviceFee.toFixed(2)}</strong>
                  </div>

                  <div className="d-flex justify-content-between align-items-center payment-total-row mb-3 pt-3 border-top">
                    <span className="fw-semibold">Total Amount</span>
                    <strong className="payment-total-amount">
                      ₹{totalAmount.toFixed(2)}
                    </strong>
                  </div>

                  {submitMessage && (
                    <div className="alert alert-success mb-3 small">
                      {submitMessage}
                    </div>
                  )}

                  <form onSubmit={handleSubmit} noValidate>
                    <button type="submit" className="btn btn-primary w-100">
                      Confirm & Book Session ›
                    </button>
                  </form>

                  <p className="small text-secondary text-center mt-3 mb-0">
                    By clicking Confirm & Book Session, you agree to Student
                    Sphere's Terms of Service and Privacy Policy.
                  </p>
                </div>
              </div>
            </div>
          </div>

          <div className="mt-4">
            <button
              type="button"
              className="btn btn-light border"
              onClick={() =>
                navigate(`/mentor/${mentorSlug}/book-session/details`)
              }
            >
              ← Back to Session Details
            </button>
          </div>
        </div>
      </main>

      <Footer variant="main" />
    </div>
  );
}

export default MentorSessionPaymentPage;
