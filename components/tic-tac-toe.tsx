"use client"

import { useState, useEffect } from "react"
import {
  type Board,
  createEmptyBoard,
  findBestMove,
  checkWinner,
  getWinningLine,
  isBoardFull,
  HUMAN,
  AI,
} from "@/lib/minimax"
import { Button } from "@/components/ui/button"
import { ThemeToggle } from "@/components/theme-toggle"
import { Github, Twitter, Linkedin } from "lucide-react"

type GameState = "playing" | "won" | "lost" | "draw"

interface GameStats {
  playerWins: number
  aiWins: number
  draws: number
  aiWinStreak: number
  currentStreak: number
}

export default function TicTacToe() {
  const [board, setBoard] = useState<Board>(createEmptyBoard())
  const [gameState, setGameState] = useState<GameState>("playing")
  const [winningLine, setWinningLine] = useState<number[] | null>(null)
  const [isAiTurn, setIsAiTurn] = useState(false)

  const [stats, setStats] = useState<GameStats>({
    playerWins: 0,
    aiWins: 0,
    draws: 0,
    aiWinStreak: 0,
    currentStreak: 0,
  })

  useEffect(() => {
    const savedStats = localStorage.getItem("tictactoe-stats")
    if (savedStats) {
      setStats(JSON.parse(savedStats))
    }
  }, [])

  useEffect(() => {
    localStorage.setItem("tictactoe-stats", JSON.stringify(stats))
  }, [stats])

  useEffect(() => {
    if (isAiTurn && gameState === "playing") {
      const timer = setTimeout(() => {
        const bestMove = findBestMove(board)
        if (bestMove !== -1) {
          const newBoard = [...board]
          newBoard[bestMove] = AI
          setBoard(newBoard)
          checkGameState(newBoard)
          setIsAiTurn(false)
        }
      }, 500)
      return () => clearTimeout(timer)
    }
  }, [isAiTurn, board, gameState])

  const checkGameState = (currentBoard: Board) => {
    if (checkWinner(currentBoard, HUMAN)) {
      setGameState("won")
      setWinningLine(getWinningLine(currentBoard))
      setStats((prev) => ({
        ...prev,
        playerWins: prev.playerWins + 1,
        currentStreak: 0,
      }))
    } else if (checkWinner(currentBoard, AI)) {
      setGameState("lost")
      setWinningLine(getWinningLine(currentBoard))
      setStats((prev) => {
        const newStreak = prev.currentStreak + 1
        return {
          ...prev,
          aiWins: prev.aiWins + 1,
          currentStreak: newStreak,
          aiWinStreak: Math.max(prev.aiWinStreak, newStreak),
        }
      })
    } else if (isBoardFull(currentBoard)) {
      setGameState("draw")
      setStats((prev) => ({
        ...prev,
        draws: prev.draws + 1,
        currentStreak: 0,
      }))
    }
  }

  const handleCellClick = (index: number) => {
    if (board[index] !== null || gameState !== "playing" || isAiTurn) return

    const newBoard = [...board]
    newBoard[index] = HUMAN
    setBoard(newBoard)
    checkGameState(newBoard)

    if (!checkWinner(newBoard, HUMAN) && !isBoardFull(newBoard)) {
      setIsAiTurn(true)
    }
  }

  const resetGame = () => {
    setBoard(createEmptyBoard())
    setGameState("playing")
    setWinningLine(null)
    setIsAiTurn(false)
  }

  const resetStats = () => {
    const newStats = {
      playerWins: 0,
      aiWins: 0,
      draws: 0,
      aiWinStreak: 0,
      currentStreak: 0,
    }
    setStats(newStats)
    localStorage.setItem("tictactoe-stats", JSON.stringify(newStats))
  }

  const getStatusMessage = () => {
    switch (gameState) {
      case "won":
        return "TU GANASTE"
      case "lost":
        return "GANO LA IA"
      case "draw":
        return "EMPATE"
      default:
        return isAiTurn ? "LA IA ESTA PENSANDO..." : "TU TURNO"
    }
  }

  return (
    <div className="min-h-screen flex flex-col bg-background transition-colors duration-300">
      <header className="w-full border-b border-border/40 backdrop-blur-sm sticky top-0 z-10 bg-background/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-2 h-2 bg-primary rounded-full animate-pulse" />
            <span className="text-sm font-bold tracking-wider text-muted-foreground">MINIMAX</span>
          </div>
          <ThemeToggle />
        </div>
      </header>

      <main className="flex-1 w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 lg:py-12">
        <div className="grid lg:grid-cols-[320px_1fr_320px] gap-6 lg:gap-8 items-start">
          <aside className="order-2 lg:order-1 animate-in fade-in slide-in-from-left duration-500">
            <div className="border border-border/50 rounded-xl p-6 bg-card/50 backdrop-blur-sm shadow-sm hover:shadow-md transition-all duration-300">
              <div className="flex items-center gap-2 mb-5">
                <div className="w-1 h-4 bg-primary rounded-full" />
                <h2 className="text-xs font-bold text-muted-foreground uppercase tracking-widest">Estadísticas</h2>
              </div>
              <div className="space-y-4">
                <div className="flex justify-between items-center group">
                  <span className="text-sm text-muted-foreground group-hover:text-foreground transition-colors">
                    Ganadas por el jugador
                  </span>
                  <span className="font-bold text-2xl tabular-nums">{stats.playerWins}</span>
                </div>
                <div className="flex justify-between items-center group">
                  <span className="text-sm text-muted-foreground group-hover:text-foreground transition-colors">
                    Ganadas por la IA
                  </span>
                  <span className="font-bold text-2xl tabular-nums">{stats.aiWins}</span>
                </div>
                <div className="flex justify-between items-center group">
                  <span className="text-sm text-muted-foreground group-hover:text-foreground transition-colors">
                    Empates
                  </span>
                  <span className="font-bold text-2xl tabular-nums">{stats.draws}</span>
                </div>
                <div className="border-t border-border/50 pt-4 mt-4">
                  <div className="flex justify-between items-center">
                    <span className="text-sm font-semibold text-foreground">Total de Partidas</span>
                    <span className="font-bold text-2xl tabular-nums">
                      {stats.playerWins + stats.aiWins + stats.draws}
                    </span>
                  </div>
                </div>
              </div>
              <Button
                onClick={resetStats}
                variant="outline"
                size="sm"
                className="w-full mt-6 text-xs font-mono hover:bg-secondary/80 transition-all duration-200 bg-transparent"
              >
                REINICIAR ESTADÍSTICAS
              </Button>
            </div>
          </aside>

          <div className="order-1 lg:order-2 flex flex-col items-center gap-8 animate-in fade-in zoom-in duration-500">
            <div className="text-center space-y-3">
            <h1 className="text-5xl sm:text-6xl font-bold tracking-tight">TIC TAC TOE</h1>
              <div className="flex items-center justify-center gap-2">
                <div className="h-px w-8 bg-border" />
                <p className="text-muted-foreground text-xs uppercase tracking-widest">Algorithm Minimax</p>
                <div className="h-px w-8 bg-border" />
              </div>
            </div>

            <div className="min-h-[3rem] flex items-center justify-center">
              <p
                className={`text-2xl font-bold tracking-wider transition-all duration-300 ${
                  gameState === "won"
                    ? "text-primary scale-110"
                    : gameState === "lost"
                      ? "text-destructive scale-110"
                      : gameState === "draw"
                        ? "text-muted-foreground scale-110"
                        : "text-foreground"
                }`}
              >
                {getStatusMessage()}
              </p>
            </div>

            <div className="w-full max-w-md">
              <div className="grid grid-cols-3 gap-3 w-full aspect-square p-4 bg-card/30 rounded-2xl border border-border/50 shadow-lg backdrop-blur-sm">
                {board.map((cell, index) => {
                  const isWinningCell = winningLine?.includes(index)
                  return (
                    <button
                      key={index}
                      onClick={() => handleCellClick(index)}
                      disabled={cell !== null || gameState !== "playing" || isAiTurn}
                      className={`
                        aspect-square bg-card border-2 rounded-xl
                        flex items-center justify-center text-5xl sm:text-6xl font-bold
                        transition-all duration-300 ease-out
                        disabled:cursor-not-allowed
                        ${
                          isWinningCell
                            ? "border-primary bg-primary/20 shadow-lg shadow-primary/20 scale-105"
                            : "border-border/50"
                        }
                        ${
                          cell === null && gameState === "playing" && !isAiTurn
                            ? "hover:bg-secondary/50 hover:border-primary/30 hover:scale-105 hover:shadow-md cursor-pointer active:scale-95"
                            : ""
                        }
                      `}
                    >
                      {cell === HUMAN && <span className="text-primary animate-in zoom-in duration-200">X</span>}
                      {cell === AI && (
                        <span className="text-destructive animate-in zoom-in duration-200">O</span>
                      )}
                    </button>
                  )
                })}
              </div>
            </div>

            <div className="w-full max-w-md space-y-4">
              <Button
                onClick={resetGame}
                variant="outline"
                size="lg"
                className="w-full font-mono text-base hover:bg-primary hover:text-primary-foreground transition-all duration-200 hover:scale-105 active:scale-95 bg-transparent"
              >
                NUEVA PARTIDA
              </Button>

              <div className="text-center space-y-2">
                <div className="flex items-center justify-center gap-4 text-sm">
                  <span className="flex items-center gap-2">
                    <span className="text-primary font-bold text-xl">X</span>
                    <span className="text-muted-foreground">Tu</span>
                  </span>
                  <div className="w-px h-4 bg-border" />
                  <span className="flex items-center gap-2">
                    <span className="text-destructive font-bold text-xl">O</span>
                    <span className="text-muted-foreground">IA</span>
                  </span>
                </div>
                <p className="text-[10px] uppercase tracking-widest text-muted-foreground/70">
                  IA Nunca Pierde • Mejor Caso: Empate
                </p>
              </div>
            </div>
          </div>

          <aside className="order-3 space-y-4 animate-in fade-in slide-in-from-right duration-500">
            <div className="border border-destructive/20 rounded-xl p-6 bg-destructive/5 backdrop-blur-sm shadow-sm hover:shadow-md transition-all duration-300">
              <div className="flex items-center gap-2 mb-5">
                <div className="w-1 h-4 bg-destructive rounded-full" />
                <h2 className="text-xs font-bold text-destructive uppercase tracking-widest">Dominio de la IA</h2>
              </div>
              <div className="space-y-4">
                <div className="flex justify-between items-center">
                  <span className="text-sm text-muted-foreground">Actual</span>
                  <span className="font-bold text-3xl text-destructive tabular-nums">{stats.currentStreak}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm text-muted-foreground">Mejor Racha</span>
                  <span className="font-bold text-3xl text-destructive tabular-nums">{stats.aiWinStreak}</span>
                </div>
              </div>
            </div>

            <div className="hidden lg:block border border-border/50 rounded-xl p-6 bg-card/50 backdrop-blur-sm shadow-sm hover:shadow-md transition-all duration-300">
              <div className="flex items-center gap-2 mb-5">
                <div className="w-1 h-4 bg-primary rounded-full" />
                <h2 className="text-xs font-bold text-muted-foreground uppercase tracking-widest">Sobre el juego</h2>
              </div>
              <div className="space-y-4 text-xs text-muted-foreground leading-relaxed">
                <p>Este juego usa el algoritmo Minimax con poda alpha-beta para jugar perfectamente.</p>
                <p>La IA evalúa todas las posibles futuras jugadas para elegir la jugada óptima.</p>
                <div className="pt-3 border-t border-border/50">
                  <p className="text-destructive font-bold">La IA no puede ser derrotada. El mejor caso es un empate.</p>
                </div>
              </div>
            </div>
          </aside>
        </div>
      </main>

      <footer className="w-full border-t border-border/40 mt-auto">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
            <p className="text-xs text-muted-foreground uppercase tracking-widest font-mono">
              Construido con el algoritmo Minimax
            </p>
            <div className="flex items-center gap-4">
              <a
                href="https://github.com/pol-cova"
                target="_blank"
                rel="noopener noreferrer"
                className="text-muted-foreground hover:text-foreground transition-all duration-200 hover:scale-110"
                aria-label="GitHub"
              >
                <Github className="h-5 w-5" />
              </a>
              <a
                href="https://twitter.com/3nginuity"
                target="_blank"
                rel="noopener noreferrer"
                className="text-muted-foreground hover:text-foreground transition-all duration-200 hover:scale-110"
                aria-label="Twitter"
              >
                <Twitter className="h-5 w-5" />
              </a>
              <a
                href="https://linkedin.com/in/paul-contre"
                target="_blank"
                rel="noopener noreferrer"
                className="text-muted-foreground hover:text-foreground transition-all duration-200 hover:scale-110"
                aria-label="LinkedIn"
              >
                <Linkedin className="h-5 w-5" />
              </a>
            </div>
          </div>
        </div>
      </footer>
    </div>
  )
}
