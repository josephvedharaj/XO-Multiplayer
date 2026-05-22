import app from './app'
import connectDB from './db'
import http from 'http'
import { Server } from 'socket.io'
import initPlaySocket from './socket/play'
import jwt from 'jsonwebtoken'
import dotenv from 'dotenv'
dotenv.config()

const PORT = process.env.PORT || 5000

const server = http.createServer(app)

export const io = new Server(server, {
    cors: {
        origin: '*',
    },
})

declare module 'socket.io' {
    interface Socket {
        user?: {
            id: string
        }
    }
}

io.use((socket, next) => {
    try {
        const token = socket.handshake.auth?.token

        if (!token) {
            return next(new Error('Authentication error'))
        }

        const decoded = jwt.verify(
            token,
            process.env.JWT_SECRET as string
        ) as {
            id: string
        }

        socket.user = {
            id: decoded.id,
        }

        next()
    } catch (error) {
        next(new Error('Authentication error'))
    }
})

initPlaySocket(io)

const startServer = async () => {
    try {
        await connectDB()

        server.listen(PORT, () => {
            console.log(`Server running on port ${PORT}`)
        })
    } catch (error) {
        console.error('Server startup failed:', error)
    }
}

startServer()