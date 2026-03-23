import type { ThemeMode } from "@/components/ChaosGameApp";

export type SpeedMode = "slow" | "normal" | "fast" | "veryFast" | "max";

const speedOptions: Array<{ mode: SpeedMode; label: string }> = [
  { mode: "slow", label: "Slow" },
  { mode: "normal", label: "Normal" },
  { mode: "fast", label: "Fast" },
  { mode: "veryFast", label: "Very Fast" },
  { mode: "max", label: "Max" }
];

type ControlPanelProps = {
  running: boolean;
  speed: SpeedMode;
  stepCount: number;
  showVertexLabels: boolean;
  pointSize: number;
  theme: ThemeMode;
  onToggleRun: () => void;
  onReset: () => void;
  onStepForward: () => void;
  onSpeedChange: (nextSpeed: SpeedMode) => void;
  onToggleVertexLabels: () => void;
  onPointSizeChange: (nextPointSize: number) => void;
  onToggleTheme: () => void;
};

export function ControlPanel({
  running,
  speed,
  stepCount,
  showVertexLabels,
  pointSize,
  theme,
  onToggleRun,
  onReset,
  onStepForward,
  onSpeedChange,
  onToggleVertexLabels,
  onPointSizeChange,
  onToggleTheme
}: ControlPanelProps) {
  const formattedSteps = new Intl.NumberFormat().format(stepCount);

  return (
    <div className="controls-grid">
      <div className="controls-row">
        <button className="btn btn-primary" onClick={onToggleRun} type="button">
          {running ? "Pause" : "Play"}
        </button>
        <button className="btn" onClick={onReset} type="button">
          Reset
        </button>
        <button
          className="btn"
          onClick={onStepForward}
          type="button"
          disabled={running}
          title="Available when paused"
        >
          Step +1000
        </button>
        <button className="btn" onClick={onToggleTheme} type="button">
          {theme === "light" ? "Dark" : "Light"}
        </button>
        <div className="stat-pill" aria-live="polite">
          Steps: {formattedSteps}
        </div>
      </div>

      <div className="controls-row">
        <div className="speed-group" role="group" aria-label="Simulation speed">
          {speedOptions.map((option) => (
            <button
              className={`segmented-btn ${speed === option.mode ? "is-active" : ""}`}
              key={option.mode}
              onClick={() => onSpeedChange(option.mode)}
              type="button"
            >
              {option.label}
            </button>
          ))}
        </div>
      </div>

      <div className="controls-row controls-row-meta">
        <button className="btn btn-ghost" onClick={onToggleVertexLabels} type="button">
          {showVertexLabels ? "Hide Vertex Labels" : "Show Vertex Labels"}
        </button>

        <label className="slider-wrap" htmlFor="point-size">
          Point Size
          <input
            id="point-size"
            max={3}
            min={1}
            onChange={(event) => onPointSizeChange(Number(event.target.value))}
            step={0.2}
            type="range"
            value={pointSize}
          />
          <span>{pointSize.toFixed(1)}px</span>
        </label>
      </div>
    </div>
  );
}
