import * as http from './http.js'

const TOKEN_KEY = 'token'

export const login = (email, password) => http.post('/login', { email, password })

export const me = () => http.get('/me')

export const readToken = () => localStorage.getItem(TOKEN_KEY)

export const saveToken = (token) => localStorage.setItem(TOKEN_KEY, token)

export const clearToken = () => localStorage.removeItem(TOKEN_KEY)