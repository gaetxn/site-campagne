"use client";

import { useEffect, useRef } from "react";

const GAME_W = 360;
const GAME_H = 540;
const PLAYER_SIZE = 44;
const PLAYER_Y = GAME_H - 46;
const PLAYER_SPEED = 320; // px/s, clavier
const INK = "#121016";
const INK_RAISED = "#1c1a22";
const BRASS = "#d4b06c";
const PAPER = "#ece6d8";

type FallingObject = { x: number; y: number; size: number; speed: number };

export function DodgeGame({
  onGameOver,
}: {
  onGameOver: (score: number) => void;
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = GAME_W * dpr;
    canvas.height = GAME_H * dpr;
    canvas.style.width = `${GAME_W}px`;
    canvas.style.height = `${GAME_H}px`;
    ctx.scale(dpr, dpr);

    const playerImg = new Image();
    playerImg.src = "/logo.png";
    const targetImg = new Image();
    targetImg.src = "/cible.jpg";

    const stars = Array.from({ length: 28 }, () => ({
      x: Math.random() * GAME_W,
      y: Math.random() * GAME_H,
      r: Math.random() * 1.6 + 0.4,
    }));

    let playerX = GAME_W / 2;
    let pointerTargetX: number | null = null;
    const keys = new Set<string>();

    let objects: FallingObject[] = [];
    let spawnTimer = 0;
    let elapsed = 0;
    let score = 0;
    let gameOver = false;
    let rafId = 0;
    let lastTime = performance.now();

    function handleKeyDown(e: KeyboardEvent) {
      keys.add(e.code);
    }
    function handleKeyUp(e: KeyboardEvent) {
      keys.delete(e.code);
    }
    function pointerToGameX(clientX: number) {
      const rect = canvas!.getBoundingClientRect();
      const ratio = GAME_W / rect.width;
      return (clientX - rect.left) * ratio;
    }
    function handlePointerDown(e: PointerEvent) {
      pointerTargetX = pointerToGameX(e.clientX);
    }
    function handlePointerMove(e: PointerEvent) {
      if (e.pressure === 0 && e.pointerType === "mouse") return;
      pointerTargetX = pointerToGameX(e.clientX);
    }

    window.addEventListener("keydown", handleKeyDown);
    window.addEventListener("keyup", handleKeyUp);
    canvas.addEventListener("pointerdown", handlePointerDown);
    canvas.addEventListener("pointermove", handlePointerMove);

    function drawCircularImage(img: HTMLImageElement, x: number, y: number, size: number) {
      if (!img.complete || img.naturalWidth === 0) return;
      ctx!.save();
      ctx!.beginPath();
      ctx!.arc(x, y, size / 2, 0, Math.PI * 2);
      ctx!.clip();
      ctx!.drawImage(img, x - size / 2, y - size / 2, size, size);
      ctx!.restore();
    }

    function loop(now: number) {
      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;
      if (gameOver) return;
      elapsed += dt;
      score += dt * 10;

      // Déplacement joueur
      if (pointerTargetX !== null) {
        const diff = pointerTargetX - playerX;
        const maxStep = PLAYER_SPEED * 1.6 * dt;
        playerX += Math.max(-maxStep, Math.min(maxStep, diff));
      } else {
        if (keys.has("ArrowLeft") || keys.has("KeyA")) playerX -= PLAYER_SPEED * dt;
        if (keys.has("ArrowRight") || keys.has("KeyD")) playerX += PLAYER_SPEED * dt;
      }
      playerX = Math.max(PLAYER_SIZE / 2, Math.min(GAME_W - PLAYER_SIZE / 2, playerX));

      // Spawn des cibles
      spawnTimer -= dt * 1000;
      const spawnInterval = Math.max(320, 850 - elapsed * 15);
      if (spawnTimer <= 0) {
        spawnTimer = spawnInterval;
        const size = 28 + Math.random() * 36;
        objects.push({
          x: size / 2 + Math.random() * (GAME_W - size),
          y: -size,
          size,
          speed: 90 + Math.random() * 60 + elapsed * 3,
        });
      }

      // Mise à jour + collision
      for (const obj of objects) {
        obj.y += obj.speed * dt;
        const dx = obj.x - playerX;
        const dy = obj.y - PLAYER_Y;
        const dist = Math.sqrt(dx * dx + dy * dy);
        if (dist < obj.size * 0.4 + PLAYER_SIZE * 0.32) {
          gameOver = true;
        }
      }
      objects = objects.filter((o) => o.y - o.size / 2 < GAME_H + 10);

      // Rendu
      ctx!.clearRect(0, 0, GAME_W, GAME_H);
      const bg = ctx!.createLinearGradient(0, 0, 0, GAME_H);
      bg.addColorStop(0, INK_RAISED);
      bg.addColorStop(1, INK);
      ctx!.fillStyle = bg;
      ctx!.fillRect(0, 0, GAME_W, GAME_H);

      ctx!.fillStyle = "rgba(236,230,216,0.5)";
      for (const s of stars) {
        ctx!.beginPath();
        ctx!.arc(s.x, s.y, s.r, 0, Math.PI * 2);
        ctx!.fill();
      }

      for (const obj of objects) drawCircularImage(targetImg, obj.x, obj.y, obj.size);
      drawCircularImage(playerImg, playerX, PLAYER_Y, PLAYER_SIZE);

      ctx!.fillStyle = PAPER;
      ctx!.font = "600 20px system-ui, sans-serif";
      ctx!.textAlign = "left";
      ctx!.fillText(`Score : ${Math.floor(score)}`, 14, 30);

      if (gameOver) {
        ctx!.fillStyle = "rgba(18,16,22,0.72)";
        ctx!.fillRect(0, 0, GAME_W, GAME_H);
        ctx!.fillStyle = BRASS;
        ctx!.textAlign = "center";
        ctx!.font = "700 26px system-ui, sans-serif";
        ctx!.fillText("Touché !", GAME_W / 2, GAME_H / 2);
        window.removeEventListener("keydown", handleKeyDown);
        window.removeEventListener("keyup", handleKeyUp);
        canvas!.removeEventListener("pointerdown", handlePointerDown);
        canvas!.removeEventListener("pointermove", handlePointerMove);
        window.setTimeout(() => onGameOver(Math.floor(score)), 500);
        return;
      }

      rafId = requestAnimationFrame(loop);
    }

    rafId = requestAnimationFrame(loop);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("keydown", handleKeyDown);
      window.removeEventListener("keyup", handleKeyUp);
      canvas.removeEventListener("pointerdown", handlePointerDown);
      canvas.removeEventListener("pointermove", handlePointerMove);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div className="flex flex-col items-center gap-3">
      <canvas
        ref={canvasRef}
        className="max-w-full touch-none rounded-sm border border-ink-border"
      />
      <p className="text-sm text-fog">
        ← → ou A / D au clavier, ou glisse le doigt sur l&apos;écran.
      </p>
    </div>
  );
}
