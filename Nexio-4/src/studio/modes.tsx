"use client";

/** Lesson, quiz, presentation, AI-demo and share-demo views for the Classroom Studio. */
import { useEffect, useRef, useState, type FormEvent } from "react";
import {
  ArrowLeft, ArrowRight, BookOpen, Check, CheckCircle2, ChevronLeft, ChevronRight, Clock, Laptop, ListChecks, Monitor,
  PenLine, RotateCcw, Send, Smartphone, Sparkles, Tablet, X, XCircle,
} from "lucide-react";
import { aiFallback, aiPrompts, contentPreviews, lessons, quizzes, type Lesson, type Quiz } from "./data";
import { Diagram } from "./Diagrams";

/* ----------------------------------------------------------------- lessons */

export function LessonLibrary({ onOpen }: { onOpen: (id: string) => void }) {
  return (
    <div className="st-scroll">
      <h2 className="st-h2">Lesson library</h2>
      <p className="st-muted">Original sample lessons for this demo — not official curriculum material.</p>
      <ul className="st-lessons">
        {lessons.map((l) => (
          <li key={l.id} className="st-lesson-card">
            <Diagram id={l.slides.find((s) => s.diagram)?.diagram ?? "shapes"} />
            <div>
              <p className="st-tag">{l.subject}</p>
              <h3>{l.topic}</h3>
              <p className="st-meta">
                <span>{l.level}</span>
                <span>
                  <Clock size={14} aria-hidden="true" /> {l.minutes} min
                </span>
              </p>
              <button type="button" className="st-btn st-btn-primary" onClick={() => onOpen(l.id)}>
                <BookOpen size={16} aria-hidden="true" /> Open lesson<span className="sr-only">: {l.topic}</span>
              </button>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}

export function SlideView({ lesson, index, large = false }: { lesson: Lesson; index: number; large?: boolean }) {
  const s = lesson.slides[index];
  return (
    <article className={`st-slide ${large ? "large" : ""}`} aria-roledescription="slide" aria-label={`Slide ${index + 1} of ${lesson.slides.length}: ${s.title}`}>
      <div className="st-slide-copy">
        <p className="st-tag">
          {lesson.subject} · {lesson.topic}
        </p>
        <h3>{s.title}</h3>
        <ul>
          {s.points.map((p) => (
            <li key={p}>{p}</li>
          ))}
        </ul>
      </div>
      {s.diagram && <Diagram id={s.diagram} className="st-slide-diagram" />}
    </article>
  );
}

export function LessonViewer({
  lesson,
  index,
  setIndex,
  onBack,
  onAnnotate,
  onQuiz,
}: {
  lesson: Lesson;
  index: number;
  setIndex: (i: number) => void;
  onBack: () => void;
  onAnnotate: () => void;
  onQuiz?: () => void;
}) {
  return (
    <div className="st-scroll">
      <button type="button" className="st-link" onClick={onBack}>
        <ArrowLeft size={16} aria-hidden="true" /> Back to lesson library
      </button>
      <h2 className="st-h2">{lesson.topic}</h2>
      <p className="st-muted">
        <strong>Learning objective:</strong> {lesson.objective}
      </p>
      <SlideView lesson={lesson} index={index} />
      <div className="st-slide-nav">
        <button type="button" className="st-btn" onClick={() => setIndex(index - 1)} disabled={index === 0}>
          <ChevronLeft size={18} aria-hidden="true" /> Previous
        </button>
        <span aria-live="polite">
          Slide {index + 1} of {lesson.slides.length}
        </span>
        <button type="button" className="st-btn" onClick={() => setIndex(index + 1)} disabled={index === lesson.slides.length - 1}>
          Next <ChevronRight size={18} aria-hidden="true" />
        </button>
      </div>
      <div className="st-actions">
        <button type="button" className="st-btn st-btn-primary" onClick={onAnnotate}>
          <PenLine size={16} aria-hidden="true" /> Annotate on Whiteboard
        </button>
        {onQuiz && (
          <button type="button" className="st-btn" onClick={onQuiz}>
            <ListChecks size={16} aria-hidden="true" /> Start a Quiz
          </button>
        )}
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------- quiz */

export type QuizState = { quizId: string | null; index: number; selected: number | null; checked: boolean; answers: (number | null)[]; complete: boolean };
export const emptyQuiz: QuizState = { quizId: null, index: 0, selected: null, checked: false, answers: [], complete: false };

export function QuizRunner({ state, setState, onBackToLesson }: { state: QuizState; setState: (s: QuizState) => void; onBackToLesson: (lessonId: string) => void }) {
  const [warn, setWarn] = useState("");
  const feedbackRef = useRef<HTMLDivElement>(null);
  const quiz = quizzes.find((q) => q.id === state.quizId);

  if (!quiz) {
    return (
      <div className="st-scroll">
        <h2 className="st-h2">Quiz library</h2>
        <p className="st-muted">Predefined sample quizzes — answers and explanations are written in advance.</p>
        <ul className="st-quiz-list">
          {quizzes.map((q) => (
            <li key={q.id}>
              <div>
                <h3>{q.title}</h3>
                <p className="st-muted">{q.questions.length} multiple-choice questions</p>
              </div>
              <button type="button" className="st-btn st-btn-primary" onClick={() => setState({ ...emptyQuiz, quizId: q.id, answers: q.questions.map(() => null) })}>
                Start quiz<span className="sr-only">: {q.title}</span>
              </button>
            </li>
          ))}
        </ul>
      </div>
    );
  }

  const total = quiz.questions.length;
  if (state.complete) return <QuizResult quiz={quiz} state={state} setState={setState} onBackToLesson={onBackToLesson} />;

  const q = quiz.questions[state.index];
  const correct = state.checked && state.selected === q.answer;

  const check = () => {
    if (state.selected === null) {
      setWarn("Choose an answer before checking.");
      return;
    }
    setWarn("");
    const answers = [...state.answers];
    answers[state.index] = state.selected;
    setState({ ...state, checked: true, answers });
    requestAnimationFrame(() => feedbackRef.current?.focus());
  };
  const next = () => {
    if (state.index + 1 >= total) setState({ ...state, complete: true });
    else setState({ ...state, index: state.index + 1, selected: null, checked: false });
  };

  return (
    <div className="st-scroll">
      <div className="st-quiz-head">
        <h2 className="st-h2">{quiz.title} quiz</h2>
        <p className="st-progress-label">
          Question {state.index + 1} of {total}
        </p>
        <div className="st-progress" role="progressbar" aria-valuemin={0} aria-valuemax={total} aria-valuenow={state.index + (state.checked ? 1 : 0)} aria-label="Quiz progress">
          <span style={{ width: `${((state.index + (state.checked ? 1 : 0)) / total) * 100}%` }} />
        </div>
      </div>
      <fieldset className="st-question">
        <legend>{q.q}</legend>
        {q.options.map((o, i) => {
          const isSel = state.selected === i;
          const isAns = state.checked && i === q.answer;
          const isWrong = state.checked && isSel && i !== q.answer;
          return (
            <label key={o} className={`st-option ${isSel ? "selected" : ""} ${isAns ? "correct" : ""} ${isWrong ? "wrong" : ""}`}>
              <input type="radio" name={`q-${state.index}`} checked={isSel} disabled={state.checked} onChange={() => setState({ ...state, selected: i })} />
              <span className="st-option-letter" aria-hidden="true">
                {String.fromCharCode(65 + i)}
              </span>
              <span>{o}</span>
              {isAns && (
                <span className="st-option-flag">
                  <CheckCircle2 size={18} aria-hidden="true" /> Correct answer
                </span>
              )}
              {isWrong && (
                <span className="st-option-flag">
                  <XCircle size={18} aria-hidden="true" /> Your answer
                </span>
              )}
            </label>
          );
        })}
      </fieldset>
      {warn && (
        <p className="st-warn" role="alert">
          {warn}
        </p>
      )}
      {state.checked && (
        <div className={`st-feedback ${correct ? "ok" : "no"}`} tabIndex={-1} ref={feedbackRef} role="status">
          {correct ? <CheckCircle2 size={22} aria-hidden="true" /> : <XCircle size={22} aria-hidden="true" />}
          <div>
            <strong>{correct ? "Correct!" : "Not quite."}</strong> <span>{q.explanation}</span>
          </div>
        </div>
      )}
      <div className="st-actions">
        {!state.checked ? (
          <button type="button" className="st-btn st-btn-primary" onClick={check}>
            <Check size={16} aria-hidden="true" /> Check answer
          </button>
        ) : (
          <button type="button" className="st-btn st-btn-primary" onClick={next}>
            {state.index + 1 >= total ? "See results" : "Next question"} <ArrowRight size={16} aria-hidden="true" />
          </button>
        )}
        <button type="button" className="st-btn" onClick={() => setState(emptyQuiz)}>
          Quiz library
        </button>
      </div>
    </div>
  );
}

function QuizResult({ quiz, state, setState, onBackToLesson }: { quiz: Quiz; state: QuizState; setState: (s: QuizState) => void; onBackToLesson: (id: string) => void }) {
  const score = quiz.questions.reduce((n, q, i) => n + (state.answers[i] === q.answer ? 1 : 0), 0);
  const pct = Math.round((score / quiz.questions.length) * 100);
  const ref = useRef<HTMLHeadingElement>(null);
  useEffect(() => ref.current?.focus(), []);
  return (
    <div className="st-scroll">
      <h2 className="st-h2" tabIndex={-1} ref={ref}>
        Quiz complete
      </h2>
      <div className="st-score">
        <span className="st-score-big">
          {score}/{quiz.questions.length}
        </span>
        <span>{pct}% correct</span>
        <p>{pct === 100 ? "Excellent — full marks!" : pct >= 60 ? "Good work — review the questions you missed." : "Keep practising — revisit the lesson and try again."}</p>
      </div>
      <ol className="st-summary">
        {quiz.questions.map((q, i) => {
          const ok = state.answers[i] === q.answer;
          return (
            <li key={q.q} className={ok ? "ok" : "no"}>
              {ok ? <CheckCircle2 size={18} aria-hidden="true" /> : <XCircle size={18} aria-hidden="true" />}
              <span>
                <strong>{ok ? "Correct" : "Incorrect"}:</strong> {q.q} <em>— {q.options[q.answer]}</em>
              </span>
            </li>
          );
        })}
      </ol>
      <p className="st-muted">Sample results stay in this browser tab only — nothing is saved or graded.</p>
      <div className="st-actions">
        <button type="button" className="st-btn st-btn-primary" onClick={() => setState({ ...emptyQuiz, quizId: quiz.id, answers: quiz.questions.map(() => null) })}>
          <RotateCcw size={16} aria-hidden="true" /> Try again
        </button>
        <button type="button" className="st-btn" onClick={() => onBackToLesson(quiz.lessonId)}>
          <BookOpen size={16} aria-hidden="true" /> Back to lesson
        </button>
      </div>
    </div>
  );
}

/* ----------------------------------------------------------------- AI demo */

type Msg = { from: "you" | "demo"; text: string; sample: boolean };

export function AiDemo() {
  const [log, setLog] = useState<Msg[]>([]);
  const [input, setInput] = useState("");
  const [preview, setPreview] = useState<(typeof contentPreviews)[number] | null>(null);
  const dialogRef = useRef<HTMLDialogElement>(null);
  const opener = useRef<HTMLButtonElement | null>(null);
  const endRef = useRef<HTMLDivElement>(null);

  const ask = (text: string) => {
    const t = text.trim();
    if (!t) return;
    const match = aiPrompts.find((p) => p.prompt.toLowerCase() === t.toLowerCase()) ?? aiPrompts.find((p) => t.toLowerCase().includes(p.prompt.toLowerCase().split(" ").slice(-2).join(" ")));
    setLog((l) => [...l, { from: "you", text: t, sample: false }, { from: "demo", text: match ? match.response : aiFallback, sample: Boolean(match) }]);
    setInput("");
    requestAnimationFrame(() => endRef.current?.scrollIntoView({ block: "nearest" }));
  };

  useEffect(() => {
    const d = dialogRef.current;
    if (!d) return;
    if (preview && !d.open) d.showModal();
    if (!preview && d.open) d.close();
  }, [preview]);

  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    ask(input);
  };

  return (
    <div className="st-scroll st-ai">
      <h2 className="st-h2">
        <Sparkles size={20} aria-hidden="true" /> Teaching assistant (demo)
      </h2>
      <p className="st-note">This demo uses predefined examples. Live AI services are not connected, and nothing you type leaves this page.</p>
      <div className="st-chips" role="group" aria-label="Suggested prompts">
        {aiPrompts.map((p) => (
          <button key={p.prompt} type="button" className="st-chip" onClick={() => ask(p.prompt)}>
            {p.prompt}
          </button>
        ))}
      </div>
      <div className="st-chat" aria-live="polite">
        {log.length === 0 && <p className="st-muted">Pick a suggested prompt to see a sample response.</p>}
        {log.map((m, i) => (
          <div key={i} className={`st-msg ${m.from}`}>
            {m.from === "demo" && <span className="st-sample-label">{m.sample ? "Sample response" : "Demo notice"}</span>}
            <p>{m.text}</p>
          </div>
        ))}
        <div ref={endRef} />
      </div>
      <form className="st-ask" onSubmit={onSubmit}>
        <label htmlFor="st-ask-input" className="sr-only">
          Type a prompt
        </label>
        <input id="st-ask-input" value={input} onChange={(e) => setInput(e.target.value)} placeholder="Type a prompt (sample answers only)" autoComplete="off" />
        <button type="submit" className="st-btn st-btn-primary" aria-label="Send prompt">
          <Send size={16} aria-hidden="true" />
        </button>
      </form>

      <h3 className="st-h3">Content previews</h3>
      <ul className="st-preview-cards">
        {contentPreviews.map((p) => (
          <li key={p.id}>
            <h4>{p.title}</h4>
            <p>{p.blurb}</p>
            <button
              type="button"
              className="st-btn"
              onClick={(e) => {
                opener.current = e.currentTarget;
                setPreview(p);
              }}
            >
              See example<span className="sr-only">: {p.title}</span>
            </button>
          </li>
        ))}
      </ul>

      <dialog
        ref={dialogRef}
        className="st-dialog"
        aria-labelledby="st-dialog-title"
        onClose={() => {
          setPreview(null);
          opener.current?.focus();
        }}
      >
        {preview && (
          <div>
            <div className="st-dialog-head">
              <h3 id="st-dialog-title">{preview.title}</h3>
              <button type="button" className="st-icon-btn" aria-label="Close preview" onClick={() => setPreview(null)}>
                <X size={18} aria-hidden="true" />
              </button>
            </div>
            <p className="st-sample-label">Sample example — written in advance, not generated</p>
            <ul>
              {preview.body.map((b) => (
                <li key={b}>{b}</li>
              ))}
            </ul>
          </div>
        )}
      </dialog>
    </div>
  );
}

/* -------------------------------------------------------------- share demo */

export type ShareState = "disconnected" | "connecting" | "connected" | "sharing";

const devices = [
  { id: "laptop", name: "Teacher Laptop", icon: Laptop },
  { id: "tablet", name: "Android Tablet", icon: Tablet },
  { id: "phone", name: "Mobile Phone", icon: Smartphone },
] as const;

export function ShareDemo({ state, setState, device, setDevice }: { state: ShareState; setState: (s: ShareState) => void; device: string | null; setDevice: (d: string | null) => void }) {
  const timer = useRef<number | undefined>(undefined);
  useEffect(() => () => window.clearTimeout(timer.current), []);
  const dev = devices.find((d) => d.id === device);

  const connect = (id: string) => {
    setDevice(id);
    setState("connecting");
    timer.current = window.setTimeout(() => setState("connected"), 900);
  };
  const statusText = { disconnected: "Not connected", connecting: "Connecting…", connected: `Connected to ${dev?.name}`, sharing: `Sharing from ${dev?.name}` }[state];

  return (
    <div className="st-scroll">
      <h2 className="st-h2">Wireless sharing (simulated)</h2>
      <p className="st-note">Simulated connection — no real casting, network or screen capture is used. Real wireless sharing is a panel capability configured on site.</p>
      <p className={`st-share-status s-${state}`} role="status">
        <span className="dot" aria-hidden="true" /> {statusText}
      </p>
      <div className="st-share">
        <ul className="st-devices" aria-label="Sample devices">
          {devices.map((d) => {
            const Ico = d.icon;
            const active = device === d.id && state !== "disconnected";
            return (
              <li key={d.id} className={active ? "active" : ""}>
                <Ico size={22} aria-hidden="true" />
                <span>{d.name}</span>
                {!active ? (
                  <button type="button" className="st-btn" disabled={state !== "disconnected"} onClick={() => connect(d.id)}>
                    Connect<span className="sr-only"> {d.name}</span>
                  </button>
                ) : (
                  <span className="st-tag">{state === "connecting" ? "Connecting" : "Connected"}</span>
                )}
              </li>
            );
          })}
        </ul>
        <div className={`st-mirror ${state === "sharing" ? "on" : ""}`}>
          <div className="st-mirror-frame">
            <Monitor size={18} aria-hidden="true" />
            <span>Classroom display</span>
            <span className="st-tag">Simulated</span>
          </div>
          <div className="st-mirror-screen">
            {state === "sharing" ? (
              <div className="st-mirror-content">
                <Diagram id="energy" />
                <p>Sample content mirrored from the {dev?.name}</p>
              </div>
            ) : (
              <p className="st-muted">{state === "connected" ? "Ready — press Start sharing." : "Connect a sample device to begin."}</p>
            )}
          </div>
        </div>
      </div>
      <div className="st-actions">
        {state === "connected" && (
          <button type="button" className="st-btn st-btn-primary" onClick={() => setState("sharing")}>
            Start sharing
          </button>
        )}
        {state === "sharing" && (
          <button type="button" className="st-btn st-btn-primary" onClick={() => setState("connected")}>
            Stop sharing
          </button>
        )}
        {(state === "connected" || state === "sharing" || state === "connecting") && (
          <button
            type="button"
            className="st-btn"
            onClick={() => {
              window.clearTimeout(timer.current);
              setState("disconnected");
              setDevice(null);
            }}
          >
            Disconnect
          </button>
        )}
      </div>
    </div>
  );
}
