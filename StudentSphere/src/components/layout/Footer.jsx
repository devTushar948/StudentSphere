function Footer({ variant = 'minimal' }) {
  if (variant === 'none') {
    return null
  }

  if (variant === 'main') {
    return (
      <footer className="bg-white py-5">
        <div className="container">
          <div className="row g-4">
            <div className="col-12 col-lg-3">
              <h3 className="h5 fw-bold mb-3 d-flex align-items-center gap-2">
                <span className="student-brand-icon">S</span>
                <span>Student Sphere</span>
              </h3>
              <p className="small text-secondary mb-0">
                The premier destination for academic growth, peer collaboration, and knowledge competition.
              </p>
            </div>
            <div className="col-6 col-lg-3">
              <h4 className="h6 fw-bold mb-3">Platform</h4>
              <ul className="list-unstyled small text-secondary d-grid gap-2 mb-0">
                <li>Quiz Arena</li>
                <li>Ideas Hub</li>
                <li>Leaderboard</li>
                <li>Mentors</li>
              </ul>
            </div>
            <div className="col-6 col-lg-3">
              <h4 className="h6 fw-bold mb-3">Support</h4>
              <ul className="list-unstyled small text-secondary d-grid gap-2 mb-0">
                <li>Help Center</li>
                <li>Community Guidelines</li>
                <li>Terms of Service</li>
                <li>Privacy Policy</li>
              </ul>
            </div>
            <div className="col-12 col-lg-3">
              <h4 className="h6 fw-bold mb-3">Connect</h4>
              <div className="d-flex gap-2">
                <a href="#" className="social-pill" aria-label="Twitter">𝕏</a>
                <a href="#" className="social-pill" aria-label="Instagram">◎</a>
                <a href="#" className="social-pill" aria-label="LinkedIn">in</a>
              </div>
            </div>
          </div>
          <div className="border-top mt-4 pt-3 text-center small text-secondary">
            © 2023 Student Sphere. All rights reserved. Built for learners worldwide.
          </div>
        </div>
      </footer>
    )
  }

  return (
    <footer className="footer-minimal bg-white border-top py-3">
      <div className="container text-center small text-secondary">
        © 2023 Student Sphere. All rights reserved.
      </div>
    </footer>
  )
}

export default Footer
