import { useMemo, useState } from "react";
import { NavLink, useLocation, useNavigate, useParams } from "react-router-dom";
import { rules, useFormValidation } from "../validation/formValidation";
import Header from "../components/layout/Header";
import Footer from "../components/layout/Footer";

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
    sessionFee: 50,
  };

  const [paymentMethod, setPaymentMethod] = useState("card");

  const cardValidationRules = {
    cardholderName: [
      rules.required("Cardholder name is required"),
      rules.alphabetic(),
      rules.minLength(3),
      rules.maxLength(50),
    ],
    cardNumber: [
      rules.required("Card number is required"),
      rules.numeric(),
      rules.minLength(16, "Card number must be 16 digits"),
      rules.maxLength(16, "Card number must be 16 digits"),
    ],
    expiryDate: [
      rules.required("Expiry date is required"),
      rules.minLength(5, "Expiry date must be MM/YY format"),
    ],
    cvv: [
      rules.required("CVV is required"),
      rules.numeric(),
      rules.minLength(3, "CVV must be 3 digits"),
      rules.maxLength(4, "CVV must be maximum 4 digits"),
    ],
  };

  const paypalValidationRules = {
    paypalEmail: [rules.required("PayPal email is required"), rules.email()],
  };

  const validationRules =
    paymentMethod === "card" ? cardValidationRules : paypalValidationRules;

  const initialValues =
    paymentMethod === "card"
      ? {
          cardholderName: "",
          cardNumber: "",
          expiryDate: "",
          cvv: "",
          paypalEmail: "",
        }
      : {
          cardholderName: "",
          cardNumber: "",
          expiryDate: "",
          cvv: "",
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
    validationRules,
    onSubmit: (formValues) => {
      setSubmitMessage("");
      setSubmitError("");
      try {
        console.log("Payment submitted:", formValues);
        setSubmitMessage(
          "Session confirmed successfully. You will receive a confirmation email shortly.",
        );
        setTimeout(() => {
          navigate("/mentor");
        }, 1500);
      } catch (error) {
        setSubmitError(error.message || "Failed to process payment");
      }
    },
  });

  const serviceFee = useMemo(
    () => Number((sessionDetails.sessionFee * 0.05).toFixed(2)),
    [sessionDetails.sessionFee],
  );
  const totalAmount = useMemo(
    () => Number((sessionDetails.sessionFee + serviceFee).toFixed(2)),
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
                      src={mentor.image}
                      alt={mentor.name}
                      className="payment-mentor-avatar"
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
                      <p className="small text-secondary mb-1">Duration</p>
                      <p className="fw-semibold mb-0">
                        {sessionDetails.durationMinutes} Minutes
                      </p>
                    </div>
                    <div className="col-6 col-md-3">
                      <p className="small text-secondary mb-1">Price</p>
                      <p className="fw-semibold mb-0">
                        ${sessionDetails.sessionFee.toFixed(2)}
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              <h2 className="h4 fw-bold mb-3">Payment Method</h2>

              <div className="d-flex gap-2 mb-3">
                <button
                  type="button"
                  className={`btn payment-method-btn ${paymentMethod === "card" ? "active" : ""}`}
                  onClick={() => setPaymentMethod("card")}
                >
                  Card
                </button>
                <button
                  type="button"
                  className={`btn payment-method-btn ${paymentMethod === "paypal" ? "active" : ""}`}
                  onClick={() => setPaymentMethod("paypal")}
                >
                  PayPal
                </button>
              </div>

              {submitError && (
                <div className="alert alert-danger mb-3">{submitError}</div>
              )}

              <div className="card border-0 shadow-sm payment-form-card">
                <div className="card-body p-3 p-md-4">
                  {paymentMethod === "card" ? (
                    <form
                      className="row g-3"
                      onSubmit={handleSubmit}
                      noValidate
                    >
                      <div className="col-12">
                        <label className="form-label payment-label">
                          Cardholder Name
                        </label>
                        <input
                          name="cardholderName"
                          className={getInputClass(
                            "cardholderName",
                            "form-control payment-input",
                          )}
                          placeholder="John Doe"
                          value={values.cardholderName}
                          onChange={handleChange}
                          onBlur={handleBlur}
                        />
                        {errors.cardholderName && (
                          <div className="invalid-feedback d-block small">
                            {errors.cardholderName}
                          </div>
                        )}
                      </div>
                      <div className="col-12">
                        <label className="form-label payment-label">
                          Card Number
                        </label>
                        <input
                          name="cardNumber"
                          className={getInputClass(
                            "cardNumber",
                            "form-control payment-input",
                          )}
                          placeholder="0000 0000 0000 0000"
                          value={values.cardNumber}
                          onChange={handleChange}
                          onBlur={handleBlur}
                        />
                        {errors.cardNumber && (
                          <div className="invalid-feedback d-block small">
                            {errors.cardNumber}
                          </div>
                        )}
                      </div>
                      <div className="col-6">
                        <label className="form-label payment-label">
                          Expiry Date
                        </label>
                        <input
                          name="expiryDate"
                          className={getInputClass(
                            "expiryDate",
                            "form-control payment-input",
                          )}
                          placeholder="MM / YY"
                          value={values.expiryDate}
                          onChange={handleChange}
                          onBlur={handleBlur}
                        />
                        {errors.expiryDate && (
                          <div className="invalid-feedback d-block small">
                            {errors.expiryDate}
                          </div>
                        )}
                      </div>
                      <div className="col-6">
                        <label className="form-label payment-label">CVV</label>
                        <input
                          name="cvv"
                          className={getInputClass(
                            "cvv",
                            "form-control payment-input",
                          )}
                          placeholder="•••"
                          value={values.cvv}
                          onChange={handleChange}
                          onBlur={handleBlur}
                        />
                        {errors.cvv && (
                          <div className="invalid-feedback d-block small">
                            {errors.cvv}
                          </div>
                        )}
                      </div>

                      <div className="col-12 mt-3">
                        <button type="submit" className="btn btn-primary w-100">
                          Confirm Payment
                        </button>
                      </div>
                    </form>
                  ) : (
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
                  )}
                </div>
              </div>
            </div>

            <div className="col-12 col-lg-4">
              <div className="card border-0 shadow-sm payment-summary-card">
                <div className="card-body p-3 p-md-4">
                  <h2 className="h4 fw-bold mb-3">Summary</h2>

                  <div className="d-flex justify-content-between small mb-2">
                    <span className="text-secondary">Session Fee</span>
                    <strong>${sessionDetails.sessionFee.toFixed(2)}</strong>
                  </div>
                  <div className="d-flex justify-content-between small mb-3">
                    <span className="text-secondary">Service Fee</span>
                    <strong>${serviceFee.toFixed(2)}</strong>
                  </div>

                  <div className="d-flex justify-content-between align-items-center payment-total-row mb-3 pt-3 border-top">
                    <span className="fw-semibold">Total Amount</span>
                    <strong className="payment-total-amount">
                      ${totalAmount.toFixed(2)}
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
