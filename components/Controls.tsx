import React from 'react';
import { Pencil, Eraser, Lightbulb, RotateCcw } from 'lucide-react';

interface ControlsProps {
  onNumberClick: (num: number) => void;
  onDelete: () => void;
  onNoteToggle: () => void;
  isNoteMode: boolean;
  onHint: () => void;
  isHintLoading: boolean;
  onNewGame: () => void;
}

const Controls: React.FC<ControlsProps> = ({
  onNumberClick,
  onDelete,
  onNoteToggle,
  isNoteMode,
  onHint,
  isHintLoading,
  onNewGame
}) => {
  return (
    <div className="flex flex-col gap-6 w-full max-w-md mx-auto mt-6">
      
      {/* Action Buttons */}
      <div className="flex justify-between items-center px-2">
        <button
          onClick={onNoteToggle}
          className={`flex flex-col items-center gap-1 text-sm font-medium transition-colors ${
            isNoteMode ? 'text-cyan-400' : 'text-slate-400 hover:text-white'
          }`}
        >
          <div className={`p-3 rounded-full ${isNoteMode ? 'bg-cyan-900/50 ring-1 ring-cyan-400' : 'bg-slate-800'}`}>
            <Pencil size={20} />
          </div>
          <span>Notes</span>
        </button>

        <button
          onClick={onDelete}
          className="flex flex-col items-center gap-1 text-sm font-medium text-slate-400 hover:text-red-400 transition-colors"
        >
           <div className="p-3 rounded-full bg-slate-800 hover:bg-slate-700">
            <Eraser size={20} />
          </div>
          <span>Erase</span>
        </button>

        <button
          onClick={onHint}
          disabled={isHintLoading}
          className={`flex flex-col items-center gap-1 text-sm font-medium transition-colors ${
            isHintLoading ? 'text-yellow-200 animate-pulse' : 'text-yellow-400 hover:text-yellow-300'
          }`}
        >
           <div className="p-3 rounded-full bg-yellow-900/30 ring-1 ring-yellow-500/50 hover:bg-yellow-900/50">
            <Lightbulb size={20} className={isHintLoading ? 'animate-pulse' : ''} />
          </div>
          <span>{isHintLoading ? 'Thinking...' : 'AI Hint'}</span>
        </button>

        <button
          onClick={onNewGame}
          className="flex flex-col items-center gap-1 text-sm font-medium text-slate-400 hover:text-white transition-colors"
        >
           <div className="p-3 rounded-full bg-slate-800 hover:bg-slate-700">
            <RotateCcw size={20} />
          </div>
          <span>Reset</span>
        </button>
      </div>

      {/* Number Pad */}
      <div className="grid grid-cols-5 gap-3">
        {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((num) => (
          <button
            key={num}
            onClick={() => onNumberClick(num)}
            className="h-14 rounded-xl glass-panel text-2xl font-light text-cyan-50 hover:bg-cyan-500/20 active:bg-cyan-500/40 hover:scale-105 transition-all duration-200 shadow-lg shadow-black/20"
          >
            {num}
          </button>
        ))}
        {/* Hidden 10th slot for layout balance if needed, or make erase big */}
      </div>
    </div>
  );
};

export default Controls;
