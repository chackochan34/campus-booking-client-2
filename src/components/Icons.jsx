const base = (size) => ({
  width: size, height: size, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor',
  strokeWidth: 1.7, strokeLinecap: 'round', strokeLinejoin: 'round', 'aria-hidden': true,
});

export const Flask = ({ size = 24 }) => (
  <svg {...base(size)}><path d="M9 3h6M10 3v6l-5 9a2 2 0 0 0 1.8 3h10.4A2 2 0 0 0 19 18l-5-9V3" /><path d="M7.5 15h9" /></svg>
);
export const Hall = ({ size = 24 }) => (
  <svg {...base(size)}><path d="M3 9l9-5 9 5" /><path d="M5 9v10M9.5 9v10M14.5 9v10M19 9v10" /><path d="M3 21h18" /></svg>
);
export const Ground = ({ size = 24 }) => (
  <svg {...base(size)}><rect x="3" y="5" width="18" height="14" rx="1.5" /><path d="M12 5v14" /><circle cx="12" cy="12" r="2.5" /></svg>
);
export const Calendar = ({ size = 24 }) => (
  <svg {...base(size)}><rect x="3.5" y="5" width="17" height="15.5" rx="2" /><path d="M3.5 10h17M8 3v4M16 3v4" /></svg>
);
export const Pen = ({ size = 24 }) => (
  <svg {...base(size)}><path d="M4 20l1-4L16 5l3 3L8 19z" /><path d="M14 7l3 3" /></svg>
);
export const List = ({ size = 24 }) => (
  <svg {...base(size)}><path d="M9 6h11M9 12h11M9 18h11M4.5 6h.01M4.5 12h.01M4.5 18h.01" /></svg>
);

export const GROUP_ICONS = { LABS: Flask, AUDITORIUM: Hall, PLAYGROUND: Ground };
