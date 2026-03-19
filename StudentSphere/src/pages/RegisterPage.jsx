import { useState } from 'react'
import { NavLink } from 'react-router-dom'

function RegisterPage() {
  const [role, setRole] = useState('student')

  return (
    <main className="register-layout">
      <section className="register-art-panel">
        <div className="register-overlay"></div>
        <div className="register-art-content">
          <div className="register-badge">✦</div>
          <h1 className="register-art-title">Join Student Sphere</h1>
          <p className="register-art-subtitle">Compete in quizzes, share ideas, and learn from mentors. Your academic journey starts here.</p>

          <div className="row g-2 register-stats mt-2">
            <div className="col-4">
              <div className="register-stat-box">
                <p className="register-stat-value mb-0">50k+</p>
                <p className="register-stat-label mb-0">Students</p>
              </div>
            </div>
            <div className="col-4">
              <div className="register-stat-box">
                <p className="register-stat-value mb-0">1.2k</p>
                <p className="register-stat-label mb-0">Mentors</p>
              </div>
            </div>
            <div className="col-4">
              <div className="register-stat-box">
                <p className="register-stat-value mb-0">4.9</p>
                <p className="register-stat-label mb-0">Rating</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="register-form-panel">
        <div className="register-form-wrap">
          <h2 className="register-title">Create Account</h2>
          <p className="register-subtitle">Join our community of lifelong learners.</p>

          <div className="register-role-switch mb-3">
            <button
              type="button"
              className={`btn register-role-btn ${role === 'student' ? 'active' : ''}`}
              onClick={() => setRole('student')}
            >
              Student
            </button>
            <button
              type="button"
              className={`btn register-role-btn ${role === 'mentor' ? 'active' : ''}`}
              onClick={() => setRole('mentor')}
            >
              Mentor
            </button>
          </div>

          <form className="row g-3">
            <div className="col-12">
              <label className="form-label register-label">Full Name</label>
              <input type="text" className="form-control register-input" placeholder="John Doe" />
            </div>

            <div className="col-12">
              <label className="form-label register-label">Email Address</label>
              <input type="email" className="form-control register-input" placeholder="john@example.com" />
            </div>

            <div className="col-12 col-md-6">
              <label className="form-label register-label">Password</label>
              <input type="password" className="form-control register-input" placeholder="••••••••" />
            </div>

            <div className="col-12 col-md-6">
              <label className="form-label register-label">Confirm Password</label>
              <input type="password" className="form-control register-input" placeholder="••••••••" />
            </div>

            <div className="col-12">
              <label className="form-label register-label">Phone Number</label>
              <input type="tel" className="form-control register-input" placeholder="+1 (555) 000-0000" />
            </div>

            {role === 'student' ? (
              <>
                <div className="col-12 col-md-6">
                  <label className="form-label register-label">College / University</label>
                  <input type="text" className="form-control register-input" placeholder="Stanford University" />
                </div>

                <div className="col-12 col-md-6">
                  <label className="form-label register-label">Year of Study</label>
                  <select className="form-select register-input" defaultValue="Freshman">
                    <option>Freshman</option>
                    <option>Sophomore</option>
                    <option>Junior</option>
                    <option>Senior</option>
                  </select>
                </div>
              </>
            ) : (
              <>
                <div className="col-12 col-md-6">
                  <label className="form-label register-label">Primary Expertise</label>
                  <input type="text" className="form-control register-input" placeholder="Machine Learning" />
                </div>

                <div className="col-12 col-md-6">
                  <label className="form-label register-label">Years of Experience</label>
                  <select className="form-select register-input" defaultValue="3+ years">
                    <option>1-2 years</option>
                    <option>3+ years</option>
                    <option>5+ years</option>
                    <option>10+ years</option>
                  </select>
                </div>

                <div className="col-12">
                  <label className="form-label register-label">Current Organization</label>
                  <input type="text" className="form-control register-input" placeholder="Tech University or Company" />
                </div>
              </>
            )}

            <div className="col-12">
              <label className="form-label register-label">Upload Profile Image</label>
              <button type="button" className="btn register-upload-box w-100">
                Drag & drop or <span>browse</span>
                <small>JPG, PNG up to 5MB</small>
              </button>
            </div>

            <div className="col-12">
              <label className="d-flex gap-2 align-items-start register-terms">
                <input type="checkbox" className="form-check-input mt-1" />
                <span>
                  I agree to the <NavLink to="#">Terms of Service</NavLink> and <NavLink to="#">Privacy Policy</NavLink>.
                </span>
              </label>
            </div>

            <div className="col-12">
              <button type="submit" className="btn register-submit-btn w-100">
                {role === 'student' ? 'Create Student Account →' : 'Create Mentor Account →'}
              </button>
            </div>
          </form>

          <p className="register-login-line mb-0">
            Already have an account?{' '}
            <NavLink to="/login" className="text-decoration-none fw-semibold">
              Login
            </NavLink>
          </p>
        </div>
      </section>
    </main>
  )
}

export default RegisterPage
