@tailwind base;
@tailwind components;
@tailwind utilities;

:root {
  --font-display: "Space Grotesk", system-ui, sans-serif;
  --font-body: "Inter", system-ui, sans-serif;
  --font-mono: "Space Mono", ui-monospace, monospace;

  --brand: #5b4be6;

  --unit-indigo: #6366f1;
  --unit-teal: #0ea5a4;
  --unit-coral: #f4708a;

  /* Mastery band scale — referenced from inline styles in heatmaps & rings */
  --band-unseen: #ced4e3;
  --band-weak: #f2789b;
  --band-developing: #f6a623;
  --band-proficient: #36b3c4;
  --band-mastered: #22b07d;
}

* {
  box-sizing: border-box;
}

html,
body {
  padding: 0;
  margin: 0;
}

body {
  background: var(--font-body);
  background-color: #f5f6fb;
  color: #191b33;
  font-family: var(--font-body);
  -webkit-font-smoothing: antialiased;
}

h1,
h2,
h3,
h4 {
  font-family: var(--font-display);
  letter-spacing: -0.02em;
}

/* The "tandem rail" signature — a pair of parallel tracks the skill path rides on */
.tandem-rail {
  position: relative;
}
.tandem-rail::before,
.tandem-rail::after {
  content: "";
  position: absolute;
  top: 0;
  bottom: 0;
  width: 2px;
  background: repeating-linear-gradient(
    to bottom,
    var(--line) 0 10px,
    transparent 10px 18px
  );
}
.tandem-rail::before {
  left: calc(50% - 9px);
}
.tandem-rail::after {
  left: calc(50% + 7px);
}

@keyframes pop-in {
  from {
    opacity: 0;
    transform: translateY(6px) scale(0.98);
  }
  to {
    opacity: 1;
    transform: translateY(0) scale(1);
  }
}
.pop-in {
  animation: pop-in 0.28s cubic-bezier(0.22, 1, 0.36, 1) both;
}

@keyframes ring-fill {
  from {
    stroke-dashoffset: var(--dash-start);
  }
}
.ring-anim {
  animation: ring-fill 0.9s cubic-bezier(0.22, 1, 0.36, 1) both;
}

@media (prefers-reduced-motion: reduce) {
  .pop-in,
  .ring-anim {
    animation: none;
  }
}

:focus-visible {
  outline: 2px solid var(--brand);
  outline-offset: 2px;
  border-radius: 4px;
}

.card {
  background: #fff;
  border: 1px solid #e6e8f2;
  border-radius: 1rem;
  box-shadow: 0 1px 2px rgba(25, 27, 51, 0.04), 0 8px 24px -12px rgba(25, 27, 51, 0.1);
}
