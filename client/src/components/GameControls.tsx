import { useChess } from "@/lib/stores/useChess";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import type { Difficulty } from "@/lib/stores/useChess";

export function GameControls() {
  const {
    currentPlayer,
    isCheck,
    isCheckmate,
    isStalemate,
    difficulty,
    isAIThinking,
    resetGame,
    setDifficulty,
  } = useChess();

  const handleDifficultyChange = (value: string) => {
    setDifficulty(value as Difficulty);
  };

  const getStatusMessage = () => {
    if (isCheckmate) {
      return currentPlayer === 'w' ? 'Checkmate! Black wins!' : 'Checkmate! You win!';
    }
    if (isStalemate) {
      return 'Stalemate! Draw!';
    }
    if (isCheck) {
      return currentPlayer === 'w' ? 'You are in check!' : 'AI is in check!';
    }
    if (isAIThinking) {
      return 'AI is thinking...';
    }
    return currentPlayer === 'w' ? 'Your turn (White)' : "AI's turn (Black)";
  };

  const getStatusColor = () => {
    if (isCheckmate) return 'destructive';
    if (isStalemate) return 'secondary';
    if (isCheck) return 'default';
    if (isAIThinking) return 'secondary';
    return 'default';
  };

  return (
    <Card className="w-full">
      <CardHeader>
        <CardTitle className="text-center">Game Controls</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="text-center">
          <Badge variant={getStatusColor() as any} className="text-lg px-4 py-2">
            {getStatusMessage()}
          </Badge>
        </div>

        <div className="space-y-2">
          <label className="text-sm font-medium">Difficulty</label>
          <Select value={difficulty} onValueChange={handleDifficultyChange}>
            <SelectTrigger className="w-full">
              <SelectValue placeholder="Select difficulty" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="easy">Easy (Depth 2)</SelectItem>
              <SelectItem value="medium">Medium (Depth 3)</SelectItem>
              <SelectItem value="hard">Hard (Depth 4)</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <Button 
          onClick={resetGame} 
          className="w-full"
          variant="outline"
        >
          New Game
        </Button>

        <div className="text-sm text-muted-foreground space-y-1">
          <p><strong>How to play:</strong></p>
          <ul className="list-disc list-inside space-y-1">
            <li>You play as White</li>
            <li>Click or drag pieces to move</li>
            <li>Valid moves are highlighted</li>
            <li>Beat the AI to win!</li>
          </ul>
        </div>
      </CardContent>
    </Card>
  );
}
