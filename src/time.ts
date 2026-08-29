import { STORY_LIFETIME_MS } from './types';

export function lifeRatio(createdAt: number, now: number): number {
  const remaining = createdAt + STORY_LIFETIME_MS - now;
  return Math.min(1, Math.max(0, remaining / STORY_LIFETIME_MS));
}

export function formatRemaining(createdAt: number, now: number): string {
  const ms = createdAt + STORY_LIFETIME_MS - now;
  if (ms <= 0) return 'faded';
  const totalMinutes = Math.floor(ms / 60_000);
  const hours = Math.floor(totalMinutes / 60);
  const minutes = totalMinutes % 60;
  if (hours === 0) return `in ${minutes}m`;
  if (minutes === 0) return `in ${hours}h`;
  return `in ${hours}h ${minutes}m`;
}