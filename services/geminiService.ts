import { GoogleGenAI } from "@google/genai";
import { BoardState, CellCoords } from '../types';

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const getSmartHint = async (
  currentBoard: BoardState, 
  initialBoard: BoardState
): Promise<string> => {
  
  // Construct a visual representation for the model
  const boardString = currentBoard.map(row => row.join(" ")).join("\n");
  
  const prompt = `
    You are a grandmaster Sudoku tutor. I am stuck on this game.
    Here is the current board state (0 represents an empty cell):
    
    ${boardString}

    Analyze the board. Find the *next logical step* for me. 
    Do NOT just give me the answer. Explain the LOGIC (e.g., "Look at the 3rd row, the number 5 can only go in one spot because...").
    Keep your response concise, encouraging, and under 3 sentences.
  `;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
      config: {
        thinkingConfig: { thinkingBudget: 1024 } // Allow some reasoning for the puzzle
      }
    });
    return response.text || "Keep looking! You're doing great.";
  } catch (error) {
    console.error("Gemini Hint Error:", error);
    return "I'm having trouble analyzing the stars right now. Try again later.";
  }
};
