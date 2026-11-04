import { createAsyncThunk, createSlice } from '@reduxjs/toolkit'
import * as authService from '../services/auth.js'

export const login = createAsyncThunk('auth/login', async ({ email, password }) => {
  const response = await authService.login(email, password)
  authService.saveToken(response.token)
  return response.user
})

export const restoreSession = createAsyncThunk('auth/restoreSession', async () => {
  if (!authService.readToken()) {
    return null
  }

  try {
    return await authService.me()
  } catch (error) {
    authService.clearToken()
    throw error
  }
})

export const logout = createAsyncThunk('auth/logout', async () => {
  authService.clearToken()
})

const initialState = {
  user: null,
  status: 'idle',
  errorMessage: '',
}

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(login.pending, (state) => {
        state.status = 'loading'
        state.errorMessage = ''
      })
      .addCase(login.fulfilled, (state, action) => {
        state.status = 'succeeded'
        state.user = action.payload
      })
      .addCase(login.rejected, (state, action) => {
        state.status = 'failed'
        state.errorMessage = action.error.message
      })
      .addCase(restoreSession.pending, (state) => {
        state.status = 'loading'
      })
      .addCase(restoreSession.fulfilled, (state, action) => {
        state.status = action.payload ? 'succeeded' : 'idle'
        state.user = action.payload
      })
      .addCase(restoreSession.rejected, (state) => {
        state.status = 'idle'
        state.user = null
      })
      .addCase(logout.fulfilled, (state) => {
        state.status = 'idle'
        state.user = null
        state.errorMessage = ''
      })
  },
})

export const selectUser = (state) => state.auth.user
export const selectIsLoggedIn = (state) => Boolean(state.auth.user)
export const selectAuthStatus = (state) => state.auth.status
export const selectAuthError = (state) => state.auth.errorMessage

export default authSlice.reducer