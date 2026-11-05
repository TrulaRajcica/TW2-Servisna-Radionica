import { createAsyncThunk, createSlice } from '@reduxjs/toolkit'
import * as devicesService from '../services/devices.js'

export const DEVICES_STATUS = {
  IDLE: 'idle',
  LOADING: 'loading',
  EMPTY: 'empty',
  FAILED: 'failed',
  SUCCEEDED: 'succeeded',
}

export const fetchDevices = createAsyncThunk('devices/fetchAll', (params) =>
  devicesService.getAll(params),
)

export const removeDevice = createAsyncThunk('devices/remove', async (id) => {
  await devicesService.remove(id)
  return Number(id)
})

const initialState = {
  items: [],
  pages: 1,
  total: 0,
  status: DEVICES_STATUS.IDLE,
  errorMessage: '',
}

const devicesSlice = createSlice({
  name: 'devices',
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchDevices.pending, (state) => {
        state.status = DEVICES_STATUS.LOADING
        state.errorMessage = ''
      })
      .addCase(fetchDevices.fulfilled, (state, action) => {
        state.items = action.payload.data
        state.pages = action.payload.pages
        state.total = action.payload.items
        state.status =
          action.payload.data.length === 0 ? DEVICES_STATUS.EMPTY : DEVICES_STATUS.SUCCEEDED
      })
      .addCase(fetchDevices.rejected, (state, action) => {
        state.status = DEVICES_STATUS.FAILED
        state.errorMessage = action.error.message
      })
      .addCase(removeDevice.fulfilled, (state, action) => {
        state.items = state.items.filter((device) => device.id !== action.payload)
        state.total = Math.max(0, state.total - 1)
      })
  },
})

export const selectDevices = (state) => state.devices.items
export const selectDevicesStatus = (state) => state.devices.status
export const selectDevicesError = (state) => state.devices.errorMessage
export const selectDevicePages = (state) => state.devices.pages
export const selectDeviceTotal = (state) => state.devices.total

export default devicesSlice.reducer