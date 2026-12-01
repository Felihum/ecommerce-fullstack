import { httpClient } from '../infrastructure/http';

export type ReadingProgress = {
  productId: string;
  location: string | null; // CFI do epub.js; null = livro ainda não aberto
  percentage: number; // 0 a 100
  updatedAt: string | null;
};

export function getReadingProgress(productId: string) {
  return httpClient.get<ReadingProgress>(`/reading-progress/${productId}`);
}

export function listReadingProgress() {
  return httpClient.get<ReadingProgress[]>('/reading-progress');
}

export function saveReadingProgress(
  productId: string,
  input: { location: string; percentage: number }
) {
  return httpClient.put<ReadingProgress>(`/reading-progress/${productId}`, input);
}
