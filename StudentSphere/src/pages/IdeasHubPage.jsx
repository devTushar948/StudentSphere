import { useEffect, useMemo, useState } from 'react'
import Header from '../components/layout/Header'
import Footer from '../components/layout/Footer'
import { NavLink, useNavigate } from 'react-router-dom'
import { getIdeasAll, getIdeaCategories } from '../utils/ideaApi'
import { isAuthenticated } from '../utils/auth'

const IDEAS_PER_PAGE = 8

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

function stripHtml(value = '') {
  return String(value).replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim()
}

function truncateText(value = '', limit = 120) {
  const normalized = String(value).trim()
  if (!normalized) return ''
  if (normalized.length <= limit) return normalized
  return `${normalized.slice(0, limit).trim()}...`
}

function getIdeaImageSrc(idea = {}) {
  const source = idea.hero_image || idea.media?.[0] || ''
  if (!source) return 'https://images.unsplash.com/photo-1523240795612-9a054b0db644?auto=format&fit=crop&w=1400&q=80'
  if (source.startsWith('http://') || source.startsWith('https://')) return source
  if (source.startsWith('/uploads/')) return `http://localhost:5000${source}`
  if (source.includes('/')) return `http://localhost:5000/${source.replace(/^\/+/, '')}`
  return `http://localhost:5000/uploads/ideaHero/${source}`
}

