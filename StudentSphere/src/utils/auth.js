const AUTH_STORAGE_KEY = 'studentsphere-auth'
const AUTH_ROLE_STORAGE_KEY = 'studentsphere-role'

export function isAuthenticated() {
  try {
    return localStorage.getItem(AUTH_STORAGE_KEY) === 'true'
  } catch (error) {
    return false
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
}
