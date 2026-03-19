import { useState } from 'react'
import { useNavigate } from 'react-router-dom'

function ResetPasswordPage() {
  const navigate = useNavigate()
  const [newPassword, setNewPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [error, setError] = useState('')

  const hasMinLength = newPassword.length >= 8
  const hasUppercase = /[A-Z]/.test(newPassword)
  const hasLowercase = /[a-z]/.test(newPassword)
  const hasNumber = /\d/.test(newPassword)
  const hasSpecial = /[^A-Za-z0-9]/.test(newPassword)

  const handleReset = (event) => {
    event.preventDefault()

    if (!newPassword || !confirmPassword) {
      setError('Please fill all password fields.')
      return
    }

    if (newPassword !== confirmPassword) {
      setError('Passwords do not match.')
      return
    }

    if (!(hasMinLength && hasUppercase && hasLowercase && hasNumber && hasSpecial)) {
      setError('Please meet all security requirements before continuing.')
      return
    }

    setError('')
    window.alert('Password reset successfully. Please sign in with your new password.')
    navigate('/login', { replace: true })
  }

  const checklist = [
    { label: '8+ characters', ok: hasMinLength },
    { label: 'Uppercase letter', ok: hasUppercase },
    { label: 'Lowercase letter', ok: hasLowercase },
    { label: 'One number', ok: hasNumber },
    { label: 'Special character', ok: hasSpecial },
  ]

  return (
    <main className="forgot-layout">
      <section className="forgot-art-panel">
        <div className="forgot-art-inner">
          <img
            src="https://images.unsplash.com/photo-1515879218367-8466d910aaa4?auto=format&fit=crop&w=900&q=80"
            alt="Cyber security illustration"
            className="forgot-art-image"
          />
          <h1 className="forgot-art-title">Secure Your Account</h1>
          <p className="forgot-art-subtitle">
            Create a strong password to keep your academic data safe and private. Join thousands of students securing their future.
          </p>
        </div>
      </section>

      <section className="forgot-form-panel">
        <div className="forgot-form-wrap">
          <p className="forgot-brand mb-2">
            <span className="student-brand-icon">✦</span> Student Sphere
          </p>

          <h2 className="forgot-title">Reset Password</h2>
          <p className="forgot-subtitle">Please enter your new security credentials below</p>

          <form className="d-grid gap-3" onSubmit={handleReset}>
            <div>
              <label className="form-label login-label">New Password</label>
              <input
                type="password"
                className="form-control login-input"
                placeholder="Enter your new password"
                value={newPassword}
                onChange={(event) => setNewPassword(event.target.value)}
                required
              />
            </div>

            <div>
              <label className="form-label login-label">Confirm New Password</label>
              <input
                type="password"
                className="form-control login-input"
                placeholder="Re-enter your new password"
                value={confirmPassword}
                onChange={(event) => setConfirmPassword(event.target.value)}
                required
              />
            </div>

            <div className="reset-checklist-box">
              <p className="mb-2 fw-bold reset-checklist-title">Security Checklist</p>
              <div className="row g-2">
                {checklist.map((item) => (
                  <div className="col-6" key={item.label}>
                    <p className={`mb-0 reset-check-item ${item.ok ? 'ok' : ''}`}>○ {item.label}</p>
                  </div>
                ))}
              </div>
            </div>

            {error && <p className="small text-danger mb-0">{error}</p>}

            <button type="submit" className="btn login-submit-btn">Reset Password</button>
          </form>

          <button type="button" className="btn btn-link text-decoration-none fw-semibold forgot-back-btn" onClick={() => navigate('/login')}>
            ← Back to Sign In
          </button>
        </div>
      </section>
    </main>
  )
}

export default ResetPasswordPage
