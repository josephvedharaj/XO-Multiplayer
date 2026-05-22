import express, { Request, Response, NextFunction } from 'express'
import cors from 'cors'
import authRoutes from './routes/auth/auth'
import errorHandler from './middleware/errorHandler'
import authMiddleware, { AuthRequest } from './middleware/authMiddleware'
import asyncHandler from './utils/asyncHandler'
import { User } from './models/user'

const app = express()

app.use(cors({
    origin: 'http://localhost:5173',
    credentials: true
}))
app.use(express.json())

app.use('/auth', authRoutes)

app.get('/', (req: Request, res: Response) => {
    res.json({'message': 'XO Backend is running...'})
})

app.get('/favicon.ico', (req: Request, res: Response) => {
    res.status(204).end()
})

app.get('/profile', authMiddleware, asyncHandler(async (req: AuthRequest, res: Response) => {
    const userDetails = await User.findOne({ _id: req.user.id }).select('-password')
    
    res.status(200).json({
        success: true,
        statusCode: 200,
        data: userDetails
    })
}))

app.use((req: Request, res: Response, next: NextFunction) =>
    next(new Error(`Route not found: ${req.originalUrl}`))
)

app.use(errorHandler)

export default app