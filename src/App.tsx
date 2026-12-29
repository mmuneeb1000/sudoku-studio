import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  BarChart3,
  CircleHelp,
  Eraser,
  Lightbulb,
  Moon,
  Pause,
  Play,
  RotateCcw,
  Settings2,
  Sparkles,
  Sun,
  Volume2,
  VolumeX,
  Undo2,
  Redo2,
  Pencil,
  X,
  Check,
  Trophy,
  CalendarDays,
  Clock3,
} from "lucide-react";
import {
  candidates,
  copyGrid,
  dateSeed,
  generatePuzzle,
  getConflicts,
  type Difficulty,
  type Grid,
} from "./engine/sudoku";

type Mode = "Classic" | "Daily" | "Timed";
type Snapshot = { grid: Grid; notes: number[][][] };
type Stats = {
  played: number;
  won: number;
  best: Record<string, number>;
  totalSeconds: number;
  streak: number;
  lastDaily: string;
};
const EMPTY_STATS: Stats = {
  played: 0,
  won: 0,
  best: {},
  totalSeconds: 0,
  streak: 0,
  lastDaily: "",
};
const STORE = "sudoku-studio-state-v1";
const todayKey = () => new Date().toLocaleDateString("en-CA");
const fmt = (n: number) =>
  `${String(Math.floor(n / 60)).padStart(2, "0")}:${String(n % 60).padStart(2, "0")}`;
const parseTime = (s: string) => {
  const [m, v] = s.split(":").map(Number);
  return m * 60 + v;
};
const readStore = () => {
  try {
    return JSON.parse(localStorage.getItem(STORE) || "{}");
  } catch {
    return {};
  }
};

