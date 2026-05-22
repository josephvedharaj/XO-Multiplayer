import { Routes, Route, Navigate } from 'react-router-dom'
import { useEffect, useState } from 'react'
import type { JSX } from 'react'
import Home from './pages/Home'
import Login from './pages/Login'
import CreateAcc from './pages/CreateAcc'
import Matchmaking from './pages/Matchmaking'
import Game from './pages/Game'
import api from './api/axios'

type ProtectedRouteProps = {
  children: JSX.Element
}

const ProtectedRoute = ({ children }: ProtectedRouteProps) => {
  const [loading, setLoading] = useState(true)
  const [isValid, setIsValid] = useState(false)

  useEffect(() => {
    const verifyToken = async () => {
      try {
        const token = localStorage.getItem('token')

        if (!token) {
          setIsValid(false)
          setLoading(false)
          return
        }

        await api.get('/auth/verify', {
          headers: {
            Authorization: `Bearer ${token}`
          }
        })

        setIsValid(true)
      } catch (error) {
        localStorage.removeItem('token')
        setIsValid(false)
      } finally {
        setLoading(false)
      }
    }

    verifyToken()
  }, [])

  if (loading) {
    return <div>Loading...</div>
  }

  if (!isValid) {
    return <Navigate to="/login" replace />
  }

  return children
}

function App() {
  return (
    <Routes>
      <Route path="/" element={
        <ProtectedRoute>
          <Home />
        </ProtectedRoute>
      } />

      <Route path="/play" element={
        <ProtectedRoute>
          <Matchmaking />
        </ProtectedRoute>
      } />

      <Route path="/game/:roomId" element={
        <ProtectedRoute>
          <Game />
        </ProtectedRoute>
      } />

      <Route path="/login" element={ <Login /> } />

      <Route path="/register" element={ <CreateAcc /> } />

      <Route path="/*" element={ <Navigate to="/" replace /> } />
    </Routes>
  )
}

export default App