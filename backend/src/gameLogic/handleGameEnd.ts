import { Server } from 'socket.io'
import { User } from '../models/user'
import { activeGames } from '../socket/play'
import check from './check'

const handleGameEnd = async (io: Server, roomId: string) => {
    const game = activeGames.get(roomId)

    if (!game) return

    if ((game as any).isEnded) return
    (game as any).isEnded = true

    const result = check(game.moves)

    if (result === 11) {
        (game as any).isEnded = false
        return
    }

    let winnerId: string | null = null
    let isDraw = false

    if (result === 1) {
        winnerId = Object.entries(game.players).find(([, p]) => p.role === 'positive')?.[0] ?? null
    } else if (result === -1) {
        winnerId = Object.entries(game.players).find(([, p]) => p.role === 'negative')?.[0] ?? null
    } else if (result === 0) {
        isDraw = true
    }

    try {
        const updates = Object.entries(game.players).map(async ([userId, player]) => {
            if (userId === 'bot') return

            if (isDraw) {
                return User.findByIdAndUpdate(userId, {
                    $inc: { draws: 1 },
                })
            }

            if (userId === winnerId) {
                return User.findByIdAndUpdate(userId, {
                    $inc: { wins: 1 },
                })
            }

            return User.findByIdAndUpdate(userId, {
                $inc: { loses: 1 },
            })
        })

        await Promise.all(updates)
    } catch (err) {
        console.error('Error updating user stats:', err)
    }

    io.to(roomId).emit('play:end', {
        roomId,
        result: isDraw ? 'draw' : 'win',
        winnerId,
        moves: game.moves,
    })

    activeGames.delete(roomId)
}

export default handleGameEnd