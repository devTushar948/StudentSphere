import { useEffect, useMemo, useState } from 'react'
import Header from '../components/layout/Header'
import Footer from '../components/layout/Footer'
import { NavLink } from 'react-router-dom'
import { getIdeasAll, getIdeaCategories } from '../utils/ideaApi'

const DEFAULT_LIMIT = 12

function formatRelativeTime(value) {
  if (!value) return 'Recently'

  const createdAt = new Date(value)
  if (Number.isNaN(createdAt.getTime())) return 'Recently'

  const diffMs = Date.now() - createdAt.getTime()
  const diffHours = Math.max(1, Math.round(diffMs / (1000 * 60 * 60)))

  if (diffHours < 24) return `${diffHours} hour${diffHours === 1 ? '' : 's'} ago`

  const diffDays = Math.max(1, Math.round(diffHours / 24))
  return `${diffDays} day${diffDays === 1 ? '' : 's'} ago`
}

function pickTone(categoryName = '') {
  const normalized = categoryName.toLowerCase()
  if (normalized.includes('sustain')) return 'ih-tag-green'
  if (normalized.includes('fin')) return 'ih-tag-yellow'
  if (normalized.includes('health')) return 'ih-tag-red'
  if (normalized.includes('social')) return 'ih-tag-violet'
  if (normalized.includes('education')) return 'ih-tag-purple'
  if (normalized.includes('artificial') || normalized.includes('ai')) return 'ih-tag-blue'
  return 'ih-tag-blue'
}

function getAuthorRole(author = {}) {
  return author.designation || author.professional_title || author.field_of_study || author.college || 'Student Contributor'
}

function IdeasHubPage() {
  const [ideas, setIdeas] = useState([])
  const [categories, setCategories] = useState([])
  const [selectedCategory, setSelectedCategory] = useState('all')
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    let mounted = true

    const loadCategories = async () => {
      try {
        const response = await getIdeaCategories()
        if (!mounted) return
        setCategories(response?.categories || [])
      } catch {
        if (mounted) setCategories([])
      }
    }

    loadCategories()

    return () => {
      mounted = false
    }
  }, [])

  useEffect(() => {
    let mounted = true

    const loadIdeas = async () => {
      setLoading(true)
      try {
        const filters = {}
        if (selectedCategory !== 'all') {
          const matchedCategory = categories.find((category) => category.name === selectedCategory)
          if (matchedCategory?._id) {
            filters.category = matchedCategory._id
          }
        }

        const response = await getIdeasAll(1, DEFAULT_LIMIT, filters)
        if (!mounted) return
        setIdeas(response?.ideas || [])
      } catch {
        if (mounted) setIdeas([])
      } finally {
        if (mounted) setLoading(false)
      }
    }

    loadIdeas()

    return () => {
      mounted = false
    }
  }, [categories, selectedCategory])

  const filters = useMemo(() => [
    'All Ideas',
    ...categories.map((category) => category.name),
  ], [categories])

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
                className={`btn btn-sm rounded-pill ${index === 0 || selectedCategory === filter ? 'btn-primary' : 'btn-light border'}`}
                onClick={() => setSelectedCategory(index === 0 ? 'all' : filter)}
              >
                {filter}
              </button>
            ))}
          </div>

          <div className="row g-3 g-lg-4">
            {loading ? (
              <div className="col-12 text-secondary text-center py-5">Loading ideas...</div>
            ) : ideas.length === 0 ? (
              <div className="col-12 text-secondary text-center py-5">No ideas available.</div>
            ) : ideas.map((item) => {
              const categoryName = item.category?.name || item.category?.category_name || 'Idea'
              const authorName = item.author_id?.name || 'Student Contributor'
              const authorRole = getAuthorRole(item.author_id || {})
              const timeLabel = formatRelativeTime(item.createdAt)
              const description = item.description || 'No description available yet.'

              return (
                <div className="col-12 col-lg-4" key={item._id}>
                  <article className="card border-0 shadow-sm rounded-4 ih-card h-100">
                    <div className="card-body p-3 p-lg-4 d-flex flex-column">
                      <div className="d-flex justify-content-between align-items-center mb-2">
                        <span className={`ih-tag ${pickTone(categoryName)}`}>{categoryName}</span>
                        <button type="button" className="btn btn-sm p-0 text-secondary" aria-label="Save idea">
                          ⌑
                        </button>
                      </div>

                      <h2 className="h4 fw-bold mb-2 ih-title">{item.title}</h2>
                      <p className="text-secondary small mb-3 ih-description">{description}</p>

                      <div className="small text-secondary mb-3">{timeLabel}</div>

                      <div className="d-flex align-items-center gap-2 mb-3 mt-auto">
                        <div className="ih-author-dot"></div>
                        <div>
                          <p className="mb-0 fw-semibold small">{authorName}</p>
                          <p className="mb-0 text-secondary ih-author-role">{authorRole}</p>
                        </div>
                      </div>

                      <div className="d-flex justify-content-between align-items-center pt-2 border-top">
                        <div className="small text-secondary d-flex gap-3">
                          <span>👍 {item.likes || 0}</span>
                          <span>💬 {item.comments_count || 0}</span>
                        </div>
                        <NavLink to={`/ideas-hub/${item._id}`} className="btn btn-link text-decoration-none p-0 small fw-semibold">
                          View Details →
                        </NavLink>
                      </div>
                    </div>
                  </article>
                </div>
              )
            })}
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
