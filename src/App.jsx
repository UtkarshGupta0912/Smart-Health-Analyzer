// src/App.jsx — zero Firebase imports
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { Toaster } from 'react-hot-toast'
import { AuthProvider, useAuth } from './contexts/AuthContext'
import { ThemeProvider } from './contexts/ThemeContext'
import { LanguageProvider } from './contexts/LanguageContext'

import LoginPage      from './components/auth/LoginPage'
import SignupPage     from './components/auth/SignupPage'
import DashboardLayout from './components/dashboard/DashboardLayout'
import DashboardHome  from './components/dashboard/DashboardHome'
import UploadReport   from './components/reports/UploadReport'
import ReportDetail   from './components/reports/ReportDetail'
import FamilyMembers  from './components/family/FamilyMembers'
import Chatbot        from './components/chatbot/Chatbot'

function Protected({ children }) {
  const { user, loading } = useAuth()
  if (loading) return (
    <div className="min-h-screen flex items-center justify-center bg-slate-50 dark:bg-slate-950">
      <div className="flex flex-col items-center gap-3">
        <div className="w-10 h-10 rounded-xl bg-brand-500 animate-pulse flex items-center justify-center">
          <span className="text-white text-lg">⚕</span>
        </div>
        <p className="text-sm text-slate-400 animate-pulse">Loading…</p>
      </div>
    </div>
  )
  return user ? children : <Navigate to="/login" replace />
}

function Public({ children }) {
  const { user, loading } = useAuth()
  if (loading) return null
  return user ? <Navigate to="/dashboard" replace /> : children
}

export default function App() {
  return (
    <ThemeProvider>
      <LanguageProvider>
        <AuthProvider>
          <BrowserRouter>
            <Toaster position="top-right" toastOptions={{
              className: '!bg-white dark:!bg-slate-800 !text-slate-800 dark:!text-slate-100 !shadow-xl !rounded-xl !border !border-slate-100 dark:!border-slate-700 !text-sm',
              duration: 4000,
            }} />
            <Routes>
              <Route path="/" element={<Navigate to="/dashboard" replace />} />
              <Route path="/login"  element={<Public><LoginPage /></Public>} />
              <Route path="/signup" element={<Public><SignupPage /></Public>} />
              <Route path="/dashboard" element={<Protected><DashboardLayout /></Protected>}>
                <Route index element={<DashboardHome />} />
                <Route path="upload" element={<UploadReport />} />
                <Route path="report/:reportId" element={<ReportDetail />} />
                <Route path="family" element={<FamilyMembers />} />
                <Route path="chat"   element={<Chatbot />} />
              </Route>
              <Route path="*" element={<Navigate to="/dashboard" replace />} />
            </Routes>
          </BrowserRouter>
        </AuthProvider>
      </LanguageProvider>
    </ThemeProvider>
  )
}
