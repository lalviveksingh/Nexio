"use client";

import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import { BOARD_H, BOARD_W, drawBackground, drawItem, hits, type Background, type Board, type Item, type Pt, type Tool } from "./board";

/**
 * Canvas drawing surface. Pointer Events cover mouse, finger and stylus; the pointer is
 * captured while drawing so strokes do not break at the edge. `touch-action: none` is set
 * only on this surface, so the rest of the page still scrolls normally.
 */
export function Whiteboard({
  board,
  tool,
  color,
  size,
  background,
  underlay,
  transparent = false,
  label = "Whiteboard drawing area",
}: {
  board: Board;
  tool: Tool;
  color: string;
  size: number;
  background: Background;
  underlay?: ReactNode;
  transparent?: boolean;
  label?: string;
}) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const draft = useRef<Item | null>(null);
  const eraseStart = useRef<Item[] | null>(null);
  const live = useRef<Item[]>(board.items);
  const [text, setText] = useState<{ at: Pt; screen: { x: number; y: number }; value: string } | null>(null);
  const [cursor, setCursor] = useState<{ x: number; y: number } | null>(null);

  live.current = board.items;

  const render = useCallback(() => {
    const c = canvasRef.current;
    if (!c) return;
    const ctx = c.getContext("2d");
    if (!ctx) return;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, c.width, c.height);
    ctx.setTransform(c.width / BOARD_W, 0, 0, c.height / BOARD_H, 0, 0);
    drawBackground(ctx, background, transparent || Boolean(underlay));
    for (const it of live.current) drawItem(ctx, it);
    if (draft.current) drawItem(ctx, draft.current);
  }, [background, transparent, underlay]);

  // Size the backing store to CSS size × devicePixelRatio; content is in board units so it survives resizes.
  useEffect(() => {
    const c = canvasRef.current;
    const wrap = wrapRef.current;
    if (!c || !wrap) return;
    const ro = new ResizeObserver(() => {
      const rect = wrap.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      c.width = Math.max(1, Math.round(rect.width * dpr));
      c.height = Math.max(1, Math.round(rect.height * dpr));
      render();
    });
    ro.observe(wrap);
    return () => ro.disconnect();
  }, [render]);

  useEffect(() => {
    render();
  }, [board.items, render]);

  const toBoard = (e: React.PointerEvent | { clientX: number; clientY: number }): Pt => {
    const rect = canvasRef.current!.getBoundingClientRect();
    return { x: ((e.clientX - rect.left) / rect.width) * BOARD_W, y: ((e.clientY - rect.top) / rect.height) * BOARD_H };
  };
  const eraserR = Math.max(14, size * 2);

  const eraseAt = (p: Pt) => {
    const next = live.current.filter((it) => !hits(it, p, eraserR));
    if (next.length !== live.current.length) {
      live.current = next;
      board.setItems(next);
    }
  };

  const onDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (e.button !== 0 && e.pointerType === "mouse") return;
    e.preventDefault();
    const p = toBoard(e);
    if (tool === "text") {
      const rect = canvasRef.current!.getBoundingClientRect();
      setText({ at: p, screen: { x: e.clientX - rect.left, y: e.clientY - rect.top }, value: "" });
      return;
    }
    e.currentTarget.setPointerCapture(e.pointerId);
    if (tool === "eraser") {
      eraseStart.current = live.current;
      eraseAt(p);
      return;
    }
    if (tool === "pen" || tool === "highlighter") draft.current = { kind: "stroke", tool, color, size, points: [p] };
    else draft.current = { kind: "shape", shape: tool, color, size, a: p, b: p };
    render();
  };

  const onMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const rect = canvasRef.current!.getBoundingClientRect();
    if (tool === "eraser") setCursor({ x: e.clientX - rect.left, y: e.clientY - rect.top });
    if (tool === "eraser" && eraseStart.current) {
      // Use coalesced events for smoother erasing where supported.
      const evts = e.nativeEvent.getCoalescedEvents?.() ?? [e.nativeEvent];
      for (const ev of evts) eraseAt(toBoard(ev));
      return;
    }
    const d = draft.current;
    if (!d) return;
    if (d.kind === "stroke") {
      const evts = e.nativeEvent.getCoalescedEvents?.() ?? [e.nativeEvent];
      for (const ev of evts) {
        const p = toBoard(ev);
        const last = d.points[d.points.length - 1];
        if (Math.hypot(p.x - last.x, p.y - last.y) > 1.5) d.points.push(p);
      }
    } else if (d.kind === "shape") d.b = toBoard(e);
    render();
  };

  const finish = () => {
    if (eraseStart.current) {
      const before = eraseStart.current;
      eraseStart.current = null;
      if (before.length !== live.current.length) board.commit(live.current, before);
      return;
    }
    const d = draft.current;
    draft.current = null;
    if (!d) return;
    if (d.kind === "shape" && Math.hypot(d.b.x - d.a.x, d.b.y - d.a.y) < 6) {
      render();
      return;
    }
    board.commit([...live.current, d]);
  };

  const commitText = () => {
    if (text && text.value.trim()) board.commit([...live.current, { kind: "text", color, size: Math.max(24, size * 4), at: text.at, text: text.value }]);
    setText(null);
  };

  return (
    <div className={`wb ${transparent ? "wb-transparent" : ""}`} ref={wrapRef}>
      {underlay && <div className="wb-underlay">{underlay}</div>}
      <canvas
        ref={canvasRef}
        className={`wb-canvas tool-${tool}`}
        role="img"
        aria-label={`${label}. Current tool: ${tool}. ${board.items.length} item${board.items.length === 1 ? "" : "s"} on the board.`}
        onPointerDown={onDown}
        onPointerMove={onMove}
        onPointerUp={finish}
        onPointerCancel={finish}
        onPointerLeave={() => setCursor(null)}
        onContextMenu={(e) => e.preventDefault()}
      />
      {tool === "eraser" && cursor && (
        <span
          className="wb-eraser"
          aria-hidden="true"
          style={{
            left: cursor.x,
            top: cursor.y,
            width: (eraserR * 2 * (canvasRef.current?.getBoundingClientRect().width ?? BOARD_W)) / BOARD_W,
            height: (eraserR * 2 * (canvasRef.current?.getBoundingClientRect().width ?? BOARD_W)) / BOARD_W,
          }}
        />
      )}
      {text && (
        <div className="wb-text" style={{ left: text.screen.x, top: text.screen.y }}>
          <label className="sr-only" htmlFor="wb-text-input">
            Text to add to the board
          </label>
          <textarea
            id="wb-text-input"
            autoFocus
            rows={2}
            value={text.value}
            placeholder="Type, then press Enter"
            style={{ color }}
            onChange={(e) => setText({ ...text, value: e.target.value })}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey) {
                e.preventDefault();
                commitText();
              } else if (e.key === "Escape") setText(null);
            }}
            onBlur={commitText}
          />
        </div>
      )}
    </div>
  );
}

/** Render a board to a PNG for download (background included). */
export function exportPng(items: Item[], background: Background) {
  const c = document.createElement("canvas");
  c.width = BOARD_W;
  c.height = BOARD_H;
  const ctx = c.getContext("2d")!;
  drawBackground(ctx, background);
  for (const it of items) drawItem(ctx, it);
  return c.toDataURL("image/png");
}
