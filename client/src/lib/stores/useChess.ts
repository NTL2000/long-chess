import { create } from "zustand";

export type PieceType = 'p' | 'n' | 'b' | 'r' | 'q' | 'k';
export type PieceColor = 'w' | 'b';

export interface Piece {
  type: PieceType;
  color: PieceColor;
}

export interface Position {
  row: number;
  col: number;
}

export interface Move {
  from: Position;
  to: Position;
  piece: Piece;
  captured?: Piece;
  castling?: 'kingside' | 'queenside';
  enPassant?: boolean;
  promotion?: PieceType;
  notation: string;
}

export type Difficulty = 'easy' | 'medium' | 'hard';

export interface ChessState {
  board: (Piece | null)[][];
  currentPlayer: PieceColor;
  selectedSquare: Position | null;
  validMoves: Position[];
  moveHistory: Move[];
  isCheck: boolean;
  isCheckmate: boolean;
  isStalemate: boolean;
  difficulty: Difficulty;
  isAIThinking: boolean;
  
  // Actions
  selectSquare: (pos: Position) => void;
  makeMove: (from: Position, to: Position, promotion?: PieceType) => boolean;
  resetGame: () => void;
  setDifficulty: (difficulty: Difficulty) => void;
  setBoard: (board: (Piece | null)[][]) => void;
  setCurrentPlayer: (player: PieceColor) => void;
  setIsAIThinking: (thinking: boolean) => void;
  addMoveToHistory: (move: Move) => void;
  setGameState: (isCheck: boolean, isCheckmate: boolean, isStalemate: boolean) => void;
}

const createInitialBoard = (): (Piece | null)[][] => {
  const board: (Piece | null)[][] = Array(8).fill(null).map(() => Array(8).fill(null));
  
  // Pawns
  for (let i = 0; i < 8; i++) {
    board[1][i] = { type: 'p', color: 'b' };
    board[6][i] = { type: 'p', color: 'w' };
  }
  
  // Rooks
  board[0][0] = board[0][7] = { type: 'r', color: 'b' };
  board[7][0] = board[7][7] = { type: 'r', color: 'w' };
  
  // Knights
  board[0][1] = board[0][6] = { type: 'n', color: 'b' };
  board[7][1] = board[7][6] = { type: 'n', color: 'w' };
  
  // Bishops
  board[0][2] = board[0][5] = { type: 'b', color: 'b' };
  board[7][2] = board[7][5] = { type: 'b', color: 'w' };
  
  // Queens
  board[0][3] = { type: 'q', color: 'b' };
  board[7][3] = { type: 'q', color: 'w' };
  
  // Kings
  board[0][4] = { type: 'k', color: 'b' };
  board[7][4] = { type: 'k', color: 'w' };
  
  return board;
};

export const useChess = create<ChessState>((set, get) => ({
  board: createInitialBoard(),
  currentPlayer: 'w',
  selectedSquare: null,
  validMoves: [],
  moveHistory: [],
  isCheck: false,
  isCheckmate: false,
  isStalemate: false,
  difficulty: 'medium',
  isAIThinking: false,
  
  selectSquare: (pos: Position) => {
    const { board, currentPlayer, selectedSquare } = get();
    const piece = board[pos.row][pos.col];
    
    if (selectedSquare) {
      set({ selectedSquare: null, validMoves: [] });
    } else if (piece && piece.color === currentPlayer) {
      set({ selectedSquare: pos });
    }
  },
  
  makeMove: (from: Position, to: Position, promotion?: PieceType): boolean => {
    const { board } = get();
    const newBoard = board.map(row => [...row]);
    const piece = newBoard[from.row][from.col];
    const captured = newBoard[to.row][to.col];
    
    if (!piece) return false;
    
    newBoard[to.row][to.col] = promotion ? { ...piece, type: promotion } : piece;
    newBoard[from.row][from.col] = null;
    
    set({ 
      board: newBoard, 
      selectedSquare: null, 
      validMoves: [],
      currentPlayer: get().currentPlayer === 'w' ? 'b' : 'w'
    });
    
    return true;
  },
  
  resetGame: () => {
    set({
      board: createInitialBoard(),
      currentPlayer: 'w',
      selectedSquare: null,
      validMoves: [],
      moveHistory: [],
      isCheck: false,
      isCheckmate: false,
      isStalemate: false,
      isAIThinking: false,
    });
  },
  
  setDifficulty: (difficulty: Difficulty) => {
    set({ difficulty });
  },
  
  setBoard: (board: (Piece | null)[][]) => {
    set({ board: board.map(row => [...row]) });
  },
  
  setCurrentPlayer: (player: PieceColor) => {
    set({ currentPlayer: player });
  },
  
  setIsAIThinking: (thinking: boolean) => {
    set({ isAIThinking: thinking });
  },
  
  addMoveToHistory: (move: Move) => {
    set({ moveHistory: [...get().moveHistory, move] });
  },
  
  setGameState: (isCheck: boolean, isCheckmate: boolean, isStalemate: boolean) => {
    set({ isCheck, isCheckmate, isStalemate });
  },
}));
