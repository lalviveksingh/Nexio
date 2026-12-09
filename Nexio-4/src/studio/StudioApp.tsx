"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import {
  ArrowRight, Bot, BookOpen, ChevronLeft, ChevronRight, Circle, Download, Eraser, Expand, Highlighter, HelpCircle, LogOut,
  Minus, MoveUpRight, PenLine, Presentation as PresentationIcon, Redo2, RotateCcw, Shapes, SlidersHorizontal, Square,
  Trash2, Triangle, Type, Undo2, Wrench, Cast, ListChecks, PenTool, X, Flashlight, PanelTop, Shrink,
} from "lucide-react";
import { COLORS, useBoard, type Background, type Tool } from "./board";
import { exportPng, Whiteboard } from "./Whiteboard";
import { lessons, presentationDeckIds } from "./data";
import { AiDemo, emptyQuiz, LessonLibrary, LessonViewer, QuizRunner, ShareDemo, SlideView, type QuizState, type ShareState } from "./modes";
import { CurtainOverlay, SpotlightOverlay, ToolDemos, type Curtain, type Spot, type ToolDemo } from "./tools";

const BASE = process.env.NEXT_PUBLIC_BASE_PATH ?? "";

type Mode = "whiteboard" | "lessons" | "quiz" | "presentation" | "tools" | "ai-demo" | "share-demo";

const MODES: { id: Mode; label: string; icon: typeof PenLine }[] = [
  { id: "whiteboard", label: "Whiteboard", icon: PenLine },
  { id: "lessons", label: "Lessons", icon: BookOpen },
  { id: "quiz", label: "Quiz", icon: ListChecks },
  { id: "presentation", label: "Presentation", icon: PresentationIcon },
  { id: "tools", label: "Tools", icon: Wrench },
  { id: "ai-demo", label: "AI Demo", icon: Bot },
  { id: "share-demo", label: "Share Demo", icon: Cast },
];

const DRAW_TOOLS: { id: Tool; label: string; icon: typeof PenLine }[] = [
  { id: "pen", label: "Pen", icon: PenTool },
  { id: "highlighter", label: "Highlighter", icon: Highlighter },
  { id: "eraser", label: "Eraser", icon: Eraser },
  { id: "text", label: "Text", icon: Type },
];
const SHAPE_TOOLS: { id: Tool; label: string; icon: typeof PenLine }[] = [
  { id: "line", label: "Line", icon: Minus },
  { id: "arrow", label: "Arrow", icon: MoveUpRight },
  { id: "rectangle", label: "Rectangle", icon: Square },
  { id: "ellipse", label: "Circle / ellipse", icon: Circle },
  { id: "triangle", label: "Triangle", icon: Triangle },
];
const BACKGROUNDS: { id: Background; label: string }[] = [
  { id: "plain", label: "Plain" },
  { id: "grid", label: "Grid" },
  { id: "ruled", label: "Ruled" },
  { id: "dotted", label: "Dotted" },
];

const TOUR = [
  { target: "studio-rail", title: "Modes", text: "Switch between the whiteboard, lessons, quiz, presentation and other demos here." },
  { target: "studio-stage", title: "Canvas", text: "This is your teaching stage. Draw with mouse, finger or stylus." },
  { target: "studio-panel", title: "Options", text: "Tool settings, lesson details and activity information appear here." },
  { target: "studio-reset", title: "Reset", text: "Start fresh any time. Everything is sample data and stays in this tab." },
];

