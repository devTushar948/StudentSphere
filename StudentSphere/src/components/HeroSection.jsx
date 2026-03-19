function HeroSection() {
  return (
    <header id="home" className="py-5 py-lg-6 hero-bg border-bottom">
      <div className="container py-4">
        <div className="row align-items-center g-4 g-lg-5">
          <div className="col-12 col-lg-6">
            <p className="text-uppercase text-primary fw-semibold mb-2 small">Student Community Platform</p>
            <h1 className="display-5 fw-bold mb-3">Learn, Connect, and Grow with StudentSphere</h1>
            <p className="text-secondary mb-4">
              Access courses, track progress, and join campus events in one simple platform made for students.
            </p>
            <div className="d-flex flex-column flex-sm-row gap-2">
              <a href="#courses" className="btn btn-primary btn-lg">
                Explore Courses
              </a>
              <a href="#features" className="btn btn-outline-primary btn-lg">
                View Features
              </a>
            </div>
          </div>

          <div className="col-12 col-lg-6">
            <div className="card shadow-sm border-0">
              <img
                src="https://images.unsplash.com/photo-1523240795612-9a054b0db644?auto=format&fit=crop&w=1200&q=80"
                className="card-img-top hero-image"
                alt="Students collaborating"
              />
              <div className="card-body">
                <h5 className="card-title mb-1">Today at a Glance</h5>
                <p className="text-secondary mb-0">3 classes, 2 assignments due, and 1 networking event.</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </header>
  )
}

export default HeroSection
