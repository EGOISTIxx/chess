export type Color = "white" | "black";
export type PieceType = "K" | "Q" | "R" | "B" | "N" | "P";

export interface Piece {
  type: PieceType;
  color: Color;
}

export type Board = (Piece | null)[][];
