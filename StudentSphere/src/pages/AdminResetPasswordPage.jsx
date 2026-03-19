import { useState } from 'react'
import { useNavigate } from 'react-router-dom'

function AdminResetPasswordPage() {
  const navigate = useNavigate()
  const [currentPassword, setCurrentPassword] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [error, setError] = useState('')

  const isStrongPassword = newPassword.length >= 8 && /\d/.test(newPassword) && /[^A-Za-z0-9]/.test(newPassword)

  const handleSubmit = (event) => {
    event.preventDefault()

    if (!currentPassword || !newPassword || !confirmPassword) {
      setError('Please complete all password fields.')
      return
    }

    if (!isStrongPassword) {
      setError('New password must be at least 8 characters and include one number and one special character.')
      return
    }

    if (newPassword !== confirmPassword) {
      setError('New password and confirm password do not match.')
      return
    }

    setError('')
    window.alert('Admin password updated successfully.')
    navigate('/login', { replace: true })
  }

  return (
    <main className="forgot-layout">
      <section className="forgot-art-panel">
        <div className="forgot-art-inner admin-reset-art-inner">
          <div className="admin-reset-icon-wrap">
            <span className="admin-reset-icon">🛡</span>
          </div>
          <h1 className="forgot-art-title">Secure Your Account</h1>
          <p className="forgot-art-subtitle admin-reset-art-subtitle">
            Update your password regularly to keep your data safe and maintain the integrity of your Student Sphere workspace.
          </p>
        </div>
      </section>

      <section className="forgot-form-panel">
        <div className="forgot-form-wrap text-start">
          <p className="forgot-brand mb-2">
            <span className="student-brand-icon">✦</span> Student Sphere
          </p>

          <h2 className="forgot-title">Change Password</h2>
          <p className="forgot-subtitle text-start mb-4">Please enter your new password below to update your security settings.</p>

          <form className="d-grid gap-3" onSubmit={handleSubmit}>
            <div>
              <label className="form-label login-label">Current Password</label>
              <input
                type="password"
                className="form-control login-input"
                placeholder="Enter current password"
                value={currentPassword}
                onChange={(event) => setCurrentPassword(event.target.value)}
                required
              />
            </div>

            <div>
              <label className="form-label login-label">New Password</label>
              <input
                type="password"
                className="form-control login-input"
                placeholder="Enter new password"
                value={newPassword}
                onChange={(event) => setNewPassword(event.target.value)}
                required
              />
              <p className="small text-secondary mt-2 mb-0">Must be at least 8 characters with one number and one special character.</p>
            </div>

            <div>
              <label className="form-label login-label">Confirm New Password</label>
              <input
                type="password"
                className="form-control login-input"
                placeholder="Confirm new password"
                value={confirmPassword}
                onChange={(event) => setConfirmPassword(event.target.value)}
                required
              />
            </div>

            {error && <p className="small text-danger mb-0">{error}</p>}

            <button type="submit" className="btn login-submit-btn">Update Password →</button>
          </form>

          <button type="button" className="btn btn-link text-decoration-none fw-semibold forgot-back-btn p-0" onClick={() => navigate('/login')}>
            Cancel and return to Settings
          </button>
        </div>
      </section>
    </main>
  )
}

export default AdminResetPasswordPage
