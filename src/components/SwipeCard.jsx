import { useRef, useState } from 'preact/hooks';

const LIMIT = 90; // px dragged before a release counts as a swipe
const still = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

/** Drag a card sideways to dismiss it. Vertical scrolling stays native (touch-action: pan-y). */
export function SwipeCard({ onDismiss, children, ...rest }) {
  const [dx, setDx] = useState(0);
  const [gone, setGone] = useState(false);
  const st = useRef(null);

  const down = (e) => {
    if (e.button > 0 || e.target.closest('a, button')) return;
    st.current = { x: e.clientX, y: e.clientY, live: false };
  };
  const move = (e) => {
    const s = st.current;
    if (!s) return;
    const mx = e.clientX - s.x;
    if (!s.live) {
      if (Math.abs(e.clientY - s.y) > 12 && Math.abs(e.clientY - s.y) > Math.abs(mx)) { st.current = null; return; }
      if (Math.abs(mx) < 8) return;
      s.live = true;
      e.currentTarget.setPointerCapture(e.pointerId);
    }
    setDx(mx);
  };
  const up = () => {
    const s = st.current;
    st.current = null;
    if (!s?.live) return;
    if (Math.abs(dx) < LIMIT) return setDx(0);
    if (still()) return onDismiss();
    setGone(true);
    setDx(dx > 0 ? 600 : -600);
    setTimeout(onDismiss, 200);
  };

  const fade = gone ? 0 : Math.max(0.35, 1 - Math.abs(dx) / 320);
  return (
    <article
      {...rest}
      class={`${rest.class || ''} swipe${dx && !gone ? ' dragging' : ''}${Math.abs(dx) >= LIMIT ? ' armed' : ''}`}
      style={{ transform: dx ? `translateX(${dx}px)` : undefined, opacity: dx ? fade : undefined }}
      onPointerDown={down}
      onPointerMove={move}
      onPointerUp={up}
      onPointerCancel={() => { st.current = null; setDx(0); }}
    >
      {children}
    </article>
  );
}
