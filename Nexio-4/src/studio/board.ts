"use client";

import { useCallback, useState } from "react";

/** Logical board space. Items are stored in these units so resizing never loses content. */
export const BOARD_W = 1600;
export const BOARD_H = 1000;

export type Pt = { x: number; y: number };
export type Tool = "pen" | "highlighter" | "eraser" | "line" | "rectangle" | "ellipse" | "arrow" | "triangle" | "text";
export type Background = "plain" | "grid" | "ruled" | "dotted";

export type Item =
  | { kind: "stroke"; tool: "pen" | "highlighter"; color: string; size: number; points: Pt[] }
  | { kind: "shape"; shape: "line" | "rectangle" | "ellipse" | "arrow" | "triangle"; color: string; size: number; a: Pt; b: Pt }
  | { kind: "text"; color: string; size: number; at: Pt; text: string };

export const COLORS = [
  { name: "Dark teal", value: "#2F5455" },
  { name: "Orange", value: "#F08A00" },
  { name: "Navy", value: "#111C36" },
  { name: "Black", value: "#000000" },
  { name: "Red", value: "#C62828" },
  { name: "Blue", value: "#1E63C6" },
  { name: "Green", value: "#2E7D32" },
];

/** Board state with snapshot undo/redo (session-only; never sent anywhere). */
export function useBoard() {
  const [items, setItems] = useState<Item[]>([]);
  const [undo, setUndo] = useState<Item[][]>([]);
  const [redo, setRedo] = useState<Item[][]>([]);

  const commit = useCallback(
    (next: Item[], before: Item[] = items) => {
      setUndo((u) => [...u.slice(-99), before]);
      setRedo([]);
      setItems(next);
    },
    [items],
  );

  const undoOne = useCallback(() => {
    if (!undo.length) return;
    setUndo(undo.slice(0, -1));
    setRedo([...redo, items]);
    setItems(undo[undo.length - 1]);
  }, [items, undo, redo]);

  const redoOne = useCallback(() => {
    if (!redo.length) return;
    setRedo(redo.slice(0, -1));
    setUndo([...undo, items]);
    setItems(redo[redo.length - 1]);
  }, [items, undo, redo]);

  const clear = useCallback(() => {
    if (items.length) commit([]);
  }, [items, commit]);

  const reset = useCallback(() => {
    setItems([]);
    setUndo([]);
    setRedo([]);
  }, []);

  return { items, setItems, commit, undo: undoOne, redo: redoOne, clear, reset, canUndo: undo.length > 0, canRedo: redo.length > 0 };
}

export type Board = ReturnType<typeof useBoard>;

/* ------------------------------------------------------------------ drawing */

