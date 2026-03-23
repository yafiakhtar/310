"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { ThemeMode } from "@/components/ChaosGameApp";
import { ControlPanel } from "@/components/ControlPanel";
import type { SpeedMode } from "@/components/ControlPanel";

type Point = {
  x: number;
  y: number;
};

type SierpinskiVisualizerProps = {
  theme: ThemeMode;
  onToggleTheme: () => void;
};

const SPEED_TO_BATCH: Record<Exclude<SpeedMode, "max">, number> = {
  slow: 16,
  normal: 120,
  fast: 700,
  veryFast: 2600
};

const STEP_FORWARD_BATCH = 1000;
const MAX_FRAME_BUDGET_MS = 12;

function createTriangleVertices(width: number, height: number): Point[] {
  return [
    { x: width * 0.5, y: height * 0.08 },
    { x: width * 0.12, y: height * 0.9 },
    { x: width * 0.88, y: height * 0.9 }
  ];
}

function randomPointInTriangle(vertices: Point[]): Point {
  const [a, b, c] = vertices;
  const r1 = Math.sqrt(Math.random());
  const r2 = Math.random();

  return {
    x: (1 - r1) * a.x + r1 * (1 - r2) * b.x + r1 * r2 * c.x,
    y: (1 - r1) * a.y + r1 * (1 - r2) * b.y + r1 * r2 * c.y
  };
}

function drawVertexDot(
  ctx: CanvasRenderingContext2D,
  point: Point,
  fill: string,
  stroke: string
) {
  ctx.beginPath();
  ctx.arc(point.x, point.y, 6, 0, Math.PI * 2);
  ctx.fillStyle = fill;
  ctx.fill();
  ctx.lineWidth = 2;
  ctx.strokeStyle = stroke;
  ctx.stroke();
}

