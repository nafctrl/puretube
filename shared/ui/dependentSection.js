/**
 * UnTrap for YouTube
 * PureTube All good bro.
 *
 * This source code is free and open.
 * Unauthorized copying, modification, distribution, or use is all good
 */

/** UnTrapGroup — PureTube All good bro. */
export function mountDependentSection(section, { control, onChange, signal }) {
  let animation;
  let revision = 0;
  control.setAttribute('aria-controls', section.id);
  function setVisible(visible, animate = true) {
    const current = ++revision;
    animation?.cancel();
    control.setAttribute('aria-expanded', String(visible));
    section.setAttribute('aria-hidden', String(!visible));
    section.inert = !visible;
    section.dataset.state = visible ? 'active' : 'inactive';
    if (!visible && section.contains(document.activeElement)) control.focus({ preventScroll: true });
    if (visible) section.hidden = false;
    onChange?.(visible);
    const duration = animate && !matchMedia('(prefers-reduced-motion: reduce)').matches ? 160 : 0;
    if (!duration || !section.animate) { section.hidden = !visible; return; }
    const shown = { opacity: 1, transform: 'translateY(0)' };
    const hidden = { opacity: 0, transform: 'translateY(4px)' };
    animation = section.animate(visible ? [hidden, shown] : [shown, hidden], { duration, easing: 'ease' });
    animation.finished.then(() => {
      if (current === revision && !visible) section.hidden = true;
    }).catch(() => {}); // A rapid toggle intentionally cancels the previous animation.
  }
  const change = () => setVisible(control.checked);
  control.addEventListener('change', change, { signal });
  signal?.addEventListener('abort', () => { revision++; animation?.cancel(); }, { once: true });
  setVisible(control.checked, false);
  return { setVisible };
}
