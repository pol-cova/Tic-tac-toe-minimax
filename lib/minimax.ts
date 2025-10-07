type Player = "X" | "O"
type Cell = Player | null
type Board = Cell[]

const HUMAN: Player = "X"
const AI: Player = "O"

const WINNING_LINES: number[][] = [
  [0, 1, 2],
  [3, 4, 5],
  [6, 7, 8],
  [0, 3, 6],
  [1, 4, 7],
  [2, 5, 8],
  [0, 4, 8],
  [2, 4, 6],
]

function checkWinner(board: Board, player: Player): boolean {
  return WINNING_LINES.some((line) => line.every((index) => board[index] === player))
}

function isBoardFull(board: Board): boolean {
  return board.every((cell) => cell !== null)
}

function isTerminalState(board: Board): boolean {
  return checkWinner(board, HUMAN) || checkWinner(board, AI) || isBoardFull(board)
}

function getAvailableMoves(board: Board): number[] {
  const moves: number[] = []
  for (let i = 0; i < board.length; i++) {
    if (board[i] === null) {
      moves.push(i)
    }
  }
  return moves
}

function evaluate(board: Board, depth: number): number {
  if (checkWinner(board, AI)) {
    return 10 - depth
  }
  if (checkWinner(board, HUMAN)) {
    return depth - 10
  }
  return 0
}

function minimax(
  board: Board,
  depth: number,
  isMaximizing: boolean,
  alpha: number,
  beta: number
): number {
  if (isTerminalState(board)) {
    return evaluate(board, depth)
  }

  if (isMaximizing) {
    let maxEval = Number.NEGATIVE_INFINITY

    for (let i = 0; i < board.length; i++) {
      if (board[i] === null) {
        board[i] = AI
        const score = minimax(board, depth + 1, false, alpha, beta)
        board[i] = null

        maxEval = Math.max(maxEval, score)
        alpha = Math.max(alpha, score)

        if (beta <= alpha) {
          break
        }
      }
    }

    return maxEval
  } else {
    let minEval = Number.POSITIVE_INFINITY

    for (let i = 0; i < board.length; i++) {
      if (board[i] === null) {
        board[i] = HUMAN
        const score = minimax(board, depth + 1, true, alpha, beta)
        board[i] = null

        minEval = Math.min(minEval, score)
        beta = Math.min(beta, score)

        if (beta <= alpha) {
          break
        }
      }
    }

    return minEval
  }
}

function findBestMove(board: Board): number {
  let bestScore = Number.NEGATIVE_INFINITY
  let bestMove = -1

  const clonedBoard = [...board]

  for (let i = 0; i < clonedBoard.length; i++) {
    if (clonedBoard[i] === null) {
      clonedBoard[i] = AI

      const score = minimax(clonedBoard, 0, false, Number.NEGATIVE_INFINITY, Number.POSITIVE_INFINITY)

      clonedBoard[i] = null

      if (score > bestScore) {
        bestScore = score
        bestMove = i
      }
    }
  }

  return bestMove
}

function getWinningLine(board: Board): number[] | null {
  for (const line of WINNING_LINES) {
    const [a, b, c] = line
    if (board[a] !== null && board[a] === board[b] && board[a] === board[c]) {
      return line
    }
  }
  return null
}

function isValidMove(board: Board, index: number): boolean {
  return index >= 0 && index < board.length && board[index] === null
}

function createEmptyBoard(): Board {
  return Array(9).fill(null)
}

export {
  type Player,
  type Cell,
  type Board,
  HUMAN,
  AI,
  WINNING_LINES,
  checkWinner,
  isBoardFull,
  isTerminalState,
  getAvailableMoves,
  evaluate,
  minimax,
  findBestMove,
  getWinningLine,
  isValidMove,
  createEmptyBoard,
}
