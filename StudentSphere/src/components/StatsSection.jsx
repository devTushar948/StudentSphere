const stats = [
  { label: 'Active Students', value: '8.2k+' },
  { label: 'Available Courses', value: '120+' },
  { label: 'Mentors', value: '75+' },
  { label: 'Campus Events', value: '40+' },
]

function StatsSection() {
  return (
    <section className="py-4 bg-white border-bottom">
      <div className="container">
        <div className="row g-3">
          {stats.map((item) => (
            <div className="col-6 col-lg-3" key={item.label}>
              <div className="card h-100 text-center border-0 shadow-sm">
                <div className="card-body py-4">
                  <h3 className="fw-bold text-primary mb-1">{item.value}</h3>
                  <p className="text-secondary mb-0 small">{item.label}</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}

export default StatsSection