export function drawBackground(ctx: CanvasRenderingContext2D, bg: Background, transparent = false) {
  if (!transparent) {
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, BOARD_W, BOARD_H);
  }
  if (bg === "plain") return;
  ctx.save();
  if (bg === "grid") {
    ctx.strokeStyle = "rgba(47,84,85,0.12)";
    ctx.lineWidth = 1.5;
    for (let x = 0; x <= BOARD_W; x += 50) line(ctx, x, 0, x, BOARD_H);
    for (let y = 0; y <= BOARD_H; y += 50) line(ctx, 0, y, BOARD_W, y);
  } else if (bg === "ruled") {
    ctx.strokeStyle = "rgba(30,99,198,0.18)";
    ctx.lineWidth = 2;
    for (let y = 80; y <= BOARD_H; y += 56) line(ctx, 0, y, BOARD_W, y);
    ctx.strokeStyle = "rgba(198,40,40,0.25)";
    line(ctx, 120, 0, 120, BOARD_H);
  } else if (bg === "dotted") {
    ctx.fillStyle = "rgba(17,28,54,0.22)";
    for (let x = 40; x < BOARD_W; x += 40) for (let y = 40; y < BOARD_H; y += 40) {
      ctx.beginPath();
      ctx.arc(x, y, 2.4, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.restore();
}

function line(ctx: CanvasRenderingContext2D, x1: number, y1: number, x2: number, y2: number) {
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2, y2);
  ctx.stroke();
}

export function drawItem(ctx: CanvasRenderingContext2D, it: Item) {
  ctx.save();
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  if (it.kind === "stroke") {
    ctx.strokeStyle = it.color;
    ctx.globalAlpha = it.tool === "highlighter" ? 0.32 : 1;
    ctx.lineWidth = it.tool === "highlighter" ? Math.min(it.size * 2.6, 64) : it.size;
    const p = it.points;
    ctx.beginPath();
    if (p.length === 1) {
      ctx.arc(p[0].x, p[0].y, ctx.lineWidth / 2, 0, Math.PI * 2);
      ctx.fillStyle = it.color;
      ctx.fill();
    } else {
      // Smooth with quadratic curves through midpoints.
      ctx.moveTo(p[0].x, p[0].y);
      for (let i = 1; i < p.length - 1; i++) {
        const mx = (p[i].x + p[i + 1].x) / 2;
        const my = (p[i].y + p[i + 1].y) / 2;
        ctx.quadraticCurveTo(p[i].x, p[i].y, mx, my);
      }
      const last = p[p.length - 1];
      ctx.lineTo(last.x, last.y);
      ctx.stroke();
    }
  } else if (it.kind === "shape") {
    ctx.strokeStyle = it.color;
    ctx.lineWidth = it.size;
    const { a, b } = it;
    ctx.beginPath();
    if (it.shape === "line" || it.shape === "arrow") {
      ctx.moveTo(a.x, a.y);
      ctx.lineTo(b.x, b.y);
      ctx.stroke();
      if (it.shape === "arrow") {
        const ang = Math.atan2(b.y - a.y, b.x - a.x);
        const head = Math.max(16, it.size * 4);
        ctx.beginPath();
        ctx.moveTo(b.x, b.y);
        ctx.lineTo(b.x - head * Math.cos(ang - 0.45), b.y - head * Math.sin(ang - 0.45));
        ctx.moveTo(b.x, b.y);
        ctx.lineTo(b.x - head * Math.cos(ang + 0.45), b.y - head * Math.sin(ang + 0.45));
        ctx.stroke();
      }
    } else if (it.shape === "rectangle") {
      ctx.strokeRect(Math.min(a.x, b.x), Math.min(a.y, b.y), Math.abs(b.x - a.x), Math.abs(b.y - a.y));
    } else if (it.shape === "ellipse") {
      ctx.ellipse((a.x + b.x) / 2, (a.y + b.y) / 2, Math.abs(b.x - a.x) / 2, Math.abs(b.y - a.y) / 2, 0, 0, Math.PI * 2);
      ctx.stroke();
    } else if (it.shape === "triangle") {
      const top = { x: (a.x + b.x) / 2, y: Math.min(a.y, b.y) };
      const bl = { x: Math.min(a.x, b.x), y: Math.max(a.y, b.y) };
      const br = { x: Math.max(a.x, b.x), y: Math.max(a.y, b.y) };
      ctx.moveTo(top.x, top.y);
      ctx.lineTo(br.x, br.y);
      ctx.lineTo(bl.x, bl.y);
      ctx.closePath();
      ctx.stroke();
    }
  } else {
    ctx.fillStyle = it.color;
    ctx.font = `600 ${it.size}px Inter, system-ui, sans-serif`;
    ctx.textBaseline = "top";
    it.text.split("\n").forEach((ln, i) => ctx.fillText(ln, it.at.x, it.at.y + i * it.size * 1.25));
  }
  ctx.restore();
}

/* ------------------------------------------------------------ hit testing */

function distToSeg(p: Pt, a: Pt, b: Pt) {
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  const len = dx * dx + dy * dy;
  const t = len ? Math.max(0, Math.min(1, ((p.x - a.x) * dx + (p.y - a.y) * dy) / len)) : 0;
  return Math.hypot(p.x - (a.x + t * dx), p.y - (a.y + t * dy));
}

/** Stroke eraser: true if the eraser circle touches the item. */
export function hits(it: Item, p: Pt, r: number): boolean {
  if (it.kind === "stroke") {
    const pad = r + (it.tool === "highlighter" ? it.size * 1.3 : it.size / 2);
    if (it.points.length === 1) return Math.hypot(p.x - it.points[0].x, p.y - it.points[0].y) < pad;
    for (let i = 0; i < it.points.length - 1; i++) if (distToSeg(p, it.points[i], it.points[i + 1]) < pad) return true;
    return false;
  }
  if (it.kind === "text") {
    const w = it.text.length * it.size * 0.55;
    const h = it.text.split("\n").length * it.size * 1.25;
    return p.x > it.at.x - r && p.x < it.at.x + w + r && p.y > it.at.y - r && p.y < it.at.y + h + r;
  }
  const { a, b } = it;
  const pad = r + it.size / 2;
  if (it.shape === "line" || it.shape === "arrow") return distToSeg(p, a, b) < pad;
  const x1 = Math.min(a.x, b.x), x2 = Math.max(a.x, b.x), y1 = Math.min(a.y, b.y), y2 = Math.max(a.y, b.y);
  if (it.shape === "rectangle") {
    return [
      [{ x: x1, y: y1 }, { x: x2, y: y1 }],
      [{ x: x2, y: y1 }, { x: x2, y: y2 }],
      [{ x: x2, y: y2 }, { x: x1, y: y2 }],
      [{ x: x1, y: y2 }, { x: x1, y: y1 }],
    ].some(([s, e]) => distToSeg(p, s, e) < pad);
  }
  if (it.shape === "triangle") {
    const top = { x: (x1 + x2) / 2, y: y1 };
    return [[top, { x: x2, y: y2 }], [{ x: x2, y: y2 }, { x: x1, y: y2 }], [{ x: x1, y: y2 }, top]].some(([s, e]) => distToSeg(p, s, e) < pad);
  }
  // ellipse: compare normalised radius
  const cx = (x1 + x2) / 2, cy = (y1 + y2) / 2, rx = Math.max(1, (x2 - x1) / 2), ry = Math.max(1, (y2 - y1) / 2);
  const d = Math.hypot((p.x - cx) / rx, (p.y - cy) / ry);
  return Math.abs(d - 1) * Math.min(rx, ry) < pad;
}
