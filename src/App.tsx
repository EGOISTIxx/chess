import { useEffect, useState, type SetStateAction } from "react";
import type { Board, Piece } from "./types/chess.types";
import {
  findKing,
  isCheck,
  isMate,
  parseBoard,
  randomBoard,
  themes,
} from "./utils/chess.utils";
import { ChessPiece } from "./components/ChessPieces/ChessPieces.tsx";

function App() {
  const [theme, setTheme] = useState<keyof typeof themes>("classic");
  const [board, setBoard] = useState<Board>(randomBoard());
  const [input, setInput] = useState("");
  const [error, setError] = useState("");
  const [blink, setBlink] = useState(true);

  const [hovered, setHovered] = useState<[number, number] | null>(null);

  const [light, dark] = themes[theme];

  const whiteCheck = isCheck(board, "white");
  const blackCheck = isCheck(board, "black");
  const whiteMate = isMate(board, "white");
  const blackMate = isMate(board, "black");

  const whiteKing = findKing(board, "white");
  const blackKing = findKing(board, "black");

  useEffect(() => {
    if (whiteCheck || blackCheck) {
      const id = setInterval(() => setBlink((b) => !b), 500);
      return () => clearInterval(id);
    }
  }, [whiteCheck, blackCheck]);

  const renderPiece = (piece: Piece | null) => {
    if (!piece) return null;

    return <ChessPiece type={piece.type} color={piece.color} />;
  };

  const applyInput = () => {
    const parsed = parseBoard(input);
    if (!parsed) {
      setError("Неверный формат ввода");
      return;
    }

    if (typeof parsed === "string") {
      setError(parsed);
      return;
    }

    setError("");
    setBoard(parsed);
  };

  return (
    <div className="min-h-screen bg-[#0a0a0a] text-white">
      {/* BACKGROUND GLOW */}
      <div className="fixed inset-0 pointer-events-none">
        <div className="absolute w-[600px] h-[600px] bg-blue-500/10 blur-[140px] top-[-200px] left-[-200px]" />
        <div className="absolute w-[500px] h-[500px] bg-purple-500/10 blur-[140px] bottom-[-200px] right-[-200px]" />
      </div>

      {/* HEADER */}
      <header className="relative z-10 flex items-center justify-between px-8 py-6 max-w-7xl mx-auto">
        <h1 className="text-xl font-semibold tracking-wide flex items-center gap-2 text-white/90">
          ♟ Шахматная позиция
        </h1>

        <div className="text-sm text-white/40">
          Визуализатор проверки шахматной позиции
        </div>
      </header>

      {/* MAIN */}
      <main className="relative z-10 max-w-7xl mx-auto px-8 pb-10 grid grid-cols-1 lg:grid-cols-[auto_360px] gap-10 items-start p-">
        {/* BOARD */}
        <div className="flex justify-center lg:justify-start">
          <div className="p-4 rounded-3xl bg-white/[0.03] backdrop-blur-xl">
            {/* GRID 10x10 */}
            <div className="grid grid-cols-[auto_repeat(8,1fr)_auto] grid-rows-[auto_repeat(8,1fr)_auto] w-[520px] aspect-square text-xs text-white/40 select-none gap-1">
              {/* TOP LETTERS */}
              <div />
              {"ABCDEFGH".split("").map((l, i) => {
                const active = hovered && hovered[0] === i;

                return (
                  <div
                    key={l}
                    className={`
                      flex items-center justify-center transition
                      ${active ? "text-white" : "text-white/30"}
                    `}
                  >
                    {l}
                  </div>
                );
              })}
              <div />

              {/* BOARD + SIDE NUMBERS */}
              {board.map((row, y) => (
                <>
                  {/* LEFT NUMBERS */}
                  <div
                    key={`left-${y}`}
                    className={`
                      flex items-center justify-center transition pr-1
                      ${hovered && hovered[1] === y ? "text-white" : "text-white/30"}
                    `}
                  >
                    {8 - y}
                  </div>

                  {/* CELLS */}
                  {row.map((cell, x) => {
                    const isDark = (x + y) % 2 === 1;

                    const isWK =
                      whiteKing && whiteKing[0] === x && whiteKing[1] === y;
                    const isBK =
                      blackKing && blackKing[0] === x && blackKing[1] === y;

                    const kingCheck =
                      (isWK && whiteCheck) || (isBK && blackCheck);

                    return (
                      <div
                        key={x + "-" + y}
                        onMouseEnter={() => setHovered([x, y])}
                        onMouseLeave={() => setHovered(null)}
                        className="aspect-square flex items-center justify-center relative"
                        style={{
                          backgroundColor: isDark ? dark : light,
                        }}
                      >
                        {/* CHECK */}
                        {kingCheck && (
                          <div className="absolute inset-0 bg-red-500/30 animate-pulse" />
                        )}

                        {/* HOVER */}
                        <div className="absolute inset-0 opacity-0 hover:opacity-20 bg-blue-400 transition" />

                        {/* PIECE */}
                        <div
                          className="transition-transform duration-200 hover:scale-110"
                          style={{
                            opacity: kingCheck ? (blink ? 1 : 0.4) : 1,
                          }}
                        >
                          {renderPiece(cell)}
                        </div>
                      </div>
                    );
                  })}

                  {/* RIGHT NUMBERS */}
                  <div
                    key={`right-${y}`}
                    className="flex items-center justify-center pl-1"
                  >
                    {8 - y}
                  </div>
                </>
              ))}

              {/* BOTTOM LETTERS */}
              <div />
              {"ABCDEFGH".split("").map((l) => (
                <div
                  key={"b-" + l}
                  className="flex items-center justify-center pt-1"
                >
                  {l}
                </div>
              ))}
              <div />
            </div>
          </div>
        </div>

        {/* SIDE PANEL */}
        <div className="space-y-6">
          {/* THEME */}
          <div className="bg-white/[0.03] rounded-2xl p-5 backdrop-blur text-center">
            <div className="text-xs text-white/40 mb-4 uppercase tracking-wider">
              ВЫБОР ТЕМЫ
            </div>

            <div className="flex flex-wrap justify-center gap-3">
              {Object.keys(themes).map((t) => {
                const active = theme === t;

                return (
                  <button
                    key={t}
                    onClick={() =>
                      setTheme(
                        t as unknown as SetStateAction<
                          "classic" | "blue" | "gray" | "brown"
                        >,
                      )
                    }
                    className={`
            px-4 py-1.5 rounded-xl text-sm capitalize transition-all duration-200
            ${
              active
                ? "bg-white text-black"
                : "text-white/40 hover:text-white hover:bg-white/10"
            }
          `}
                  >
                    {t}
                  </button>
                );
              })}
            </div>
          </div>

          {/* ACTIONS */}
          <div className="bg-white/[0.03] rounded-2xl p-4 backdrop-blur space-y-3">
            <button
              className="w-full py-2 rounded-xl bg-white text-black hover:bg-gray-200 transition"
              onClick={() => setBoard(randomBoard())}
            >
              🎲 Случайная позиция
            </button>

            <button
              onClick={applyInput}
              className="w-full py-2 rounded-xl bg-blue-600 hover:bg-blue-500 transition"
            >
              Применить позицию
            </button>
          </div>

          {/* INPUT */}
          <div className="bg-white/[0.03] rounded-2xl p-4 backdrop-blur">
            <div className="text-xs text-white/40 mb-2 uppercase tracking-wider">
              Ввод позиции
            </div>

            <textarea
              className="w-full h-[140px] bg-transparent font-mono text-sm outline-none resize-none"
              onChange={(e) => setInput(e.target.value)}
            />

            {error && <div className="text-red-400 text-xs mt-2">{error}</div>}
          </div>

          {/* STATUS */}
          <div className="bg-white/[0.03] rounded-2xl p-4 backdrop-blur space-y-2 text-sm">
            <div
              className={`flex justify-between px-3 py-2 rounded-lg
            ${
              whiteMate
                ? "bg-red-500/80"
                : whiteCheck
                  ? "bg-yellow-400 text-black"
                  : "bg-white/5"
            }
          `}
            >
              <span>Белые</span>
              <span>{whiteMate ? "Мат" : whiteCheck ? "Шах" : "OK"}</span>
            </div>

            <div
              className={`flex justify-between px-3 py-2 rounded-lg
            ${
              blackMate
                ? "bg-red-500/80"
                : blackCheck
                  ? "bg-yellow-400 text-black"
                  : "bg-white/5"
            }
          `}
            >
              <span>Черные</span>
              <span>{blackMate ? "Мат" : blackCheck ? "Шах" : "OK"}</span>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}

export default App;
