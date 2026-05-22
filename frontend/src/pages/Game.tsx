import { useEffect, useState } from 'react'
import { useLocation, useParams } from 'react-router-dom'
import { io, Socket } from 'socket.io-client'
import { useNavigate } from 'react-router-dom'

let socket: Socket | null = null

const Game = () => {
  const { roomId } = useParams()
  const location = useLocation()
  const navigate = useNavigate()

  const roomData = location.state
  const player = roomData?.room?.players
    ? Object.values(roomData.room.players).find((p: any) => p.userId === roomData.room.player?.userId)
    : roomData?.room?.player

  const [board, setBoard] = useState<string[]>(Array(9).fill(''))
  const [turn, setTurn] = useState<string | null>(null)
  const [gameOver, setGameOver] = useState(false)
  const [result, setResult] = useState<string | null>(null)

  const goPlay = () => {
    navigate('/play', {replace: true})
  }

  const buildBoardFromMoves = (moves: number[]) => {
    const newBoard = Array(9).fill('')

    moves.forEach((move) => {
      const index = Math.abs(move) - 1
      newBoard[index] = move > 0 ? 'X' : 'O'
    })

    setBoard(newBoard)
  }

  const handleCellClick = (value: number, index: number) => {
    if (gameOver) return
    if (board[index]) return
    if (turn !== player?.userId) return

    socket?.emit('play:move', {
      roomId,
      value
    })
  }

  useEffect(() => {
    const token = localStorage.getItem('token')

    socket = io('http://localhost:5000', {
      auth: { token }
    })

    socket.on('connect', () => {
      socket?.emit('play:join')
    })

    socket.on('play:matched', (data) => {
      setTurn(data.turn)
    })

    socket.on('play:bot', (data) => {
      setTurn(data.turn)
    })

    socket.on('play:update', (data) => {
      if (!data?.moves) return

      buildBoardFromMoves(data.moves)
      setTurn(data.turn)
    })

    socket.on('play:end', (data) => {
      buildBoardFromMoves(data.moves)
      setGameOver(true)
      setTurn(null)

      setResult(
        data.result === 'draw'
          ? 'Draw'
          : data.winnerId === player?.userId
          ? 'You Win'
          : 'You Lose'
      )
    })

    socket.on('play:error', (data) => {
      console.log('ERROR:', data.message)
    })

    return () => {
      socket?.disconnect()
      socket = null
    }
  }, [roomId])

  return (
    <div id = 'board_container'>
      {gameOver && <h2>{result}</h2>}
      <div id="board">
        {board.map((cell, index) => (
          <button
            key={index}
            onClick={() => handleCellClick(index + 1, index)}
            disabled={gameOver || board[index] !== '' || turn !== player?.userId}>
            {cell}
          </button>
        ))}
      </div>
      {gameOver && <button id = 'play' onClick={goPlay}>Play Again?</button>}
    </div>
  )
}

export default Game