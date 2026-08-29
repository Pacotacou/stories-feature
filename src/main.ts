import './style.css';

import type { Story } from './types';
import {
  loadStories,
  pruneExpired,
  saveStories,
  StorageFullError,
} from './storage';
import { isImageFile, processImage } from './image';
import { renderRail, updateRings } from './rail';
import {
  openViewer,
  updateViewer,
  closeViewer,
  isViewerOpen,
  currentStoryId,
} from './viewer';
import { showToast } from './toast';

const railEl = document.querySelector<HTMLElement>('#rail');
const fileInput = document.querySelector<HTMLInputElement>('#file-input');

let stories: Story[] = [];
let reduceMotionQuery: MediaQueryList;
let rafId = 0;
let reducedIntervalId: number | undefined;

init();

function init(): void {
  const stored = loadStories();
  const pruned = pruneExpired(stored);
  if (pruned.length !== stored.length) {
    trySave(() => saveStories(pruned));
  }
  stories = pruned;
  render();
  updateRings(Date.now());

  fileInput?.addEventListener('change', onFileSelected);

  reduceMotionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
  reduceMotionQuery.addEventListener('change', reconcileRenderLoop);

  window.setInterval(expireTick, 60_000);
  document.addEventListener('visibilitychange', () => {
    expireTick();
    reconcileRenderLoop();
  });
  window.addEventListener('focus', expireTick);

  reconcileRenderLoop();
}

function render(): void {
  if (railEl) renderRail(railEl, stories, { onAdd, onOpenStory });
}

function onAdd(): void {
  fileInput?.click();
}

async function onFileSelected(event: Event): Promise<void> {
  const input = event.target as HTMLInputElement;
  const file = input.files?.[0];
  input.value = '';
  if (!file) return;

  if (!isImageFile(file)) {
    showToast('Please choose an image file.', 'error');
    return;
  }

  try {
    const dataUrl = await processImage(file);
    const story: Story = {
      id: createId(),
      dataUrl,
      createdAt: Date.now(),
      viewed: false,
    };
    stories.push(story);
    saveStories(stories);
    render();
    updateRings(Date.now());
    showToast('Story added');
  } catch (error) {
    stories.pop();
    if (error instanceof StorageFullError) {
      showToast('Storage is full. Space frees up as stories expire.', 'error');
    } else {
      showToast('That image could not be added. Try a different file.', 'error');
    }
  }
}

function onOpenStory(index: number): void {
  openViewer(stories, index, { onViewed });
}

function onViewed(id: string): void {
  const story = stories.find((s) => s.id === id);
  if (!story || story.viewed) return;
  story.viewed = true;
  trySave(() => saveStories(stories));
  render();
}

function expireTick(): void {
  const pruned = pruneExpired(stories);
  if (pruned.length === stories.length) return;
  stories = pruned;
  trySave(() => saveStories(stories));

  const viewing = currentStoryId();
  if (isViewerOpen() && viewing && !stories.some((s) => s.id === viewing)) {
    closeViewer();
  }
  render();
}

function reconcileRenderLoop(): void {
  if (reduceMotionQuery.matches) {
    cancelAnimationFrame(rafId);
    rafId = 0;
    if (reducedIntervalId === undefined) {
      reducedIntervalId = window.setInterval(tick, 60_000);
    }
  } else {
    window.clearInterval(reducedIntervalId);
    reducedIntervalId = undefined;
    if (!rafId) {
      rafId = requestAnimationFrame(tick);
    }
  }
  tick();
}

function tick(): void {
  const now = Date.now();
  updateRings(now);
  updateViewer(now);
  if (rafId) rafId = 0;
  if (!reduceMotionQuery.matches && document.visibilityState === 'visible') {
    rafId = requestAnimationFrame(tick);
  }
}

function trySave(write: () => void): void {
  try {
    write();
  } catch {
    // Best-effort persistence; data still lives in memory until the tab closes.
  }
}

function createId(): string {
  return typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
    ? crypto.randomUUID()
    : `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
}