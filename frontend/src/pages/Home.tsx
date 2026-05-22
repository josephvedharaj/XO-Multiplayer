import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import api from '../api/axios'
import '../styles/style.css'

interface User {
  _id: string
  uname: string
  email: string
  wins: number
  draws: number
  loses: number
}

const Home = () => {
  const [user, setUser] = useState<User | null>(null)
  const [loading, setLoading] = useState(true)

  const navigate = useNavigate()

  const logout = () => {
    localStorage.removeItem('token')
    navigate('/login')
  }

  const goPlay = () => {
    navigate('/play')
  }

  useEffect(() => {
    const getProfile = async () => {
      try {
        const token = localStorage.getItem('token')

        const response = await api.get('/profile', {
          headers: {
            Authorization: `Bearer ${token}`
          }
        })

        setUser(response.data.data)
      } catch (error) {
        console.log(error)

        localStorage.removeItem('token')
        navigate('/login')
      } finally {
        setLoading(false)
      }
    }

    getProfile()
  }, [navigate])

  if (loading) {
    return <div>Loading...</div>
  }

  return (
    <div id = 'home'>
      <h1>X - O</h1>
      <h2>@{user?.uname}</h2>
      <div id = 'points'>
        <div id = 'wins'>Wins: {user?.wins}</div>
        <div id = 'draws'>Draws: {user?.draws}</div>
        <div id = 'loses'>Loses: {user?.loses}</div>
      </div>

      <button id = 'play' onClick={goPlay}>
        Play Online
      </button>
      <br />
      <button id = 'logout' onClick={logout}>
        Logout
      </button>
    </div>
  )
}

export default Home