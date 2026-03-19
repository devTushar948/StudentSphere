import Header from '../components/layout/Header'
import Footer from '../components/layout/Footer'
import { useNavigate } from 'react-router-dom'
import { isAuthenticated } from '../utils/auth'

const mentors = [
  {
    slug: 'dr-sarah-jenkins',
    name: 'Dr. Sarah Jenkins',
    role: 'Senior Software Engineer at Google',
    expertise: 'Passionate about distributed systems and cloud architecture. Helping students navigate technical careers.',
    students: 42,
    rating: '4.9',
    image:
      'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=600&q=80',
  },
  {
    slug: 'marcus-chen',
    name: 'Marcus Chen',
    role: 'Lead Product Designer at Airbnb',
    expertise: 'Expert in UX research and interaction design. I focus on building ethical products that create impact.',
    students: 28,
    rating: '4.8',
    image:
      'https://images.unsplash.com/photo-1546456073-6712f79251bb?auto=format&fit=crop&w=600&q=80',
  },
  {
    slug: 'aisha-khan',
    name: 'Aisha Khan',
    role: 'Data Scientist at Meta',
    expertise: 'Helping aspiring data scientists master Python, SQL, and Machine Learning. Specializing in career guidance.',
    students: 65,
    rating: '5.0',
    image:
      'https://images.unsplash.com/photo-1531123897727-8f129e1688ce?auto=format&fit=crop&w=600&q=80',
  },
  {
    slug: 'david-thompson',
    name: 'David Thompson',
    role: 'Venture Capitalist & Startup Advisor',
    expertise: '20+ years in the startup ecosystem. Mentoring student founders on fundraising, pitch decks, and finding PMF.',
    students: 112,
    rating: '4.7',
    image:
      'https://images.unsplash.com/photo-1568602471122-7832951cc4c5?auto=format&fit=crop&w=600&q=80',
  },
  {
    slug: 'elena-rodriguez',
    name: 'Elena Rodriguez',
    role: 'Head of Growth at Spotify',
    expertise: 'Focusing on digital marketing strategy and user acquisition. I help students build strong portfolios and case studies.',
    students: 35,
    rating: '4.9',
    image:
      'https://images.unsplash.com/photo-1487412720507-e7ab37603c6f?auto=format&fit=crop&w=600&q=80',
  },
  {
    slug: 'james-wilson',
    name: 'James Wilson',
    role: 'AI Ethics Researcher at DeepMind',
    expertise: 'Exploring the intersection of artificial intelligence and social policy. Mentoring students in responsible AI.',
    students: 19,
    rating: '4.6',
    image:
      'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=600&q=80',
  },
  {
    slug: 'maya-patel',
    name: 'Maya Patel',
    role: 'Content Strategy Lead at Netflix',
    expertise: 'Storytelling and brand development expert. I help creative students find their voice and build impactful portfolios.',
    students: 54,
    rating: '4.9',
    image:
      'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=600&q=80',
  },
  {
    slug: 'oliver-king',
    name: 'Oliver King',
    role: 'Mobile App Developer at Spotify',
    expertise: 'iOS and Android development specialist. Mentoring on Swift, Kotlin, and best practices in mobile architecture.',
    students: 31,
    rating: '4.8',
    image:
      'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?auto=format&fit=crop&w=600&q=80',
  },
]

function MentorPage() {
  const navigate = useNavigate()

  const handleViewProfile = (mentorSlug) => {
    const targetPath = `/mentor/${mentorSlug}`

    if (isAuthenticated()) {
      navigate(targetPath)
      return
    }

    const shouldLogin = window.confirm('Please login to view mentor profiles. Continue to Login?')

    if (shouldLogin) {
      navigate('/login', {
        state: {
          from: targetPath,
          message: 'Please login to view mentor profiles.',
        },
      })
    }
  }

  return (
    <div className="mentor-page bg-body-tertiary">
      <Header variant="main" showSearch searchPlaceholder="Search quizzes..." />

      <section className="py-5 border-bottom">
        <div className="container">
          <div className="text-center mb-4">
            <h1 className="mentor-title fw-bold mb-3">
              Find Your Perfect <span>Mentor</span>
            </h1>
            <p className="text-secondary mb-4 mentor-subtitle mx-auto">
              Connect with industry experts and academic leaders to accelerate your career growth and master new skills.
            </p>

            <div className="mentor-search-wrap d-flex gap-2 justify-content-center mb-3 flex-wrap">
              <input
                type="search"
                className="form-control mentor-search-input"
                placeholder="Search by name, role, or company (e.g. Google Engineer)"
              />
              <button type="button" className="btn btn-primary px-4">
                Search
              </button>
            </div>

            <div className="d-flex gap-2 justify-content-center flex-wrap">
              <button type="button" className="btn btn-light border btn-sm px-4">Expertise</button>
              <button type="button" className="btn btn-light border btn-sm px-4">Availability</button>
              <button type="button" className="btn btn-light border btn-sm px-4">Rating</button>
              <button type="button" className="btn btn-light border btn-sm px-4">More Filters</button>
            </div>
          </div>

          <div className="d-flex justify-content-between align-items-end flex-wrap gap-2 mb-3 mt-5">
            <h2 className="h3 fw-bold mb-0">Featured Mentors <span className="text-secondary fw-normal">(124)</span></h2>
            <p className="small text-secondary mb-0">Sort by: <span className="text-primary fw-semibold">Relevance</span></p>
          </div>

          <div className="row g-3">
            {mentors.map((mentor) => (
              <div className="col-12 col-sm-6 col-xl-3" key={mentor.name}>
                <div className="card h-100 border-0 shadow-sm mentor-card rounded-4 overflow-hidden">
                  <div className="position-relative">
                    <img src={mentor.image} className="card-img-top mentor-photo" alt={mentor.name} />
                    <span className="mentor-rating">⭐ {mentor.rating}</span>
                  </div>
                  <div className="card-body p-3">
                    <h2 className="h5 fw-bold mb-1 mentor-name">{mentor.name}</h2>
                    <p className="text-primary small fw-semibold mb-2">{mentor.role}</p>
                    <p className="text-secondary small mb-3 mentor-expertise">{mentor.expertise}</p>

                    <div className="d-flex justify-content-between align-items-center pt-2 border-top">
                      <p className="small mb-0 text-secondary">
                        <span className="d-block text-uppercase mentor-label">Students</span>
                        <strong className="text-dark">{mentor.students} Mentored</strong>
                      </p>
                      <button type="button" onClick={() => handleViewProfile(mentor.slug)} className="btn btn-light border btn-sm px-3 text-primary fw-semibold">View Profile</button>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>

          <div className="d-flex justify-content-center mt-4 gap-1 mentor-pagination">
            <button type="button" className="btn btn-light border btn-sm">‹</button>
            <button type="button" className="btn btn-primary btn-sm px-3">1</button>
            <button type="button" className="btn btn-light border btn-sm px-3">2</button>
            <button type="button" className="btn btn-light border btn-sm px-3">3</button>
            <span className="px-2 text-secondary align-self-center">...</span>
            <button type="button" className="btn btn-light border btn-sm px-3">12</button>
            <button type="button" className="btn btn-light border btn-sm">›</button>
          </div>
        </div>
      </section>

      <Footer variant="main" />
    </div>
  )
}

export default MentorPage