export default function App() {
  const [difficulty, setDifficulty] = useState<Difficulty>("Medium"),
    [mode, setMode] = useState<Mode>("Classic");
  const [initial] = useState(() => generatePuzzle("Medium"));
  const [puzzle, setPuzzle] = useState<Grid>(() => initial.puzzle),
    [solution, setSolution] = useState<Grid>(() => initial.solution);
  const [grid, setGrid] = useState<Grid>(() => copyGrid(puzzle)),
    [fixed, setFixed] = useState<boolean[][]>(() =>
      puzzle.map((r) => r.map(Boolean)),
    );
  const [notes, setNotes] = useState<number[][][]>(() =>
    Array.from({ length: 9 }, () => Array.from({ length: 9 }, () => [])),
  );
  const [selected, setSelected] = useState<[number, number] | null>(null),
    [noteMode, setNoteMode] = useState(false),
    [autoNotes, setAutoNotes] = useState(false);
  const [mistakes, setMistakes] = useState(0),
    [hints, setHints] = useState(3),
    [elapsed, setElapsed] = useState(0),
    [running, setRunning] = useState(true),
    [paused, setPaused] = useState(false),
    [timedExpired, setTimedExpired] = useState(false),
    [gameOver, setGameOver] = useState(false),
    [endReason, setEndReason] = useState<"mistakes" | "time" | null>(null);
  const [dark, setDark] = useState(false),
    [theme, setTheme] = useState<"sage" | "ocean" | "lavender" | "terracotta">(
      () => readStore().theme || "sage",
    ),
    [sound, setSound] = useState(false),
    [showSettings, setShowSettings] = useState(false),
    [showStats, setShowStats] = useState(false),
    [showHelp, setShowHelp] = useState(false),
    [won, setWon] = useState(false),
    [message, setMessage] = useState("");
  const [history, setHistory] = useState<Snapshot[]>([]),
    [future, setFuture] = useState<Snapshot[]>([]);
  const [stats, setStats] = useState<Stats>(() => ({
    ...EMPTY_STATS,
    ...readStore().stats,
  }));
  const [hydrated, setHydrated] = useState(false);
  const [timedLimit] = useState(15 * 60);
  const timerRef = useRef<number | undefined>(undefined);
  const conflicts = useMemo(() => getConflicts(grid), [grid]);
  const selectedValue = selected ? grid[selected[0]][selected[1]] : 0;
  const completed = grid.every((row, r) =>
    row.every((v, c) => v === solution[r][c]),
  );
  const remaining = useMemo(
    () =>
      Array.from(
        { length: 9 },
        (_, i) => grid.flat().filter((v) => v === i + 1).length,
      ),
    [grid],
  );
  const saveState = useCallback(
    (nextGrid: Grid, nextNotes: number[][][]) => {
      const data = {
        difficulty,
        mode,
        puzzle,
        solution,
        grid: nextGrid,
        notes: nextNotes,
        fixed,
        elapsed,
        mistakes,
        hints,
        paused,
        won,
        gameOver,
        endReason,
        stats,
        theme,
      };
      try {
        localStorage.setItem(STORE, JSON.stringify({ game: data, stats }));
      } catch {}
    },
    [
      difficulty,
      mode,
      puzzle,
      solution,
      fixed,
      elapsed,
      mistakes,
      hints,
      paused,
      won,
      gameOver,
      endReason,
      stats,
      theme,
    ],
  );
  useEffect(() => {
    const stored = readStore();
    if (stored.game) {
      const g = stored.game;
      try {
        if (g.grid?.length === 9 && g.solution?.length === 9) {
          setDifficulty(g.difficulty || "Medium");
          setMode(g.mode || "Classic");
          setTheme(g.theme || "sage");
          setPuzzle(g.puzzle);
          setSolution(g.solution);
          setGrid(g.grid);
          setFixed(g.fixed);
          setNotes(
            g.notes ||
              Array.from({ length: 9 }, () =>
                Array.from({ length: 9 }, () => []),
              ),
          );
          setElapsed(g.elapsed || 0);
          setMistakes(g.mistakes || 0);
          setHints(g.hints ?? 3);
          setPaused(g.paused || false);
          setWon(g.won || false);
          setGameOver(g.gameOver || false);
          setEndReason(g.endReason || null);
          setTimedExpired(false);
          setGameOver(
            g.gameOver ||
              ((g.mode || "Classic") === "Timed" &&
                (g.elapsed || 0) >= 15 * 60),
          );
          setEndReason(
            g.endReason ||
              ((g.mode || "Classic") === "Timed" && (g.elapsed || 0) >= 15 * 60
                ? "time"
                : null),
          );
        }
      } catch {}
    }
    setHydrated(true);
  }, []);
  useEffect(() => {
    if (hydrated) saveState(grid, notes);
  }, [grid, notes, saveState, hydrated]);
  useEffect(() => {
    if (!running || paused || won || gameOver) return;
    timerRef.current = window.setInterval(() => setElapsed((v) => v + 1), 1000);
    return () => window.clearInterval(timerRef.current);
  }, [running, paused, won, gameOver]);
  useEffect(() => {
    if (mode === "Timed" && elapsed >= timedLimit && !won && !gameOver) {
      setPaused(false);
      setGameOver(true);
      setEndReason("time");
      setMessage("Time expired. This timed game has ended.");
    }
  }, [elapsed, mode, timedLimit, won, gameOver]);
  useEffect(() => {
    if (completed && !won && grid.flat().every(Boolean)) {
      setWon(true);
      setPaused(false);
      setStats((s) => {
        const bestKey = `${mode}-${difficulty}`,
          best =
            s.best[bestKey] === undefined
              ? elapsed
              : Math.min(s.best[bestKey], elapsed);
        const day = todayKey();
        const next = {
          ...s,
          played: s.played + 1,
          won: s.won + 1,
          best: { ...s.best, [bestKey]: best },
          totalSeconds: s.totalSeconds + elapsed,
          streak:
            mode === "Daily" && s.lastDaily !== day ? s.streak + 1 : s.streak,
          lastDaily: mode === "Daily" ? day : s.lastDaily,
        };
        return next;
      });
    }
  }, [completed, won, grid, mode, difficulty, elapsed]);
  const pushHistory = () => {
    setHistory((h) => [
      ...h.slice(-79),
      {
        grid: copyGrid(grid),
        notes: notes.map((row) => row.map((a) => [...a])),
      },
    ]);
    setFuture([]);
  };
  const startGame = useCallback(
    (d = difficulty, m = mode) => {
      const generated =
        m === "Daily" ? generatePuzzle(d, dateSeed()) : generatePuzzle(d);
      setDifficulty(d);
      setMode(m);
      setPuzzle(generated.puzzle);
      setSolution(generated.solution);
      setGrid(copyGrid(generated.puzzle));
      setFixed(generated.puzzle.map((r) => r.map(Boolean)));
      setNotes(
        Array.from({ length: 9 }, () => Array.from({ length: 9 }, () => [])),
      );
      setSelected(null);
      setMistakes(0);
      setHints(3);
      setElapsed(0);
      setPaused(false);
      setTimedExpired(false);
      setWon(false);
      setGameOver(false);
      setEndReason(null);
      setRunning(true);
      setHistory([]);
      setFuture([]);
      setMessage(
        m === "Daily" ? `Daily puzzle · ${todayKey()}` : "New puzzle ready",
      );
    },
    [difficulty, mode],
  );
  const updateCell = (
    r: number,
    c: number,
    value: number,
    asNote = noteMode,
  ) => {
    if (fixed[r][c] || paused || won || gameOver || !running) return;
    pushHistory();
    if (asNote) {
      setNotes((prev) => {
        const n = prev.map((row) => row.map((a) => [...a]));
        const arr = n[r][c];
        n[r][c] = arr.includes(value)
          ? arr.filter((v) => v !== value)
          : [...arr, value].sort();
        return n;
      });
      return;
    }
    setGrid((prev) => {
      const g = copyGrid(prev);
      g[r][c] = value;
      return g;
    });
    setNotes((prev) => {
      const n = prev.map((row) => row.map((a) => [...a]));
      n[r][c] = [];
      return n;
    });
    if (value && value !== solution[r][c]) {
      const nextMistakes = mistakes + 1;
      setMistakes(nextMistakes);
      if (nextMistakes >= 3) {
        setGameOver(true);
        setPaused(false);
        setEndReason("mistakes");
        setMessage("Three mistakes. This game has ended.");
      } else
        setMessage(
          `That number does not match the solution. ${3 - nextMistakes} ${3 - nextMistakes === 1 ? "mistake" : "mistakes"} remaining.`,
        );
    } else setMessage("");
  };
  const enterNumber = (n: number) => {
    if (!selected) return;
    updateCell(selected[0], selected[1], n);
  };
  const erase = () => {
    if (!selected) return;
    updateCell(selected[0], selected[1], 0, false);
  };
  const undo = () => {
    if (!history.length) return;
    const prev = history[history.length - 1];
    setFuture((f) => [
      {
        grid: copyGrid(grid),
        notes: notes.map((row) => row.map((a) => [...a])),
      },
      ...f,
    ]);
    setGrid(prev.grid);
    setNotes(prev.notes);
    setHistory((h) => h.slice(0, -1));
  };
  const redo = () => {
    if (!future.length) return;
    const next = future[0];
    setHistory((h) => [
      ...h,
      {
        grid: copyGrid(grid),
        notes: notes.map((row) => row.map((a) => [...a])),
      },
    ]);
    setGrid(next.grid);
    setNotes(next.notes);
    setFuture((f) => f.slice(1));
  };
  const giveHint = () => {
    if (!selected || hints <= 0 || fixed[selected[0]][selected[1]]) {
      setMessage("Select an empty cell to use a hint.");
      return;
    }
    const [r, c] = selected;
    pushHistory();
    setGrid((prev) => {
      const g = copyGrid(prev);
      g[r][c] = solution[r][c];
      return g;
    });
    setNotes((prev) => {
      const n = prev.map((row) => row.map((a) => [...a]));
      n[r][c] = [];
      return n;
    });
    setHints((h) => h - 1);
    setMessage("A correct number has been revealed.");
  };
  const toggleAutoNotes = () => {
    if (!autoNotes) {
      pushHistory();
      setNotes((prev) =>
        prev.map((row, r) =>
          row.map((arr, c) => (grid[r][c] ? [] : candidates(grid, r, c))),
        ),
      );
    } else
      setNotes(
        Array.from({ length: 9 }, () => Array.from({ length: 9 }, () => [])),
      );
    setAutoNotes((v) => !v);
  };
  const playSound = () => {
    if (!sound) return;
    try {
      const ctx = new AudioContext(),
        osc = ctx.createOscillator(),
        gain = ctx.createGain();
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.frequency.value = 620;
      gain.gain.value = 0.035;
      osc.start();
      osc.stop(ctx.currentTime + 0.055);
    } catch {}
  };
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key >= "1" && e.key <= "9") {
        enterNumber(Number(e.key));
        playSound();
      } else if (e.key === "Backspace" || e.key === "Delete" || e.key === "0") {
        erase();
      } else if (e.key.toLowerCase() === "n") setNoteMode((v) => !v);
      else if (
        e.key === "ArrowUp" ||
        e.key === "ArrowDown" ||
        e.key === "ArrowLeft" ||
        e.key === "ArrowRight"
      ) {
        e.preventDefault();
        setSelected((prev) => {
          const [r, c] = prev || [0, 0];
          return [
            Math.max(
              0,
              Math.min(
                8,
                r + (e.key === "ArrowUp" ? -1 : e.key === "ArrowDown" ? 1 : 0),
              ),
            ),
            Math.max(
              0,
              Math.min(
                8,
                c +
                  (e.key === "ArrowLeft" ? -1 : e.key === "ArrowRight" ? 1 : 0),
              ),
            ),
          ];
        });
      } else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "z") {
        e.preventDefault();
        undo();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });
  const pause = () => setPaused((v) => !v);
  const reset = () => {
    setGrid(copyGrid(puzzle));
    setNotes(
      Array.from({ length: 9 }, () => Array.from({ length: 9 }, () => [])),
    );
    setMistakes(0);
    setHints(3);
    setElapsed(0);
    setPaused(false);
    setTimedExpired(false);
    setWon(false);
    setGameOver(false);
    setEndReason(null);
    setHistory([]);
    setFuture([]);
    setMessage("Puzzle restarted");
  };
  const closeModal = () => {
    setShowSettings(false);
    setShowStats(false);
    setShowHelp(false);
  };
  return (
    <div
      className={`app theme-${theme}${dark ? " dark" : ""} min-h-screen w-full transition-colors duration-300`}
    >
      <header className="topbar sticky top-0 z-10 flex h-[72px] w-full items-center justify-between px-4 sm:px-7 lg:px-[max(calc((100vw-1220px)/2),28px)]">
        <a className="brand" href="#home" onClick={(e) => e.preventDefault()}>
          <span className="brand-mark">S</span>
          <span>
            Sudoku<span className="brand-light"> Studio</span>
          </span>
        </a>
        <div className="top-actions flex items-center gap-1.5">
          <button
            className="icon-btn"
            title="How to play"
            onClick={() => setShowHelp(true)}
          >
            <CircleHelp size={19} />
          </button>
          <button
            className="icon-btn"
            title="Statistics"
            onClick={() => setShowStats(true)}
          >
            <BarChart3 size={19} />
          </button>
          <button
            className="icon-btn"
            title="Settings"
            onClick={() => setShowSettings(true)}
          >
            <Settings2 size={19} />
          </button>
        </div>
      </header>
      <main className="main-wrap mx-auto w-full max-w-[1220px] px-4 pb-5 pt-8 sm:px-7 sm:pt-10">
        <section className="intro mb-7 flex flex-col items-start justify-between gap-5 sm:mb-8 sm:flex-row sm:items-end">
          <div>
            <div className="eyebrow">
              <Sparkles size={13} /> YOUR DAILY MOMENT OF FOCUS
            </div>
            <h1>
              Make space to <em>think.</em>
            </h1>
            <p>A quiet place for a satisfying puzzle.</p>
          </div>
          <div className="mode-switch">
            <button
              className={mode === "Classic" ? "active" : ""}
              onClick={() => startGame(difficulty, "Classic")}
            >
              Classic
            </button>
            <button
              className={mode === "Daily" ? "active" : ""}
              onClick={() => startGame(difficulty, "Daily")}
            >
              <CalendarDays size={14} /> Daily
            </button>
            <button
              className={mode === "Timed" ? "active" : ""}
              onClick={() => startGame(difficulty, "Timed")}
            >
              <Clock3 size={14} /> Timed
            </button>
          </div>
        </section>
        <section className="game-layout grid w-full grid-cols-1 items-start gap-5 lg:grid-cols-[208px_minmax(400px,590px)_208px] lg:justify-between lg:gap-6">
          <aside className="side-panel left-panel">
            <div className="panel-heading">NEW GAME</div>
            <h3>Choose your level</h3>
            <div className="difficulty-list grid grid-cols-2 gap-1 sm:grid-cols-1">
              {(["Easy", "Medium", "Hard", "Expert"] as Difficulty[]).map(
                (d, i) => (
                  <button
                    key={d}
                    className={
                      difficulty === d ? "difficulty active" : "difficulty"
                    }
                    onClick={() => startGame(d, mode)}
                  >
                    <span className={`level-dot level-${i}`} />
                    <span>
                      {d}
                      <small>
                        {
                          [
                            "Gentle warm-up",
                            "A little more thought",
                            "For practiced players",
                            "A serious challenge",
                          ][i]
                        }
                      </small>
                    </span>
                    {difficulty === d && <Check size={16} />}
                  </button>
                ),
              )}
            </div>
            <button
              className="primary-btn full"
              onClick={() => startGame(difficulty, mode)}
            >
              New puzzle <Sparkles size={16} />
            </button>
            <div className="side-note">
              <div className="note-icon">
                <Lightbulb size={17} />
              </div>
              <p>
                <b>Good to know</b>
                <br />
                Every puzzle is generated locally and has one unique solution.
              </p>
            </div>
          </aside>
          <section className="board-column mx-auto w-full min-w-0 max-w-[590px]">
            <div className="game-meta">
              <div className="meta-item">
                <span>TIME</span>
                <b>{fmt(elapsed)}</b>
              </div>
              <div className="meta-divider" />
              <div className="meta-item">
                <span>MISTAKES</span>
                <b className={mistakes ? "mistake-text" : ""}>
                  {mistakes}
                  <small> / 3</small>
                </b>
              </div>
              <div className="meta-divider" />
              <div className="meta-item">
                <span>HINTS</span>
                <b>
                  {hints}
                  <small> left</small>
                </b>
              </div>
              <button
                className="pause-btn"
                onClick={pause}
                disabled={won || gameOver}
              >
                {paused ? <Play size={15} /> : <Pause size={15} />}{" "}
                {paused ? "Resume" : "Pause"}
              </button>
            </div>
            <div className={`board-shell ${paused ? "is-paused" : ""}`}>
              <div
                className="sudoku-board"
                role="grid"
                aria-label="Sudoku board"
              >
                {grid.map((row, r) =>
                  row.map((value, c) => {
                    const isSelected =
                        selected?.[0] === r && selected?.[1] === c,
                      related =
                        selected &&
                        (selected[0] === r ||
                          selected[1] === c ||
                          (Math.floor(selected[0] / 3) === Math.floor(r / 3) &&
                            Math.floor(selected[1] / 3) === Math.floor(c / 3))),
                      same = !!value && selectedValue === value,
                      wrong = conflicts.has(`${r}-${c}`),
                      isWrong =
                        !!value && !fixed[r][c] && value !== solution[r][c];
                    return (
                      <button
                        key={`${r}-${c}`}
                        role="gridcell"
                        aria-label={`Row ${r + 1}, column ${c + 1}, ${value || "empty"}`}
                        className={[
                          "cell",
                          c === 2 || c === 5 ? "box-right" : "",
                          r === 2 || r === 5 ? "box-bottom" : "",
                          isSelected ? "selected" : "",
                          related && !isSelected ? "related" : "",
                          same && !isSelected ? "same-number" : "",
                          fixed[r][c] ? "given" : "entered",
                          wrong || isWrong ? "wrong" : "",
                        ]
                          .filter(Boolean)
                          .join(" ")}
                        onClick={() => {
                          if (!paused && !won && !gameOver) setSelected([r, c]);
                        }}
                        disabled={paused || won || gameOver}
                      >
                        {value || (
                          <span className="pencil-grid">
                            {notes[r][c].map((n) => (
                              <i key={n}>{n}</i>
                            ))}
                          </span>
                        )}
                      </button>
                    );
                  }),
                )}
              </div>
              {(paused || won || gameOver) && (
                <div className="board-overlay">
                  <div className="overlay-card">
                    {won ? (
                      <>
                        <div className="win-icon">
                          <Trophy />
                        </div>
                        <h2>Well played.</h2>
                        <p>You completed the puzzle in {fmt(elapsed)}.</p>
                        <button
                          className="primary-btn"
                          onClick={() => startGame(difficulty, mode)}
                        >
                          Play another <Sparkles size={15} />
                        </button>
                      </>
                    ) : gameOver ? (
                      <>
                        <div className="pause-symbol">
                          <X />
                        </div>
                        <h2>
                          {endReason === "time" ? "Time is up." : "Game over."}
                        </h2>
                        <p>
                          {endReason === "time"
                            ? "The 15-minute limit has expired."
                            : "You reached the maximum of 3 mistakes."}{" "}
                          Your puzzle has ended.
                        </p>
                        <button
                          className="primary-btn"
                          onClick={() => startGame(difficulty, mode)}
                        >
                          Try another puzzle <Sparkles size={15} />
                        </button>
                      </>
                    ) : (
                      <>
                        <div className="pause-symbol">
                          <Pause />
                        </div>
                        <h2>Take a breath.</h2>
                        <p>Your puzzle is saved right here.</p>
                        <button className="primary-btn" onClick={pause}>
                          <Play size={15} /> Resume game
                        </button>
                      </>
                    )}
                  </div>
                </div>
              )}
            </div>
            <div className="board-controls flex flex-wrap items-center gap-1.5">
              <button
                className={noteMode ? "tool-btn active" : "tool-btn"}
                onClick={() => setNoteMode((v) => !v)}
              >
                <Pencil size={16} /> Notes <kbd>N</kbd>
              </button>
              <button
                className={autoNotes ? "tool-btn active" : "tool-btn"}
                onClick={toggleAutoNotes}
              >
                Auto notes
              </button>
              <span className="control-spacer" />
              <button
                className="tool-btn"
                onClick={undo}
                disabled={!history.length}
                title="Undo"
              >
                <Undo2 size={17} />
              </button>
              <button
                className="tool-btn"
                onClick={redo}
                disabled={!future.length}
                title="Redo"
              >
                <Redo2 size={17} />
              </button>
              <button className="tool-btn" onClick={erase} title="Erase">
                <Eraser size={17} />
              </button>
              <button className="tool-btn hint-btn" onClick={giveHint}>
                <Lightbulb size={16} /> Hint
              </button>
            </div>
            <div className="number-pad grid grid-cols-9 gap-1.5 sm:gap-2">
              {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((n) => (
                <button
                  key={n}
                  className={
                    remaining[n - 1] === 9
                      ? "number-key complete"
                      : "number-key"
                  }
                  onClick={() => {
                    enterNumber(n);
                    playSound();
                  }}
                  disabled={paused || won || gameOver}
                >
                  {n}
                  {remaining[n - 1] === 9 && (
                    <span className="number-check">✓</span>
                  )}
                </button>
              ))}
            </div>
            <div className="board-foot">
              <span>{message || "Select a cell, then choose a number."}</span>
              <span>Press 1–9 to enter</span>
            </div>
          </section>
          <aside className="side-panel right-panel">
            <div className="panel-heading">YOUR SESSION</div>
            <div className="session-card">
              <div className="session-top">
                <span className="session-icon">
                  <Trophy size={17} />
                </span>
                <span className="session-label">PUZZLE PROGRESS</span>
              </div>
              <div className="progress-count">
                {grid.flat().filter(Boolean).length}
                <small> / 81 cells</small>
              </div>
              <div className="progress-track">
                <span
                  style={{
                    width: `${(grid.flat().filter(Boolean).length / 81) * 100}%`,
                  }}
                />
              </div>
              <p>
                {Math.round((grid.flat().filter(Boolean).length / 81) * 100)}%
                of the board filled
              </p>
            </div>
            <div className="number-status">
              <h3>Number tracker</h3>
              <p>How many of each number are placed.</p>
              <div className="tracker-grid grid grid-cols-3 gap-1.5">
                {remaining.map((count, i) => (
                  <div className={count === 9 ? "tracker-done" : ""} key={i}>
                    <b>{i + 1}</b>
                    <span>{9 - count} / 9</span>
                  </div>
                ))}
              </div>
            </div>
            <div className="session-actions">
              <button onClick={reset}>
                <RotateCcw size={15} /> Restart puzzle
              </button>
              <button onClick={() => setShowStats(true)}>
                <BarChart3 size={15} /> View statistics
              </button>
            </div>
            <div className="quiet-tip">
              <span>✳</span>
              <p>
                Progress is saved automatically in this browser. Come back
                whenever you're ready.
              </p>
            </div>
          </aside>
        </section>
        <footer className="footer mt-8 flex flex-wrap items-center gap-4 border-t pt-4 text-xs">
          <span>© 2026 Sudoku Studio</span>
          <span>Made for a clearer mind.</span>
          <div>
            <button onClick={() => setDark((v) => !v)} title="Toggle theme">
              {dark ? <Sun size={15} /> : <Moon size={15} />}
            </button>
            <button onClick={() => setSound((v) => !v)} title="Toggle sound">
              {sound ? <Volume2 size={15} /> : <VolumeX size={15} />}
            </button>
          </div>
        </footer>
      </main>
      {(showSettings || showStats || showHelp) && (
        <div className="modal-backdrop" onClick={closeModal}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <button className="modal-close" onClick={closeModal}>
              <X size={18} />
            </button>
            {showSettings ? (
              <>
                <div className="modal-kicker">PREFERENCES</div>
                <h2>Settings</h2>
                <p className="modal-sub">
                  Make the experience feel right for you.
                </p>
                <div className="setting-row">
                  <div>
                    <b>Appearance</b>
                    <small>Choose a light or dark board.</small>
                  </div>
                  <button
                    className="setting-toggle"
                    onClick={() => setDark((v) => !v)}
                  >
                    {dark ? "Dark" : "Light"}{" "}
                    {dark ? <Moon size={15} /> : <Sun size={15} />}
                  </button>
                </div>
                <div className="setting-row theme-setting">
                  <div>
                    <b>Colour theme</b>
                    <small>Choose an accent palette.</small>
                  </div>
                  <div className="theme-options">
                    {(
                      [
                        { id: "sage", label: "Sage", color: "#789b85" },
                        { id: "ocean", label: "Ocean", color: "#5487a8" },
                        { id: "lavender", label: "Lavender", color: "#8d7db2" },
                        {
                          id: "terracotta",
                          label: "Terracotta",
                          color: "#b87862",
                        },
                      ] as const
                    ).map((t) => (
                      <button
                        key={t.id}
                        className={`theme-swatch ${theme === t.id ? "active" : ""}`}
                        style={{ "--swatch": t.color } as React.CSSProperties}
                        aria-label={`${t.label} theme`}
                        title={t.label}
                        onClick={() => setTheme(t.id)}
                      >
                        <span />
                        {theme === t.id && <Check size={12} />}
                      </button>
                    ))}
                  </div>
                </div>
                <div className="setting-row">
                  <div>
                    <b>Sound effects</b>
                    <small>Subtle feedback when entering a number.</small>
                  </div>
                  <button
                    className={`switch ${sound ? "on" : ""}`}
                    onClick={() => setSound((v) => !v)}
                  >
                    <span />
                  </button>
                </div>
                <div className="setting-row">
                  <div>
                    <b>Automatic candidate notes</b>
                    <small>Fill empty cells with possible numbers.</small>
                  </div>
                  <button
                    className={`switch ${autoNotes ? "on" : ""}`}
                    onClick={toggleAutoNotes}
                  >
                    <span />
                  </button>
                </div>
                <div className="setting-row">
                  <div>
                    <b>Keyboard shortcuts</b>
                    <small>1–9 numbers · N notes · arrows move</small>
                  </div>
                  <kbd>?</kbd>
                </div>
              </>
            ) : showStats ? (
              <>
                <div className="modal-kicker">YOUR JOURNEY</div>
                <h2>Statistics</h2>
                <p className="modal-sub">A little progress adds up.</p>
                <div className="stats-grid grid grid-cols-2 gap-2.5">
                  <div>
                    <b>{stats.played}</b>
                    <span>Games played</span>
                  </div>
                  <div>
                    <b>{stats.won}</b>
                    <span>Games completed</span>
                  </div>
                  <div>
                    <b>
                      {stats.played
                        ? Math.round((stats.won / stats.played) * 100)
                        : 0}
                      %
                    </b>
                    <span>Completion rate</span>
                  </div>
                  <div>
                    <b>{stats.streak}</b>
                    <span>Daily streak</span>
                  </div>
                </div>
                <h3 className="best-heading">Personal bests</h3>
                {(["Easy", "Medium", "Hard", "Expert"] as Difficulty[]).map(
                  (d) => (
                    <div className="best-row" key={d}>
                      <span>{d}</span>
                      <b>
                        {stats.best[`Classic-${d}`] !== undefined
                          ? fmt(stats.best[`Classic-${d}`])
                          : "—"}
                      </b>
                    </div>
                  ),
                )}
                <p className="stats-foot">
                  Statistics are stored locally on this device.
                </p>
              </>
            ) : (
              <>
                <div className="modal-kicker">QUICK GUIDE</div>
                <h2>How to play</h2>
                <p className="modal-sub">
                  Fill the grid without repeating a number.
                </p>
                <div className="help-list">
                  <div>
                    <b>01</b>
                    <p>
                      <strong>Rows</strong>
                      <br />
                      Each row must contain the numbers 1 through 9 exactly
                      once.
                    </p>
                  </div>
                  <div>
                    <b>02</b>
                    <p>
                      <strong>Columns</strong>
                      <br />
                      Each column must contain the numbers 1 through 9 exactly
                      once.
                    </p>
                  </div>
                  <div>
                    <b>03</b>
                    <p>
                      <strong>Boxes</strong>
                      <br />
                      Each 3×3 box must also contain every number once.
                    </p>
                  </div>
                  <div>
                    <b>04</b>
                    <p>
                      <strong>Notes and hints</strong>
                      <br />
                      Use Notes to pencil in possibilities. Hints reveal a
                      correct value in a selected cell.
                    </p>
                  </div>
                </div>
                <p className="shortcut-line">
                  Keyboard: 1–9 enter · N notes · Backspace erase · arrow keys
                  move · Ctrl/Cmd + Z undo
                </p>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
