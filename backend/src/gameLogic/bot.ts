import makeBoard from "./makeBoard"

const move = (m: number , side: 'positive' | 'negative') => {
    if (side === 'positive') {
        return m
    } else {
        return -m
    }
}

const getBotMove = (moves: number[], side: 'positive' | 'negative'): number => {
    const board = makeBoard(moves)
    
    const bot = side === 'positive' ? 1 : -1
    const opp = bot === 1 ? -1 : 1

    if (board[1][1] === 0) {
        return move(5, side)
    }

    for(let i = 0; i < 3; i++){
        if(board[i][0] === bot && board[i][1] === bot && board[i][2] === 0){
            return move((i * 3) + 3, side)
        }

        if(board[i][0] === bot && board[i][2] === bot && board[i][1] === 0){
            return move((i * 3) + 2, side)
        }

        if(board[i][1] === bot && board[i][2] === bot && board[i][0] === 0){
            return move((i * 3) + 1, side)
        }

        if(board[0][i] === bot && board[1][i] === bot && board[2][i] === 0){
            return move(7 + i, side)
        }

        if(board[0][i] === bot && board[2][i] === bot && board[1][i] === 0){
            return move(4 + i, side)
        }

        if(board[1][i] === bot && board[2][i] === bot && board[0][i] === 0){
            return move(i + 1, side)
        }
    }

    if(board[0][0] === bot && board[1][1] === bot && board[2][2] === 0){
        return move(9, side)
    }

    if(board[1][1] === bot && board[2][2] === bot && board[0][0] === 0){
        return move(1, side)
    }

    if(board[0][2] === bot && board[1][1] === bot && board[2][0] === 0){
        return move(7, side)
    }

    if(board[1][1] === bot && board[2][0] === bot && board[0][2] === 0){
        return move(3, side)
    }

    for(let i = 0; i < 3; i++){
        if(board[i][0] === opp && board[i][1] === opp && board[i][2] === 0){
            return move((i * 3) + 3, side)
        }

        if(board[i][0] === opp && board[i][2] === opp && board[i][1] === 0){
            return move((i * 3) + 2, side)
        }

        if(board[i][1] === opp && board[i][2] === opp && board[i][0] === 0){
            return move((i * 3) + 1, side)
        }

        if(board[0][i] === opp && board[1][i] === opp && board[2][i] === 0){
            return move(7 + i, side)
        }

        if(board[0][i] === opp && board[2][i] === opp && board[1][i] === 0){
            return move(4 + i, side)
        }

        if(board[1][i] === opp && board[2][i] === opp && board[0][i] === 0){
            return move(i + 1, side)
        }
    }

    if(board[0][0] === opp && board[1][1] === opp && board[2][2] === 0){
        return move(9, side)
    }

    if(board[2][2] === opp && board[1][1] === opp && board[0][0] === 0){
        return move(1, side)
    }

    if(board[2][0] === opp && board[1][1] === opp && board[0][2] === 0){
        return move(3, side)
    }

    if(board[0][2] === opp && board[1][1] === opp && board[2][0] === 0){
        return move(7, side)
    }

    if(
        board[1][1] === bot &&
        (
            (board[0][0] === opp && board[2][2] === opp) ||
            (board[0][2] === opp && board[2][0] === opp)
        )
    ){
        let s = [[0, 1], [1, 0], [1, 2], [2, 1]]

        for(let i = 0; i < 4; i++){
            if(board[s[i][0]][s[i][1]] === 0){
                return move((s[i][0] * 3) + s[i][1] + 1, side)
            }
        }
    }

    let c = [[0, 0], [0, 2], [2, 0], [2, 2]]

    for(let i = 0; i < 4; i++){
        if(board[c[i][0]][c[i][1]] === 0){
            return move((c[i][0] * 3) + c[i][1] + 1, side)
        }
    }

    let s = [[0, 1], [1, 0], [1, 2], [2, 1]]

    for(let i = 0; i < 4; i++){
        if(board[s[i][0]][s[i][1]] === 0){
            return move((s[i][0] * 3) + s[i][1] + 1, side)
        }
    }

    for(let i = 0; i < 3; i++){
        for(let j = 0; j < 3; j++){
            if(board[i][j] === 0){
                return move((i * 3) + j + 1, side)
            }
        }
    }

    return 11
}

export default getBotMove