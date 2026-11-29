/** A deliberate hold; short clicks keep their normal behavior. */
export function bindHoldAction(button: HTMLButtonElement, options: {
  eligible: () => boolean;
  activate: () => void;
  progress: (seconds: number | null) => void;
  duration?: number;
}) {
  const duration = options.duration ?? 10_000;
  let timer = 0, interval = 0, started = 0, fired = false;
  let heldKey = '';
  const cancel = () => {
    window.clearTimeout(timer); window.clearInterval(interval);
    timer = interval = 0; heldKey = '';
    if (started) options.progress(null);
    started = 0;
  };
  const start = () => {
    cancel(); fired = false;
    if (!options.eligible()) return;
    started = performance.now();
    options.progress(Math.ceil(duration / 1000));
    interval = window.setInterval(() => {
      if (!options.eligible()) { cancel(); return; }
      options.progress(Math.max(1, Math.ceil((duration - (performance.now() - started)) / 1000)));
    }, 200);
    timer = window.setTimeout(() => {
      const eligible = options.eligible();
      cancel();
      if (eligible) { fired = true; options.activate(); }
    }, duration);
  };
  button.addEventListener('pointerdown', e => { if (e.button === 0 && e.isPrimary) start(); });
  button.addEventListener('pointerleave', cancel);
  button.addEventListener('pointercancel', cancel);
  window.addEventListener('pointerup', cancel);
  window.addEventListener('blur', cancel);
  document.addEventListener('visibilitychange', () => { if (document.hidden) cancel(); });
  button.addEventListener('contextmenu', e => { if (started || fired) e.preventDefault(); });
  button.addEventListener('click', e => {
    if (fired) { e.preventDefault(); e.stopImmediatePropagation(); fired = false; }
  }, true);
  button.addEventListener('keydown', e => {
    if (!['Enter', ' '].includes(e.key) || !options.eligible()) return;
    e.preventDefault();
    if (!e.repeat) { start(); heldKey = e.key; }
  });
  button.addEventListener('keyup', e => {
    if (!['Enter', ' '].includes(e.key)) return;
    if (fired) { e.preventDefault(); fired = false; return; }
    if (heldKey === e.key) { e.preventDefault(); cancel(); button.click(); }
  });
  button.addEventListener('blur', cancel);
  return cancel;
}
