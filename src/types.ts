export interface Story {
  id: string;
  dataUrl: string;
  createdAt: number;
  viewed: boolean;
}

export const STORAGE_KEY = 'stories:v1';

export const STORY_LIFETIME_MS = 86_400_000;