import React, { useState } from 'react';
import { isAxiosError } from 'axios';
import Navbar from '../../components/Navbar/Navbar';
import { useAuth } from '../../modules/auth/context/use-auth';
import {
  importBook,
  searchCatalog,
  type CatalogBook,
} from '../../api/catalogService';
import './AdminImportPage.css';

type ImportState = 'idle' | 'importing' | 'done';

type RowState = {
  price: string;
  status: ImportState;
  message: string;
  error: boolean;
};

const EMPTY_ROW: RowState = { price: '', status: 'idle', message: '', error: false };

// aceita "29,90" e "29.90"
function parsePrice(value: string): number {
  return Number(value.trim().replace(',', '.'));
}

function describeError(err: unknown): string {
  if (isAxiosError(err)) {
    const status = err.response?.status;
    const name = (err.response?.data as { error?: string } | undefined)?.error;

    if (status === 401) return 'Sua sessão expirou. Entre na conta novamente.';
    if (name === 'BookAlreadyImportedException') return 'Este livro já foi importado.';
    if (name === 'InvalidProductPriceException') return 'Informe um preço maior que zero.';
    if (name === 'BookNotFoundInCatalogException') return 'Livro não encontrado no catálogo.';
    if (name === 'BookCatalogUnavailableException' || status === 502) {
      return 'O Google Books está indisponível agora. Tente de novo em instantes.';
    }
    if (!err.response) return 'Não foi possível falar com a API. Ela está ligada?';
  }

  return 'Não foi possível concluir. Tente novamente.';
}

function AdminImportPage() {
  const { isAuthenticated, isLoading } = useAuth();

  const [query, setQuery] = useState('');
  const [results, setResults] = useState<CatalogBook[] | null>(null);
  const [searching, setSearching] = useState(false);
  const [searchError, setSearchError] = useState('');
  const [rows, setRows] = useState<Record<string, RowState>>({});

  function getRow(id: string): RowState {
    return rows[id] ?? EMPTY_ROW;
  }

  function updateRow(id: string, patch: Partial<RowState>) {
    setRows((current) => ({
      ...current,
      [id]: { ...(current[id] ?? EMPTY_ROW), ...patch },
    }));
  }

  async function handleSearch(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const trimmed = query.trim();
    if (!trimmed) return;

    setSearching(true);
    setSearchError('');

    try {
      setResults(await searchCatalog(trimmed));
    } catch (err) {
      setResults(null);
      setSearchError(describeError(err));
    } finally {
      setSearching(false);
    }
  }

  async function handleImport(book: CatalogBook) {
    const row = getRow(book.externalId);
    const price = parsePrice(row.price);

    if (!Number.isFinite(price) || price <= 0) {
      updateRow(book.externalId, {
        message: 'Informe um preço maior que zero.',
        error: true,
      });
      return;
    }

    updateRow(book.externalId, { status: 'importing', message: '', error: false });

    try {
      await importBook({ externalId: book.externalId, price });
      updateRow(book.externalId, {
        status: 'done',
        message: 'Importado com sucesso!',
        error: false,
      });
    } catch (err) {
      const alreadyImported =
        isAxiosError(err) &&
        (err.response?.data as { error?: string } | undefined)?.error ===
          'BookAlreadyImportedException';

      updateRow(book.externalId, {
        // livro que já existe não é um "erro" para o usuário: só trava o botão
        status: alreadyImported ? 'done' : 'idle',
        message: describeError(err),
        error: !alreadyImported,
      });
    }
  }

  return (
    <main className="admin-import">
      <Navbar />

      <div className="admin-import__content">
        <header className="admin-import__header">
          <h1>Importar livros</h1>
          <p>
            Busque no Google Books, defina o preço e adicione o livro à sua
            loja. O arquivo do livro (EPUB) precisa ser enviado separadamente.
          </p>
        </header>

        {isLoading ? (
          <p className="admin-import__notice">Carregando...</p>
        ) : !isAuthenticated ? (
          <p className="admin-import__notice">
            Entre na sua conta (botão “Entrar” no topo) para importar livros.
          </p>
        ) : (
          <>
            <form className="admin-import__search" onSubmit={handleSearch}>
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Título, autor ou ISBN..."
                aria-label="Buscar no Google Books"
              />
              <button type="submit" disabled={searching || !query.trim()}>
                {searching ? 'Buscando...' : 'Buscar'}
              </button>
            </form>

            {searchError && (
              <p className="admin-import__error" role="alert">
                {searchError}
              </p>
            )}

            {results && results.length === 0 && !searching && (
              <p className="admin-import__notice">Nenhum livro encontrado.</p>
            )}

            <ul className="admin-import__list">
              {(results ?? []).map((book) => {
                const row = getRow(book.externalId);
                const done = row.status === 'done';
                const importing = row.status === 'importing';
                const year = book.publishedDate?.slice(0, 4);

                return (
                  <li key={book.externalId} className="admin-import__item">
                    <figure className="admin-import__cover">
                      {book.coverUrl ? (
                        <img src={book.coverUrl} alt={`Capa de ${book.title}`} />
                      ) : (
                        <span aria-hidden="true">
                          {book.title.slice(0, 2).toUpperCase()}
                        </span>
                      )}
                    </figure>

                    <div className="admin-import__info">
                      <h2>{book.title}</h2>
                      <p className="admin-import__meta">
                        {[book.author, book.publisher, year]
                          .filter(Boolean)
                          .join(' · ') || 'Sem informações de autor'}
                      </p>
                      <p className="admin-import__desc">{book.description}</p>
                      {(book.isbn || book.pageCount) && (
                        <p className="admin-import__meta">
                          {[
                            book.isbn && `ISBN ${book.isbn}`,
                            book.pageCount && `${book.pageCount} páginas`,
                          ]
                            .filter(Boolean)
                            .join(' · ')}
                        </p>
                      )}

                      <div className="admin-import__actions">
                        <label>
                          <span>Preço (R$)</span>
                          <input
                            type="text"
                            inputMode="decimal"
                            placeholder="29,90"
                            value={row.price}
                            disabled={done || importing}
                            onChange={(e) =>
                              updateRow(book.externalId, {
                                price: e.target.value,
                                message: '',
                                error: false,
                              })
                            }
                          />
                        </label>

                        <button
                          type="button"
                          disabled={done || importing}
                          onClick={() => void handleImport(book)}
                        >
                          {importing ? 'Importando...' : done ? 'Importado ✓' : 'Importar'}
                        </button>
                      </div>

                      {row.message && (
                        <p
                          className={
                            row.error
                              ? 'admin-import__error'
                              : 'admin-import__success'
                          }
                          role={row.error ? 'alert' : 'status'}
                        >
                          {row.message}
                        </p>
                      )}
                    </div>
                  </li>
                );
              })}
            </ul>
          </>
        )}
      </div>
    </main>
  );
}

export default AdminImportPage;
