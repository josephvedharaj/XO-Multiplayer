import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import api from '../api/axios'

const Login = () => {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const navigate = useNavigate()

  const handleLogin = async (e: React.FormEvent) => {
      e.preventDefault()

      try {
          setLoading(true)
          setError('')

          const response = await api.post('/auth/login', {
              email,
              password
          })

          const token = response.data.data.token

          localStorage.setItem('token', token)

          console.log('Login Success:', response.data)

          navigate('/')

      } catch (err: any) {
          console.log(err)
          console.log(err.response)

          setError(
              err.response?.data?.message ||
              err.message ||
              'Something went wrong'
          )
      } finally {
          setLoading(false)
      }
  }

  return (
    <div id = 'lauth_block'>
      <h1>Login</h1>

      <form onSubmit={handleLogin}>
        <div>
          <label htmlFor="email">
            Email:
          </label>
          <br />
          <br />
          <input
            type="email"
            id="email"
            placeholder="example@gmail.com"
            value={email}
            onChange={(e) =>
              setEmail(e.target.value)
            }
            required
          />
      </div>
      <br />
      <div>
        <label htmlFor="password">
          Password:
        </label>
        <br />
        <br />

        <input
            type="password"
            id="password"
            placeholder="Example@123"
            value={password}
            onChange={(e) =>
              setPassword(e.target.value)
            }
            required
          />
        </div>
        <br />

        <button
          type="submit"
          disabled={loading}>
          {loading ? 'Logging in...' : 'Login'}
        </button>
        <br />
        {error && (
          <p>{error}</p>
        )}
      </form>
      <br />
      <p id = 'wrong_page'>
        Don't have an account?{' '}
        <Link to="/register">
          Create Account
        </Link>
      </p>
    </div>
  )
}

export default Login