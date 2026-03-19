const features = [
  {
    title: 'Smart Dashboard',
    text: 'View your timetable, assignments, and upcoming activities in one place.',
  },
  {
    title: 'Course Hub',
    text: 'Browse notes, video lessons, and quizzes with quick filtering options.',
  },
  {
    title: 'Peer Community',
    text: 'Discuss topics, ask questions, and collaborate with classmates.',
  },
  {
    title: 'Event Calendar',
    text: 'Stay updated with college fests, workshops, and society meetups.',
  },
]

function FeaturesSection() {
  return (
    <section id="features" className="py-5">
      <div className="container py-2">
        <div className="d-flex justify-content-between align-items-end mb-4 flex-wrap gap-2">
          <div>
            <p className="text-primary fw-semibold small text-uppercase mb-1">Why StudentSphere</p>
            <h2 className="fw-bold mb-0">Core Features</h2>
          </div>
          <a href="#" className="btn btn-sm btn-outline-secondary">
            View All
          </a>
        </div>

        <div className="row g-3 g-lg-4">
          {features.map((feature) => (
            <div className="col-12 col-md-6" key={feature.title}>
              <div className="card h-100 border-0 shadow-sm">
                <div className="card-body p-4">
                  <h5 className="fw-semibold mb-2">{feature.title}</h5>
                  <p className="text-secondary mb-0">{feature.text}</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}

export default FeaturesSection
