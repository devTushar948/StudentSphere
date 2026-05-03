import { useEffect, useState } from 'react'
import { NavLink, useNavigate, useParams } from 'react-router-dom'
import Header from '../components/layout/Header'
import Footer from '../components/layout/Footer'
import { isAuthenticated } from '../utils/auth'

const categoryData = {
  programming: {
    title: 'Programming Quizzes',
    summary: 'Master the core concepts of software development, from low-level data structures to modern web frameworks.',
    total: 24,
    quizzes: [
      {
        id: 1,
        title: 'Data Structures 101',
        difficulty: 'Medium',
        participants: '1.2k Participants',
        description: 'Test your knowledge on linked lists, stacks, queues, and binary trees.',
        questions: 20,
        duration: '15 Minutes',
        icon: '</>',
      },
      {
        id: 2,
        title: 'Modern JavaScript ES6+',
        difficulty: 'Easy',
        participants: '3.5k Participants',
        description: 'How well do you know arrow functions, destructuring, modules, and async/await?',
        questions: 15,
        duration: '10 Minutes',
        icon: 'JS',
      },
      {
        id: 3,
        title: 'Advanced Graph Algorithms',
        difficulty: 'Hard',
        participants: '450 Participants',
        description: 'Dijkstra, A* and Bellman-Ford for students mastering complex graph optimization.',
        questions: 12,
        duration: '25 Minutes',
        icon: '->',
      },
      {
        id: 4,
        title: 'SQL Optimization & Design',
        difficulty: 'Medium',
        participants: '890 Participants',
        description: 'Normalization and indexing strategies for efficient relational database schemas.',
        questions: 25,
        duration: '20 Minutes',
        icon: 'DB',
      },
    ],
  },
  mathematics: {
    title: 'Mathematics Quizzes',
    summary: 'Build speed and accuracy across algebra, calculus, probability, and numerical reasoning.',
    total: 18,
    quizzes: [
      {
        id: 1,
        title: 'Calculus Derivatives Drill',
        difficulty: 'Medium',
        participants: '980 Participants',
        description: 'Practice derivative rules with mixed conceptual and problem-solving questions.',
        questions: 18,
        duration: '18 Minutes',
        icon: 'f(x)',
      },
      {
        id: 2,
        title: 'Linear Algebra Foundations',
        difficulty: 'Easy',
        participants: '1.8k Participants',
        description: 'Vectors, matrices, and transformations for first-year engineering tracks.',
        questions: 14,
        duration: '12 Minutes',
        icon: 'A*B',
      },
    ],
  },
}

const topPerformers = [
  { name: 'Alex Rivera', score: '12,450 XP' },
  { name: 'Sarah Chen', score: '11,200 XP' },
  { name: 'Marcus Smith', score: '9,830 XP' },
]

const fallbackCategoryData = categoryData

function formatCategoryFromSlug(slug) {
  return slug
    .split('-')
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(' ')
}

// Extract topic name from quiz title (e.g., "Data Structures - Easy" => "Data Structures")
function extractTopicFromQuizTitle(title) {
  return title.split(' - ')[0]
}

