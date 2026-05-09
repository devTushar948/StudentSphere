import { getToken } from './auth'

const API_BASE_URL = 'http://localhost:5000/api'

const headers = ({ auth = true } = {}) => {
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

export const getIdeasAll = async (page = 1, limit = 10, filters = {}) => {
  try {
    const params = new URLSearchParams({ page: String(page), limit: String(limit) })

    Object.keys(filters || {}).forEach((key) => {
      const value = filters[key]
      if (value !== undefined && value !== null && String(value).length > 0) {
        params.append(key, String(value))
      }
    })

    const response = await fetch(`${API_BASE_URL}/ideas?${params.toString()}`, {
      headers: headers({ auth: false }),
    })

    if (!response.ok) {
      throw new Error(`Error fetching ideas: ${response.statusText}`)
    }

    return await response.json()
  } catch (error) {
    console.error('Get ideas error:', error)
    throw error
  }
}

export const getIdeaById = async (ideaId) => {
  try {
    const response = await fetch(`${API_BASE_URL}/ideas/${ideaId}`, {
      headers: headers({ auth: false }),
    })

    if (!response.ok) {
      throw new Error(`Error fetching idea: ${response.statusText}`)
    }

    return await response.json()
  } catch (error) {
    console.error('Get idea error:', error)
    throw error
  }
}

export const updateIdea = async (ideaId, ideaData) => {
  try {
    const response = await fetch(`${API_BASE_URL}/ideas/${ideaId}`, {
      method: 'PUT',
      headers: headers(),
      body: JSON.stringify(ideaData),
    })

    if (!response.ok) {
      throw new Error(`Error updating idea: ${response.statusText}`)
    }

    return await response.json()
  } catch (error) {
    console.error('Update idea error:', error)
    throw error
  }
}

export const deleteIdea = async (ideaId) => {
  try {
    const response = await fetch(`${API_BASE_URL}/ideas/${ideaId}`, {
      method: 'DELETE',
      headers: headers(),
    })

    if (!response.ok) {
      throw new Error(`Error deleting idea: ${response.statusText}`)
    }

    return await response.json()
  } catch (error) {
    console.error('Delete idea error:', error)
    throw error
  }
}

export const getIdeaCategories = async () => {
  try {
    const response = await fetch(`${API_BASE_URL}/idea-categories`, {
      headers: headers({ auth: false }),
    })

    if (!response.ok) {
      throw new Error(`Error fetching idea categories: ${response.statusText}`)
    }

    return await response.json()
  } catch (error) {
    console.error('Get idea categories error:', error)
    throw error
  }
}

export const getIdeaComments = async (ideaId) => {
  try {
    const response = await fetch(`${API_BASE_URL}/idea-comments/idea/${ideaId}`, {
      headers: headers({ auth: false }),
    })

    if (!response.ok) {
      throw new Error(`Error fetching idea comments: ${response.statusText}`)
    }

    return await response.json()
  } catch (error) {
    console.error('Get idea comments error:', error)
    throw error
  }
}

export const createIdeaComment = async (ideaId, text) => {
  try {
    const response = await fetch(`${API_BASE_URL}/idea-comments/idea/${ideaId}`, {
      method: 'POST',
      headers: headers(),
      body: JSON.stringify({ text }),
    })

    if (!response.ok) {
      const errorData = await response.json().catch(() => null)
      throw new Error(errorData?.message || `Error creating idea comment: ${response.statusText}`)
    }

    return await response.json()
  } catch (error) {
    console.error('Create idea comment error:', error)
    throw error
  }
}