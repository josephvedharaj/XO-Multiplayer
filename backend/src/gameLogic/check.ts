import makeBoard from "./makeBoard"

const theCheck = (moves: number[]): number => {
    const board = makeBoard(moves)
    const drawish = [true, true, true, true]

    let xtot = 0
    let ytot = 0

    let plus = false
    let minus = false

    for (let i = 0; i < 3; i++) {
        for (let j = 0; j < 3; j++) {
            xtot += board[i][j]

            if (board[i][j] > 0) {
                plus = true
            } else if (board[i][j] < 0) {
                minus = true
            }
        }

        if (!(plus && minus)) {
            drawish[0] = false
        }
        
        plus = false
        minus = false

        for (let j = 0; j < 3; j++) {
            ytot += board[j][i]

            if (board[j][i] > 0) {
                plus = true
            } else if (board[j][i] < 0) {
                minus = true
            }
        }

        if (xtot === 3 || ytot === 3) {
            return 1
        } else if (xtot === -3 || ytot === -3) {
            return -1
        }

        if (!(plus && minus)) {
            drawish[1] = false
        }

        plus = false
        minus = false
        
        xtot = 0
        ytot = 0
    }

    for (let i = 0; i < 3; i++) {
        xtot += board[i][i]

        if (board[i][i] > 0) {
            plus = true
        } else if (board[i][i] < 0) {
            minus = true
        }
    }

    if (!(plus && minus)) {
        drawish[2] = false
    }
    
    plus = false
    minus = false

    for (let i = 0; i < 3; i++) {
        ytot += board[i][2 - i]

        if (board[i][2 - i] > 0) {
            plus = true
        } else if (board[i][2 - i] < 0) {
            minus = true
        }
    }

    if (xtot === 3 || ytot === 3) {
        return 1
    } else if (xtot === -3 || ytot === -3) {
        return -1
    }

    if (!(plus && minus)) {
        drawish[3] = false
    }

    let draw = true

    for (let d of drawish) {
        if (!d) {
            draw = false
        }
    }

    if (draw) {
        return 0
    }

    return 11
}

const check = (moves: number[]): number => {
    if (moves.length === 0) return 11

    const baseCheck = theCheck(moves)

    if (baseCheck !== 11){
        return baseCheck
    }

    let checks: number[] = []

    if (moves[moves.length - 1] > 0) {
        for (let i = -1; i > -10; i--) {
            if (!(moves.includes(i) || moves.includes(-i))) {
                checks.push(theCheck([...moves, i]))
            }
        }
    } else {
        for (let i = 1; i < 10; i++) {
            if (!(moves.includes(i) || moves.includes(-i))) {
                checks.push(theCheck([...moves, i]))
            }
        }
    }
    console.log(checks)
    for (let n of checks) {
        if (n === 1 || n === -1 || n === 11) return 11
    }
    if (checks.includes(0)) return 0

    return 11
}

export default check
