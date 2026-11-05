import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { AuthProvider, useAuth } from './hooks/useAuth'
import SplashScreen from './pages/SplashScreen'
import AuthPage from './pages/AuthPage'
import Dashboard from './pages/Dashboard'
import SearchPage from './pages/SearchPage'
import CompanyDetail from './pages/CompanyDetail'
import RiskCalculator from './pages/RiskCalculator'
import AllCompanies from './pages/AllCompanies'
import TradeHistory from './pages/TradeHistory'
import Opportunities from './pages/Opportunities'
import Navbar from './components/ui/Navbar'

const ProtectedRoute = ({ children }) => {
  const { user, loading } = useAuth()
  if (loading) return (
    <div className="min-h-screen bg-dark-900 flex items-center justify-center">
      <div className="cyber-loader" />
    </div>
  )
  if (!user) return <Navigate to="/auth" replace />
  return children
}

const AppLayout = ({ children }) => (
  <div className="min-h-screen bg-dark-900">
    <div className="scan-line" />
    <Navbar />
    <main className="pt-16">{children}</main>
  </div>
)

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Routes>
          <Route path="/" element={<SplashScreen />} />
          <Route path="/auth" element={<AuthPage />} />
          <Route path="/dashboard" element={
            <ProtectedRoute>
              <AppLayout><Dashboard /></AppLayout>
            </ProtectedRoute>
          } />
          <Route path="/search" element={
            <ProtectedRoute>
              <AppLayout><SearchPage /></AppLayout>
            </ProtectedRoute>
          } />
          <Route path="/asset/:symbol" element={
            <ProtectedRoute>
              <AppLayout><CompanyDetail /></AppLayout>
            </ProtectedRoute>
          } />
          <Route path="/risk-calculator" element={
            <ProtectedRoute>
              <AppLayout><RiskCalculator /></AppLayout>
            </ProtectedRoute>
          } />
          <Route path="/companies" element={
            <ProtectedRoute>
              <AppLayout><AllCompanies /></AppLayout>
            </ProtectedRoute>
          } />
          <Route path="/history" element={
            <ProtectedRoute>
              <AppLayout><TradeHistory /></AppLayout>
            </ProtectedRoute>
          } />
          <Route path="/opportunities" element={
            <ProtectedRoute>
              <AppLayout><Opportunities /></AppLayout>
            </ProtectedRoute>
          } />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  )
}

export default App
