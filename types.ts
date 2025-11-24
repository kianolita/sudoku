export type CellValue = number | 0; // 0 represents empty
export type BoardState = CellValue[][];

export enum Difficulty {
  EASY = 'Easy',
  MEDIUM = 'Medium',
  HARD = 'Hard'
}

export interface CellCoords {
  row: number;
  col: number;
}

export interface GameState {
  initialBoard: BoardState; // The puzzle with holes
  currentBoard: BoardState; // The user's current progress
  solution: BoardState;     // The full solved board
  notes: Set<string>[][];   // Set of numbers for notes in each cell
}

export type MoveType = 'input' | 'note';

export interface HintResponse {
  text: string;
  cell?: CellCoords;
}