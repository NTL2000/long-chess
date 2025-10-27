import type { Piece, PieceColor, Position, Move } from "../stores/useChess";

export class ChessLogic {
  // Check if position is within board bounds
  static isValidPosition(pos: Position): boolean {
    return pos.row >= 0 && pos.row < 8 && pos.col >= 0 && pos.col < 8;
  }

  // Get all valid moves for a piece at given position
  static getValidMoves(
    board: (Piece | null)[][],
    pos: Position,
    checkForCheck: boolean = true
  ): Position[] {
    const piece = board[pos.row][pos.col];
    if (!piece) return [];

    let moves: Position[] = [];

    switch (piece.type) {
      case 'p':
        moves = this.getPawnMoves(board, pos, piece.color);
        break;
      case 'n':
        moves = this.getKnightMoves(board, pos, piece.color);
        break;
      case 'b':
        moves = this.getBishopMoves(board, pos, piece.color);
        break;
      case 'r':
        moves = this.getRookMoves(board, pos, piece.color);
        break;
      case 'q':
        moves = this.getQueenMoves(board, pos, piece.color);
        break;
      case 'k':
        moves = this.getKingMoves(board, pos, piece.color);
        break;
    }

    // Filter out moves that would put own king in check
    if (checkForCheck) {
      moves = moves.filter(move => !this.wouldBeInCheck(board, pos, move, piece.color));
    }

    return moves;
  }

  // Get all possible moves for a color (used for check detection)
  static getAllPossibleMoves(board: (Piece | null)[][], color: PieceColor): Position[] {
    const moves: Position[] = [];
    for (let row = 0; row < 8; row++) {
      for (let col = 0; col < 8; col++) {
        const piece = board[row][col];
        if (piece && piece.color === color) {
          const pieceMoves = this.getValidMoves(board, { row, col }, false);
          moves.push(...pieceMoves);
        }
      }
    }
    return moves;
  }

  // Check if a move would put own king in check
  static wouldBeInCheck(
    board: (Piece | null)[][],
    from: Position,
    to: Position,
    color: PieceColor
  ): boolean {
    // Make temporary move
    const tempBoard = board.map(row => [...row]);
    tempBoard[to.row][to.col] = tempBoard[from.row][from.col];
    tempBoard[from.row][from.col] = null;

    return this.isInCheck(tempBoard, color);
  }

  // Check if king of given color is in check
  static isInCheck(board: (Piece | null)[][], color: PieceColor): boolean {
    // Find king position
    let kingPos: Position | null = null;
    for (let row = 0; row < 8; row++) {
      for (let col = 0; col < 8; col++) {
        const piece = board[row][col];
        if (piece && piece.type === 'k' && piece.color === color) {
          kingPos = { row, col };
          break;
        }
      }
      if (kingPos) break;
    }

    if (!kingPos) return false;

    // Check if any opponent piece can attack king
    const opponentColor: PieceColor = color === 'w' ? 'b' : 'w';
    const opponentMoves = this.getAllPossibleMoves(board, opponentColor);

    return opponentMoves.some(move => 
      move.row === kingPos!.row && move.col === kingPos!.col
    );
  }

  // Check if it's checkmate
  static isCheckmate(board: (Piece | null)[][], color: PieceColor): boolean {
    if (!this.isInCheck(board, color)) return false;

    // Check if any move can get out of check
    for (let row = 0; row < 8; row++) {
      for (let col = 0; col < 8; col++) {
        const piece = board[row][col];
        if (piece && piece.color === color) {
          const moves = this.getValidMoves(board, { row, col }, true);
          if (moves.length > 0) return false;
        }
      }
    }

    return true;
  }

  // Check if it's stalemate
  static isStalemate(board: (Piece | null)[][], color: PieceColor): boolean {
    if (this.isInCheck(board, color)) return false;

    // Check if player has any valid moves
    for (let row = 0; row < 8; row++) {
      for (let col = 0; col < 8; col++) {
        const piece = board[row][col];
        if (piece && piece.color === color) {
          const moves = this.getValidMoves(board, { row, col }, true);
          if (moves.length > 0) return false;
        }
      }
    }

    return true;
  }

