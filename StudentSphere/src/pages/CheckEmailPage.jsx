import { useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'

function CheckEmailPage() {
  const navigate = useNavigate()
  const location = useLocation()
  const email = location.state?.email || 'user@example.com'
  const [resetPath, setResetPath] = useState(location.state?.resetPath || '/reset-password')
  const [statusMessage, setStatusMessage] = useState('')
  const [isResending, setIsResending] = useState(false)

  const handleResend = async () => {
    setStatusMessage('')
    setIsResending(true)

    try {
      const response = await fetch('/api/auth/forgot-password', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ email }),
      })

      const result = await response.json()

      if (!response.ok) {
        throw new Error(result.message || 'Failed to resend reset email')
      }

      if (result.resetPath) {
        setResetPath(result.resetPath)
      }

      setStatusMessage(`Reset email resent to ${email}.`)
    } catch (error) {
      setStatusMessage(error.message || 'Failed to resend reset email')
    } finally {
      setIsResending(false)
    }
  }

  return (
    <main className="forgot-layout">
      <section className="forgot-art-panel">
        <div className="forgot-art-inner">
          <img
            src="https://images.unsplash.com/photo-1454165804606-c3d57bc86b40?auto=format&fit=crop&w=1000&q=80"
            alt="Security illustration"
            className="forgot-art-image"
          />
          <h1 className="forgot-art-title">Security first approach</h1>
          <p className="forgot-art-subtitle">Student Sphere ensures your data remains private and protected at all times.</p>
        </div>
      </section>

      <section className="forgot-form-panel">
        <div className="forgot-form-wrap">
          <p className="forgot-brand mb-2">
            <span className="student-brand-icon">✦</span> Student Sphere
          </p>

          <div className="check-mail-icon">✉</div>

          <h2 className="forgot-title">Check your email</h2>
          <p className="forgot-subtitle mb-4">
            We've sent a password reset link to <strong>{email}</strong>. Please check your inbox and follow the instructions.
          </p>

          {statusMessage && <p className="small text-secondary mb-3">{statusMessage}</p>}

          <a
            href="https://mail.google.com"
            target="_blank"
            rel="noreferrer"
            className="btn login-submit-btn w-100"
          >
            Open Email App
          </a>

          <button type="button" className="btn w-100 check-resend-btn mt-3" onClick={handleResend} disabled={isResending}>
            {isResending ? 'Resending...' : 'Resend Email'}
          </button>

          <button type="button" className="btn w-100 check-email-link-btn mt-3" onClick={() => navigate(resetPath)}>
            Open Reset Link
          </button>

          <button type="button" className="btn btn-link text-decoration-none fw-semibold forgot-back-btn" onClick={() => navigate('/login')}>
            ← Back to Sign In
          </button>
        </div>
      </section>
    </main>
  )
}

export default CheckEmailPage
