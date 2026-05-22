import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { io, Socket } from 'socket.io-client'

let socket: Socket | null = null

const Matchmaking = () => {
    const [status, setStatus] = useState('Finding opponent...')
    const navigate = useNavigate()

    useEffect(() => {
        const token = localStorage.getItem('token')

        socket = io('http://localhost:5000', {
            auth: { token }
        })

        socket.on('connect', () => {
            setStatus('Connected')
            socket?.emit('play:join')
        })

        socket.on('play:matched', (data) => {
            const roomId = data.roomId

            navigate(`/game/${roomId}`, {
                replace: true,
                state: {
                    room: data,
                    isBotGame: false
                }
            })
        })

        socket.on('play:bot', (data) => {
            const roomId = data.roomId

            navigate(`/game/${roomId}`, {
                replace: true,
                state: {
                    room: data,
                    isBotGame: true
                }
            })
        })

        socket.on('disconnect', () => {
            setStatus('Disconnected')
        })

        return () => {
            socket?.disconnect()
            socket = null
        }
    }, [navigate])

    return (
        <div>
            <h1>Matchmaking</h1>
            <p>{status}</p>
        </div>
    )
}

export default Matchmaking