function QuizCategoryPage() {
  const navigate = useNavigate()
  const { categorySlug } = useParams()
  const [selectedCategory, setSelectedCategory] = useState(() => (
    fallbackCategoryData[categorySlug] || {
      title: `${formatCategoryFromSlug(categorySlug || 'general')} Quizzes`,
      summary: 'Explore curated quizzes in this category and challenge yourself with timed sets.',
      total: 8,
      quizzes: [
        {
          id: 1,
          title: 'Category Essentials',
          difficulty: 'Easy',
          participants: '740 Participants',
          description: 'A quick warm-up set to get familiar with the core themes of this category.',
          questions: 10,
          duration: '8 Minutes',
          icon: 'QZ',
        },
      ],
    }
  ))
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  
  // Filter and sort states
  const [selectedDifficulty, setSelectedDifficulty] = useState(null)
  const [selectedTopics, setSelectedTopics] = useState([])
  const [sortBy, setSortBy] = useState('newest')
  const [allTopics, setAllTopics] = useState([])
  const [filteredQuizzes, setFilteredQuizzes] = useState([])

  // Handle difficulty filter toggle
  const toggleDifficultyFilter = (difficulty) => {
    setSelectedDifficulty(selectedDifficulty === difficulty ? null : difficulty)
  }

  // Handle topic filter toggle
  const toggleTopicFilter = (topic) => {
    setSelectedTopics(prev => 
      prev.includes(topic) 
        ? prev.filter(t => t !== topic)
        : [...prev, topic]
    )
  }

  // Apply filters and sorting
  useEffect(() => {
    let filtered = [...selectedCategory.quizzes]

    // Filter by difficulty
    if (selectedDifficulty) {
      filtered = filtered.filter(q => q.difficulty === selectedDifficulty)
    }

    // Filter by topic
    if (selectedTopics.length > 0) {
      filtered = filtered.filter(q => {
        const topic = extractTopicFromQuizTitle(q.title)
        return selectedTopics.includes(topic)
      })
    }

    // Apply sorting
    switch (sortBy) {
      case 'newest':
        filtered.sort((a, b) => b.id - a.id)
        break
      case 'popular':
        filtered.sort((a, b) => {
          const aParticipants = parseInt(a.participants.replace(/\D/g, ''))
          const bParticipants = parseInt(b.participants.replace(/\D/g, ''))
          return bParticipants - aParticipants
        })
        break
      case 'difficulty':
        const difficultyOrder = { 'Easy': 1, 'Medium': 2, 'Hard': 3 }
        filtered.sort((a, b) => difficultyOrder[a.difficulty] - difficultyOrder[b.difficulty])
        break
      case 'difficulty-reverse':
        const difficultyOrderReverse = { 'Hard': 1, 'Medium': 2, 'Easy': 3 }
        filtered.sort((a, b) => difficultyOrderReverse[a.difficulty] - difficultyOrderReverse[b.difficulty])
        break
      case 'duration':
        filtered.sort((a, b) => {
          const aDuration = parseInt(a.duration)
          const bDuration = parseInt(b.duration)
          return aDuration - bDuration
        })
        break
      case 'title':
        filtered.sort((a, b) => a.title.localeCompare(b.title))
        break
      default:
        break
    }

    setFilteredQuizzes(filtered)
  }, [selectedCategory, selectedDifficulty, selectedTopics, sortBy])

  useEffect(() => {
    let cancelled = false

    const fetchCategoryData = async () => {
      try {
        setLoading(true)
        setError(null)

        const categoriesResponse = await fetch('/api/quiz-categories')

        if (!categoriesResponse.ok) {
          throw new Error('Failed to fetch quiz categories')
        }

        const categoriesData = await categoriesResponse.json()
        const categories = categoriesData.categories || []
        const matchedCategory = categories.find((category) => {
          const slug = category.slug || category.category_name?.toLowerCase().replace(/\s+/g, '-')
          return slug === categorySlug
        })

        const fallbackCategory = fallbackCategoryData[categorySlug] || {
          title: `${formatCategoryFromSlug(categorySlug || 'general')} Quizzes`,
          summary: 'Explore curated quizzes in this category and challenge yourself with timed sets.',
          total: 8,
          quizzes: [
            {
              id: 1,
              title: 'Category Essentials',
              difficulty: 'Easy',
              participants: '740 Participants',
              description: 'A quick warm-up set to get familiar with the core themes of this category.',
              questions: 10,
              duration: '8 Minutes',
              icon: 'QZ',
            },
          ],
        }

        if (!matchedCategory) {
          if (!cancelled) {
            setSelectedCategory(fallbackCategory)
          }
          return
        }

        const quizzesResponse = await fetch(`/api/quizzes?category=${matchedCategory._id}&limit=1000`)

        if (!quizzesResponse.ok) {
          throw new Error('Failed to fetch quizzes')
        }

        const quizzesData = await quizzesResponse.json()
        const quizzes = (quizzesData.quizzes || []).map((quiz, index) => ({
          id: quiz._id || index + 1,
          title: quiz.quiz_title || 'Not available yet',
          difficulty: quiz.difficulty_level || 'Easy',
          participants: quiz.participants || Math.floor(Math.random() * 5000) + 100 + ' Participants',
          description: quiz.description || 'Not available yet',
          questions: quiz.total_questions ?? quiz.questions?.length ?? 5,
          duration: `${quiz.time_limit || 0} Minutes`,
          icon: quiz.icon || 'QZ',
        }))

        // Extract unique topics from quiz titles
        const topicsSet = new Set(quizzes.map(q => extractTopicFromQuizTitle(q.title)))
        const uniqueTopics = Array.from(topicsSet).sort()

        if (!cancelled) {
          setAllTopics(uniqueTopics)
          setSelectedCategory({
            title: `${matchedCategory.category_name} Quizzes`,
            summary: matchedCategory.description || 'Explore curated quizzes in this category and challenge yourself with timed sets.',
            total: matchedCategory.quiz_count ?? quizzes.length,
            quizzes: quizzes.length > 0 ? quizzes : fallbackCategory.quizzes,
          })
        }
      } catch (fetchError) {
        if (!cancelled) {
          setError(fetchError.message)
          setSelectedCategory(fallbackCategoryData[categorySlug] || {
            title: `${formatCategoryFromSlug(categorySlug || 'general')} Quizzes`,
            summary: 'Explore curated quizzes in this category and challenge yourself with timed sets.',
            total: 8,
            quizzes: [
              {
                id: 1,
                title: 'Category Essentials',
                difficulty: 'Easy',
                participants: '740 Participants',
                description: 'A quick warm-up set to get familiar with the core themes of this category.',
                questions: 10,
                duration: '8 Minutes',
                icon: 'QZ',
              },
            ],
          })
          // Extract topics from fallback data
          const fallback = fallbackCategoryData[categorySlug]
          if (fallback?.quizzes) {
            const topicsSet = new Set(fallback.quizzes.map(q => extractTopicFromQuizTitle(q.title)))
            setAllTopics(Array.from(topicsSet).sort())
          }
        }
      } finally {
        if (!cancelled) {
          setLoading(false)
        }
      }
    }

    fetchCategoryData()

    return () => {
      cancelled = true
    }
  }, [categorySlug])

  const handleStartQuiz = (event) => {
    if (isAuthenticated()) {
      return
    }

    event.preventDefault()
    const shouldLogin = window.confirm('Please login to play quizzes. Continue to Login?')

    if (shouldLogin) {
      navigate('/login', {
        state: {
          from: `/quiz/category/${categorySlug}`,
          message: 'Please login to play quizzes.',
        },
      })
    }
  }

  return (
    <div className="quiz-category-page bg-body-tertiary">
      <Header variant="main" showSearch searchPlaceholder="Search quizzes..." />

      <section className="py-4 py-md-5">
        <div className="container">
          <p className="small text-secondary mb-2">
            Categories <span className="mx-1">&gt;</span> <span className="text-primary fw-semibold">{formatCategoryFromSlug(categorySlug || 'general')}</span>
          </p>

          <div className="d-flex justify-content-between align-items-start flex-wrap gap-3 mb-4">
            <div>
              <h1 className="quiz-category-title mb-2">{selectedCategory.title}</h1>
              <p className="text-secondary mb-0 quiz-category-subtitle">{selectedCategory.summary}</p>
            </div>
            <NavLink to="/leaderboard" className="btn btn-primary px-3 shadow-sm">
              View Category Ranking
            </NavLink>
          </div>

          <div className="row g-3 g-lg-4">
            <div className="col-12 col-lg-3">
              <div className="card border-0 shadow-sm quiz-filter-card mb-3">
                <div className="card-body p-3">
                  <h2 className="h6 fw-bold mb-3">Filters</h2>

                  <p className="quiz-label">Difficulty</p>
                  <div className="d-grid gap-2 mb-3">
                    <button 
                      type="button" 
                      className={`btn text-start quiz-filter-btn ${selectedDifficulty === 'Easy' ? 'quiz-filter-active' : 'btn-light border'}`}
                      onClick={() => toggleDifficultyFilter('Easy')}
                    >
                      Easy
                    </button>
                    <button 
                      type="button" 
                      className={`btn text-start quiz-filter-btn ${selectedDifficulty === 'Medium' ? 'quiz-filter-active' : 'btn-light border'}`}
                      onClick={() => toggleDifficultyFilter('Medium')}
                    >
                      Medium
                    </button>
                    <button 
                      type="button" 
                      className={`btn text-start quiz-filter-btn ${selectedDifficulty === 'Hard' ? 'quiz-filter-active' : 'btn-light border'}`}
                      onClick={() => toggleDifficultyFilter('Hard')}
                    >
                      Hard
                    </button>
                  </div>

                  <p className="quiz-label">Topics</p>
                  <div className="d-flex flex-wrap gap-2">
                    {allTopics.length > 0 ? (
                      allTopics.map((topic) => (
                        <span 
                          key={topic}
                          className={`quiz-topic-pill ${selectedTopics.includes(topic) ? 'quiz-topic-selected' : ''}`}
                          onClick={() => toggleTopicFilter(topic)}
                          style={{ cursor: 'pointer' }}
                        >
                          {topic}
                        </span>
                      ))
                    ) : (
                      <span className="small text-secondary">No topics available</span>
                    )}
                  </div>

                  {(selectedDifficulty || selectedTopics.length > 0) && (
                    <button 
                      type="button" 
                      className="btn btn-sm btn-light border w-100 mt-3"
                      onClick={() => {
                        setSelectedDifficulty(null)
                        setSelectedTopics([])
                      }}
                    >
                      Clear Filters
                    </button>
                  )}
                </div>
              </div>

              <div className="card border-0 shadow-sm quiz-filter-card">
                <div className="card-body p-3">
                  <h3 className="h6 fw-bold mb-3">Top Performers</h3>
                  <div className="d-grid gap-2">
                    {topPerformers.map((performer) => (
                      <div className="d-flex align-items-center justify-content-between" key={performer.name}>
                        <div>
                          <p className="mb-0 small fw-semibold">{performer.name}</p>
                          <p className="mb-0 small text-secondary">{performer.score}</p>
                        </div>
                        <span className="small text-primary">↗</span>
                      </div>
                    ))}
                  </div>
                  <NavLink to="/leaderboard" className="small text-decoration-none fw-semibold mt-3 d-inline-block">
                    View Full Leaderboard
                  </NavLink>
                </div>
              </div>
            </div>

            <div className="col-12 col-lg-9">
              <div className="d-flex justify-content-between align-items-center flex-wrap gap-2 mb-3">
                <p className="small text-secondary mb-0">Showing {filteredQuizzes.length} of {selectedCategory.total} quizzes</p>
                <div className="d-flex align-items-center gap-2">
                  <label htmlFor="sortBy" className="small text-secondary mb-0">Sort by:</label>
                  <select 
                    id="sortBy" 
                    className="form-select form-select-sm quiz-sort-select"
                    value={sortBy}
                    onChange={(e) => setSortBy(e.target.value)}
                  >
                    <option value="newest">Newest first</option>
                    <option value="popular">Most Popular</option>
                    <option value="difficulty">Easiest first</option>
                    <option value="difficulty-reverse">Hardest first</option>
                    <option value="duration">Shortest duration</option>
                    <option value="title">Alphabetically</option>
                  </select>
                </div>
              </div>

              {loading ? (
                <div className="text-center py-5">
                  <div className="spinner-border" role="status">
                    <span className="visually-hidden">Loading...</span>
                  </div>
                  <p className="mt-3 text-secondary mb-0">Loading quizzes...</p>
                </div>
              ) : filteredQuizzes.length > 0 ? (
                <div className="d-grid gap-3">
                  {filteredQuizzes.map((quiz) => (
                    <article className="card border-0 shadow-sm quiz-list-card" key={quiz.id}>
                      <div className="card-body p-3 p-md-4 d-flex align-items-center justify-content-between gap-3 flex-wrap flex-md-nowrap">
                        <div className="d-flex align-items-start gap-3 w-100">
                          <div className="quiz-list-icon">{quiz.icon}</div>
                          <div className="w-100">
                            <div className="d-flex align-items-center flex-wrap gap-2 mb-1">
                              <span className={`quiz-difficulty quiz-${quiz.difficulty.toLowerCase()}`}>{quiz.difficulty}</span>
                              <span className="small text-secondary">{quiz.participants}</span>
                              <span className="small text-secondary badge bg-light text-dark">{extractTopicFromQuizTitle(quiz.title)}</span>
                            </div>
                            <h2 className="h5 fw-bold mb-1">{quiz.title}</h2>
                            <p className="small text-secondary mb-2">{quiz.description}</p>
                            <p className="small text-secondary mb-0">{quiz.questions} Questions <span className="mx-2">•</span> {quiz.duration}</p>
                          </div>
                        </div>
                          <NavLink to="/quiz/session" state={{ quizId: quiz.id }} onClick={handleStartQuiz} className="btn btn-primary px-4 quiz-start-btn">
                          Start Quiz
                        </NavLink>
                      </div>
                    </article>
                  ))}
                </div>
              ) : (
                <div className="text-center py-5">
                  <p className="text-secondary mb-0">No quizzes match your filters. Try adjusting them.</p>
                </div>
              )}

              {error && (
                <div className="alert alert-warning mt-3 mb-0" role="alert">
                  {error}
                </div>
              )}

              <div className="d-flex justify-content-center mt-4 gap-2">
                <button type="button" className="btn btn-light border btn-sm">&lt;</button>
                <button type="button" className="btn btn-primary btn-sm px-3">1</button>
                <button type="button" className="btn btn-light border btn-sm px-3">2</button>
                <button type="button" className="btn btn-light border btn-sm px-3">3</button>
                <span className="align-self-center small text-secondary">...</span>
                <button type="button" className="btn btn-light border btn-sm px-3">12</button>
                <button type="button" className="btn btn-light border btn-sm">&gt;</button>
              </div>
            </div>
          </div>
        </div>
      </section>

      <Footer variant="main" />
    </div>
  )
}

export default QuizCategoryPage
