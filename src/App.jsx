import { Navigate, Outlet, Route, Routes } from 'react-router-dom'
import Layout from './components/Layout.jsx'
import DeviceList from './pages/DeviceList.jsx'
import NotFound from './pages/NotFound.jsx'
import DeviceDetail from './pages/DeviceDetail.jsx'
import DeviceWorkOrders from './pages/DeviceWorkOrders.jsx'
import { useEffect } from 'react'
import { useDispatch } from 'react-redux'
import Login from './pages/Login.jsx'
import { restoreSession } from './store/authSlice.js'
import DeviceForm from './pages/DeviceForm.jsx'
import ProtectedRoute from './components/ProtectedRoute.jsx'
import ClientList from './pages/ClientList.jsx'

function App() {
  const dispatch = useDispatch()

  useEffect(() => {
    dispatch(restoreSession())
  }, [dispatch])

  return (
    <Routes>
      <Route
        element={
          <Layout>
            <Outlet />
          </Layout>
        }
      >
        <Route path="/" element={<Navigate to="/devices" replace />} />
        <Route path="/devices" element={<DeviceList />} />
        <Route
          path="/devices/new"
          element={
            <ProtectedRoute>
              <DeviceForm />
            </ProtectedRoute>
          }
        />
        <Route path="/devices/:id" element={<DeviceDetail />}>
          <Route path="work-orders" element={<DeviceWorkOrders />} />
        </Route>
        <Route
          path="/devices/:id/edit"
          element={
            <ProtectedRoute>
              <DeviceForm />
            </ProtectedRoute>
          }
        />
        <Route path="/clients" element={<ClientList />} />
        <Route path="/login" element={<Login />} />
        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  )
}

export default App