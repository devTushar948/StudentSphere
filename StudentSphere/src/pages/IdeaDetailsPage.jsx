import { NavLink, useParams } from 'react-router-dom'
import Header from '../components/layout/Header'
import Footer from '../components/layout/Footer'

const ideaDetails = {
  'ai-personalized-learning-assistant': {
    category: 'Education Technology',
    stage: 'Concept Phase',
    title: 'AI-Driven Personalized Learning Assistant for Neurodivergent Students',
    date: 'Oct 24, 2023',
    readTime: '8 min read',
    views: '1.2k views',
    heroImage: 'https://images.unsplash.com/photo-1518770660439-4636190af475?auto=format&fit=crop&w=1500&q=80',
    intro:
      'The current educational landscape often fails to accommodate the diverse cognitive needs of neurodivergent students. Our proposal introduces Synapse, an AI-powered companion designed to bridge this gap by dynamically adapting curriculum delivery based on real-time cognitive load indicators.',
    challenge:
      'Traditional Learning Management Systems (LMS) are linear. They assume a one-size-fits-all progression. For students with ADHD or Dyslexia, this linear path often leads to cognitive fatigue or disengagement. Synapse aims to solve this by implementing a non-linear, multi-modal feedback loop.',
    imageOne: 'https://images.unsplash.com/photo-1551288049-bebda4e38f71?auto=format&fit=crop&w=1200&q=80',
    imageTwo: 'https://images.unsplash.com/photo-1516116216624-53e697fedbea?auto=format&fit=crop&w=1200&q=80',
    features: [
      'Dynamic Scaffolding: AI identifies when a student is struggling and provides immediate, simplified breakdowns of complex concepts.',
      'Multi-modal Transformation: Text-heavy content is automatically converted into interactive diagrams, audio summaries, or gamified challenges.',
      'Predictive Focus Alerts: Using subtle engagement tracking to suggest breaks or shifts in medium before burnout occurs.',
    ],
    author: {
      name: 'Liam Carter',
      slug: 'liam-carter',
      role: 'MSc Artificial Intelligence',
      note:
        'Passionate about leveraging machine learning to build inclusive educational tools for the next generation of thinkers.',
      image: 'https://images.unsplash.com/photo-1568602471122-7832951cc4c5?auto=format&fit=crop&w=240&q=80',
    },
  },
}

const fallbackIdea = {
  category: 'Innovation',
  stage: 'Draft',
  title: 'Idea Details',
  date: 'Oct 24, 2023',
  readTime: '5 min read',
  views: '980 views',
  heroImage: 'https://images.unsplash.com/photo-1498050108023-c5249f4df085?auto=format&fit=crop&w=1500&q=80',
  intro: 'Detailed article content for this idea will be available soon.',
  challenge: 'Core challenge section is under preparation.',
  imageOne: 'https://images.unsplash.com/photo-1551288049-bebda4e38f71?auto=format&fit=crop&w=1200&q=80',
  imageTwo: 'https://images.unsplash.com/photo-1516116216624-53e697fedbea?auto=format&fit=crop&w=1200&q=80',
  features: ['Feature details will be updated soon.'],
  author: {
    name: 'Student Author',
    slug: 'project-author',
    role: 'Innovation Lab',
    note: 'Author details are coming soon.',
    image: 'https://images.unsplash.com/photo-1560250097-0b93528c311a?auto=format&fit=crop&w=240&q=80',
  },
}

function formatSlugName(slug) {
  return (slug || '')
    .split('-')
    .filter(Boolean)
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(' ')
}

