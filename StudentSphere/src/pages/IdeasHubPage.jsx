import Header from '../components/layout/Header'
import Footer from '../components/layout/Footer'
import { NavLink } from 'react-router-dom'

const filters = [
  'All Ideas',
  'Artificial Intelligence',
  'Sustainability',
  'FinTech',
  'HealthTech',
  'Biotechnology',
  'Social Impact',
]

const ideas = [
  {
    slug: 'ai-personalized-learning-assistant',
    tag: 'AI & ML',
    title: 'AI-Powered Campus Navigation',
    description:
      'A mobile app using AR and deep learning to help new students navigate complex campus buildings while providing real-time room updates.',
    author: 'Sarah Jenkins',
    role: 'Computer Science Senior',
    likes: 124,
    comments: 18,
    tone: 'ih-tag-blue',
  },
  {
    slug: 'zero-waste-cafeteria-system',
    tag: 'Sustainability',
    title: 'Zero-Waste Cafeteria System',
    description:
      'A closed-loop composting initiative that transforms university food waste into organic fertilizer for campus landscaping, managed by students.',
    author: 'Marcus Thorne',
    role: 'Environmental Science',
    likes: 89,
    comments: 32,
    tone: 'ih-tag-green',
  },
  {
    slug: 'peer-to-peer-book-exchange',
    tag: 'FinTech',
    title: 'Peer-to-Peer Book Exchange',
    description:
      'A blockchain-based platform for students to securely buy, sell, or trade textbooks without heavy markup fees from traditional campus stores.',
    author: 'Elena Rodriguez',
    role: 'Finance Major',
    likes: 210,
    comments: 56,
    tone: 'ih-tag-yellow',
  },
  {
    slug: 'student-wellness-wearable',
    tag: 'HealthTech',
    title: 'Student Wellness Wearable',
    description:
      'A low-cost wristband and integrated software designed to monitor exam-related stress and alert university health services if high-risk markers appear.',
    author: 'Liam Patel',
    role: 'Bioengineering Sophomore',
    likes: 45,
    comments: 9,
    tone: 'ih-tag-red',
  },
  {
    slug: 'language-exchange-buddy',
    tag: 'Social Impact',
    title: 'Language Exchange Buddy',
    description:
      'An algorithm-matching platform that pairs international students with local students for mutual language learning and cultural integration.',
    author: 'Yuki Tanaka',
    role: 'Linguistics Department',
    likes: 312,
    comments: 44,
    tone: 'ih-tag-violet',
  },
  {
    slug: 'decentralized-tutoring-network',
    tag: 'Education',
    title: 'Decentralized Tutoring Network',
    description:
      'A marketplace where students can monetize their expertise in specific subjects, utilizing a meritocratic rating system based on verified sessions.',
    author: 'David Kim',
    role: 'Business Administration',
    likes: 178,
    comments: 21,
    tone: 'ih-tag-purple',
  },
]

function IdeasHubPage() {
  return (
    <div className="ideas-hub-page bg-body-tertiary">
      <Header variant="main" showSearch searchPlaceholder="Search ideas..." />

      <section className="py-4 py-lg-5 border-bottom">
        <div className="container">
          <div className="d-flex justify-content-between align-items-start flex-wrap gap-3 mb-3">
            <div>
              <h1 className="fw-bold mb-2">Ideas Hub</h1>
              <p className="text-secondary mb-0 ideas-subtitle">
                Collaborate on the next big breakthrough. Explore projects, find partners, and spark innovation across campus.
              </p>
            </div>
            <NavLink to="/ideas-hub/submit" className="btn btn-primary px-3 mt-1">
              ⊕ Post an Idea
            </NavLink>
          </div>

          <div className="d-flex gap-2 flex-wrap mb-4">
            {filters.map((filter, index) => (
              <button
                type="button"
                key={filter}
                className={`btn btn-sm rounded-pill ${index === 0 ? 'btn-primary' : 'btn-light border'}`}
              >
                {filter}
              </button>
            ))}
          </div>

          <div className="row g-3 g-lg-4">
            {ideas.map((item) => (
              <div className="col-12 col-lg-4" key={item.title}>
                <article className="card border-0 shadow-sm rounded-4 ih-card h-100">
                  <div className="card-body p-3 p-lg-4 d-flex flex-column">
                    <div className="d-flex justify-content-between align-items-center mb-2">
                      <span className={`ih-tag ${item.tone}`}>{item.tag}</span>
                      <button type="button" className="btn btn-sm p-0 text-secondary" aria-label="Save idea">
                        ⌑
                      </button>
                    </div>

                    <h2 className="h4 fw-bold mb-2 ih-title">{item.title}</h2>
                    <p className="text-secondary small mb-3 ih-description">{item.description}</p>

                    <div className="d-flex align-items-center gap-2 mb-3 mt-auto">
                      <div className="ih-author-dot"></div>
                      <div>
                        <p className="mb-0 fw-semibold small">{item.author}</p>
                        <p className="mb-0 text-secondary ih-author-role">{item.role}</p>
                      </div>
                    </div>

                    <div className="d-flex justify-content-between align-items-center pt-2 border-top">
                      <div className="small text-secondary d-flex gap-3">
                        <span>👍 {item.likes}</span>
                        <span>💬 {item.comments}</span>
                      </div>
                      <NavLink to={`/ideas-hub/${item.slug}`} className="btn btn-link text-decoration-none p-0 small fw-semibold">
                        View Details →
                      </NavLink>
                    </div>
                  </div>
                </article>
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

export default IdeasHubPage
