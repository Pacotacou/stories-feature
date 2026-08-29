import type { Story } from './types';
import { STORAGE_KEY, STORY_LIFETIME_MS } from './types';

export class StorageFullError extends Error {
  constructor() {
    super('Local storage is full.');
    this.name = 'StorageFullError';
  }
}

export function isExpired(story: Story): boolean {
  return story.createdAt + STORY_LIFETIME_MS < Date.now();
}

export function pruneExpired(stories: Story[]): Story[] {
  return stories.filter((story) => !isExpired(story));
}

export function loadStories(): Story[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const data: unknown = JSON.parse(raw);
    if (!isStoriesDocument(data)) return [];
    return data.stories.filter(isValidStory);
  } catch {
    return [];
  }
}

export function saveStories(stories: Story[]): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ stories }));
  } catch (error) {
    if (isQuotaError(error)) throw new StorageFullError();
    throw error;
  }
}

function isStoriesDocument(value: unknown): value is { stories: Story[] } {
  return (
    typeof value === 'object' &&
    value !== null &&
    Array.isArray((value as { stories?: unknown }).stories)
  );
}

function isValidStory(story: Story): boolean {
  return (
    typeof story?.id === 'string' &&
    typeof story?.dataUrl === 'string' &&
    story.dataUrl.startsWith('data:image/') &&
    typeof story?.createdAt === 'number' &&
    !Number.isNaN(story.createdAt) &&
    typeof story?.viewed === 'boolean'
  );
}

function isQuotaError(error: unknown): boolean {
  return (
    error instanceof DOMException &&
    (error.name === 'QuotaExceededError' || error.name === 'NS_ERROR_DOM_QUOTA_REACHED')
  );
}