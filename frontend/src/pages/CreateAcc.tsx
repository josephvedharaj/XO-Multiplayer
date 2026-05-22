import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import api from '../api/axios'

const CreateAcc = () => {
    const [uname, setUname] = useState('')
    const [email, setEmail] = useState('')
    const [password, setPassword] = useState('')
    const [loading, setLoading] = useState(false)
    const [error, setError] = useState('')

    const navigate = useNavigate()

    const handleCreateAcc = async (
        e: React.FormEvent
    ) => {
        e.preventDefault()

        try {
            setLoading(true)
            setError('')

            const response = await api.post(
                '/auth/createAcc',
                {
                    uname,
                    email,
                    password
                }
            )

            const token = response.data.data.token

            localStorage.setItem('token', token)

            console.log(
                'Account Created:',
                response.data
            )

            navigate('/')

        } catch (err: any) {
            setError(
                err.response?.data?.message || 'Something went wrong'
            )
        } finally {
            setLoading(false)
        }
    }

    return (
        <div id = 'auth_block'>
            <h1>Create Account</h1>

            <form onSubmit={handleCreateAcc}>
                <div>
                    <label htmlFor="uname">
                        Username:{' '}
                    </label>
                    
                    <input
                        type="text"
                        id="uname"
                        placeholder="eXamp1e"
                        value={uname}
                        onChange={(e) =>
                            setUname(e.target.value)
                        }
                        required
                    />
                </div>
                <br />
                <div>
                    <label htmlFor="email">
                        Email:{' '}
                    </label>
                    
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
                        Password:{' '}
                    </label>
                    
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
                    disabled={loading}
                >
                    {loading
                        ? 'Creating Account...'
                        : 'Create Account'}
                </button>
                {error && (
                    <p>{error}</p>
                )}
            </form>
            <br />
            <p id = 'wrong_page'>
                Already have an account?{' '}
                <Link to="/login">
                    Login
                </Link>
            </p>
        </div>
    )
}

export default CreateAcc