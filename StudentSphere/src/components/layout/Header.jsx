import { NavLink } from "react-router-dom";
import { getUserRole, isAuthenticated } from "../../utils/auth";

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
  showRegister = true,
}) {
  const userIsAuthenticated = isAuthenticated();
  const userRole = userIsAuthenticated ? getUserRole() : "student";
  const profilePath =
    userRole === "admin"
      ? "/admin/dashboard"
      : userRole === "mentor"
        ? "/mentor/dr-sarah-jenkins"
        : "/profile";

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
                    `nav-link px-1 px-lg-2 small fw-medium ${isActive ? "active text-primary fw-semibold" : "text-secondary"}`
                  }
                >
                  {item.label}
                </NavLink>
              </li>
            ))}
          </ul>

          <div className="d-flex align-items-center gap-2">
            {showSearch && (
              <input
                type="search"
                className="form-control form-control-sm header-search"
                placeholder={searchPlaceholder}
                aria-label={searchPlaceholder}
              />
            )}
            <button
              type="button"
              className="btn btn-sm icon-btn"
              aria-label="Notifications"
            >
              🔔
            </button>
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
