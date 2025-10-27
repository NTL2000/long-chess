import "@fontsource/inter";
import { ChessBoard } from "./components/ChessBoard";
import { GameControls } from "./components/GameControls";
import { MoveHistory } from "./components/MoveHistory";

function App() {
  return (
    <div className="min-h-screen w-full bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 p-8">
      <div className="max-w-7xl mx-auto">
        <h1 className="text-5xl font-bold text-center mb-8 text-white">
          Chess Game
        </h1>
        
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Left Panel - Game Controls */}
          <div className="lg:col-span-1 space-y-4">
            <GameControls />
          </div>

          {/* Center - Chess Board */}
          <div className="lg:col-span-1 flex items-start justify-center">
            <ChessBoard />
          </div>

          {/* Right Panel - Move History */}
          <div className="lg:col-span-1">
            <MoveHistory />
          </div>
        </div>

        <div className="mt-8 text-center text-sm text-gray-400">
          <p>AI powered by Minimax algorithm with Alpha-Beta pruning</p>
        </div>
      </div>
    </div>
  );
}

export default App;
