import { BoardState, Difficulty } from '../types';

// Utility to create an empty 9x9 grid
const createEmptyBoard = (): BoardState => Array.from({ length: 9 }, () => Array(9).fill(0));

// Check if a number is safe to place at board[row][col]
const isSafe = (board: BoardState, row: number, col: number, num: number): boolean => {
  // Check row and column
  for (let x = 0; x < 9; x++) {
    if (board[row][x] === num) return false;
    if (board[x][col] === num) return false;
  }

  // Check 3x3 box
  const startRow = row - (row % 3);
  const startCol = col - (col % 3);
  for (let i = 0; i < 3; i++) {
    for (let j = 0; j < 3; j++) {
      if (board[i + startRow][j + startCol] === num) return false;
    }
  }

  return true;
};

// Solve the board using backtracking
const solveSudoku = (board: BoardState): boolean => {
  for (let row = 0; row < 9; row++) {
    for (let col = 0; col < 9; col++) {
      if (board[row][col] === 0) {
        // Try numbers 1-9
        const nums = [1, 2, 3, 4, 5, 6, 7, 8, 9];
        // Shuffle for randomness in generation
        for (let i = nums.length - 1; i > 0; i--) {
          const j = Math.floor(Math.random() * (i + 1));
          [nums[i], nums[j]] = [nums[j], nums[i]];
        }

        for (const num of nums) {
          if (isSafe(board, row, col, num)) {
            board[row][col] = num;
            if (solveSudoku(board)) return true;
            board[row][col] = 0;
          }
        }
        return false;
      }
    }
  }
  return true;
};

// Generate a new game
export const generateSudoku = (difficulty: Difficulty): { initial: BoardState, solved: BoardState } => {
  const solved = createEmptyBoard();
  
  // Fill diagonal 3x3 boxes first (independent of each other) to speed up solving
  for (let i = 0; i < 9; i = i + 3) {
    fillBox(solved, i, i);
  }
  
  // Solve the rest to get a complete valid board
  solveSudoku(solved);

  // Clone for the puzzle (initial state)
  const initial = JSON.parse(JSON.stringify(solved));

  // Remove digits based on difficulty
  let attempts = 0;
  switch (difficulty) {
    case Difficulty.EASY: attempts = 30; break;
    case Difficulty.MEDIUM: attempts = 45; break;
    case Difficulty.HARD: attempts = 55; break;
  }

  while (attempts > 0) {
    let row = Math.floor(Math.random() * 9);
    let col = Math.floor(Math.random() * 9);
    while (initial[row][col] === 0) {
      row = Math.floor(Math.random() * 9);
      col = Math.floor(Math.random() * 9);
    }
    initial[row][col] = 0;
    attempts--;
  }

  return { initial, solved };
};

const fillBox = (board: BoardState, row: number, col: number) => {
  let num: number;
  for (let i = 0; i < 3; i++) {
    for (let j = 0; j < 3; j++) {
      do {
        num = Math.floor(Math.random() * 9) + 1;
      } while (!isSafeInBox(board, row, col, num));
      board[row + i][col + j] = num;
    }
  }
};

const isSafeInBox = (board: BoardState, rowStart: number, colStart: number, num: number) => {
  for (let i = 0; i < 3; i++) {
    for (let j = 0; j < 3; j++) {
      if (board[rowStart + i][colStart + j] === num) return false;
    }
  }
  return true;
};

export const isValidMove = (board: BoardState, row: number, col: number, num: number): boolean => {
  return isSafe(board, row, col, num);
};