export function StudioApp() {
  const shellRef = useRef<HTMLDivElement>(null);
  const [started, setStarted] = useState(false);
  const [mode, setMode] = useState<Mode>("whiteboard");

  // Whiteboard
  const board = useBoard();
  const [tool, setTool] = useState<Tool>("pen");
  const [color, setColor] = useState(COLORS[0].value);
  const [size, setSize] = useState(6);
  const [background, setBackground] = useState<Background>("plain");
  const [underlay, setUnderlay] = useState<{ lessonId: string; slide: number } | null>(null);

  // Lessons / quiz / presentation
  const [lessonId, setLessonId] = useState<string | null>(null);
  const [lessonSlide, setLessonSlide] = useState(0);
  const [quiz, setQuiz] = useState<QuizState>(emptyQuiz);
  const [deckId, setDeckId] = useState(presentationDeckIds[0]);
  const [slide, setSlide] = useState(0);
  const [annotate, setAnnotate] = useState(false);
  const presBoard = useBoard();

  // Share / tools
  const [share, setShare] = useState<ShareState>("disconnected");
  const [device, setDevice] = useState<string | null>(null);
  const [spot, setSpot] = useState<Spot>({ on: false, x: 50, y: 45, r: 140 });
  const [curtain, setCurtain] = useState<Curtain>({ on: false, cover: 100 });
  const [toolDemo, setToolDemo] = useState<ToolDemo | null>(null);

  // Shell
  const [drawer, setDrawer] = useState(false);
  const [tour, setTour] = useState<number | null>(null);
  const [isFull, setIsFull] = useState(false);
  const [status, setStatus] = useState("");

  const say = useCallback((m: string) => {
    setStatus(m);
    window.setTimeout(() => setStatus((s) => (s === m ? "" : s)), 3500);
  }, []);

  const begin = (m: Mode) => {
    setStarted(true);
    setMode(m);
    window.scrollTo({ top: 0 });
    let seen = false;
    try {
      seen = sessionStorage.getItem("nexio-studio-tour") === "1";
    } catch {
      /* ignore */
    }
    if (!seen) setTour(0);
  };

  const endTour = () => {
    setTour(null);
    try {
      sessionStorage.setItem("nexio-studio-tour", "1");
    } catch {
      /* ignore */
    }
  };

  const resetDemo = () => {
    board.reset();
    presBoard.reset();
    setTool("pen");
    setColor(COLORS[0].value);
    setSize(6);
    setBackground("plain");
    setUnderlay(null);
    setLessonId(null);
    setLessonSlide(0);
    setQuiz(emptyQuiz);
    setSlide(0);
    setAnnotate(false);
    setShare("disconnected");
    setDevice(null);
    setSpot((s) => ({ ...s, on: false }));
    setCurtain({ on: false, cover: 100 });
    setToolDemo(null);
    setMode("whiteboard");
    say("Demo reset. All sample content has been cleared.");
  };

  // Fullscreen (graceful fallback where the API is unavailable, e.g. iPhone Safari).
  const toggleFull = async () => {
    const el = shellRef.current as (HTMLDivElement & { webkitRequestFullscreen?: () => Promise<void> }) | null;
    if (!el) return;
    try {
      if (document.fullscreenElement) await document.exitFullscreen();
      else if (el.requestFullscreen) await el.requestFullscreen();
      else if (el.webkitRequestFullscreen) await el.webkitRequestFullscreen();
      else say("Fullscreen isn’t available in this browser — the studio still works in the page.");
    } catch {
      say("Fullscreen isn’t available here — the studio still works in the page.");
    }
  };
  // Deep link: /classroom-studio?mode=quiz opens straight into a mode (tour skipped).
  useEffect(() => {
    const m = new URLSearchParams(window.location.search).get("mode") as Mode | null;
    if (m && MODES.some((x) => x.id === m)) {
      setStarted(true);
      setMode(m);
    }
  }, []);

  // Drawer/bottom sheet: move focus in when it opens; return it to the Options button when it closes.
  const drawerWasOpen = useRef(false);
  useEffect(() => {
    if (drawer) shellRef.current?.querySelector<HTMLElement>(".studio-panel-close")?.focus();
    else if (drawerWasOpen.current) shellRef.current?.querySelector<HTMLElement>(".studio-options-btn")?.focus();
    drawerWasOpen.current = drawer;
  }, [drawer]);

  useEffect(() => {
    const on = () => setIsFull(Boolean(document.fullscreenElement));
    document.addEventListener("fullscreenchange", on);
    return () => document.removeEventListener("fullscreenchange", on);
  }, []);

  // Keyboard: undo/redo, slide navigation, Escape closes drawer/tour.
  useEffect(() => {
    if (!started) return;
    const onKey = (e: KeyboardEvent) => {
      const t = e.target instanceof Element ? e.target : document.body;
      const typing = t.closest("input, textarea, select, [contenteditable]");
      if (e.key === "Escape") {
        if (tour !== null) endTour();
        else if (drawer) setDrawer(false);
        return;
      }
      if (typing) return;
      const active = mode === "presentation" && annotate ? presBoard : board;
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "z") {
        e.preventDefault();
        if (e.shiftKey) active.redo();
        else active.undo();
      } else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "y") {
        e.preventDefault();
        active.redo();
      } else if (mode === "presentation" && !t.closest("[role=slider], [role=application]")) {
        if (e.key === "ArrowRight" || e.key === "PageDown") goSlide(slide + 1);
        if (e.key === "ArrowLeft" || e.key === "PageUp") goSlide(slide - 1);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  const deck = lessons.find((l) => l.id === deckId)!;
  const goSlide = (i: number) => {
    const n = Math.max(0, Math.min(deck.slides.length - 1, i));
    if (n === slide) return;
    setSlide(n);
    if (presBoard.items.length) {
      presBoard.reset();
      say("Annotations cleared for the new slide.");
    }
  };

  const lesson = lessons.find((l) => l.id === lessonId) ?? null;
  const underlayLesson = underlay ? lessons.find((l) => l.id === underlay.lessonId) : null;
  const activeBoard = mode === "presentation" ? presBoard : board;

  const download = () => {
    const url = exportPng(board.items, background);
    const a = document.createElement("a");
    a.href = url;
    a.download = "nexio-classroom-studio-board.png";
    a.click();
    say("Board saved as a PNG image to your device.");
  };

  /* -------------------------------------------------------------- intro */
  if (!started) {
    return (
      <div className="studio-intro">
        <div className="studio-intro-card">
          <p className="studio-badge-pill">Interactive website demo — sample data</p>
          <h1>Welcome to NEXIO Classroom Studio</h1>
          <p className="studio-intro-sub">Explore a sample interactive classroom.</p>
          <div className="studio-intro-actions">
            <button type="button" className="btn btn-lg" onClick={() => begin("whiteboard")}>
              <PenLine size={18} aria-hidden="true" /> <span>Start with Whiteboard</span>
            </button>
            <button type="button" className="btn btn-lg btn-secondary" onClick={() => begin("lessons")}>
              <BookOpen size={18} aria-hidden="true" /> <span>Explore a Lesson</span>
            </button>
            <button type="button" className="btn btn-lg btn-secondary" onClick={() => begin("quiz")}>
              <ListChecks size={18} aria-hidden="true" /> <span>Try a Quiz</span>
            </button>
          </div>
          <p className="studio-intro-note">
            This is a website demonstration using sample content. It is not connected to a physical display, live AI, casting or any
            classroom system. No sign-up, nothing is uploaded.
          </p>
        </div>
      </div>
    );
  }

  /* ------------------------------------------------------- tool palette */
  const palette = (b: typeof board, compact = false) => (
    <div className={`st-palette ${compact ? "compact" : ""}`}>
      <div className="st-group" role="group" aria-label="Drawing tools">
        {DRAW_TOOLS.map((t) => (
          <button key={t.id} type="button" className="st-tool" aria-pressed={tool === t.id} onClick={() => setTool(t.id)} title={t.label}>
            <t.icon size={20} aria-hidden="true" />
            <span className={compact ? "sr-only" : ""}>{t.label}</span>
          </button>
        ))}
      </div>
      {!compact && (
        <div className="st-group" role="group" aria-label="Shapes">
          {SHAPE_TOOLS.map((t) => (
            <button key={t.id} type="button" className="st-tool" aria-pressed={tool === t.id} onClick={() => setTool(t.id)} title={t.label}>
              <t.icon size={20} aria-hidden="true" />
              <span>{t.label}</span>
            </button>
          ))}
        </div>
      )}
      <div className="st-group st-swatches" role="radiogroup" aria-label="Pen colour">
        {COLORS.map((c) => (
          <button
            key={c.value}
            type="button"
            role="radio"
            aria-checked={color === c.value}
            aria-label={c.name}
            title={c.name}
            className="st-swatch"
            style={{ background: c.value }}
            onClick={() => {
              setColor(c.value);
              if (tool === "eraser") setTool("pen");
            }}
          />
        ))}
      </div>
      {!compact && (
        <>
          <label className="st-range">
            <span>
              Thickness: {size}px
              <span className="st-size-preview" aria-hidden="true" style={{ width: Math.max(4, size), height: Math.max(4, size), background: color }} />
            </span>
            <input type="range" min={2} max={24} value={size} onChange={(e) => setSize(Number(e.target.value))} />
          </label>
          {b === board && (
            <div className="st-group" role="radiogroup" aria-label="Board background">
              {BACKGROUNDS.map((bg) => (
                <button key={bg.id} type="button" role="radio" aria-checked={background === bg.id} className="st-chip" onClick={() => setBackground(bg.id)}>
                  {bg.label}
                </button>
              ))}
            </div>
          )}
        </>
      )}
    </div>
  );

  const historyBar = (b: typeof board) => (
    <div className="st-history" role="group" aria-label="Board actions">
      <button type="button" className="st-icon-btn" onClick={b.undo} disabled={!b.canUndo} aria-label="Undo" title="Undo (Ctrl+Z)">
        <Undo2 size={20} aria-hidden="true" />
      </button>
      <button type="button" className="st-icon-btn" onClick={b.redo} disabled={!b.canRedo} aria-label="Redo" title="Redo (Ctrl+Y)">
        <Redo2 size={20} aria-hidden="true" />
      </button>
      <button
        type="button"
        className="st-icon-btn opt-wide"
        onClick={() => {
          if (!b.items.length) return;
          b.clear();
          say("Board cleared. Press Undo to bring it back.");
        }}
        disabled={!b.items.length}
        aria-label="Clear board"
        title="Clear board (undoable)"
      >
        <Trash2 size={20} aria-hidden="true" />
      </button>
      {b === board && (
        <button type="button" className="st-icon-btn opt-wide" onClick={download} aria-label="Download board as PNG" title="Download as PNG">
          <Download size={20} aria-hidden="true" />
        </button>
      )}
    </div>
  );

  /* ------------------------------------------------------------- stage */
  let stage: React.ReactNode = null;
  let panel: React.ReactNode = null;
  let bottom: React.ReactNode = null;

  if (mode === "whiteboard") {
    stage = (
      <div className="st-board-col">
        <div className="st-board-wrap">
          <Whiteboard
            board={board}
            tool={tool}
            color={color}
            size={size}
            background={background}
            underlay={underlayLesson ? <SlideView lesson={underlayLesson} index={underlay!.slide} large /> : undefined}
          />
        </div>
        <div className="st-phone-tray phone-only">
          <div className="st-group st-swatches" role="radiogroup" aria-label="Pen colour">
            {COLORS.map((c) => (
              <button
                key={c.value}
                type="button"
                role="radio"
                aria-checked={color === c.value}
                aria-label={c.name}
                className="st-swatch"
                style={{ background: c.value }}
                onClick={() => {
                  setColor(c.value);
                  if (tool === "eraser") setTool("pen");
                }}
              />
            ))}
          </div>
          <label className="st-range">
            <span>Thickness: {size}px</span>
            <input type="range" min={2} max={24} value={size} onChange={(e) => setSize(Number(e.target.value))} />
          </label>
          <p className="st-muted small">More tools (shapes, backgrounds, clear, download) are under Options. Turn your phone sideways for a larger board.</p>
        </div>
      </div>
    );
    panel = (
      <>
        <h2 className="st-panel-title">Whiteboard tools</h2>
        {palette(board)}
        {underlayLesson && (
          <div className="st-underlay-note">
            <p>
              Annotating: <strong>{underlayLesson.topic}</strong>, slide {underlay!.slide + 1}
            </p>
            <button type="button" className="st-btn" onClick={() => setUnderlay(null)}>
              Remove lesson background
            </button>
          </div>
        )}
        <div className="phone-only">
          <h3 className="st-h3">Board actions</h3>
          {historyBar(board)}
        </div>
        <p className="st-muted small">Board content stays in this browser tab only and is cleared when you leave or reset.</p>
      </>
    );
    bottom = (
      <>
        {palette(board, true)}
        {historyBar(board)}
      </>
    );
  } else if (mode === "lessons") {
    stage = lesson ? (
      <LessonViewer
        lesson={lesson}
        index={lessonSlide}
        setIndex={setLessonSlide}
        onBack={() => setLessonId(null)}
        onAnnotate={() => {
          setUnderlay({ lessonId: lesson.id, slide: lessonSlide });
          setMode("whiteboard");
          say("Lesson slide placed behind the whiteboard — draw on top.");
        }}
        onQuiz={
          lesson.quizId
            ? () => {
                setQuiz({ ...emptyQuiz, quizId: lesson.quizId!, answers: Array(5).fill(null) });
                setMode("quiz");
              }
            : undefined
        }
      />
    ) : (
      <LessonLibrary
        onOpen={(id) => {
          setLessonId(id);
          setLessonSlide(0);
        }}
      />
    );
    panel = lesson ? (
      <>
        <h2 className="st-panel-title">About this lesson</h2>
        <dl className="st-dl">
          <dt>Subject</dt>
          <dd>{lesson.subject}</dd>
          <dt>Level</dt>
          <dd>{lesson.level}</dd>
          <dt>Duration</dt>
          <dd>{lesson.minutes} minutes</dd>
          <dt>Objective</dt>
          <dd>{lesson.objective}</dd>
        </dl>
        <p className="st-muted small">Generic, editable demo data — not official curriculum content.</p>
      </>
    ) : (
      <>
        <h2 className="st-panel-title">Lessons</h2>
        <p className="st-muted">Open a sample lesson to step through its slides, annotate it on the whiteboard or start its quiz.</p>
      </>
    );
  } else if (mode === "quiz") {
    stage = (
      <QuizRunner
        state={quiz}
        setState={setQuiz}
        onBackToLesson={(id) => {
          setLessonId(id);
          setLessonSlide(0);
          setMode("lessons");
        }}
      />
    );
    panel = (
      <>
        <h2 className="st-panel-title">Quiz</h2>
        <p className="st-muted">Choose an answer, check it for instant feedback and an explanation, then move on. Your score appears at the end.</p>
        <p className="st-muted small">Questions are predefined. No AI generation, grading or storage takes place.</p>
      </>
    );
  } else if (mode === "presentation") {
    stage = (
      <div className="st-pres">
        {annotate ? (
          <div className="st-board-wrap">
            <Whiteboard board={presBoard} tool={tool} color={color} size={size} background="plain" transparent underlay={<SlideView lesson={deck} index={slide} large />} label="Slide annotation layer" />
          </div>
        ) : (
          <div className="st-board-wrap">
            <div className="wb">
              <div className="wb-underlay">
                <SlideView lesson={deck} index={slide} large />
              </div>
            </div>
          </div>
        )}
      </div>
    );
    panel = (
      <>
        <h2 className="st-panel-title">Presentation</h2>
        <label className="st-select">
          <span>Sample deck</span>
          <select
            value={deckId}
            onChange={(e) => {
              setDeckId(e.target.value);
              setSlide(0);
              presBoard.reset();
            }}
          >
            {presentationDeckIds.map((id) => (
              <option key={id} value={id}>
                {lessons.find((l) => l.id === id)!.topic}
              </option>
            ))}
          </select>
        </label>
        <button type="button" className="st-btn" aria-pressed={annotate} onClick={() => setAnnotate((a) => !a)}>
          <PenLine size={16} aria-hidden="true" /> {annotate ? "Stop annotating" : "Annotate slide"}
        </button>
        {annotate && palette(presBoard)}
        <p className="st-muted small">Use ← and → keys to change slides. Annotations clear when the slide changes.</p>
      </>
    );
    bottom = (
      <>
        <div className="st-slide-nav">
          <button type="button" className="st-icon-btn" onClick={() => goSlide(slide - 1)} disabled={slide === 0} aria-label="Previous slide">
            <ChevronLeft size={22} aria-hidden="true" />
          </button>
          <span aria-live="polite">
            {slide + 1} / {deck.slides.length}
          </span>
          <button type="button" className="st-icon-btn" onClick={() => goSlide(slide + 1)} disabled={slide === deck.slides.length - 1} aria-label="Next slide">
            <ChevronRight size={22} aria-hidden="true" />
          </button>
        </div>
        {annotate && historyBar(presBoard)}
        <button type="button" className="st-icon-btn" onClick={toggleFull} aria-label={isFull ? "Exit fullscreen" : "Fullscreen"}>
          {isFull ? <Shrink size={20} aria-hidden="true" /> : <Expand size={20} aria-hidden="true" />}
        </button>
      </>
    );
  } else if (mode === "tools") {
    stage = toolDemo ? (
      <ToolDemos demo={toolDemo} />
    ) : (
      <div className="st-board-wrap">
        <Whiteboard board={board} tool={tool} color={color} size={size} background={background} />
      </div>
    );
    const geometry = (shape: "rectangle" | "ellipse" | "triangle" | "line") => {
      const cx = 600 + Math.random() * 400;
      const cy = 380 + Math.random() * 240;
      board.commit([...board.items, { kind: "shape", shape, color, size: Math.max(size, 4), a: { x: cx - 140, y: cy - 110 }, b: { x: cx + 140, y: cy + 110 } }]);
      setToolDemo(null);
      say(`${shape === "ellipse" ? "Circle" : shape[0].toUpperCase() + shape.slice(1)} added to the board. Undo removes it.`);
    };
    panel = (
      <>
        <h2 className="st-panel-title">Classroom tools</h2>
        <div className="st-group st-stack" role="group" aria-label="Focus tools">
          <button type="button" className="st-tool wide" aria-pressed={spot.on} onClick={() => setSpot({ ...spot, on: !spot.on })}>
            <Flashlight size={20} aria-hidden="true" /> <span>Spotlight</span>
          </button>
          {spot.on && (
            <label className="st-range">
              <span>Spotlight size</span>
              <input type="range" min={60} max={300} value={spot.r} onChange={(e) => setSpot({ ...spot, r: Number(e.target.value) })} />
            </label>
          )}
          <button type="button" className="st-tool wide" aria-pressed={curtain.on} onClick={() => setCurtain({ on: !curtain.on, cover: 100 })}>
            <PanelTop size={20} aria-hidden="true" /> <span>Screen curtain</span>
          </button>
        </div>
        <p className="st-muted small">Spotlight and curtain work over any mode — switch modes and they stay on.</p>
        <h3 className="st-h3">Geometry</h3>
        <div className="st-group" role="group" aria-label="Insert a shape on the board">
          <button type="button" className="st-tool" onClick={() => geometry("rectangle")}>
            <Square size={20} aria-hidden="true" /> <span>Square</span>
          </button>
          <button type="button" className="st-tool" onClick={() => geometry("ellipse")}>
            <Circle size={20} aria-hidden="true" /> <span>Circle</span>
          </button>
          <button type="button" className="st-tool" onClick={() => geometry("triangle")}>
            <Triangle size={20} aria-hidden="true" /> <span>Triangle</span>
          </button>
          <button type="button" className="st-tool" onClick={() => geometry("line")}>
            <Shapes size={20} aria-hidden="true" /> <span>Line</span>
          </button>
        </div>
        <h3 className="st-h3">Sample demos</h3>
        <div className="st-group st-stack" role="group" aria-label="Sample tool demos">
          {(
            [
              ["recognition", "Text recognition"],
              ["simulation", "Simulation"],
              ["library", "Image & video search"],
              ["recording", "Recording with notes"],
            ] as [ToolDemo, string][]
          ).map(([id, label]) => (
            <button key={id} type="button" className="st-tool wide" aria-pressed={toolDemo === id} onClick={() => setToolDemo(toolDemo === id ? null : id)}>
              <span>{label}</span>
            </button>
          ))}
          {toolDemo && (
            <button type="button" className="st-btn" onClick={() => setToolDemo(null)}>
              Back to board
            </button>
          )}
        </div>
      </>
    );
  } else if (mode === "ai-demo") {
    stage = <AiDemo />;
    panel = (
      <>
        <h2 className="st-panel-title">About this demo</h2>
        <p className="st-muted">Shows the idea of teaching support with predefined sample responses. No external AI service is called, and prompts are never sent or saved.</p>
      </>
    );
  } else if (mode === "share-demo") {
    stage = <ShareDemo state={share} setState={setShare} device={device} setDevice={setDevice} />;
    panel = (
      <>
        <h2 className="st-panel-title">How it works</h2>
        <ol className="st-steps">
          <li>Pick a sample device and press Connect.</li>
          <li>Press Start sharing to see mirrored sample content.</li>
          <li>Stop sharing or Disconnect to reset.</li>
        </ol>
        <p className="st-muted small">On a real interactive panel, wireless sharing is set up on site and uses the panel’s own casting features.</p>
      </>
    );
  }

  const step = tour !== null ? TOUR[tour] : null;

  return (
    <div className={`studio mode-${mode} ${drawer ? "drawer-open" : ""}`} ref={shellRef} data-tour={step?.target}>
      <header className="studio-top">
        <div className="studio-brand">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={`${BASE}/assets/brand/nexio-logo.svg`} alt="NEXIO R&D Tech" width={84} height={36} />
          <h1 className="studio-name">Classroom Studio</h1>
        </div>
        <p className="studio-badge-pill">Interactive website demo — sample data</p>
        <div className="studio-top-actions">
          <button type="button" className="st-icon-btn" onClick={() => setTour(0)} aria-label="Replay the tour" title="Replay tour">
            <HelpCircle size={20} aria-hidden="true" />
          </button>
          <button type="button" className="st-icon-btn hide-sm" onClick={toggleFull} aria-label={isFull ? "Exit fullscreen" : "Fullscreen"} title="Fullscreen">
            {isFull ? <Shrink size={20} aria-hidden="true" /> : <Expand size={20} aria-hidden="true" />}
          </button>
          <button type="button" id="studio-reset" className="st-btn" onClick={resetDemo}>
            <RotateCcw size={16} aria-hidden="true" /> <span className="hide-xs">Reset demo</span>
          </button>
          <Link href="/classroom-solutions" className="st-btn">
            <LogOut size={16} aria-hidden="true" /> <span className="hide-xs">Exit</span>
            <span className="sr-only"> Classroom Studio</span>
          </Link>
        </div>
      </header>

      <nav id="studio-rail" className="studio-rail" aria-label="Studio modes">
        {MODES.map((m) => (
          <button
            key={m.id}
            type="button"
            className="studio-mode"
            aria-current={mode === m.id ? "page" : undefined}
            onClick={() => {
              setMode(m.id);
              setDrawer(false);
            }}
          >
            <m.icon size={20} aria-hidden="true" />
            <span>{m.label}</span>
          </button>
        ))}
      </nav>

      <div id="studio-stage" className="studio-stage" role="region" aria-label={`${MODES.find((m) => m.id === mode)!.label} stage`}>
        {stage}
        <SpotlightOverlay spot={spot} setSpot={setSpot} />
        <CurtainOverlay curtain={curtain} setCurtain={setCurtain} />
      </div>

      <aside id="studio-panel" className="studio-panel" aria-label="Options">
        <button type="button" className="st-icon-btn studio-panel-close" onClick={() => setDrawer(false)} aria-label="Close options">
          <X size={20} aria-hidden="true" />
        </button>
        {panel}
      </aside>

      <div className="studio-bottom">
        {bottom}
        <button type="button" className="st-btn studio-options-btn" aria-expanded={drawer} aria-controls="studio-panel" onClick={() => setDrawer((d) => !d)}>
          <SlidersHorizontal size={16} aria-hidden="true" /> <span className="opt-label">Options</span>
        </button>
      </div>

      <p className="sr-only" role="status" aria-live="polite">
        {status}
      </p>
      {status && (
        <div className="studio-toast" aria-hidden="true">
          {status}
          {status.startsWith("Board cleared") && (
            <button type="button" className="st-link" onClick={() => activeBoard.undo()}>
              Undo
            </button>
          )}
        </div>
      )}

      {step && (
        <div className="studio-tour" role="dialog" aria-label={`Tour step ${tour! + 1} of ${TOUR.length}: ${step.title}`}>
          <p className="st-tag">
            Tour {tour! + 1}/{TOUR.length}
          </p>
          <h2>{step.title}</h2>
          <p>{step.text}</p>
          <div className="st-actions">
            <button type="button" className="st-btn" onClick={endTour}>
              Skip
            </button>
            <button type="button" className="st-btn st-btn-primary" autoFocus onClick={() => (tour! + 1 < TOUR.length ? setTour(tour! + 1) : endTour())}>
              {tour! + 1 < TOUR.length ? "Next" : "Done"} <ArrowRight size={16} aria-hidden="true" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
