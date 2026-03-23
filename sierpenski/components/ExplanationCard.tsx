export function ExplanationCard() {
  return (
    <section className="info-card" aria-labelledby="chaos-game-title">
      <h2 id="chaos-game-title">Why does the triangle appear?</h2>
      <p>
        The chaos game starts with any point, then repeatedly picks one of the
        three triangle corners at random and moves halfway toward it.
      </p>
      <p>
        Even though each choice is random, the midpoint rule avoids large
        regions and naturally funnels points into a repeating pattern. The
        result is the Sierpinski Triangle, a classic fractal made from simple
        steps.
      </p>
    </section>
  );
}
