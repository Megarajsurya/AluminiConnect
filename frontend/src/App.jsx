import { Navigate, Route, Routes } from 'react-router-dom'
import { Footer } from './components/Footer.jsx'
import { Navbar } from './components/Navbar.jsx'
import { ProtectedRoute, PublicOnlyRoute } from './components/ProtectedRoute.jsx'
import AlumniBookingsPage from './pages/AlumniBookingsPage.jsx'
import AlumniDashboardPage from './pages/AlumniDashboardPage.jsx'
import AlumniDetailsPage from './pages/AlumniDetailsPage.jsx'
import AlumniDiscoveryPage from './pages/AlumniDiscoveryPage.jsx'
import AlumniRegisterPage from './pages/AlumniRegisterPage.jsx'
import AlumniSlotsPage from './pages/AlumniSlotsPage.jsx'
import AvailableSlotsPage from './pages/AvailableSlotsPage.jsx'
import Home from './pages/Home.jsx'
import LoginPage from './pages/LoginPage.jsx'
import ProfilePage from './pages/ProfilePage.jsx'
import StudentBookingsPage from './pages/StudentBookingsPage.jsx'
import StudentDashboardPage from './pages/StudentDashboardPage.jsx'
import StudentRegisterPage from './pages/StudentRegisterPage.jsx'

function App() {
  return (
    <div className="app-shell">
      <Navbar />
      <main className="app-main">
        <Routes>
          <Route path="/" element={<Home />} />

          <Route element={<PublicOnlyRoute />}>
            <Route path="/login" element={<LoginPage />} />
            <Route path="/register" element={<Navigate to="/register/student" replace />} />
            <Route path="/register/student" element={<StudentRegisterPage />} />
            <Route path="/register/alumni" element={<AlumniRegisterPage />} />
          </Route>

          <Route element={<ProtectedRoute allowedRoles={['student']} />}>
            <Route path="/student/dashboard" element={<StudentDashboardPage />} />
            <Route path="/alumni" element={<AlumniDiscoveryPage />} />
            <Route path="/alumni/:alumniId" element={<AlumniDetailsPage />} />
            <Route path="/slots" element={<AvailableSlotsPage />} />
            <Route path="/student/bookings" element={<StudentBookingsPage />} />
          </Route>

          <Route element={<ProtectedRoute allowedRoles={['alumni']} />}>
            <Route path="/alumni/dashboard" element={<AlumniDashboardPage />} />
            <Route path="/alumni/slots" element={<AlumniSlotsPage />} />
            <Route path="/alumni/bookings" element={<AlumniBookingsPage />} />
          </Route>

          <Route element={<ProtectedRoute allowedRoles={['student', 'alumni']} />}>
            <Route path="/profile" element={<ProfilePage />} />
          </Route>

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>
      <Footer />
    </div>
  )
}

export default App
