import { Server } from 'socket.io'
import {
    IwaitingPlayers,
    IGameState,
    Imove,
    AuthenticatedSocket
} from '../types/interfaces'

import getBotMove from '../gameLogic/bot'
import handleGameEnd from '../gameLogic/handleGameEnd'

const waitingPlayers: IwaitingPlayers[] = []

export const activeGames = new Map<string, IGameState>()

const getNumbersByRole = (role: 'positive' | 'negative') =>
    role === 'positive'
        ? [1, 2, 3, 4, 5, 6, 7, 8, 9]
        : [-1, -2, -3, -4, -5, -6, -7, -8, -9]

const emitGameState = (io: Server, roomId: string) => {
    const game = activeGames.get(roomId)
    if (!game) return

    io.to(roomId).emit('play:update', {
        roomId,
        moves: game.moves,
        usedNumbers: game.usedNumbers,
        turn: game.turn
    })
}

const makeBotMove = (io: Server, roomId: string, userId: string) => {
    setTimeout(async () => {
        const game = activeGames.get(roomId)
        if (!game) return

        const bot = game.players['bot']
        if (!bot) return

        const botMove = getBotMove(game.moves, bot.role)

        game.moves.push(botMove)
        game.usedNumbers.push(botMove)

        game.turn = userId

        emitGameState(io, roomId)

        await handleGameEnd(io, roomId)
    }, 800)
}

const initPlaySocket = (io: Server) => {
    io.on('connection', (socket: AuthenticatedSocket) => {
        console.log('[SOCKET CONNECTED]:', socket.id)

        socket.on('play:join', () => {
            const userId = socket.user?.id
            if (!userId) return

            const waiting = waitingPlayers.find(
                (p) => p.socket.user?.id === userId
            )
            if (waiting) return

            const opponent = waitingPlayers.shift()

            if (opponent) {
                const player1Id = userId
                const player2Id = opponent.socket.user?.id as string

                const ids = [player1Id, player2Id].sort()
                const roomId = `room-${ids[0]}-${ids[1]}`

                socket.join(roomId)
                opponent.socket.join(roomId)

                const player1Role = Math.random() > 0.5 ? 'positive' : 'negative'
                const player2Role = player1Role === 'positive' ? 'negative' : 'positive'

                const gameState: IGameState = {
                    roomId,
                    players: {
                        [player1Id]: { userId: player1Id, role: player1Role },
                        [player2Id]: { userId: player2Id, role: player2Role }
                    },
                    moves: [],
                    usedNumbers: [],
                    turn: player1Role === 'positive' ? player1Id : player2Id
                }

                activeGames.set(roomId, gameState)

                const payload1 = {
                    roomId,
                    player: {
                        userId: player1Id,
                        role: player1Role,
                        numbers: getNumbersByRole(player1Role)
                    },
                    opponent: {
                        userId: player2Id,
                        role: player2Role,
                        numbers: getNumbersByRole(player2Role)
                    },
                    turn: gameState.turn,
                    isBotGame: false
                }

                const payload2 = {
                    roomId,
                    player: {
                        userId: player2Id,
                        role: player2Role,
                        numbers: getNumbersByRole(player2Role)
                    },
                    opponent: {
                        userId: player1Id,
                        role: player1Role,
                        numbers: getNumbersByRole(player1Role)
                    },
                    turn: gameState.turn,
                    isBotGame: false
                }

                socket.emit('play:matched', payload1)
                opponent.socket.emit('play:matched', payload2)

                return
            }

            const timeout = setTimeout(() => {
                const index = waitingPlayers.findIndex(
                    (p) => p.socket.id === socket.id
                )

                if (index !== -1) {
                    waitingPlayers.splice(index, 1)
                }

                const playerRole = Math.random() > 0.5 ? 'positive' : 'negative'
                const botRole = playerRole === 'positive' ? 'negative' : 'positive'

                const roomId = `bot-${userId}`

                const gameState: IGameState = {
                    roomId,
                    players: {
                        [userId]: { userId, role: playerRole },
                        bot: { userId: 'bot', role: botRole }
                    },
                    moves: [],
                    usedNumbers: [],
                    turn: playerRole === 'positive' ? userId : 'bot',
                    isBotGame: true
                }

                activeGames.set(roomId, gameState)

                socket.join(roomId)

                socket.emit('play:bot', {
                    roomId,
                    player: {
                        userId,
                        role: playerRole,
                        numbers: getNumbersByRole(playerRole)
                    },
                    bot: {
                        userId: 'bot',
                        role: botRole,
                        numbers: getNumbersByRole(botRole)
                    },
                    turn: gameState.turn
                })

                if (gameState.turn === 'bot') {
                    makeBotMove(io, roomId, userId)
                }
            }, 4000)

            waitingPlayers.push({ socket, timeout })
        })

        socket.on('play:move', async ({ roomId, value }: Imove) => {
            const userId = socket.user?.id
            if (!userId) return

            const game = activeGames.get(roomId)
            if (!game) return

            if (game.turn !== userId) {
                socket.emit('play:error', { message: 'Not your turn' })
                return
            }

            const player = game.players[userId]
            if (!player) return

            const finalValue =
                player.role === 'positive'
                    ? Math.abs(value)
                    : -Math.abs(value)

            if (game.usedNumbers.includes(finalValue)) {
                socket.emit('play:error', { message: 'Move already played' })
                return
            }

            game.moves.push(finalValue)
            game.usedNumbers.push(finalValue)

            game.turn = Object.keys(game.players).find(
                (id) => id !== userId
            )!

            emitGameState(io, roomId)

            await handleGameEnd(io, roomId)

            if (game.isBotGame && game.turn === 'bot') {
                makeBotMove(io, roomId, userId)
            }
        })

        socket.on('disconnect', () => {
            const index = waitingPlayers.findIndex(
                (p) => p.socket.id === socket.id
            )

            if (index !== -1) {
                clearTimeout(waitingPlayers[index].timeout)
                waitingPlayers.splice(index, 1)
            }
        })
    })
}

export default initPlaySocket