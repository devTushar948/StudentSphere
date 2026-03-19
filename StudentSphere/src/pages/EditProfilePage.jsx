import Header from '../components/layout/Header'
import Footer from '../components/layout/Footer'
import { NavLink } from 'react-router-dom'

function EditProfilePage() {
  return (
    <div className="edit-profile-page d-flex flex-column min-vh-100">
      <Header variant="main" showRegister={false} />

      <section className="edit-profile-content py-4 py-md-5">
        <div className="container">
          <div className="d-flex align-items-start justify-content-between gap-3 flex-wrap mb-4">
            <div>
              <h1 className="h2 fw-bold mb-1">Edit Profile</h1>
              <p className="text-secondary mb-0">Manage your academic identity and account settings</p>
            </div>
            <NavLink to="/profile" className="btn btn-sm edit-back-btn px-3">
              ← Back to Profile
            </NavLink>
          </div>

          <form className="row g-3 g-lg-4">
            <div className="col-12 col-lg-8">
              <div className="card border-0 shadow-sm edit-block-card mb-3">
                <div className="card-body p-3 p-md-4">
                  <h2 className="h5 fw-bold mb-3">◌ Personal Information</h2>

                  <div className="d-flex align-items-center gap-3 mb-4 flex-wrap">
                    <div className="edit-avatar-wrap">
                      <img
                        src="https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=240&q=80"
                        alt="Alex Henderson"
                        className="edit-avatar"
                      />
                      <button type="button" className="edit-avatar-badge" aria-label="Change profile photo">
                        ✎
                      </button>
                    </div>
                    <div>
                      <p className="fw-semibold mb-1">Profile Photo</p>
                      <p className="small text-secondary mb-2">Upload a new photo to update your public profile. Max size: 2MB.</p>
                      <div className="d-flex align-items-center gap-3">
                        <button type="button" className="btn btn-sm edit-chip-btn">
                          Change Image
                        </button>
                        <button type="button" className="btn btn-sm btn-link text-secondary text-decoration-none p-0">
                          Remove
                        </button>
                      </div>
                    </div>
                  </div>

                  <div className="row g-3">
                    <div className="col-12 col-md-6">
                      <label htmlFor="fullName" className="form-label edit-label">
                        Full Name
                      </label>
                      <input id="fullName" className="form-control edit-input" type="text" defaultValue="Alex Henderson" />
                    </div>
                    <div className="col-12 col-md-6">
                      <label htmlFor="email" className="form-label edit-label">
                        Email Address
                      </label>
                      <input id="email" className="form-control edit-input" type="email" defaultValue="alex.henderson@university.edu" />
                    </div>
                    <div className="col-12 col-md-6">
                      <label htmlFor="phone" className="form-label edit-label">
                        Phone Number
                      </label>
                      <input id="phone" className="form-control edit-input" type="tel" defaultValue="+1 (555) 012-3456" />
                    </div>
                    <div className="col-12 col-md-6">
                      <label htmlFor="location" className="form-label edit-label">
                        Location
                      </label>
                      <input id="location" className="form-control edit-input" type="text" defaultValue="New York, USA" />
                    </div>
                  </div>
                </div>
              </div>

              <div className="card border-0 shadow-sm edit-block-card mb-3">
                <div className="card-body p-3 p-md-4">
                  <h2 className="h5 fw-bold mb-3">◈ Academic Details</h2>
                  <div className="row g-3">
                    <div className="col-12">
                      <label htmlFor="university" className="form-label edit-label">
                        University / College
                      </label>
                      <input id="university" className="form-control edit-input" type="text" defaultValue="Global Metropolitan University" />
                    </div>
                    <div className="col-12 col-md-6">
                      <label htmlFor="field" className="form-label edit-label">
                        Field of Study
                      </label>
                      <input id="field" className="form-control edit-input" type="text" defaultValue="Computer Science & AI" />
                    </div>
                    <div className="col-12 col-md-6">
                      <label htmlFor="year" className="form-label edit-label">
                        Year of Study
                      </label>
                      <select id="year" className="form-select edit-input" defaultValue="Junior (Year 3)">
                        <option>Freshman (Year 1)</option>
                        <option>Sophomore (Year 2)</option>
                        <option>Junior (Year 3)</option>
                        <option>Senior (Year 4)</option>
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
                    <p className="small text-secondary mb-0">Last changed 3 months ago</p>
                  </div>
                  <button type="button" className="btn btn-sm edit-chip-btn px-3">
                    Change Password
                  </button>
                </div>
              </div>
            </div>

            <div className="col-12 col-lg-4">
              <div className="card border-0 shadow-sm edit-side-card mb-3">
                <div className="card-body p-3 p-md-4">
                  <h3 className="h6 fw-bold mb-3">Profile Strength</h3>
                  <div className="progress edit-progress mb-2" role="progressbar" aria-label="Profile strength" aria-valuenow="85" aria-valuemin="0" aria-valuemax="100">
                    <div className="progress-bar" style={{ width: '85%' }}></div>
                  </div>
                  <p className="small text-secondary mb-0">Your profile is 85% complete. Add a bio to reach 100%.</p>
                </div>
              </div>

              <div className="card border-0 shadow-sm edit-side-tip mb-3">
                <div className="card-body p-3 p-md-4">
                  <h3 className="h6 fw-bold edit-tip-title mb-2">Academic Tip</h3>
                  <p className="small mb-0 text-secondary">
                    Keeping your university and field of study updated helps our AI match you with the best mentors and relevant study groups.
                  </p>
                </div>
              </div>

              <div className="card border-0 shadow-sm edit-side-card">
                <div className="card-body p-3 p-md-4">
                  <h3 className="h6 fw-bold mb-3">Quick Links</h3>
                  <ul className="list-unstyled mb-0 d-grid gap-2 small">
                    <li className="text-secondary">◌ Privacy Settings</li>
                    <li className="text-secondary">◌ Notification Preferences</li>
                    <li className="text-secondary">◌ Connected Accounts</li>
                  </ul>
                </div>
              </div>
            </div>

            <div className="col-12">
              <div className="d-flex justify-content-center justify-content-md-end align-items-center gap-3 mt-2">
                <button type="button" className="btn btn-link text-secondary text-decoration-none px-2">
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary px-4 edit-save-btn">
                  Save Changes
                </button>
              </div>
            </div>
          </form>
        </div>
      </section>

      <Footer variant="main" />
    </div>
  )
}

export default EditProfilePage
