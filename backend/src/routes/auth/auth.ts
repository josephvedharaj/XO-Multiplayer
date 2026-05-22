import express, { Request, Response } from 'express'
import bcrypt from 'bcryptjs'
import jwt from 'jsonwebtoken'
import asyncHandler from '../../utils/asyncHandler'
import appError from '../../utils/appError'
import { User } from '../../models/user'
import authMiddleware from '../../middleware/authMiddleware'
import { AuthRequest } from '../../middleware/authMiddleware'

const router = express.Router()

router.post('/createAcc', asyncHandler(async (req: Request, res: Response) => {
    const { uname, email, password } = req.body

    if (!uname || !email || !password) {
        throw new appError('All fields are required', 400)
    }

    const existingUser = await User.findOne({
        $or: [{ email }, { uname }]
    })

    if (existingUser) {
        throw new appError('User already exists', 400)
    }

    const hashedPassword = await bcrypt.hash(password, 10)

    const newUser = await User.create({
        uname,
        email,
        password: hashedPassword,
    })

    const token = jwt.sign(
    {
        id: newUser._id,
    },
    process.env.JWT_SECRET as string,
    {
        expiresIn: '7d',
    }
    )

    res.status(201).json({
        success: true,
        statusCode: 201,
        message: 'Account created successfully',
        data: {
            token,
            user: {
            id: newUser._id,
            uname: newUser.uname,
            email: newUser.email,
            wins: newUser.wins,
            draws: newUser.draws,
            loses: newUser.loses
            },
        },
    })
    })
)

router.post('/login', asyncHandler(async (req: Request, res: Response) => {
    const { email, password } = req.body

    if (!email || !password) {
        throw new appError('All fields are required', 400)
    }

    const existingUser = await User.findOne({ email })

    if (!existingUser) {
        throw new appError('User not found', 404)
    }

    const isPasswordCorrect = await bcrypt.compare(password, existingUser.password)

    if (!isPasswordCorrect) {
        throw new appError('Invalid credentials', 401)
    }

    const token = jwt.sign(
        {
            id: existingUser._id,
        },
        process.env.JWT_SECRET as string,
        {
            expiresIn: '7d',
        }
    )

    res.status(200).json({
        success: true,
        statusCode: 200,
        message: 'Login successful',
        data: {
        token,
        user: {
            id: existingUser._id,
            uname: existingUser.uname,
            email: existingUser.email,
            wins: existingUser.wins,
            draws: existingUser.draws,
            loses: existingUser.loses
        },
        },
    })
  })
)

router.get('/verify', authMiddleware, asyncHandler(async (req: AuthRequest, res: Response) => {
        res.status(200).json({
            success: true,
            message: 'Token is valid',
            user: {
                id: req.user._id,
                uname: req.user.uname,
                email: req.user.email,
                wins: req.user.wins,
                draws: req.user.draws,
                loses: req.user.loses
            }
        })
    })
)

export default router