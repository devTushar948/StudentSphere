const AUTH_STORAGE_KEY = 'studentsphere-auth'
const AUTH_ROLE_STORAGE_KEY = 'studentsphere-role'
const AUTH_TOKEN_STORAGE_KEY = 'token'
const AUTH_USER_ID_STORAGE_KEY = 'userId'

export function isAuthenticated() {
  try {
    return localStorage.getItem(AUTH_TOKEN_STORAGE_KEY) !== null && localStorage.getItem(AUTH_TOKEN_STORAGE_KEY) !== ''
  } catch (error) {
    return false
  }
}

export function getToken() {
  try {
    return localStorage.getItem(AUTH_TOKEN_STORAGE_KEY)
  } catch (error) {
    return null
  }
}

export function getUserId() {
  try {
    return localStorage.getItem(AUTH_USER_ID_STORAGE_KEY)
  } catch (error) {
    return null
  }
}

export function markUserLoggedIn(role = 'student') {
  localStorage.setItem(AUTH_STORAGE_KEY, 'true')
  localStorage.setItem(AUTH_ROLE_STORAGE_KEY, role)
}

export function getUserRole() {
  return localStorage.getItem(AUTH_ROLE_STORAGE_KEY) || 'student'
}

export function markUserLoggedOut() {
  localStorage.removeItem(AUTH_STORAGE_KEY)
  localStorage.removeItem(AUTH_ROLE_STORAGE_KEY)
  localStorage.removeItem(AUTH_TOKEN_STORAGE_KEY)
  localStorage.removeItem(AUTH_USER_ID_STORAGE_KEY)
}
