import { getToken } from './auth'

const API_BASE_URL = 'http://localhost:5000/api' // Adjust to your backend URL

const headers = () => ({
  'Content-Type': 'application/json',
  Authorization: `Bearer ${getToken()}`,
})

// Quiz API calls
export const createQuiz = async (quizData) => {
  try {
    const response = await fetch(`${API_BASE_URL}/quizzes`, {
      method: 'POST',
      headers: headers(),
      body: JSON.stringify(quizData),
    })

    if (!response.ok) {
      const errorData = await response.json()
      throw new Error(errorData.message || `Error creating quiz: ${response.statusText}`)
    }

    return await response.json()
  } catch (error) {
    console.error('Create quiz error:', error)
    throw error
  }
}

export const getQuizzesAll = async (page = 1, limit = 10, filters = {}) => {
  try {
    const params = new URLSearchParams({ page: String(page), limit: String(limit) })
    // allowed filters: category, difficulty_level, status_or_badge
    Object.keys(filters || {}).forEach((k) => {
      if (filters[k] !== undefined && filters[k] !== null && String(filters[k]).length > 0) {
        params.append(k, String(filters[k]))
      }
    })

    const response = await fetch(`${API_BASE_URL}/quizzes?${params.toString()}`, {
      headers: headers(),
    })

    if (!response.ok) {
      throw new Error(`Error fetching quizzes: ${response.statusText}`)
    }

    return await response.json()
  } catch (error) {
    console.error('Get quizzes error:', error)
    throw error
  }
}

export const getQuizById = async (quizId) => {
  try {
    const response = await fetch(`${API_BASE_URL}/quizzes/${quizId}`, {
      headers: headers(),
    })

    if (!response.ok) {
      throw new Error(`Error fetching quiz: ${response.statusText}`)
    }

    return await response.json()
  } catch (error) {
    console.error('Get quiz error:', error)
    throw error
  }
}

export const updateQuiz = async (quizId, quizData) => {
  try {
    const response = await fetch(`${API_BASE_URL}/quizzes/${quizId}`, {
      method: 'PUT',
      headers: headers(),
      body: JSON.stringify(quizData),
    })

    if (!response.ok) {
      const errorData = await response.json()
      throw new Error(errorData.message || `Error updating quiz: ${response.statusText}`)
    }

    return await response.json()
  } catch (error) {
    console.error('Update quiz error:', error)
    throw error
  }
}

export const publishQuiz = async (quizId) => {
  try {
    const response = await fetch(`${API_BASE_URL}/quizzes/${quizId}/publish`, {
      method: 'PATCH',
      headers: headers(),
    })

    if (!response.ok) {
      const errorData = await response.json()
      throw new Error(errorData.message || `Error publishing quiz: ${response.statusText}`)
    }

    return await response.json()
  } catch (error) {
    console.error('Publish quiz error:', error)
    throw error
  }
}

export const deleteQuiz = async (quizId) => {
  try {
    const response = await fetch(`${API_BASE_URL}/quizzes/${quizId}`, {
      method: 'DELETE',
      headers: headers(),
    })

    if (!response.ok) {
      const errorData = await response.json()
      throw new Error(errorData.message || `Error deleting quiz: ${response.statusText}`)
    }

    return await response.json()
  } catch (error) {
    console.error('Delete quiz error:', error)
    throw error
  }
}

// Question API calls
export const createQuestion = async (questionData) => {
  try {
    const response = await fetch(`${API_BASE_URL}/questions`, {
      method: 'POST',
      headers: headers(),
      body: JSON.stringify(questionData),
    })

    if (!response.ok) {
      const errorData = await response.json()
      throw new Error(errorData.message || `Error creating question: ${response.statusText}`)
    }

    return await response.json()
  } catch (error) {
    console.error('Create question error:', error)
    throw error
  }
}

export const getQuestionsByQuiz = async (quizId) => {
  try {
    const response = await fetch(`${API_BASE_URL}/questions/quiz/${quizId}`, {
      headers: headers(),
    })

    if (!response.ok) {
      throw new Error(`Error fetching questions: ${response.statusText}`)
    }

    return await response.json()
  } catch (error) {
    console.error('Get questions error:', error)
    throw error
  }
}

export const updateQuestion = async (questionId, questionData) => {
  try {
    const response = await fetch(`${API_BASE_URL}/questions/${questionId}`, {
      method: 'PUT',
      headers: headers(),
      body: JSON.stringify(questionData),
    })

    if (!response.ok) {
      const errorData = await response.json()
      throw new Error(errorData.message || `Error updating question: ${response.statusText}`)
    }

    return await response.json()
  } catch (error) {
    console.error('Update question error:', error)
    throw error
  }
}

export const deleteQuestion = async (questionId) => {
  try {
    const response = await fetch(`${API_BASE_URL}/questions/${questionId}`, {
      method: 'DELETE',
      headers: headers(),
    })

    if (!response.ok) {
      const errorData = await response.json()
      throw new Error(errorData.message || `Error deleting question: ${response.statusText}`)
    }

    return await response.json()
  } catch (error) {
    console.error('Delete question error:', error)
    throw error
  }
}

export const createMultipleQuestions = async (questions) => {
  try {
    const promises = questions.map((question) => createQuestion(question))
    const results = await Promise.all(promises)
    return results
  } catch (error) {
    console.error('Create multiple questions error:', error)
    throw error
  }
}

export const getCategories = async () => {
  try {
    const response = await fetch(`${API_BASE_URL}/quiz-categories`, {
      headers: headers(),
    })

    if (!response.ok) {
      throw new Error(`Error fetching categories: ${response.statusText}`)
    }

    return await response.json()
  } catch (error) {
    console.error('Get categories error:', error)
    throw error
  }
}
