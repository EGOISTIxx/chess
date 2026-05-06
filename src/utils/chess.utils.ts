import type { Board, Color, PieceType } from "../types/chess.types";

// --- THEME ---
export const themes = {
  classic: ["#f0d9b5", "#b58863"],
  blue: ["#e0f2ff", "#4682b4"],
  gray: ["#eee", "#888"],
  brown: ["#f5deb3", "#8b4513"],
} as const;

// --- BOARD ---
export function createEmptyBoard(): Board {
  return Array.from({ length: 8 }, () => Array(8).fill(null));
}

export function clone(board: Board): Board {
  return board.map((r) => r.map((c) => (c ? { ...c } : null)));
}

export function inBounds(x: number, y: number) {
  return x >= 0 && x < 8 && y >= 0 && y < 8;
}

export function opposite(c: Color): Color {
  return c === "white" ? "black" : "white";
}

// --- KING ---
export function findKing(board: Board, color: Color): [number, number] | null {
  for (let y = 0; y < 8; y++) {
    for (let x = 0; x < 8; x++) {
      const p = board[y][x];
      if (p && p.type === "K" && p.color === color) return [x, y];
    }
  }
  return null;
}

// --- MOVES ---
export function getMoves(
  board: Board,
  x: number,
  y: number,
  ignore = false,
): [number, number][] {
  const p = board[y][x];
  if (!p) return [];

  const moves: [number, number][] = [];

  const slide = (dirs: number[][]) => {
    for (const [dx, dy] of dirs) {
      let nx = x + dx;
      let ny = y + dy;
      while (inBounds(nx, ny)) {
        const t = board[ny][nx];
        if (!t) moves.push([nx, ny]);
        else {
          if (t.color !== p.color) moves.push([nx, ny]);
          break;
        }
        nx += dx;
        ny += dy;
      }
    }
  };

  switch (p.type) {
    case "P": {
      const dir = p.color === "white" ? -1 : 1;
      if (inBounds(x, y + dir) && !board[y + dir][x]) moves.push([x, y + dir]);
      for (const dx of [-1, 1]) {
        const nx = x + dx;
        const ny = y + dir;
        if (inBounds(nx, ny)) {
          const t = board[ny][nx];
          if (t && t.color !== p.color) moves.push([nx, ny]);
        }
      }
      break;
    }
    case "R":
      slide([
        [1, 0],
        [-1, 0],
        [0, 1],
        [0, -1],
      ]);
      break;
    case "B":
      slide([
        [1, 1],
        [1, -1],
        [-1, 1],
        [-1, -1],
      ]);
      break;
    case "Q":
      slide([
        [1, 0],
        [-1, 0],
        [0, 1],
        [0, -1],
        [1, 1],
        [1, -1],
        [-1, 1],
        [-1, -1],
      ]);
      break;
    case "N": {
      const k = [
        [1, 2],
        [2, 1],
        [-1, 2],
        [-2, 1],
        [1, -2],
        [2, -1],
        [-1, -2],
        [-2, -1],
      ];
      for (const [dx, dy] of k) {
        const nx = x + dx,
          ny = y + dy;
        if (inBounds(nx, ny)) {
          const t = board[ny][nx];
          if (!t || t.color !== p.color) moves.push([nx, ny]);
        }
      }
      break;
    }
    case "K": {
      for (let dx = -1; dx <= 1; dx++)
        for (let dy = -1; dy <= 1; dy++) {
          if (!dx && !dy) continue;
          const nx = x + dx,
            ny = y + dy;
          if (inBounds(nx, ny)) {
            const t = board[ny][nx];
            if (!t || t.color !== p.color) moves.push([nx, ny]);
          }
        }
      break;
    }
  }

  if (ignore) return moves;

  return moves.filter(([nx, ny]) => {
    const nb = clone(board);
    nb[ny][nx] = p;
    nb[y][x] = null;
    const king = findKing(nb, p.color);
    if (!king) return false;
    return !isAttacked(nb, king[0], king[1], opposite(p.color));
  });
}

export function isAttacked(
  board: Board,
  x: number,
  y: number,
  by: Color,
): boolean {
  for (let j = 0; j < 8; j++)
    for (let i = 0; i < 8; i++) {
      const p = board[j][i];
      if (p && p.color === by) {
        if (
          getMoves(board, i, j, true).some(([mx, my]) => mx === x && my === y)
        )
          return true;
      }
    }
  return false;
}

export function isCheck(board: Board, c: Color) {
  const k = findKing(board, c);
  if (!k) return false;
  return isAttacked(board, k[0], k[1], opposite(c));
}

export function hasAnyLegalMove(board: Board, c: Color) {
  for (let y = 0; y < 8; y++)
    for (let x = 0; x < 8; x++) {
      const p = board[y][x];
      if (p && p.color === c) {
        if (getMoves(board, x, y).length > 0) return true;
      }
    }
  return false;
}

export function isMate(board: Board, c: Color) {
  return isCheck(board, c) && !hasAnyLegalMove(board, c);
}

export function randomBoard(): Board {
  const board = createEmptyBoard();

  function placeRandomUnique(type: PieceType, color: Color) {
    while (true) {
      const x = Math.floor(Math.random() * 8);
      const y = Math.floor(Math.random() * 8);

      if (!board[y][x]) {
        board[y][x] = { type, color };
        return;
      }
    }
  }

  placeRandomUnique("K", "white");
  placeRandomUnique("K", "black");

  // фигуры с лимитами
  const pieces: PieceType[] = [
    "Q",
    "R",
    "R",
    "B",
    "B",
    "N",
    "N",
    "P",
    "P",
    "P",
    "P",
  ];

  for (const piece of pieces) {
    const color: Color = Math.random() > 0.5 ? "white" : "black";
    placeRandomUnique(piece, color);
  }

  return board;
}

export function parseBoard(input: string): Board | string | null {
  const rows = input.trim().split("\n");
  if (rows.length !== 8) return null;

  const board = createEmptyBoard();

  // 🧠 счётчик фигур
  const count = {
    white: { K: 0, Q: 0, R: 0, B: 0, N: 0, P: 0 },
    black: { K: 0, Q: 0, R: 0, B: 0, N: 0, P: 0 },
  };

  for (let y = 0; y < 8; y++) {
    const row = rows[y];
    if (row.length !== 8) return null;

    for (let x = 0; x < 8; x++) {
      const ch = row[x];
      if (ch === ".") continue;

      const isWhite = ch === ch.toUpperCase();
      const type = ch.toUpperCase() as PieceType;

      if (!["K", "Q", "R", "B", "N", "P"].includes(type)) return null;

      const color = isWhite ? "white" : "black";

      // увеличиваем счётчик
      count[color][type]++;

      board[y][x] = { type, color };
    }
  }

  // 🔴 ОБЯЗАТЕЛЬНАЯ ПРОВЕРКА КОРОЛЕЙ
  if (count.white.K !== 1 || count.black.K !== 1) {
    return "Должен быть ровно один белый и один черный король";
  }

  // 🟡 ДОПОЛНИТЕЛЬНЫЕ ОГРАНИЧЕНИЯ (опционально)
  if (count.white.P > 8 || count.black.P > 8)
    return "Пешек не может быть больше 8 для каждого цвета";
  if (count.white.R > 2 || count.black.R > 2)
    return "Ладей не может быть больше 2 для каждого цвета";
  if (count.white.B > 2 || count.black.B > 2)
    return "Слонов не может быть больше 2 для каждого цвета";
  if (count.white.N > 2 || count.black.N > 2)
    return "Коней не может быть больше 2 для каждого цвета";

  return board;
}
