const makeBoard = (moves: number[]): number[][] => {
    let board = [
        [0, 0, 0],
        [0, 0, 0],
        [0, 0, 0]
    ]
    for (let move of moves) {
        if (move > 0) {
            if (move < 4) {
                board[0][move - 1] = 1
            } else if (move < 7) {
                board[1][move - 4] = 1
            } else {
                board[2][move - 7] = 1
            }
        } else {
            if (move > -4) {
                board[0][Math.abs(move) - 1] = -1
            } else if (move > -7) {
                board[1][Math.abs(move) - 4] = -1
            } else {
                board[2][Math.abs(move) - 7] = -1
            }
        }
    }
    return board
}

export default makeBoard