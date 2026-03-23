# Sierpinski Triangle Chaos Game (Next.js)

A clean, minimal, canvas-based web app that visualizes the Sierpinski Triangle using the chaos game algorithm.

## Features

- Canvas rendering for strong performance with many points
- Smooth animated fractal growth over time
- Play / Pause control
- Reset control
- Speed presets: Slow, Normal, Fast, Very Fast, Max
- Step counter (points plotted)
- Step forward (`+1000`) while paused
- Toggle vertex labels
- Adjustable point size
- Light / dark appearance toggle
- Responsive UI for desktop and mobile

## How It Works

The app starts from a random point inside a triangle. At each iteration it:

1. Picks one of the 3 vertices at random.
2. Moves halfway from the current point to that vertex.
3. Plots the new point.

Repeating this simple midpoint rule creates the Sierpinski Triangle.

## Tech Stack

- Next.js (App Router)
- React
- TypeScript
- HTML Canvas API

## Getting Started

### 1) Install dependencies

```bash
npm install
```

### 2) Run locally

```bash
npm run dev
```

Then open `http://localhost:3000`.

### 3) Production build (optional local check)

```bash
npm run build
npm start
```

## Deploy on Vercel

### Option A: Vercel Dashboard

1. Push this project to a Git repository.
2. In Vercel, click **Add New Project** and import the repository.
3. Keep the default framework preset (**Next.js**).
4. Click **Deploy**.

### Option B: Vercel CLI

```bash
npm i -g vercel
vercel
```

Follow the CLI prompts. No custom deployment setup is required.

## Project Structure

```text
app/
  globals.css
  layout.tsx
  page.tsx
components/
  ChaosGameApp.tsx
  ControlPanel.tsx
  ExplanationCard.tsx
  SierpinskiVisualizer.tsx
```

## Notes

- `max` speed uses a frame-time budget to draw as many points as possible per animation frame while keeping the UI responsive.
- The app is Vercel-ready with standard Next.js scripts.
