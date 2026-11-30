// Keeps the on-screen keyboard out of the way. It should be up only while someone is
// typing, and drop as soon as they tap anything that is not a text box.

import { useEffect, useState } from 'react';
import { Keyboard, Platform } from 'react-native';

const isTextBox = (el: unknown): el is HTMLElement =>
  !!el && typeof (el as HTMLElement).tagName === 'string' && ['INPUT', 'TEXTAREA'].includes((el as HTMLElement).tagName);

/** True while a text box has focus (web) or the keyboard is showing (iOS and Android). */
export function useKeyboardOpen() {
  const [open, setOpen] = useState(false);
  useEffect(() => {
    if (Platform.OS !== 'web') {
      const show = Keyboard.addListener('keyboardDidShow', () => setOpen(true));
      const hide = Keyboard.addListener('keyboardDidHide', () => setOpen(false));
      return () => { show.remove(); hide.remove(); };
    }
    const onIn = (e: FocusEvent) => { if (isTextBox(e.target)) setOpen(true); };
    const onOut = () => { setTimeout(() => setOpen(isTextBox(document.activeElement)), 0); };
    document.addEventListener('focusin', onIn);
    document.addEventListener('focusout', onOut);
    return () => { document.removeEventListener('focusin', onIn); document.removeEventListener('focusout', onOut); };
  }, []);
  return open;
}

/** Web only: a tap on anything that is not a text box closes the keyboard. Phone browsers
 *  otherwise leave it up after typing, which squeezes the screen. Call once at start-up. */
export function installTapToDismiss() {
  if (Platform.OS !== 'web' || typeof document === 'undefined') return () => {};
  const onTap = (e: Event) => {
    const active = document.activeElement;
    if (isTextBox(active) && !isTextBox(e.target)) active.blur();
  };
  document.addEventListener('touchend', onTap, { passive: true });
  document.addEventListener('mousedown', onTap);
  return () => { document.removeEventListener('touchend', onTap); document.removeEventListener('mousedown', onTap); };
}

/** Web only: keep the box being typed in visible. Phone browsers lay the keyboard over the
 *  page without telling the layout, so a box low on the screen ends up underneath it. This
 *  shrinks the app to the space above the keyboard and scrolls the active box into the
 *  middle of that space. Call once at start-up. */
export function installKeepFieldVisible() {
  if (Platform.OS !== 'web' || typeof window === 'undefined') return () => {};
  const vv = window.visualViewport;
  const root = document.getElementById('root');
  let timers: ReturnType<typeof setTimeout>[] = [];

  const reveal = () => {
    const el = document.activeElement;
    if (isTextBox(el)) el.scrollIntoView({ block: 'center', behavior: 'smooth' });
  };
  const fit = () => {
    if (vv && root) {
      const covered = window.innerHeight - vv.height;
      // More than a sliver hidden means the keyboard is up (not just the address bar moving).
      if (covered > 120 && isTextBox(document.activeElement)) {
        root.style.height = `${Math.round(vv.height)}px`;
        window.scrollTo(0, 0);
      } else {
        root.style.height = '';
      }
    }
    reveal();
  };
  const later = () => {
    timers.forEach(clearTimeout);
    // The keyboard takes a moment to slide up, so check a few times as it settles.
    timers = [80, 320, 650].map((ms) => setTimeout(fit, ms));
  };

  document.addEventListener('focusin', later);
  document.addEventListener('focusout', later);
  vv?.addEventListener('resize', fit);
  return () => {
    timers.forEach(clearTimeout);
    document.removeEventListener('focusin', later);
    document.removeEventListener('focusout', later);
    vv?.removeEventListener('resize', fit);
  };
}
