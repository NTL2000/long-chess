import type { Piece, PieceColor, Position } from "../stores/useChess";
import { ChessLogic } from "./chessLogic";

export class ChessAI {
  // Piece values for evaluation
  private static readonly PIECE_VALUES = {
    p: 100,
    n: 320,
    b: 330,
    r: 500,
    q: 900,
    k: 20000
  };

  // Position bonuses for pieces (encourages good positioning)
  private static readonly PAWN_TABLE = [
    [0,  0,  0,  0,  0,  0,  0,  0],
    [50, 50, 50, 50, 50, 50, 50, 50],
    [10, 10, 20, 30, 30, 20, 10, 10],
    [5,  5, 10, 25, 25, 10,  5,  5],
    [0,  0,  0, 20, 20,  0,  0,  0],
    [5, -5,-10,  0,  0,-10, -5,  5],
    [5, 10, 10,-20,-20, 10, 10,  5],
    [0,  0,  0,  0,  0,  0,  0,  0]
  ];

  private static readonly KNIGHT_TABLE = [
    [-50,-40,-30,-30,-30,-30,-40,-50],
    [-40,-20,  0,  0,  0,  0,-20,-40],
    [-30,  0, 10, 15, 15, 10,  0,-30],
    [-30,  5, 15, 20, 20, 15,  5,-30],
    [-30,  0, 15, 20, 20, 15,  0,-30],
    [-30,  5, 10, 15, 15, 10,  5,-30],
    [-40,-20,  0,  5,  5,  0,-20,-40],
    [-50,-40,-30,-30,-30,-30,-40,-50]
  ];

  // Evaluate board position
  static evaluateBoard(board: (Piece | null)[][], color: PieceColor): number {
    let score = 0;

    for (let row = 0; row < 8; row++) {
      for (let col = 0; col < 8; col++) {
        const piece = board[row][col];
        if (!piece) continue;

        let pieceValue = this.PIECE_VALUES[piece.type];
        
        // Add positional bonus
        if (piece.type === 'p') {
          pieceValue += this.PAWN_TABLE[piece.color === 'w' ? row : 7 - row][col];
        } else if (piece.type === 'n') {
          pieceValue += this.KNIGHT_TABLE[piece.color === 'w' ? row : 7 - row][col];
        }

        // Add mobility bonus (number of valid moves)
        const moves = ChessLogic.getValidMoves(board, { row, col }, false);
        pieceValue += moves.length * 5;

        if (piece.color === color) {
          score += pieceValue;
        } else {
          score -= pieceValue;
        }
      }
    }

    // Bonus for checkmate
    if (ChessLogic.isCheckmate(board, color === 'w' ? 'b' : 'w')) {
      score += 100000;
    } else if (ChessLogic.isCheckmate(board, color)) {
      score -= 100000;
    }

    // Penalty for check
    if (ChessLogic.isInCheck(board, color)) {
      score -= 50;
    } else if (ChessLogic.isInCheck(board, color === 'w' ? 'b' : 'w')) {
      score += 50;
    }

    return score;
  }

  // Minimax with alpha-beta pruning
  static minimax(
    board: (Piece | null)[][],
    depth: number,
    alpha: number,
    beta: number,
    maximizingPlayer: boolean,
    color: PieceColor
  ): number {
    // Base case: depth 0 or game over
    if (depth === 0 || 
        ChessLogic.isCheckmate(board, color) || 
        ChessLogic.isCheckmate(board, color === 'w' ? 'b' : 'w') ||
        ChessLogic.isStalemate(board, color)) {
      return this.evaluateBoard(board, color);
    }

    const currentColor = maximizingPlayer ? color : (color === 'w' ? 'b' : 'w');
    const allMoves = this.getAllPossibleMoves(board, currentColor);

    if (maximizingPlayer) {
      let maxEval = -Infinity;
      
      for (const move of allMoves) {
        const newBoard = this.makeMove(board, move.from, move.to);
        const evaluation = this.minimax(newBoard, depth - 1, alpha, beta, false, color);
        maxEval = Math.max(maxEval, evaluation);
        alpha = Math.max(alpha, evaluation);
        
        if (beta <= alpha) {
          break; // Beta cutoff
        }
      }
      
      return maxEval;
    } else {
      let minEval = Infinity;
      
      for (const move of allMoves) {
        const newBoard = this.makeMove(board, move.from, move.to);
        const evaluation = this.minimax(newBoard, depth - 1, alpha, beta, true, color);
        minEval = Math.min(minEval, evaluation);
        beta = Math.min(beta, evaluation);
        
        if (beta <= alpha) {
          break; // Alpha cutoff
        }
      }
      
      return minEval;
    }
  }

  // Get best move using minimax
  static getBestMove(
    board: (Piece | null)[][],
    color: PieceColor,
    depth: number
  ): { from: Position; to: Position } | null {
    console.log(`AI thinking... (depth: ${depth})`);
    
    const allMoves = this.getAllPossibleMoves(board, color);
    if (allMoves.length === 0) return null;

    let bestMove: { from: Position; to: Position } | null = null;
    let bestValue = -Infinity;

    // Shuffle moves for variety when equal scores
    const shuffledMoves = [...allMoves].sort(() => Math.random() - 0.5);

    for (const move of shuffledMoves) {
      const newBoard = this.makeMove(board, move.from, move.to);
      const value = this.minimax(newBoard, depth - 1, -Infinity, Infinity, false, color);
      
      if (value > bestValue) {
        bestValue = value;
        bestMove = move;
      }
    }

    console.log(`AI chose move with value: ${bestValue}`);
    return bestMove;
  }

  // Get all possible moves for a color
  private static getAllPossibleMoves(
    board: (Piece | null)[][],
    color: PieceColor
  ): Array<{ from: Position; to: Position }> {
    const moves: Array<{ from: Position; to: Position }> = [];

    for (let row = 0; row < 8; row++) {
      for (let col = 0; col < 8; col++) {
        const piece = board[row][col];
        if (piece && piece.color === color) {
          const from = { row, col };
          const validMoves = ChessLogic.getValidMoves(board, from, true);
          
          for (const to of validMoves) {
            moves.push({ from, to });
          }
        }
      }
    }

    return moves;
  }

  // Make a move on a copy of the board
  private static makeMove(
    board: (Piece | null)[][],
    from: Position,
    to: Position
  ): (Piece | null)[][] {
    const newBoard = board.map(row => [...row]);
    newBoard[to.row][to.col] = newBoard[from.row][from.col];
    newBoard[from.row][from.col] = null;
    return newBoard;
  }

  // Get depth based on difficulty
  static getDepthForDifficulty(difficulty: 'easy' | 'medium' | 'hard'): number {
    switch (difficulty) {
      case 'easy': return 2;
      case 'medium': return 3;
      case 'hard': return 4;
      default: return 3;
    }
  }
}
