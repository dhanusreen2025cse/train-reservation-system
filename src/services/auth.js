import axios from 'axios'

const authApi = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || '/api',
  withCredentials: true,
  headers: {
    'Content-Type': 'application/json',
  },
})

export async function loginUser(credentials) {
  const response = await authApi.post('/auth/login', credentials)
  return response.data
}

export async function signupUser(userDetails) {
  const response = await authApi.post('/auth/signup', userDetails)
  return response.data
}

export function getAuthErrorMessage(error) {
  const responseMessage = error.response?.data?.message

  if (typeof responseMessage === 'string' && responseMessage.trim()) {
    return responseMessage
  }

  if (!error.response || error.response.status >= 500) {
    return 'Could not reach the authentication service. Make sure the backend is running and try again.'
  }

  return error.message || 'Authentication request failed. Please try again.'
}
