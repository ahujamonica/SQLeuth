const base = { width: 14, height: 14, viewBox: '0 0 16 16', fill: 'none', stroke: 'currentColor', strokeWidth: 2, 'aria-hidden': true };

export const Tick = (p) => (
  <svg {...base} {...p}><path d="M3 8.5l3 3 7-7" strokeLinecap="round" strokeLinejoin="round" /></svg>
);
export const NoMatch = (p) => (
  <svg {...base} {...p}><circle cx="8" cy="8" r="6" /><path d="M4 12l8-8" /></svg>
);
export const Cross = (p) => (
  <svg {...base} {...p}><path d="M4 4l8 8M12 4l-8 8" strokeLinecap="round" /></svg>
);
export const Alert = (p) => (
  <svg {...base} {...p}><path d="M8 2l6.5 12h-13z" strokeLinejoin="round" /><path d="M8 6.5v3.5M8 12v.5" strokeLinecap="round" /></svg>
);
