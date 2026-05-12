import { useEffect, useMemo, useState } from 'react'
import { NavLink, useParams } from 'react-router-dom'
import Header from '../components/layout/Header'
import Footer from '../components/layout/Footer'
import { getIdeaById, getIdeaComments } from '../utils/ideaApi'

function stripHtml(value = '') {
  return String(value).replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim()
}

function formatRelativeTime(value) {
  if (!value) return 'Just now'
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return 'Just now'
  const diffHours = Math.max(1, Math.round((Date.now() - date.getTime()) / (1000 * 60 * 60)))
  if (diffHours < 24) return `${diffHours} hour${diffHours === 1 ? '' : 's'} ago`
  const diffDays = Math.max(1, Math.round(diffHours / 24))
  return `${diffDays} day${diffDays === 1 ? '' : 's'} ago`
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
  const [idea, setIdea] = useState(null)
  const [comments, setComments] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let mounted = true

    const loadIdea = async () => {
      setLoading(true)
      try {
        const response = await getIdeaById(ideaSlug)
        if (!mounted) return
        setIdea(response?.idea || null)

        const commentsResponse = await getIdeaComments(ideaSlug)
        if (!mounted) return
        setComments(commentsResponse?.comments || [])
      } catch {
        if (mounted) {
          setIdea(null)
          setComments([])
        }
      } finally {
        if (mounted) setLoading(false)
      }
    }

    loadIdea()

    return () => {
      mounted = false
    }
  }, [ideaSlug])

  const derivedIdea = useMemo(() => {
    if (!idea) return null

    const author = idea.author_id || {}
    const categoryName = idea.category?.name || idea.category?.category_name || 'Innovation'
    const descriptionText = stripHtml(idea.description || '')
    const intro = descriptionText || 'Detailed article content for this idea will be available soon.'
    const sentences = intro.split(/[.!?]/).map((piece) => piece.trim()).filter(Boolean)
    const challenge = sentences.slice(1).join('. ') || intro
    const heroImage = idea.hero_image || idea.media?.[0] || 'https://images.unsplash.com/photo-1498050108023-c5249f4df085?auto=format&fit=crop&w=1500&q=80'
    const features = (idea.attachments?.length > 0 ? idea.attachments : idea.tags || []).map((item) => String(item))

    return {
      category: categoryName,
      stage: idea.status || 'Draft',
      title: idea.title || 'Idea Details',
      date: idea.createdAt ? new Date(idea.createdAt).toLocaleDateString() : 'Recently',
      readTime: `${Math.max(3, Math.ceil((descriptionText.length || 120) / 500))} min read`,
      views: `${idea.views_count || 0} views`,
      heroImage,
      intro,
      challenge,
      
      features: features.length > 0 ? features : [descriptionText || 'Project details are being prepared.'],
      author: {
        name: author.name || 'Student Author',
        slug: author._id || 'profile',
        role: author.designation || author.professional_title || author.college || author.field_of_study || 'Student Researcher',
        note: author.bio || 'Project author details are being updated.',
        image: author.profile_pic ? `/uploads/profilePics/${author.profile_pic}` : 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=240&q=80',
      },
    }
  }, [idea])

  const activeIdea = derivedIdea

  const displayComments = comments.map((comment, index) => ({
    id: comment._id || index + 1,
    name: comment.author_id?.name || 'Community Member',
    text: comment.text,
    ago: comment.createdAt ? formatRelativeTime(comment.createdAt) : 'Just now',
    highlight: index === 0,
    image: comment.author_id?.profile_pic ? `/uploads/profilePics/${comment.author_id.profile_pic}` : 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=120&q=80',
  }))

  const displayMentors = (activeIdea?.author?.followers || [])
    .filter((follower) => follower?.role === 'mentor')
    .map((mentor) => ({
      id: mentor._id,
      name: mentor.name || 'Mentor',
      title: mentor.professional_title || mentor.current_organization || 'Mentor',
      slug: mentor._id,
      image: mentor.profile_pic ? `/uploads/profilePics/${mentor.profile_pic}` : 'https://images.unsplash.com/photo-1560250097-0b93528c311a?auto=format&fit=crop&w=120&q=80',
    }))

  if (loading) {
    return (
      <div className="idea-details-page bg-body-tertiary min-vh-100 d-flex flex-column">
        <Header variant="main" showSearch searchPlaceholder="Search ideas..." />
        <main className="py-4 py-md-5 flex-grow-1">
          <div className="container text-secondary py-5">Loading idea details...</div>
        </main>
        <Footer variant="main" />
      </div>
    )
  }

  if (!activeIdea) {
    return (
      <div className="idea-details-page bg-body-tertiary min-vh-100 d-flex flex-column">
        <Header variant="main" showSearch searchPlaceholder="Search ideas..." />
        <main className="py-4 py-md-5 flex-grow-1">
          <div className="container py-5 text-secondary">Idea not found.</div>
        </main>
        <Footer variant="main" />
      </div>
    )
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
                <span className="idea-detail-chip chip-category">{activeIdea.category}</span>
                <span className="idea-detail-chip chip-stage">{activeIdea.stage}</span>
              </div>

              <h1 className="idea-detail-title mb-3">{activeIdea.title}</h1>
              <p className="text-secondary mb-3">Published on {activeIdea.date} • {activeIdea.readTime} • {activeIdea.views}</p>

              <img src={activeIdea.heroImage} alt={activeIdea.title} className="idea-detail-hero mb-3" />

              <p className="idea-detail-text">{activeIdea.intro}</p>

              <h2 className="h3 fw-bold mt-4 mb-2">The Core Challenge</h2>
              <p className="idea-detail-text">{activeIdea.challenge}</p>

              {/* Secondary images removed: show only hero image to keep UI consistent */}

              <h3 className="h4 fw-bold mb-2">Key Features</h3>
              <div className="d-grid gap-2 mb-4">
                {activeIdea.features.map((feature) => (
                  <p className="mb-0 idea-detail-text" key={feature}>• {feature}</p>
                ))}
              </div>

              <div className="d-flex justify-content-between align-items-center flex-wrap gap-2 border-top pt-4 mb-3">
                <h3 className="h4 fw-bold mb-0">Community & Mentor Discussion</h3>
                <NavLink to={`/ideas-hub/${ideaSlug}/discussion`} className="btn btn-primary btn-sm px-3">Post Comment</NavLink>
              </div>

              {displayComments.slice(0, 2).map((comment) => (
                <div className="card border-0 shadow-sm idea-comment-card mb-3" key={comment.id}>
                  <div className="card-body p-3">
                    <p className={`small fw-semibold mb-2 ${comment.highlight ? 'text-primary' : 'text-secondary'}`}>{comment.name}</p>
                    <p className="small text-secondary mb-0">{comment.text}</p>
                  </div>
                </div>
              ))}
            </div>

            <div className="col-12 col-lg-4">
              <div className="card border-0 shadow-sm idea-author-card mb-3">
                <div className="card-body p-3 p-md-4">
                  <h3 className="h5 fw-bold mb-3">About the Author</h3>
                  <div className="d-flex align-items-center gap-2 mb-2">
                    <img src={activeIdea.author.image} alt={activeIdea.author.name} className="idea-author-avatar" />
                    <div>
                      <p className="fw-semibold mb-0">{activeIdea.author.name}</p>
                      <p className="small text-secondary mb-0">{activeIdea.author.role}</p>
                    </div>
                  </div>
                  <p className="small text-secondary mb-3">{activeIdea.author.note}</p>
                  <NavLink to={`/profile/${activeIdea.author.slug}`} className="btn btn-primary w-100">Visit Profile</NavLink>
                </div>
              </div>

              <div className="card border-0 shadow-sm idea-author-card mb-3">
                <div className="card-body p-3 p-md-4">
                  <div className="d-flex justify-content-between align-items-center mb-3">
                    <h3 className="h5 fw-bold mb-0">Mentors Following</h3>
                    <span className="small text-secondary">{displayMentors.length}</span>
                  </div>

                  <div className="d-grid gap-2">
                    {displayMentors.slice(0, 3).map((mentor) => (
                      <NavLink to={`/mentor/${mentor.slug}`} className="idea-mentor-row text-decoration-none" key={mentor.id}>
                        <span>{mentor.name}</span><small>{mentor.title}</small>
                      </NavLink>
                    ))}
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
