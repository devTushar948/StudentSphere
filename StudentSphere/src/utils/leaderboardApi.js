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

export const getGlobalLeaderboard = async (page = 1, limit = 50) => {
  try {
    const params = new URLSearchParams({ page: String(page), limit: String(limit) })
    const response = await fetch(`${API_BASE_URL}/leaderboard?${params.toString()}`, {
      headers: headers({ auth: false }),
    })

    if (!response.ok) {
      throw new Error(`Error fetching leaderboard: ${response.statusText}`)
    }

    return await response.json()
  } catch (error) {
    console.error('Get global leaderboard error:', error)
    throw error
  }
}

export const getLeaderboardByQuiz = async (quizId, page = 1, limit = 3) => {
  try {
    const params = new URLSearchParams({ page: String(page), limit: String(limit) })
    const response = await fetch(`${API_BASE_URL}/leaderboard/quiz/${quizId}?${params.toString()}`, {
      headers: headers({ auth: false }),
    })

    if (!response.ok) {
      throw new Error(`Error fetching quiz leaderboard: ${response.statusText}`)
    }

    return await response.json()
  } catch (error) {
    console.error('Get quiz leaderboard error:', error)
    throw error
  }
}
