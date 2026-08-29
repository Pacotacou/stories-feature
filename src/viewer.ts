import type { Story } from './types';
import { formatRemaining, lifeRatio } from './time';

export interface ViewerCallbacks {
  onViewed(id: string): void;
}

interface ViewerState {
  stories: Story[];
  index: number;
  viewedIds: Set<string>;
}

let state: ViewerState | null = null;
let callbacks: ViewerCallbacks | null = null;
let barFill: HTMLElement | null = null;
let countdown: HTMLElement | null = null;
let root: HTMLElement | null = null;
let previousFocus: HTMLElement | null = null;

export function openViewer(
  stories: Story[],
  startIndex: number,
  cb: ViewerCallbacks,
): void {
  if (stories.length === 0) return;
  root = document.querySelector<HTMLElement>('#viewer-root');
  if (!root) return;
  callbacks = cb;
  previousFocus = document.activeElement instanceof HTMLElement ? document.activeElement : null;
  state = { stories, index: startIndex, viewedIds: new Set() };
  render();
  document.addEventListener('keydown', onKeyDown, true);
}

export function isViewerOpen(): boolean {
  return state !== null;
}

export function currentStoryId(): string | null {
  return state ? (state.stories[state.index]?.id ?? null) : null;
}

export function updateViewer(now: number): void {
  const current = currentStory();
  if (!current || !barFill || !countdown) return;
  const ratio = currentRatio();
  barFill.style.width = `${Math.round(ratio * 1000) / 10}%`;
  countdown.textContent = `Expires ${formatRemaining(current.createdAt, now)}`;
}

export function closeViewer(): void {
  if (state) {
    document.removeEventListener('keydown', onKeyDown, true);
  }
  if (root) root.replaceChildren();
  state = null;
  callbacks = null;
  barFill = null;
  countdown = null;
  previousFocus?.focus();
  previousFocus = null;
}

function currentStory(): Story | null {
  if (!state) return null;
  return state.stories[state.index] ?? null;
}

function render(): void {
  if (!state || !root) return;
  const story = currentStory();
  if (!story) {
    closeViewer();
    return;
  }

  const overlay = document.createElement('div');
  overlay.className = 'viewer';
  overlay.setAttribute('role', 'dialog');
  overlay.setAttribute('aria-modal', 'true');
  overlay.setAttribute('aria-label', 'Story viewer');

  const top = document.createElement('div');
  top.className = 'viewer__top';

  const bar = document.createElement('div');
  bar.className = 'viewer__bar';
  barFill = document.createElement('span');
  barFill.className = 'viewer__bar-fill';
  bar.append(barFill);

  const meta = document.createElement('div');
  meta.className = 'viewer__meta';
  countdown = document.createElement('p');
  countdown.className = 'viewer__countdown';
  countdown.textContent = `Expires ${formatRemaining(story.createdAt, Date.now())}`;

  const close = document.createElement('button');
  close.className = 'viewer__close';
  close.type = 'button';
  close.setAttribute('aria-label', 'Close story');
  close.innerHTML = '&times;';
  close.addEventListener('click', () => {
    markViewed(currentStory());
    closeViewer();
  });

  meta.append(countdown, close);
  top.append(bar, meta);

  const stage = document.createElement('figure');
  stage.className = 'viewer__stage';
  const img = document.createElement('img');
  img.src = story.dataUrl;
  img.alt = `Story posted ${new Date(story.createdAt).toLocaleString()}`;
  const caption = document.createElement('figcaption');
  caption.className = 'visually-hidden';
  caption.textContent = `Posted ${new Date(story.createdAt).toLocaleString()}`;
  stage.append(img, caption);

  if (state.index > 0) {
    const prev = navButton('viewer__nav--prev', 'Previous story', '&#8249;');
    prev.addEventListener('click', () => go(-1));
    overlay.append(prev);
  }
  if (state.index < state.stories.length - 1) {
    const next = navButton('viewer__nav--next', 'Next story', '&#8250;');
    next.addEventListener('click', () => go(1));
    overlay.append(next);
  }

  stage.addEventListener('pointerdown', onPointerDown);
  overlay.append(top, stage);
  root.replaceChildren(overlay);
  overlay.querySelector<HTMLElement>('.viewer__close')?.focus();
}

function navButton(className: string, label: string, glyph: string): HTMLButtonElement {
  const button = document.createElement('button');
  button.className = `viewer__nav ${className}`;
  button.type = 'button';
  button.setAttribute('aria-label', label);
  button.innerHTML = glyph;
  return button;
}

function onKeyDown(event: KeyboardEvent): void {
  if (!state) return;
  if (event.key === 'Escape') {
    markViewed(currentStory());
    closeViewer();
  } else if (event.key === 'ArrowRight') {
    go(1);
  } else if (event.key === 'ArrowLeft') {
    go(-1);
  }
}

function onPointerDown(event: PointerEvent): void {
  const target = event.currentTarget as HTMLElement;
  const startX = event.clientX;
  const startY = event.clientY;
  target.setPointerCapture?.(event.pointerId);
  target.addEventListener('pointerup', onPointerUp, { once: true });

  function onPointerUp(up: PointerEvent): void {
    target.removeEventListener('pointerup', onPointerUp);
    const dx = up.clientX - startX;
    const dy = up.clientY - startY;
    if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy)) {
      go(dx < 0 ? 1 : -1);
    }
  }
}

function go(delta: number): void {
  if (!state) return;
  const { stories, index } = state;
  if (delta > 0 && index < stories.length - 1) {
    markViewed(stories[index]);
    state.index += 1;
    render();
  } else if (delta > 0) {
    markViewed(stories[index]);
    closeViewer();
  } else if (delta < 0 && index > 0) {
    state.index -= 1;
    render();
  }
}

function markViewed(story: Story | null): void {
  if (!state || !story) return;
  if (state.viewedIds.has(story.id)) return;
  state.viewedIds.add(story.id);
  callbacks?.onViewed(story.id);
}

function currentRatio(): number {
  const story = currentStory();
  if (!story) return 0;
  return lifeRatio(story.createdAt, Date.now());
}