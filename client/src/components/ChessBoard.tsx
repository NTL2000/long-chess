import { useEffect, useState } from "react";
import { useChess } from "@/lib/stores/useChess";
import { ChessLogic } from "@/lib/chess/chessLogic";
import { ChessAI } from "@/lib/chess/chessAI";
import { useChessSounds } from "@/hooks/useChessSounds";
import type { Position, Piece } from "@/lib/stores/useChess";

const PIECE_SYMBOLS = {
  w: { k: '♔', q: '♕', r: '♖', b: '♗', n: '♘', p: '♙' },
  b: { k: '♚', q: '♛', r: '♜', b: '♝', n: '♞', p: '♟' }
};

export function ChessBoard() {
  const {
    board,
    currentPlayer,
    selectedSquare,
    moveHistory,
    isCheck,
    isCheckmate,
    isStalemate,
    difficulty,
    isAIThinking,
    setBoard,
    setCurrentPlayer,
    setIsAIThinking,
    addMoveToHistory,
    setGameState,
  } = useChess();

  const [validMoves, setValidMoves] = useState<Position[]>([]);
  const [localSelectedSquare, setLocalSelectedSquare] = useState<Position | null>(null);
  const [draggedPiece, setDraggedPiece] = useState<{ piece: Piece; from: Position } | null>(null);
  const [capturingPiece, setCapturingPiece] = useState<Position | null>(null);
  const [isAnimating, setIsAnimating] = useState(false);
  const { playCapture, playMove, playWin } = useChessSounds();

  // Check game state after each move
  useEffect(() => {
    const inCheck = ChessLogic.isInCheck(board, currentPlayer);
    const inCheckmate = ChessLogic.isCheckmate(board, currentPlayer);
    const inStalemate = ChessLogic.isStalemate(board, currentPlayer);
    
    setGameState(inCheck, inCheckmate, inStalemate);

    // Play win sound on checkmate
    if (inCheckmate) {
      playWin();
    }

    // AI move after player moves
    if (currentPlayer === 'b' && !inCheckmate && !inStalemate && !isAIThinking) {
      makeAIMove();
    }
  }, [currentPlayer, board]);

  const makeAIMove = async () => {
    setIsAIThinking(true);
    
    // Small delay to make AI feel more natural
    await new Promise(resolve => setTimeout(resolve, 500));
    
    const depth = ChessAI.getDepthForDifficulty(difficulty);
    const bestMove = ChessAI.getBestMove(board, 'b', depth);
    
    if (bestMove) {
      await handleMove(bestMove.from, bestMove.to);
    }
    
    setIsAIThinking(false);
  };

  const handleSquareClick = async (row: number, col: number) => {
    if (isAIThinking || currentPlayer === 'b' || isAnimating) return;
    
    const clickedPiece = board[row][col];
    const clickedPos = { row, col };

    // If a square is already selected
    if (localSelectedSquare) {
      // Check if clicked position is a valid move
      const isValidMove = validMoves.some(
        move => move.row === row && move.col === col
      );

      if (isValidMove) {
        await handleMove(localSelectedSquare, clickedPos);
        setValidMoves([]);
        setLocalSelectedSquare(null);
      } else if (clickedPiece && clickedPiece.color === currentPlayer) {
        // Select different piece
        const moves = ChessLogic.getValidMoves(board, clickedPos, true);
        setValidMoves(moves);
        setLocalSelectedSquare(clickedPos);
      } else {
        // Deselect
        setValidMoves([]);
        setLocalSelectedSquare(null);
      }
    } else if (clickedPiece && clickedPiece.color === currentPlayer) {
      // Select piece
      const moves = ChessLogic.getValidMoves(board, clickedPos, true);
      setValidMoves(moves);
      setLocalSelectedSquare(clickedPos);
    }
  };

  const handleMove = async (from: Position, to: Position) => {
    const piece = board[from.row][from.col];
    const captured = board[to.row][to.col];
    
    if (!piece) return;

    // Lock interactions during animation
    setIsAnimating(true);

    // Play sound and trigger animation if capturing
    if (captured) {
      playCapture();
      setCapturingPiece(to);
      // Wait for capture animation
      await new Promise(resolve => setTimeout(resolve, 300));
      setCapturingPiece(null);
    } else {
      playMove();
    }

    // Create new board
    const newBoard = board.map(row => [...row]);
    newBoard[to.row][to.col] = piece;
    newBoard[from.row][from.col] = null;

    // Create move notation
    const notation = ChessLogic.getMoveNotation(board, from, to, captured || undefined);
    
    // Add to history
    addMoveToHistory({
      from,
      to,
      piece,
      captured: captured || undefined,
      notation
    });

    // Update board and switch player
    setBoard(newBoard);
    setCurrentPlayer(currentPlayer === 'w' ? 'b' : 'w');

    // Unlock interactions
    setIsAnimating(false);
  };

  const handleDragStart = (e: React.DragEvent, row: number, col: number) => {
    if (isAIThinking || currentPlayer === 'b' || isAnimating) {
      e.preventDefault();
      return;
    }

    const piece = board[row][col];
    if (!piece || piece.color !== currentPlayer) {
      e.preventDefault();
      return;
    }

    const from = { row, col };
    setDraggedPiece({ piece, from });
    
    const moves = ChessLogic.getValidMoves(board, from, true);
    setValidMoves(moves);

    // Set drag image
    e.dataTransfer.effectAllowed = 'move';
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
  };

  const handleDrop = async (e: React.DragEvent, row: number, col: number) => {
    e.preventDefault();
    
    if (!draggedPiece) return;

    const to = { row, col };
    const isValidMove = validMoves.some(
      move => move.row === row && move.col === col
    );

    if (isValidMove) {
      await handleMove(draggedPiece.from, to);
    }

    setDraggedPiece(null);
    setValidMoves([]);
  };

  const handleDragEnd = () => {
    setDraggedPiece(null);
    setValidMoves([]);
  };

  const isSquareHighlighted = (row: number, col: number) => {
    return validMoves.some(move => move.row === row && move.col === col);
  };

  const isSquareSelected = (row: number, col: number) => {
    return (draggedPiece?.from.row === row && draggedPiece?.from.col === col) ||
           (localSelectedSquare?.row === row && localSelectedSquare?.col === col);
  };

  return (
    <div className="flex items-center justify-center">
      <div className="inline-block border-4 border-gray-800 rounded-lg shadow-2xl">
        {board.map((row, rowIndex) => (
          <div key={rowIndex} className="flex">
            {row.map((piece, colIndex) => {
              const isLight = (rowIndex + colIndex) % 2 === 0;
              const highlighted = isSquareHighlighted(rowIndex, colIndex);
              const selected = isSquareSelected(rowIndex, colIndex);
              const isCapturing = capturingPiece?.row === rowIndex && capturingPiece?.col === colIndex;
              
              return (
                <div
                  key={`${rowIndex}-${colIndex}`}
                  className={`
                    w-16 h-16 flex items-center justify-center text-5xl cursor-pointer
                    transition-colors relative
                    ${isLight ? 'bg-amber-100' : 'bg-amber-700'}
                    ${highlighted ? 'ring-4 ring-green-400 ring-inset' : ''}
                    ${selected ? 'ring-4 ring-blue-400 ring-inset' : ''}
                    ${piece && piece.color === currentPlayer && currentPlayer === 'w' ? 'hover:brightness-90' : ''}
                  `}
                  onClick={() => handleSquareClick(rowIndex, colIndex)}
                  onDragOver={handleDragOver}
                  onDrop={(e) => handleDrop(e, rowIndex, colIndex)}
                >
                  {piece && (
                    <div
                      draggable={piece.color === currentPlayer && currentPlayer === 'w' && !isAIThinking && !isAnimating}
                      onDragStart={(e) => handleDragStart(e, rowIndex, colIndex)}
                      onDragEnd={handleDragEnd}
                      className={`
                        select-none transition-all duration-300
                        ${piece.color === currentPlayer && currentPlayer === 'w' && !isAnimating ? 'cursor-grab active:cursor-grabbing' : 'cursor-default'}
                        ${isCapturing ? 'animate-capture' : ''}
                      `}
                    >
                      {PIECE_SYMBOLS[piece.color][piece.type]}
                    </div>
                  )}
                  
                  {highlighted && !piece && (
                    <div className="w-4 h-4 bg-green-500 rounded-full opacity-50" />
                  )}
                </div>
              );
            })}
          </div>
        ))}
      </div>
    </div>
  );
}