function IdeaDetailsPage() {
  const { ideaSlug } = useParams()

  const idea = ideaDetails[ideaSlug] || {
    ...fallbackIdea,
    title: formatSlugName(ideaSlug) || fallbackIdea.title,
  }

  return (
    <div className="idea-details-page bg-body-tertiary min-vh-100 d-flex flex-column">
      <Header variant="main" showSearch searchPlaceholder="Search ideas..." />

      <main className="py-4 py-md-5 flex-grow-1">
        <div className="container">
          <p className="small text-secondary mb-3">
            <NavLink to="/home" className="text-decoration-none text-secondary">Home</NavLink>
            <span className="mx-2">›</span>
            <NavLink to="/ideas-hub" className="text-decoration-none text-secondary">Innovation Lab</NavLink>
            <span className="mx-2">›</span>
            <span className="text-primary fw-semibold">Idea Details</span>
          </p>

          <div className="row g-3 g-lg-4 align-items-start">
            <div className="col-12 col-lg-8">
              <div className="d-flex flex-wrap gap-2 mb-3">
                <span className="idea-detail-chip chip-category">{idea.category}</span>
                <span className="idea-detail-chip chip-stage">{idea.stage}</span>
              </div>

              <h1 className="idea-detail-title mb-3">{idea.title}</h1>
              <p className="text-secondary mb-3">Published on {idea.date} • {idea.readTime} • {idea.views}</p>

              <img src={idea.heroImage} alt={idea.title} className="idea-detail-hero mb-3" />

              <p className="idea-detail-text">{idea.intro}</p>

              <h2 className="h3 fw-bold mt-4 mb-2">The Core Challenge</h2>
              <p className="idea-detail-text">{idea.challenge}</p>

              <div className="row g-3 mb-3">
                <div className="col-12 col-md-6">
                  <img src={idea.imageOne} alt="Challenge analytics" className="idea-detail-subimage" />
                </div>
                <div className="col-12 col-md-6">
                  <img src={idea.imageTwo} alt="Architecture workflow" className="idea-detail-subimage" />
                </div>
              </div>

              <h3 className="h4 fw-bold mb-2">Key Features</h3>
              <div className="d-grid gap-2 mb-4">
                {idea.features.map((feature) => (
                  <p className="mb-0 idea-detail-text" key={feature}>• {feature}</p>
                ))}
              </div>

              <div className="d-flex justify-content-between align-items-center flex-wrap gap-2 border-top pt-4 mb-3">
                <h3 className="h4 fw-bold mb-0">Community & Mentor Discussion</h3>
                <NavLink to={`/ideas-hub/${ideaSlug}/discussion`} className="btn btn-primary btn-sm px-3">Post Comment</NavLink>
              </div>

              <div className="card border-0 shadow-sm idea-comment-card mb-3">
                <div className="card-body p-3">
                  <p className="small text-primary fw-semibold mb-2">Mentor Feedback</p>
                  <p className="small text-secondary mb-0">
                    This is an exceptional approach to cognitive load theory. Have you considered how predictive focus alerts might handle false positives? I would love to see more data on your planned user testing phase.
                  </p>
                </div>
              </div>

              <div className="card border-0 shadow-sm idea-comment-card">
                <div className="card-body p-3">
                  <p className="small text-secondary mb-0">
                    As a student with ADHD, I can see how this would have changed my first year at university. The multi-modal transformation feature is something I have not seen implemented effectively before.
                  </p>
                </div>
              </div>
            </div>

            <div className="col-12 col-lg-4">
              <div className="card border-0 shadow-sm idea-author-card mb-3">
                <div className="card-body p-3 p-md-4">
                  <h3 className="h5 fw-bold mb-3">About the Author</h3>
                  <div className="d-flex align-items-center gap-2 mb-2">
                    <img src={idea.author.image} alt={idea.author.name} className="idea-author-avatar" />
                    <div>
                      <p className="fw-semibold mb-0">{idea.author.name}</p>
                      <p className="small text-secondary mb-0">{idea.author.role}</p>
                    </div>
                  </div>
                  <p className="small text-secondary mb-3">{idea.author.note}</p>
                  <NavLink to={`/profile/${idea.author.slug}`} className="btn btn-primary w-100">Contact Author</NavLink>
                </div>
              </div>

              <div className="card border-0 shadow-sm idea-author-card mb-3">
                <div className="card-body p-3 p-md-4">
                  <div className="d-flex justify-content-between align-items-center mb-3">
                    <h3 className="h5 fw-bold mb-0">Mentors Following</h3>
                    <span className="small text-secondary">12</span>
                  </div>

                  <div className="d-grid gap-2">
                    <div className="idea-mentor-row"><span>Prof. Marcus Thorne</span><small>EdTech Strategy</small></div>
                    <div className="idea-mentor-row"><span>Elena Rodriguez</span><small>UI/UX Accessibility</small></div>
                    <div className="idea-mentor-row"><span>Dr. Sarah Chen</span><small>ML Engineering</small></div>
                  </div>

                  <NavLink to="/mentor" className="btn btn-light border w-100 mt-3">View All Mentors</NavLink>
                </div>
              </div>

              <p className="small text-secondary mb-1">◎ All intellectual property is protected</p>
              <p className="small text-secondary mb-0">◌ Verified Student Project</p>
            </div>
          </div>
        </div>
      </main>

      <Footer variant="main" />
    </div>
  )
}

export default IdeaDetailsPage
