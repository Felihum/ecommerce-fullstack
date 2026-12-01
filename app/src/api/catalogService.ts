import { httpClient } from '../infrastructure/http';

export type CatalogBook = {
  externalId: string;
  title: string;
  author: string | null;
  publisher: string | null;
  description: string;
  isbn: string | null;
  coverUrl: string | null;
  publishedDate: string | null;
  pageCount: number | null;
  language: string | null;
};

// Busca no catálogo externo (Google Books) via nossa API — exige usuário logado.
export function searchCatalog(query: string): Promise<CatalogBook[]> {
  return httpClient.get<CatalogBook[]>('/product/catalog/search', {
    params: { q: query },
  });
}

// Importa o livro escolhido para o nosso banco, já com o preço definido.
export function importBook(input: {
  externalId: string;
  price: number;
  discount?: number;
}) {
  return httpClient.post('/product/import', input);
}
