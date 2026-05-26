/**
 * auth.js — Simple single-admin authentication for KOR SUKSIS
 * Default credential: admin / suksis123
 */

const SESSION_KEY = 'suksis_session'
const CRED_KEY    = 'suksis_cred'

async function sha256(str) {
  const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(str))
  return Array.from(new Uint8Array(buf)).map(b => b.toString(16).padStart(2, '0')).join('')
}

function _loadCred() {
  try {
    const stored = JSON.parse(localStorage.getItem(CRED_KEY))
    if (stored?.userHash && stored?.passHash) return stored
  } catch {}
  // Default: admin / suksis123
  return {
    userHash: '8c6976e5b5410415bde908bd4dee15dfb167a9c873fc4bb8a81f6f2ab448a918',
    passHash: 'cd95b23196a67558e5562e80c7cde86a4b2fbad94fb0dd3bb171a8f5b1642257'
  }
}

export async function login(username, password) {
  const cred  = _loadCred()
  const uHash = await sha256(username.trim().toLowerCase())
  const pHash = await sha256(password)
  if (uHash === cred.userHash && pHash === cred.passHash) {
    sessionStorage.setItem(SESSION_KEY, '1')
    return true
  }
  return false
}

export function logout() {
  sessionStorage.removeItem(SESSION_KEY)
  window.location.href = 'login.html'
}

export function isLoggedIn() {
  return sessionStorage.getItem(SESSION_KEY) === '1'
}

export function guardPage() {
  if (!isLoggedIn()) {
    document.documentElement.style.visibility = 'hidden'
    window.location.replace('login.html')
  } else {
    document.documentElement.style.visibility = ''
  }
}

export async function changePassword(newUsername, newPassword) {
  const uHash = await sha256(newUsername.trim().toLowerCase())
  const pHash = await sha256(newPassword)
  localStorage.setItem(CRED_KEY, JSON.stringify({ userHash: uHash, passHash: pHash }))
}
