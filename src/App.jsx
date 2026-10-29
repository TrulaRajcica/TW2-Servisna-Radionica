import { Navigate, Outlet, Route, Routes } from 'react-router-dom'
import Layout from './components/Layout.jsx'
import DeviceList from './pages/DeviceList.jsx'
import NotFound from './pages/NotFound.jsx'
import DeviceDetail from './pages/DeviceDetail.jsx'

function App() {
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
         <Route path="/devices/:id" element={<DeviceDetail />} />
        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  )
}

export default App