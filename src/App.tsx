import { Navigate, Route, Routes } from 'react-router-dom'
import { useAuth } from './context/AuthContext'
import { ConfigError } from './components/ConfigError'
import { isSupabaseConfigured } from './lib/supabase'
import { Layout } from './components/Layout'
import { Login } from './pages/Login'
import { Dashboard } from './pages/Dashboard'
import { Projects } from './pages/Projects'
import { Problems } from './pages/Problems'
import { Ideas } from './pages/Ideas'
import { Research } from './pages/Research'
import { Workflows } from './pages/Workflows'
import { Experiments } from './pages/Experiments'
import { Journal } from './pages/Journal'
import { Vision } from './pages/Vision'

function AppRoutes() {
  const { session, loading } = useAuth()

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <div className="text-sm text-stone-400">Loading…</div>
      </div>
    )
  }

  if (!session) {
    return <Login />
  }

  return (
    <Routes>
      <Route element={<Layout />}>
        <Route path="/" element={<Dashboard />} />
        <Route path="/projects" element={<Projects />} />
        <Route path="/problems" element={<Problems />} />
        <Route path="/ideas" element={<Ideas />} />
        <Route path="/research" element={<Research />} />
        <Route path="/workflows" element={<Workflows />} />
        <Route path="/experiments" element={<Experiments />} />
        <Route path="/journal" element={<Journal />} />
        <Route path="/vision" element={<Vision />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Route>
    </Routes>
  )
}

export default function App() {
  if (!isSupabaseConfigured) {
    return <ConfigError />
  }

  return <AppRoutes />
}
