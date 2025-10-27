import { useChess } from "@/lib/stores/useChess";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ScrollArea } from "@/components/ui/scroll-area";

export function MoveHistory() {
  const { moveHistory } = useChess();

  // Group moves into pairs (white, black)
  const movePairs: Array<{ white?: string; black?: string; moveNumber: number }> = [];
  
  for (let i = 0; i < moveHistory.length; i += 2) {
    movePairs.push({
      moveNumber: Math.floor(i / 2) + 1,
      white: moveHistory[i]?.notation,
      black: moveHistory[i + 1]?.notation,
    });
  }

  return (
    <Card className="w-full h-full">
      <CardHeader>
        <CardTitle className="text-center">Move History</CardTitle>
      </CardHeader>
      <CardContent>
        {moveHistory.length === 0 ? (
          <div className="text-center text-muted-foreground py-8">
            No moves yet. Start playing!
          </div>
        ) : (
          <ScrollArea className="h-[400px] pr-4">
            <div className="space-y-1">
              {movePairs.map((pair) => (
                <div
                  key={pair.moveNumber}
                  className="flex items-center gap-3 py-1 px-2 rounded hover:bg-muted transition-colors"
                >
                  <span className="font-semibold text-muted-foreground min-w-[2rem]">
                    {pair.moveNumber}.
                  </span>
                  <div className="flex gap-4 flex-1">
                    <span className="font-mono min-w-[4rem]">
                      {pair.white || ''}
                    </span>
                    {pair.black && (
                      <span className="font-mono text-muted-foreground min-w-[4rem]">
                        {pair.black}
                      </span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </ScrollArea>
        )}
      </CardContent>
    </Card>
  );
}