function IdeasHubPage() {
  const [ideas, setIdeas] = useState([])
  const [categories, setCategories] = useState([])
  const [selectedCategory, setSelectedCategory] = useState('all')
  const [currentPage, setCurrentPage] = useState(1)
  const [totalPages, setTotalPages] = useState(1)
  const [loading, setLoading] = useState(false)
  const [searchQuery, setSearchQuery] = useState('')
  const navigate = useNavigate()

  const handleIdeaOpen = (event, ideaId) => {
    if (!isAuthenticated()) {
      if (event) event.preventDefault()
      navigate('/login', {
        state: {
          from: `/ideas-hub/${ideaId}`,
          message: 'Please login to view idea details.',
        },
      })
      return
    }

    if (!event) {
      navigate(`/ideas-hub/${ideaId}`)
    }
  }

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

        const response = await getIdeasAll(currentPage, IDEAS_PER_PAGE, filters)
        if (!mounted) return
        setIdeas(response?.ideas || [])
        const pages = Number(response?.pagination?.pages || 1)
        setTotalPages(Math.max(1, pages))
      } catch {
        if (mounted) {
          setIdeas([])
          setTotalPages(1)
        }
      } finally {
        if (mounted) setLoading(false)
      }
    }

    loadIdeas()

    return () => {
      mounted = false
    }
  }, [categories, selectedCategory, currentPage])

  useEffect(() => {
    setCurrentPage(1)
  }, [selectedCategory, searchQuery])

  const filters = useMemo(() => [
    'All Ideas',
    ...categories.map((category) => category.name),
  ], [categories])

  const filteredIdeas = useMemo(() => {
    if (!searchQuery.trim()) return ideas
    const query = searchQuery.toLowerCase()
    return ideas.filter((idea) => 
      (idea.title || '').toLowerCase().includes(query)
    )
  }, [ideas, searchQuery])

  const visiblePageNumbers = useMemo(() => {
    if (totalPages <= 4) {
      return Array.from({ length: totalPages }, (_, index) => index + 1)
    }

    if (currentPage <= 3) {
      return [1, 2, 3]
    }

    if (currentPage >= totalPages - 1) {
      return [totalPages - 3, totalPages - 2, totalPages - 1]
    }

    return [currentPage - 1, currentPage, currentPage + 1]
  }, [currentPage, totalPages])

  const showLastPageButton = totalPages > 4
  const showEllipsisBeforeLast = showLastPageButton && visiblePageNumbers[visiblePageNumbers.length - 1] < totalPages - 1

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

          <div className="d-flex gap-2 flex-wrap mb-4 align-items-center">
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

          <div className="mb-4">
            <div className="d-flex gap-2 align-items-center flex-wrap">
              <span className="text-secondary fw-semibold">All Ideas</span>
              <input
                type="text"
                className="form-control form-control-sm"
                placeholder="Search by title..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                style={{
                  maxWidth: '300px',
                  borderRadius: '999px',
                  border: '1px solid #dfe5f3',
                  padding: '0.5rem 1rem',
                  fontSize: '0.9rem',
                }}
              />
              {searchQuery && (
                <button
                  type="button"
                  className="btn btn-sm btn-link p-0 text-secondary"
                  onClick={() => setSearchQuery('')}
                  title="Clear search"
                >
                  ✕
                </button>
              )}
            </div>
          </div>

          <div className="row g-3 g-lg-4">
            {loading ? (
              <div className="col-12 text-secondary text-center py-5">Loading ideas...</div>
            ) : filteredIdeas.length === 0 ? (
              <div className="col-12 text-secondary text-center py-5">
                {searchQuery ? 'No ideas match your search.' : 'No ideas available.'}
              </div>
            ) : filteredIdeas.map((item) => {
              const categoryName = item.category?.name || item.category?.category_name || 'Idea'
              const authorName = item.author_id?.name || 'Student Contributor'
              const authorRole = getAuthorRole(item.author_id || {})
              const timeLabel = formatRelativeTime(item.createdAt)
              const titlePreview = truncateText(item.title || 'Untitled idea', 40)
              const ideaImage = getIdeaImageSrc(item)

              return (
                <div className="col-12 col-md-6 col-lg-4" key={item._id}>
                  <article 
                    className="card border-0 shadow-sm rounded-4 ih-card h-100" 
                    onClick={() => handleIdeaOpen(null, item._id)}
                    style={{ cursor: 'pointer' }}
                  >
                    <div className="ih-card-hero-wrap">
                      <img
                        src={ideaImage}
                        alt={item.title || 'Idea hero image'}
                        className="ih-card-hero"
                        loading="lazy"
                        onError={(event) => {
                          event.currentTarget.src = 'https://images.unsplash.com/photo-1523240795612-9a054b0db644?auto=format&fit=crop&w=1400&q=80'
                        }}
                      />
                    </div>

                    <div className="card-body p-3 p-lg-4 d-flex flex-column">
                      <div className="d-flex justify-content-between align-items-center mb-2">
                        <span className={`ih-tag ${pickTone(categoryName)}`}>{categoryName}</span>
                        <button 
                          type="button" 
                          className="btn btn-sm p-0 text-secondary" 
                          aria-label="Save idea"
                          onClick={(e) => { e.stopPropagation(); }}
                        >
                          ⌑
                        </button>
                      </div>

                      <h2 className="h4 fw-bold mb-2 ih-title">{titlePreview}</h2>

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
                        <NavLink
                          to={`/ideas-hub/${item._id}`}
                          onClick={(event) => handleIdeaOpen(event, item._id)}
                          className="btn btn-link text-decoration-none p-0 small fw-semibold"
                        >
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
            <button
              type="button"
              className="btn btn-light border btn-sm"
              onClick={() => setCurrentPage((prev) => Math.max(1, prev - 1))}
              disabled={currentPage === 1}
            >
              ‹
            </button>

            {visiblePageNumbers.map((pageNumber) => (
              <button
                type="button"
                key={pageNumber}
                className={`btn btn-sm px-3 ${pageNumber === currentPage ? 'btn-primary' : 'btn-light border'}`}
                onClick={() => setCurrentPage(pageNumber)}
              >
                {pageNumber}
              </button>
            ))}

            {showLastPageButton && (
              <>
                {showEllipsisBeforeLast && (
                  <span className="px-2 text-secondary align-self-center">...</span>
                )}
                <button
                  type="button"
                  className={`btn btn-sm px-3 ${totalPages === currentPage ? 'btn-primary' : 'btn-light border'}`}
                  onClick={() => setCurrentPage(totalPages)}
                >
                  {totalPages}
                </button>
              </>
            )}

            <button
              type="button"
              className="btn btn-light border btn-sm"
              onClick={() => setCurrentPage((prev) => Math.min(totalPages, prev + 1))}
              disabled={currentPage >= totalPages}
            >
              ›
            </button>
          </div>
        </div>
      </section>

      <Footer variant="main" />
    </div>
  )
}

export default IdeasHubPage
