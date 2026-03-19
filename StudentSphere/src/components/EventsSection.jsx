const events = [
  {
    title: 'Tech Meetup 2026',
    date: '24 March 2026',
    venue: 'Auditorium Hall A',
  },
  {
    title: 'Career Guidance Session',
    date: '27 March 2026',
    venue: 'Seminar Room 3',
  },
  {
    title: 'Design Thinking Workshop',
    date: '02 April 2026',
    venue: 'Innovation Lab',
  },
]

function EventsSection() {
  return (
    <section id="events" className="py-5">
      <div className="container py-2">
        <div className="row g-4 align-items-stretch">
          <div className="col-12 col-lg-7">
            <div className="card h-100 border-0 shadow-sm">
              <div className="card-body p-4">
                <p className="text-primary fw-semibold small text-uppercase mb-1">Upcoming</p>
                <h3 className="fw-bold mb-3">Campus Events</h3>
                <div className="list-group list-group-flush">
                  {events.map((event) => (
                    <div className="list-group-item px-0" key={event.title}>
                      <h6 className="mb-1 fw-semibold">{event.title}</h6>
                      <p className="mb-0 text-secondary small">{event.date} • {event.venue}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>

          <div className="col-12 col-lg-5">
            <div className="card h-100 border-0 shadow-sm newsletter-panel">
              <div className="card-body p-4 d-flex flex-column">
                <p className="text-uppercase fw-semibold small mb-1 text-white-50">Stay Updated</p>
                <h3 className="fw-bold text-white mb-2">Weekly Student Digest</h3>
                <p className="mb-4 text-white-50">Get announcements, opportunities, and event reminders in your inbox.</p>

                <div className="mt-auto d-grid gap-2">
                  <input
                    type="email"
                    className="form-control"
                    placeholder="Enter your email"
                    aria-label="Email"
                  />
                  <button className="btn btn-light fw-semibold" type="button">
                    Subscribe
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

export default EventsSection
