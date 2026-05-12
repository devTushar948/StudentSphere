import { getToken } from './auth'

const API_BASE_URL = 'http://localhost:5000/api'

const headers = ({ auth = false } = {}) => {
  const requestHeaders = {
    'Content-Type': 'application/json',
  }

  if (auth) {
    const token = getToken()
    if (token) {
      requestHeaders.Authorization = `Bearer ${token}`
    }
  }

  return requestHeaders
}

// Fetch all quiz categories with their quiz counts
export const getQuizCategories = async () => {
  try {
    const response = await fetch(`${API_BASE_URL}/quiz-categories`, {
      headers: headers({ auth: false }),
    })

    if (!response.ok) {
      throw new Error(`Error fetching quiz categories: ${response.statusText}`)
    }

    return await response.json()
  } catch (error) {
    console.error('Get quiz categories error:', error)
    throw error
  }
}

// Fetch top students from leaderboard
export const getTopStudents = async (limit = 10) => {
  try {
    const params = new URLSearchParams({ limit: String(limit) })
    const response = await fetch(`${API_BASE_URL}/leaderboard/top/students?${params.toString()}`, {
      headers: headers({ auth: false }),
    })

    if (!response.ok) {
      throw new Error(`Error fetching top students: ${response.statusText}`)
    }

    return await response.json()
  } catch (error) {
    console.error('Get top students error:', error)
    throw error
  }
}

// Fetch all mentors
export const getAllMentors = async (page = 1, limit = 10) => {
  try {
    const params = new URLSearchParams({ page: String(page), limit: String(limit) })
    const response = await fetch(`${API_BASE_URL}/mentors?${params.toString()}`, {
      headers: headers({ auth: false }),
    })

    if (!response.ok) {
      throw new Error(`Error fetching mentors: ${response.statusText}`)
    }

    return await response.json()
  } catch (error) {
    console.error('Get all mentors error:', error)
    throw error
  }
}

// Fetch random quizzes for Quiz Arena
export const getRandomQuizzes = async (limit = 5) => {
  try {
    const token = getToken()
    const params = new URLSearchParams({ page: String(1), limit: String(20) })
    const response = await fetch(`${API_BASE_URL}/quizzes?${params.toString()}`, {
      headers: {
        'Content-Type': 'application/json',
        ...(token && { Authorization: `Bearer ${token}` }),
      },
    })

    if (!response.ok) {
      throw new Error(`Error fetching quizzes: ${response.statusText}`)
    }

    const data = await response.json()
    const quizzes = data?.quizzes || []

    // Shuffle and pick random quizzes
    const shuffled = [...quizzes].sort(() => Math.random() - 0.5)
    const selectedQuizzes = shuffled.slice(0, Math.min(limit, shuffled.length))

    return { quizzes: selectedQuizzes }
  } catch (error) {
    console.error('Get random quizzes error:', error)
    throw error
  }
}
