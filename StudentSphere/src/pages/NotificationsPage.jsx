import { useEffect, useState } from "react";
import { NavLink } from "react-router-dom";
import Header from "../components/layout/Header";
import Footer from "../components/layout/Footer";
import { getMyNotifications, markNotificationRead } from "../utils/notificationApi";

function formatNotificationDate(value) {
  if (!value) return "Just now";

  const date = new Date(value);
  if (Number.isNaN(date.getTime())) {
    return "Just now";
  }

  return date.toLocaleString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function NotificationsPage() {
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const loadNotifications = async () => {
      try {
        setLoading(true);
        setError("");
        const response = await getMyNotifications();
        setNotifications(response.data || []);
      } catch (err) {
        setError(err.message || "Failed to load notifications");
      } finally {
        setLoading(false);
      }
    };

    loadNotifications();
  }, []);

  const handleNotificationClick = async (notification) => {
    if (!notification.is_read) {
      try {
        await markNotificationRead(notification._id);
        setNotifications((current) =>
          current.map((item) => (item._id === notification._id ? { ...item, is_read: true } : item)),
        );
      } catch (err) {
        // Keep the page usable even if the read-state update fails.
      }
    }

    if (notification.link) {
      window.location.href = notification.link;
    }
  };

  return (
    <div className="bg-body-tertiary min-vh-100 d-flex flex-column">
      <Header variant="main" />

      <main className="py-4 py-md-5 flex-grow-1">
        <div className="container">
          <div className="d-flex justify-content-between align-items-end flex-wrap gap-2 mb-4">
            <div>
              <p className="small text-secondary mb-1">
                <NavLink to="/home" className="text-decoration-none text-secondary">Home</NavLink>
                <span className="mx-2">›</span>
                <span className="text-primary fw-semibold">Notifications</span>
              </p>
              <h1 className="h2 fw-bold mb-1">Notifications</h1>
              <p className="text-secondary mb-0">See all updates received on your account.</p>
            </div>
          </div>

          {error && <div className="alert alert-danger">{error}</div>}

          {loading ? (
            <div className="text-center py-5">
              <div className="spinner-border" role="status">
                <span className="visually-hidden">Loading...</span>
              </div>
              <p className="mt-3 text-secondary mb-0">Loading notifications...</p>
            </div>
          ) : notifications.length === 0 ? (
            <div className="card border-0 shadow-sm">
              <div className="card-body p-4 p-md-5 text-center">
                <h2 className="h5 fw-bold mb-2">No notifications yet</h2>
                <p className="text-secondary mb-0">You’ll see updates here when mentors or sessions trigger them.</p>
              </div>
            </div>
          ) : (
            <div className="d-grid gap-3">
              {notifications.map((notification) => (
                <button
                  key={notification._id}
                  type="button"
                  className={`card border-0 shadow-sm text-start ${notification.is_read ? "" : "border-primary"}`}
                  onClick={() => handleNotificationClick(notification)}
                >
                  <div className="card-body p-3 p-md-4">
                    <div className="d-flex justify-content-between align-items-start gap-3">
                      <div>
                        <div className="d-flex align-items-center gap-2 mb-2">
                          <h2 className="h6 fw-bold mb-0">{notification.title}</h2>
                          {!notification.is_read && <span className="badge bg-primary">New</span>}
                        </div>
                        <p className="text-secondary mb-2">{notification.message}</p>
                        <p className="small text-secondary mb-0">{formatNotificationDate(notification.createdAt)}</p>
                      </div>
                      <span className="small text-secondary text-uppercase">{notification.type}</span>
                    </div>
                  </div>
                </button>
              ))}
            </div>
          )}
        </div>
      </main>

      <Footer variant="main" />
    </div>
  );
}

export default NotificationsPage;