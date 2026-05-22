import { Socket } from 'socket.io'

export interface AuthenticatedSocket extends Socket {
    user?: {
        id: string
    }
}

export interface IwaitingPlayers {
    socket: AuthenticatedSocket,
    timeout?: NodeJS.Timeout
}

export interface IGamePlayer {
    userId: string,
    role: 'positive' | 'negative'
}

export interface IGameState {
    roomId: string,
    players: Record<string, IGamePlayer>,
    moves: number[],
    usedNumbers: number[],
    turn: string,
    isBotGame?: boolean,
}

export interface Imove {
    roomId: string,
    value: number    
}
