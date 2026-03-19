const courses = [
  {
    title: 'Frontend Development',
    level: 'Beginner to Intermediate',
    lessons: '32 Lessons',
    image:
      'https://images.unsplash.com/photo-1515879218367-8466d910aaa4?auto=format&fit=crop&w=900&q=80',
  },
  {
    title: 'Data Structures',
    level: 'Intermediate',
    lessons: '28 Lessons',
    image:
      'https://images.unsplash.com/photo-1517694712202-14dd9538aa97?auto=format&fit=crop&w=900&q=80',
  },
  {
    title: 'UI/UX Basics',
    level: 'Beginner',
    lessons: '20 Lessons',
    image:
      'https://images.unsplash.com/photo-1498050108023-c5249f4df085?auto=format&fit=crop&w=900&q=80',
  },
]

function CoursesSection() {
  return (
    <section id="courses" className="py-5 bg-white border-top border-bottom">
      <div className="container py-2">
        <div className="mb-4">
          <p className="text-primary fw-semibold small text-uppercase mb-1">Learning Paths</p>
          <h2 className="fw-bold mb-0">Popular Courses</h2>
        </div>

        <div className="row g-4">
          {courses.map((course) => (
            <div className="col-12 col-md-6 col-lg-4" key={course.title}>
              <div className="card h-100 border-0 shadow-sm">
                <img src={course.image} className="card-img-top course-image" alt={course.title} />
                <div className="card-body">
                  <h5 className="card-title fw-semibold">{course.title}</h5>
                  <p className="card-text text-secondary mb-1">{course.level}</p>
                  <p className="card-text small text-secondary mb-3">{course.lessons}</p>
                  <a href="#" className="btn btn-primary btn-sm">
                    Start Course
                  </a>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}

export default CoursesSection
