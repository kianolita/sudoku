import React from 'react';
import { BoardState, CellCoords } from '../types';

interface BoardProps {
  initialBoard: BoardState;
  currentBoard: BoardState;
  selectedCell: CellCoords | null;
  onCellClick: (row: number, col: number) => void;
  notes: Set<string>[][];
  highlightNum: number | null;
}

const Board: React.FC<BoardProps> = ({
  initialBoard,
  currentBoard,
  selectedCell,
  onCellClick,
  notes,
  highlightNum
}) => {
  return (
    <div className="relative p-1 bg-slate-800 rounded-lg shadow-2xl shadow-black/50 overflow-hidden select-none">
        {/* Neon Glow Effect under board */}
      <div className="absolute inset-0 bg-gradient-to-tr from-indigo-500/10 via-purple-500/10 to-cyan-500/10 blur-xl pointer-events-none" />
      
      <div className="relative grid grid-cols-9 border-2 border-slate-600 bg-slate-900">
        {currentBoard.map((row, rowIndex) => (
          <React.Fragment key={rowIndex}>
            {row.map((cellValue, colIndex) => {
              const isInitial = initialBoard[rowIndex][colIndex] !== 0;
              const isSelected = selectedCell?.row === rowIndex && selectedCell?.col === colIndex;
              
              // Formatting for 3x3 grids
              const borderRight = (colIndex + 1) % 3 === 0 && colIndex !== 8 ? 'border-r-2 border-r-slate-500' : 'border-r border-r-slate-800';
              const borderBottom = (rowIndex + 1) % 3 === 0 && rowIndex !== 8 ? 'border-b-2 border-b-slate-500' : 'border-b border-b-slate-800';
              
              // Highlight Logic
              const isRelated = selectedCell && (selectedCell.row === rowIndex || selectedCell.col === colIndex || 
                (Math.floor(selectedCell.row / 3) === Math.floor(rowIndex / 3) && Math.floor(selectedCell.col / 3) === Math.floor(colIndex / 3)));
              
              const isSameValue = cellValue !== 0 && highlightNum === cellValue;
              
              let bgClass = 'bg-transparent';
              if (isSelected) bgClass = 'bg-cyan-600/60';
              else if (isSameValue) bgClass = 'bg-cyan-900/60';
              else if (isRelated) bgClass = 'bg-slate-800';

              const textClass = isInitial 
                ? 'text-slate-200 font-bold' 
                : 'text-cyan-400 font-semibold';

              return (
                <div
                  key={`${rowIndex}-${colIndex}`}
                  onClick={() => onCellClick(rowIndex, colIndex)}
                  className={`
                    w-full h-0 pb-[100%] relative cursor-pointer
                    ${borderRight} ${borderBottom}
                    ${bgClass}
                    transition-colors duration-75
                    hover:bg-cyan-900/30
                  `}
                >
                  <div className="absolute inset-0 flex items-center justify-center text-xl sm:text-2xl">
                    {cellValue !== 0 ? (
                      <span className={textClass}>{cellValue}</span>
                    ) : (
                      // Render Notes
                      <div className="grid grid-cols-3 w-full h-full p-0.5 pointer-events-none">
                        {[1, 2, 3, 4, 5, 6, 7, 8, 9].map(n => (
                          <div key={n} className="flex items-center justify-center text-[8px] sm:text-[10px] leading-none text-slate-500">
                            {notes[rowIndex][colIndex].has(n.toString()) ? n : ''}
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </React.Fragment>
        ))}
      </div>
    </div>
  );
};

export default Board;
