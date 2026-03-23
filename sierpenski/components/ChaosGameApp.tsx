"use client";

import { useState } from "react";
import { ExplanationCard } from "@/components/ExplanationCard";
import { SierpinskiVisualizer } from "@/components/SierpinskiVisualizer";

export type ThemeMode = "light" | "dark";

export default function ChaosGameApp() {
  const [theme, setTheme] = useState<ThemeMode>("light");

  return (
    <main className="app-shell" data-theme={theme}>
      <div className="app-grid">
        <header className="hero">
          <p className="eyebrow">Chaos Game</p>
          <h1>Sierpinski Triangle</h1>
          <p className="subtitle">
            Pick a random vertex, move halfway, repeat. Order appears from
            randomness.
          </p>
        </header>

        <SierpinskiVisualizer
          theme={theme}
          onToggleTheme={() =>
            setTheme((currentTheme) =>
              currentTheme === "light" ? "dark" : "light"
            )
          }
        />

        <ExplanationCard />
      </div>
    </main>
  );
}
