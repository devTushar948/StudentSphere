import { useEffect, useRef, useState } from "react";
import { NavLink } from "react-router-dom";
import { getUserRole, isAuthenticated } from "../../utils/auth";
import { getMyNotifications, markNotificationRead } from "../../utils/notificationApi";
import { respondFollowRequest } from "../../utils/followApi";

const navLinks = [
  { to: "/home", label: "Home" },
  { to: "/quiz", label: "Quiz Arena" },
  { to: "/ideas-hub", label: "Ideas Hub" },
  { to: "/leaderboard", label: "Leaderboard" },
  { to: "/mentor", label: "Mentors" },
];

function Header({
  variant = "main",
  showSearch = false,
  searchPlaceholder = "Search...",
  searchValue = "",
  onSearch,
  showRegister = true,
}) {
  const userIsAuthenticated = isAuthenticated();
  const userRole = userIsAuthenticated ? getUserRole() : "student";
  const profilePath =
    userRole === "admin"
      ? "/admin/dashboard"
      : userRole === "mentor"
        ? "/mentor/me"
        : "/profile";
  const [notifications, setNotifications] = useState([]);
  const [notificationOpen, setNotificationOpen] = useState(false);
  const [notificationLoading, setNotificationLoading] = useState(false);
  const [respondingRequestId, setRespondingRequestId] = useState("");
  const notificationMenuRef = useRef(null);

  useEffect(() => {
    if (!userIsAuthenticated) {
      return;
    }

    const loadNotifications = async () => {
      try {
        setNotificationLoading(true);
        const response = await getMyNotifications();
        setNotifications(response.data || []);
      } catch (error) {
        setNotifications([]);
      } finally {
        setNotificationLoading(false);
      }
    };

    loadNotifications();
  }, [userIsAuthenticated]);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (notificationMenuRef.current && !notificationMenuRef.current.contains(event.target)) {
        setNotificationOpen(false);
      }
    };

    if (notificationOpen) {
      document.addEventListener("mousedown", handleClickOutside);
    }

    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [notificationOpen]);

  const handleToggleNotifications = async () => {
    if (!userIsAuthenticated) {
      return;
    }

    setNotificationOpen((current) => !current);

    if (notifications.length === 0 && !notificationLoading) {
      try {
        setNotificationLoading(true);
        const response = await getMyNotifications();
        setNotifications(response.data || []);
      } catch (error) {
        setNotifications([]);
      } finally {
        setNotificationLoading(false);
      }
    }
  };

  const handleNotificationClick = async (notification) => {
    try {
      await markNotificationRead(notification._id);
      setNotifications((current) =>
        current.map((item) =>
          item._id === notification._id ? { ...item, is_read: true } : item,
        ),
      );
    } catch (error) {
      // Ignore read-state failures to keep the dropdown usable.
    }

    if (notification.link) {
      window.location.href = notification.link;
    }
  };

  const handleAcceptFollowRequest = async (event, notification) => {
    event.preventDefault();
    event.stopPropagation();

    const requestId = notification?.payload?.requestId;
    if (!requestId) {
      return;
    }

    try {
      setRespondingRequestId(requestId);
      await respondFollowRequest(requestId, "accept");
      await markNotificationRead(notification._id);
      setNotifications((current) =>
        current.map((item) =>
          item._id === notification._id
            ? {
                ...item,
                is_read: true,
                payload: {
                  ...(item.payload || {}),
                  status: "accepted",
                },
              }
            : item,
        ),
      );
    } catch (error) {
      // Keep dropdown stable on request failure.
    } finally {
      setRespondingRequestId("");
    }
  };

  if (variant === "auth") {
    return (
      <header className="bg-white border-bottom">
        <div className="container py-3 d-flex justify-content-between align-items-center">
          <NavLink
            className="h4 mb-0 text-decoration-none text-primary fw-bold"
            to="/home"
          >
            StudentSphere
          </NavLink>
          <div className="d-flex gap-2">
            <NavLink to="/login" className="btn btn-outline-primary btn-sm">
              Login
            </NavLink>
            <NavLink to="/register" className="btn btn-primary btn-sm">
              Register
            </NavLink>
          </div>
        </div>
      </header>
    );
  }

  if (variant === "quiz") {
    return (
      <header className="quiz-header border-bottom bg-white">
        <div className="container-fluid px-3 px-md-4 py-3">
          <div className="row align-items-center g-3">
            <div className="col-12 col-lg-3 d-flex align-items-center gap-2">
              <div className="logo-mark" aria-hidden="true"></div>
              <div>
                <NavLink
                  to="/home"
                  className="h5 mb-0 fw-bold text-dark text-decoration-none d-inline-block"
                >
                  Student Sphere
                </NavLink>
                <p className="small mb-0 text-secondary">
                  Programming Level 1: Fundamentals
                </p>
              </div>
            </div>

            <div className="col-12 col-lg-6">
              <div className="d-flex justify-content-between align-items-center mb-1">
                <span className="small fw-semibold text-uppercase quiz-primary">
                  Quiz Progress
                </span>
                <span className="small text-secondary">Question 4 of 15</span>
              </div>
              <div
                className="progress"
                role="progressbar"
                aria-label="Quiz progress"
                aria-valuenow="27"
                aria-valuemin="0"
                aria-valuemax="100"
              >
                <div
                  className="progress-bar quiz-progress"
                  style={{ width: "27%" }}
                ></div>
              </div>
            </div>

            <div className="col-12 col-lg-3 d-flex justify-content-lg-end align-items-center gap-2">
              <button
                type="button"
                className="btn btn-light border timer-pill fw-semibold"
              >
                <span className="me-1">◷</span> 12 : 45
              </button>
              <NavLink
                to={profilePath}
                className="btn btn-light border px-3"
                aria-label="Go to profile"
              >
                ⚙
              </NavLink>
            </div>
          </div>
        </div>
      </header>
    );
  }

  return (
    <nav className="navbar navbar-expand-lg bg-white border-bottom sticky-top student-nav">
      <div className="container py-2">
        <NavLink
          className="navbar-brand fw-bold student-brand d-flex align-items-center gap-2"
          to="/home"
        >
          <span className="student-brand-icon">S</span>
          <span>Student Sphere</span>
        </NavLink>

        <button
          className="navbar-toggler"
          type="button"
          data-bs-toggle="collapse"
          data-bs-target="#mainNav"
          aria-controls="mainNav"
          aria-expanded="false"
          aria-label="Toggle navigation"
        >
          <span className="navbar-toggler-icon"></span>
        </button>

        <div className="collapse navbar-collapse" id="mainNav">
          <ul className="navbar-nav mx-auto mb-2 mb-lg-0 gap-lg-2">
            {navLinks.map((item) => (
              <li key={`${item.label}-${item.to}`} className="nav-item">
                <NavLink
                  to={item.to}
                  className={({ isActive }) =>
                    `nav-link px-1 px-lg-2 fs-5 fw-medium ${isActive ? "active text-primary fw-semibold" : "text-secondary"}`
                  }
                >
                  {item.label}
                </NavLink>
              </li>
            ))}
          </ul>

          <div className="d-flex align-items-center gap-2">
            {userIsAuthenticated && (
              <div className="position-relative" ref={notificationMenuRef}>
                <button
                  type="button"
                  className="btn btn-sm icon-btn"
                  aria-label="Notifications"
                  onClick={handleToggleNotifications}
                >
                  🔔
                </button>
                {notificationOpen && (
                  <div
                    className="position-absolute end-0 mt-2 bg-white border rounded-3 shadow-sm p-2"
                    style={{ width: "320px", zIndex: 1050, maxHeight: "360px", overflowY: "auto" }}
                  >
                    <div className="d-flex align-items-center justify-content-between px-1 pb-2 border-bottom">
                      <span className="fw-semibold small">Notifications</span>
                      <span className="small text-secondary">{notifications.length}</span>
                    </div>
                    <div className="pt-2 d-grid gap-2">
                      {notifications.length === 0 ? (
                        <div className="text-secondary small px-1 py-2">No notifications yet.</div>
                      ) : (
                        notifications.map((notification) => (
                          <div
                            key={notification._id}
                            role="button"
                            tabIndex={0}
                            className="text-start btn btn-light border-0 px-2 py-2 rounded-2 w-100"
                            onClick={() => handleNotificationClick(notification)}
                            onKeyDown={(event) => {
                              if (event.key === "Enter") {
                                handleNotificationClick(notification);
                              }
                            }}
                          >
                            <div className="fw-semibold small mb-1">{notification.title}</div>
                            <div className="small text-secondary">{notification.message}</div>
                            {notification?.payload?.action === "follow_request" && notification?.payload?.status === "pending" && (
                              <div className="mt-2 d-flex justify-content-end">
                                <button
                                  type="button"
                                  className="btn btn-primary btn-sm"
                                  onClick={(event) => handleAcceptFollowRequest(event, notification)}
                                  disabled={respondingRequestId === notification?.payload?.requestId}
                                >
                                  {respondingRequestId === notification?.payload?.requestId ? "Accepting..." : "Accept"}
                                </button>
                              </div>
                            )}
                          </div>
                        ))
                      )}
                    </div>
                    <div className="pt-2 border-top mt-2 text-center">
                      <NavLink to="/notifications" className="small text-decoration-none">
                        View all notifications
                      </NavLink>
                    </div>
                  </div>
                )}
              </div>
            )}
            <NavLink
              to="/messages"
              className="btn btn-sm icon-btn d-inline-flex align-items-center justify-content-center"
              aria-label="Messages"
            >
              💬
            </NavLink>
            {!showSearch && showRegister && !userIsAuthenticated && (
              <NavLink className="btn btn-sm btn-primary px-3" to="/login">
                Login
              </NavLink>
            )}
            {userIsAuthenticated && (
              <NavLink
                to={profilePath}
                className="profile-dot"
                aria-label="Profile"
              />
            )}
          </div>
        </div>
      </div>
    </nav>
  );
}

export default Header;