  // Pawn moves
  private static getPawnMoves(board: (Piece | null)[][], pos: Position, color: PieceColor): Position[] {
    const moves: Position[] = [];
    const direction = color === 'w' ? -1 : 1;
    const startRow = color === 'w' ? 6 : 1;

    // Forward move
    const forward = { row: pos.row + direction, col: pos.col };
    if (this.isValidPosition(forward) && !board[forward.row][forward.col]) {
      moves.push(forward);

      // Double forward from start
      if (pos.row === startRow) {
        const doubleForward = { row: pos.row + 2 * direction, col: pos.col };
        if (!board[doubleForward.row][doubleForward.col]) {
          moves.push(doubleForward);
        }
      }
    }

    // Diagonal captures
    for (const colOffset of [-1, 1]) {
      const capture = { row: pos.row + direction, col: pos.col + colOffset };
      if (this.isValidPosition(capture)) {
        const target = board[capture.row][capture.col];
        if (target && target.color !== color) {
          moves.push(capture);
        }
      }
    }

    return moves;
  }

  // Knight moves
  private static getKnightMoves(board: (Piece | null)[][], pos: Position, color: PieceColor): Position[] {
    const moves: Position[] = [];
    const offsets = [
      [-2, -1], [-2, 1], [-1, -2], [-1, 2],
      [1, -2], [1, 2], [2, -1], [2, 1]
    ];

    for (const [dRow, dCol] of offsets) {
      const newPos = { row: pos.row + dRow, col: pos.col + dCol };
      if (this.isValidPosition(newPos)) {
        const target = board[newPos.row][newPos.col];
        if (!target || target.color !== color) {
          moves.push(newPos);
        }
      }
    }

    return moves;
  }

  // Bishop moves
  private static getBishopMoves(board: (Piece | null)[][], pos: Position, color: PieceColor): Position[] {
    return this.getLineMoves(board, pos, color, [[-1, -1], [-1, 1], [1, -1], [1, 1]]);
  }

  // Rook moves
  private static getRookMoves(board: (Piece | null)[][], pos: Position, color: PieceColor): Position[] {
    return this.getLineMoves(board, pos, color, [[-1, 0], [1, 0], [0, -1], [0, 1]]);
  }

  // Queen moves
  private static getQueenMoves(board: (Piece | null)[][], pos: Position, color: PieceColor): Position[] {
    return this.getLineMoves(board, pos, color, [
      [-1, -1], [-1, 0], [-1, 1],
      [0, -1], [0, 1],
      [1, -1], [1, 0], [1, 1]
    ]);
  }

  // King moves
  private static getKingMoves(board: (Piece | null)[][], pos: Position, color: PieceColor): Position[] {
    const moves: Position[] = [];
    const offsets = [
      [-1, -1], [-1, 0], [-1, 1],
      [0, -1], [0, 1],
      [1, -1], [1, 0], [1, 1]
    ];

    for (const [dRow, dCol] of offsets) {
      const newPos = { row: pos.row + dRow, col: pos.col + dCol };
      if (this.isValidPosition(newPos)) {
        const target = board[newPos.row][newPos.col];
        if (!target || target.color !== color) {
          moves.push(newPos);
        }
      }
    }

    return moves;
  }

  // Helper for line-based moves (bishop, rook, queen)
  private static getLineMoves(
    board: (Piece | null)[][],
    pos: Position,
    color: PieceColor,
    directions: number[][]
  ): Position[] {
    const moves: Position[] = [];

    for (const [dRow, dCol] of directions) {
      let newRow = pos.row + dRow;
      let newCol = pos.col + dCol;

      while (this.isValidPosition({ row: newRow, col: newCol })) {
        const target = board[newRow][newCol];
        
        if (!target) {
          moves.push({ row: newRow, col: newCol });
        } else {
          if (target.color !== color) {
            moves.push({ row: newRow, col: newCol });
          }
          break;
        }

        newRow += dRow;
        newCol += dCol;
      }
    }

    return moves;
  }

  // Convert position to chess notation (e.g., e2, d4)
  static positionToNotation(pos: Position): string {
    const file = String.fromCharCode(97 + pos.col); // a-h
    const rank = (8 - pos.row).toString(); // 1-8
    return file + rank;
  }

  // Get piece symbol for notation
  static getPieceSymbol(piece: Piece): string {
    const symbols = { p: '', n: 'N', b: 'B', r: 'R', q: 'Q', k: 'K' };
    return symbols[piece.type];
  }

  // Generate move notation
  static getMoveNotation(
    board: (Piece | null)[][],
    from: Position,
    to: Position,
    captured?: Piece
  ): string {
    const piece = board[from.row][from.col];
    if (!piece) return '';

    const pieceSymbol = this.getPieceSymbol(piece);
    const fromNotation = this.positionToNotation(from);
    const toNotation = this.positionToNotation(to);
    const captureSymbol = captured ? 'x' : '';

    if (piece.type === 'p') {
      if (captured) {
        return fromNotation[0] + captureSymbol + toNotation;
      }
      return toNotation;
    }

    return pieceSymbol + captureSymbol + toNotation;
  }
}
