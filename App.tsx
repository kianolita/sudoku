import React, { useState, useEffect, useCallback } from 'react';
import Board from './components/Board';
import Controls from './components/Controls';
import { generateSudoku, isValidMove } from './utils/sudokuLogic';
import { getSmartHint } from './services/geminiService';
import { BoardState, CellCoords, Difficulty } from './types';
import { Sparkles, Zap } from 'lucide-react';

const App: React.FC = () => {
  const [difficulty, setDifficulty] = useState<Difficulty>(Difficulty.EASY);
  const [initialBoard, setInitialBoard] = useState<BoardState>([]);
  const [currentBoard, setCurrentBoard] = useState<BoardState>([]);
  const [solution, setSolution] = useState<BoardState>([]);
  const [selectedCell, setSelectedCell] = useState<CellCoords | null>(null);
  const [notes, setNotes] = useState<Set<string>[][]>([]);
  const [isNoteMode, setIsNoteMode] = useState(false);
  const [loading, setLoading] = useState(true);
  const [aiHint, setAiHint] = useState<string | null>(null);
  const [isHintLoading, setIsHintLoading] = useState(false);
  const [mistakes, setMistakes] = useState(0);

  // Initialize Game
  const startNewGame = useCallback((diff: Difficulty = difficulty) => {
    setLoading(true);
    setAiHint(null);
    setMistakes(0);
    // Small timeout to allow UI to show loading state
    setTimeout(() => {
      const { initial, solved } = generateSudoku(diff);
      setInitialBoard(initial);
      setCurrentBoard(JSON.parse(JSON.stringify(initial))); // Deep copy
      setSolution(solved);
      
      // Initialize empty notes grid
      const emptyNotes = Array.from({ length: 9 }, () => 
        Array.from({ length: 9 }, () => new Set<string>())
      );
      setNotes(emptyNotes);
      setLoading(false);
    }, 100);
  }, [difficulty]);

  useEffect(() => {
    startNewGame();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []); // Run once on mount

  const handleCellClick = (row: number, col: number) => {
    setSelectedCell({ row, col });
    setAiHint(null); // Clear hint on interaction
  };

  const handleNumberInput = (num: number) => {
    if (!selectedCell) return;
    const { row, col } = selectedCell;

    // Cannot edit initial cells
    if (initialBoard[row][col] !== 0) return;

    if (isNoteMode) {
      // Toggle Note
      setNotes(prev => {
        const newNotes = [...prev];
        const cellNotes = new Set(prev[row][col]);
        if (cellNotes.has(num.toString())) {
          cellNotes.delete(num.toString());
        } else {
          cellNotes.add(num.toString());
        }
        newNotes[row][col] = cellNotes;
        return newNotes;
      });
    } else {
      // Enter Number
      if (currentBoard[row][col] === num) return; // No change

      const isValid = isValidMove(currentBoard, row, col, num);
      
      // Check against solution for immediate feedback (common in modern sudoku apps)
      const isCorrect = solution[row][col] === num;

      if (!isCorrect) {
        setMistakes(prev => prev + 1);
        // Optional: Shake effect or visual error could go here
      }

      setCurrentBoard(prev => {
        const newBoard = prev.map(r => [...r]);
        newBoard[row][col] = num;
        return newBoard;
      });

      // Clear notes in this row/col/box for this number if it's correct? 
      // Simplified: Just clear notes in the cell itself
      setNotes(prev => {
         const newNotes = [...prev];
         newNotes[row][col] = new Set();
         return newNotes;
      });
    }
  };

  const handleDelete = () => {
    if (!selectedCell) return;
    const { row, col } = selectedCell;
    if (initialBoard[row][col] !== 0) return;

    setCurrentBoard(prev => {
      const newBoard = prev.map(r => [...r]);
      newBoard[row][col] = 0;
      return newBoard;
    });
  };

  const handleHint = async () => {
    if (isHintLoading) return;
    setIsHintLoading(true);
    setAiHint(null);

    const hint = await getSmartHint(currentBoard, initialBoard);
    setAiHint(hint);
    setIsHintLoading(false);
  };

  // Keyboard support
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (loading) return;
      
      if (e.key >= '1' && e.key <= '9') {
        handleNumberInput(parseInt(e.key));
      } else if (e.key === 'Backspace' || e.key === 'Delete') {
        handleDelete();
      } else if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.key)) {
        e.preventDefault();
        setSelectedCell(prev => {
          if (!prev) return { row: 0, col: 0 };
          let { row, col } = prev;
          if (e.key === 'ArrowUp') row = Math.max(0, row - 1);
          if (e.key === 'ArrowDown') row = Math.min(8, row + 1);
          if (e.key === 'ArrowLeft') col = Math.max(0, col - 1);
          if (e.key === 'ArrowRight') col = Math.min(8, col + 1);
          return { row, col };
        });
      } else if (e.key === 'n' || e.key === 'N') {
        setIsNoteMode(prev => !prev);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [selectedCell, currentBoard, isNoteMode, loading, initialBoard]); // Dependencies for closure freshness

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-950 flex flex-col items-center justify-center text-cyan-400">
        <Sparkles className="w-12 h-12 animate-spin mb-4" />
        <p className="text-lg font-light tracking-widest animate-pulse">GENERATING NEBULA...</p>
      </div>
    );
  }

  // Calculate percentage complete
  const filledCells = currentBoard.flat().filter(x => x !== 0).length;
  const progress = Math.round((filledCells / 81) * 100);

  return (
    <div className="min-h-screen bg-slate-950 text-slate-200 flex flex-col items-center py-8 px-4 font-sans selection:bg-cyan-500/30">
      
      {/* Header Area */}
      <header className="w-full max-w-md flex flex-col gap-4 mb-6">
        <div className="flex justify-between items-end">
            <div>
                <h1 className="text-3xl font-bold bg-gradient-to-r from-cyan-400 to-purple-400 bg-clip-text text-transparent">
                Nebula Sudoku
                </h1>
                <p className="text-xs text-slate-500 uppercase tracking-widest mt-1">
                Gemini AI Enhanced
                </p>
            </div>
            <div className="text-right">
                 <div className="text-sm text-slate-400">Mistakes</div>
                 <div className={`text-xl font-bold ${mistakes > 2 ? 'text-red-400' : 'text-slate-200'}`}>{mistakes}/3</div>
            </div>
        </div>

        <div className="flex justify-between items-center glass-panel p-1 rounded-lg">
          {(Object.values(Difficulty) as Difficulty[]).map((d) => (
            <button
              key={d}
              onClick={() => {
                setDifficulty(d);
                startNewGame(d);
              }}
              className={`flex-1 py-1.5 text-sm rounded-md transition-all ${
                difficulty === d 
                  ? 'bg-cyan-600 text-white shadow-lg' 
                  : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800'
              }`}
            >
              {d}
            </button>
          ))}
        </div>
      </header>

      {/* Main Game Board */}
      <div className="w-full max-w-md aspect-square relative z-10">
        <Board
          initialBoard={initialBoard}
          currentBoard={currentBoard}
          selectedCell={selectedCell}
          onCellClick={handleCellClick}
          notes={notes}
          highlightNum={selectedCell && currentBoard[selectedCell.row][selectedCell.col] !== 0 ? currentBoard[selectedCell.row][selectedCell.col] : null}
        />
      </div>

      {/* AI Hint Box */}
      {aiHint && (
        <div className="w-full max-w-md mt-6 p-4 rounded-xl bg-gradient-to-r from-indigo-900/40 to-purple-900/40 border border-indigo-500/30 animate-fade-in">
          <div className="flex items-start gap-3">
            <Zap className="w-5 h-5 text-yellow-400 shrink-0 mt-0.5" />
            <p className="text-sm text-indigo-100 leading-relaxed">
              {aiHint}
            </p>
          </div>
        </div>
      )}

      {/* Controls */}
      <Controls 
        onNumberClick={handleNumberInput}
        onDelete={handleDelete}
        onNoteToggle={() => setIsNoteMode(!isNoteMode)}
        isNoteMode={isNoteMode}
        onHint={handleHint}
        isHintLoading={isHintLoading}
        onNewGame={() => startNewGame(difficulty)}
      />

    </div>
  );
};

export default App;
