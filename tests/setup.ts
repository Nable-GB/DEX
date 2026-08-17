import '@testing-library/jest-dom/vitest';

// Mock Canvas 2D context for jsdom environment
if (typeof HTMLCanvasElement !== 'undefined') {
  HTMLCanvasElement.prototype.getContext = (() => ({
    clearRect: () => {},
    fillRect: () => {},
    beginPath: () => {},
    moveTo: () => {},
    lineTo: () => {},
    stroke: () => {},
    fill: () => {},
    fillText: () => {},
    setLineDash: () => {},
    scale: () => {},
    measureText: () => ({ width: 0 }),
    arc: () => {},
  })) as any;
}