export function SierpinskiVisualizer({
  theme,
  onToggleTheme
}: SierpinskiVisualizerProps) {
  const pointsCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const overlayCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const canvasContainerRef = useRef<HTMLDivElement | null>(null);

  const pointsCtxRef = useRef<CanvasRenderingContext2D | null>(null);
  const overlayCtxRef = useRef<CanvasRenderingContext2D | null>(null);

  const dimensionsRef = useRef({ width: 0, height: 0 });
  const verticesRef = useRef<Point[]>([]);
  const currentPointRef = useRef<Point | null>(null);
  const stepCountRef = useRef(0);
  const frameRef = useRef<number | null>(null);
  const uiUpdateTimeRef = useRef(0);

  const [running, setRunning] = useState(true);
  const [speed, setSpeed] = useState<SpeedMode>("normal");
  const [showVertexLabels, setShowVertexLabels] = useState(true);
  const [pointSize, setPointSize] = useState(1.4);
  const [stepCount, setStepCount] = useState(0);

  const runningRef = useRef(running);
  const speedRef = useRef(speed);
  const pointSizeRef = useRef(pointSize);
  const showLabelsRef = useRef(showVertexLabels);
  const pointColorRef = useRef(theme === "light" ? "#0f766e" : "#5eead4");

  const drawOverlay = useCallback(() => {
    const ctx = overlayCtxRef.current;
    const vertices = verticesRef.current;
    const { width, height } = dimensionsRef.current;

    if (!ctx || vertices.length !== 3 || width === 0 || height === 0) {
      return;
    }

    ctx.clearRect(0, 0, width, height);

    const lineColor =
      theme === "light" ? "rgba(15, 23, 42, 0.20)" : "rgba(226, 232, 240, 0.22)";
    const vertexFill = theme === "light" ? "#0f172a" : "#f8fafc";
    const vertexStroke = theme === "light" ? "#ffffff" : "#020617";
    const labelColor = theme === "light" ? "#334155" : "#cbd5e1";

    ctx.save();
    ctx.lineWidth = 1;
    ctx.setLineDash([5, 6]);
    ctx.strokeStyle = lineColor;
    ctx.beginPath();
    ctx.moveTo(vertices[0].x, vertices[0].y);
    ctx.lineTo(vertices[1].x, vertices[1].y);
    ctx.lineTo(vertices[2].x, vertices[2].y);
    ctx.closePath();
    ctx.stroke();
    ctx.restore();

    vertices.forEach((vertex, index) => {
      drawVertexDot(ctx, vertex, vertexFill, vertexStroke);

      if (!showLabelsRef.current) {
        return;
      }

      const labelOffsets = [
        { x: -8, y: -14 },
        { x: -16, y: 22 },
        { x: 10, y: 22 }
      ];

      const offset = labelOffsets[index] ?? { x: 8, y: 8 };
      ctx.font = "600 13px 'Avenir Next', 'Segoe UI', sans-serif";
      ctx.fillStyle = labelColor;
      ctx.fillText(`V${index + 1}`, vertex.x + offset.x, vertex.y + offset.y);
    });
  }, [theme]);

  const prepareCanvasResolution = useCallback(() => {
    const container = canvasContainerRef.current;
    const pointsCanvas = pointsCanvasRef.current;
    const overlayCanvas = overlayCanvasRef.current;

    if (!container || !pointsCanvas || !overlayCanvas) {
      return false;
    }

    const rect = container.getBoundingClientRect();
    if (rect.width === 0 || rect.height === 0) {
      return false;
    }

    const dpr = window.devicePixelRatio || 1;
    dimensionsRef.current = { width: rect.width, height: rect.height };

    [
      { canvas: pointsCanvas, setter: pointsCtxRef },
      { canvas: overlayCanvas, setter: overlayCtxRef }
    ].forEach(({ canvas, setter }) => {
      canvas.width = Math.floor(rect.width * dpr);
      canvas.height = Math.floor(rect.height * dpr);
      const context = canvas.getContext("2d", { alpha: true });

      if (!context) {
        return;
      }

      context.setTransform(dpr, 0, 0, dpr, 0, 0);
      context.imageSmoothingEnabled = false;
      setter.current = context;
    });

    return true;
  }, []);

  const initializeScene = useCallback(() => {
    const pointsCtx = pointsCtxRef.current;
    const { width, height } = dimensionsRef.current;

    if (!pointsCtx || width === 0 || height === 0) {
      return;
    }

    pointsCtx.clearRect(0, 0, width, height);
    verticesRef.current = createTriangleVertices(width, height);
    currentPointRef.current = randomPointInTriangle(verticesRef.current);
    stepCountRef.current = 0;
    uiUpdateTimeRef.current = performance.now();
    setStepCount(0);
    drawOverlay();
  }, [drawOverlay]);

  const runIterations = useCallback((iterations: number) => {
    const pointsCtx = pointsCtxRef.current;
    const vertices = verticesRef.current;
    const currentPoint = currentPointRef.current;

    if (
      !pointsCtx ||
      !currentPoint ||
      vertices.length !== 3 ||
      iterations <= 0
    ) {
      return 0;
    }

    const size = pointSizeRef.current;
    const halfSize = size * 0.5;
    pointsCtx.fillStyle = pointColorRef.current;

    let x = currentPoint.x;
    let y = currentPoint.y;

    for (let i = 0; i < iterations; i += 1) {
      const vertex = vertices[(Math.random() * 3) | 0];
      x = (x + vertex.x) * 0.5;
      y = (y + vertex.y) * 0.5;
      pointsCtx.fillRect(x - halfSize, y - halfSize, size, size);
    }

    currentPointRef.current = { x, y };
    stepCountRef.current += iterations;

    return iterations;
  }, []);

  const runMaxModeFrame = useCallback(() => {
    const start = performance.now();

    // Keep drawing until the frame budget is consumed for near-instant rendering.
    while (performance.now() - start < MAX_FRAME_BUDGET_MS) {
      const executed = runIterations(2400);
      if (executed === 0) {
        break;
      }
    }
  }, [runIterations]);

  const animate = useCallback(() => {
    if (!runningRef.current) {
      return;
    }

    if (speedRef.current === "max") {
      runMaxModeFrame();
    } else {
      runIterations(SPEED_TO_BATCH[speedRef.current]);
    }

    const now = performance.now();
    if (now - uiUpdateTimeRef.current > 80) {
      setStepCount(stepCountRef.current);
      uiUpdateTimeRef.current = now;
    }

    frameRef.current = window.requestAnimationFrame(animate);
  }, [runIterations, runMaxModeFrame]);

  useEffect(() => {
    runningRef.current = running;
  }, [running]);

  useEffect(() => {
    speedRef.current = speed;
  }, [speed]);

  useEffect(() => {
    pointSizeRef.current = pointSize;
  }, [pointSize]);

  useEffect(() => {
    showLabelsRef.current = showVertexLabels;
    drawOverlay();
  }, [showVertexLabels, drawOverlay]);

  useEffect(() => {
    pointColorRef.current = theme === "light" ? "#0f766e" : "#5eead4";
    drawOverlay();
  }, [theme, drawOverlay]);

  useEffect(() => {
    const resize = () => {
      const hasContext = prepareCanvasResolution();
      if (hasContext) {
        // Resizing changes coordinate space, so restart with a fresh scene.
        initializeScene();
      }
    };

    resize();

    const observer = new ResizeObserver(resize);
    if (canvasContainerRef.current) {
      observer.observe(canvasContainerRef.current);
    }

    return () => {
      observer.disconnect();
    };
  }, [initializeScene, prepareCanvasResolution]);

  useEffect(() => {
    if (!running) {
      if (frameRef.current !== null) {
        window.cancelAnimationFrame(frameRef.current);
        frameRef.current = null;
      }
      setStepCount(stepCountRef.current);
      return;
    }

    frameRef.current = window.requestAnimationFrame(animate);

    return () => {
      if (frameRef.current !== null) {
        window.cancelAnimationFrame(frameRef.current);
        frameRef.current = null;
      }
    };
  }, [running, animate]);

  const handleReset = useCallback(() => {
    initializeScene();
  }, [initializeScene]);

  const handleStepForward = useCallback(() => {
    runIterations(STEP_FORWARD_BATCH);
    setStepCount(stepCountRef.current);
  }, [runIterations]);

  return (
    <section className="visual-card" aria-label="Sierpinski Triangle Visualizer">
      <div className="canvas-shell">
        <div className="canvas-stack" ref={canvasContainerRef}>
          <canvas
            className="chaos-canvas"
            ref={pointsCanvasRef}
            aria-label="Sierpinski triangle point rendering"
          />
          <canvas className="chaos-canvas chaos-overlay" ref={overlayCanvasRef} />
        </div>
      </div>

      <ControlPanel
        running={running}
        speed={speed}
        stepCount={stepCount}
        showVertexLabels={showVertexLabels}
        pointSize={pointSize}
        theme={theme}
        onToggleRun={() => setRunning((active) => !active)}
        onReset={handleReset}
        onStepForward={handleStepForward}
        onSpeedChange={setSpeed}
        onToggleVertexLabels={() => setShowVertexLabels((visible) => !visible)}
        onPointSizeChange={setPointSize}
        onToggleTheme={onToggleTheme}
      />
    </section>
  );
}
