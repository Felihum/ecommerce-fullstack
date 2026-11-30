import { apiUrl } from './api';
import { type Book } from '../components/BookCard/BookCard';

export type ExploreTab = 'livros' | 'autores' | 'editoras';

export type AuthorItem = {
  id: string;
  name: string;
  avatarUrl?: string;
  publicationsCount: number;
  readersCount: number;
};

export type PublisherItem = {
  id: string;
  name: string;
  description: string;
  logoUrl?: string;
  booksCount: number;
  authorsCount: number;
  followersCount: number;
};

type ProductDict = {
  id?: string;
  title?: string;
  description?: string;
  author?: string;
  publisher?: string;
  price?: number;
  imageUrl?: string | null;
};

function mapProductToBook(raw: ProductDict, index: number): Book {
  return {
    id: String(raw.id ?? index + 1),
    title: raw.title?.trim() || 'Título indisponível',
    author: raw.author?.trim() || 'Acervo Editorial',
    description: raw.description?.trim() || 'Descrição indisponível no momento.',
    price: Number(raw.price ?? 0),
    coverUrl: raw.imageUrl || undefined,
  };
}

export async function searchBooks(query: string): Promise<Book[]> {
  const response = await fetch(apiUrl('/product'));

  if (!response.ok) {
    throw new Error('Falha ao carregar livros da API.');
  }

  const data: unknown = await response.json();
  const list = Array.isArray(data)
    ? (data as ProductDict[])
    : Array.isArray((data as { items?: unknown })?.items)
      ? ((data as { items: ProductDict[] }).items)
      : Array.isArray((data as { data?: unknown })?.data)
        ? ((data as { data: ProductDict[] }).data)
        : [];

  const books = list.map((item, idx) => mapProductToBook(item, idx));
  const normalized = query.trim().toLowerCase();

  if (!normalized) {
    return books;
  }

  return books.filter(
    (book) =>
      book.title.toLowerCase().includes(normalized) ||
      book.author.toLowerCase().includes(normalized)
  );
}

export async function searchAuthors(_query: string): Promise<AuthorItem[]> {
  return [];
}

export async function searchPublishers(_query: string): Promise<PublisherItem[]> {
  return [];
}