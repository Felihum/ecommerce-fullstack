import React, { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import {
  searchAuthors,
  searchBooks,
  searchPublishers,
  type AuthorItem,
  type ExploreTab,
  type PublisherItem,
} from '../../api/exploreService';
import BookCard, { type Book } from '../../components/BookCard/BookCard';
import './ExplorePage.css';

function parseTab(value: string | null): ExploreTab {
  if (value === 'autores' || value === 'editoras') {
    return value;
  }
  return 'livros';
}

function ExplorePage() {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();

  const activeTab = parseTab(searchParams.get('tab'));
  const query = searchParams.get('q') ?? '';

  const [books, setBooks] = useState<Book[]>([]);
  const [authors, setAuthors] = useState<AuthorItem[]>([]);
  const [publishers, setPublishers] = useState<PublisherItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;

    async function loadData() {
      setLoading(true);
      setError('');

      try {
        if (activeTab === 'livros') {
          const result = await searchBooks(query);
          if (active) setBooks(result);
        } else if (activeTab === 'autores') {
          const result = await searchAuthors(query);
          if (active) setAuthors(result);
        } else {
          const result = await searchPublishers(query);
          if (active) setPublishers(result);
        }
      } catch {
        if (active) {
          setError(
            'Não foi possível carregar os dados da API. Verifique se ela está ativa.'
          );
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    loadData();

    return () => {
      active = false;
    };
  }, [activeTab, query]);

  function handleTabChange(nextTab: ExploreTab) {
    const params = new URLSearchParams({ tab: nextTab });
    if (query.trim()) {
      params.set('q', query.trim());
    }
    setSearchParams(params);
  }

  const totalCount =
    activeTab === 'livros'
      ? books.length
      : activeTab === 'autores'
        ? authors.length
        : publishers.length;

  return (
    <main className="explore-page">
      <nav className="explore-tabs" aria-label="Categorias de exploração">
        <button
          type="button"
          className={`explore-tab ${activeTab === 'livros' ? 'active' : ''}`}
          onClick={() => handleTabChange('livros')}
        >
          Livros
        </button>
        <button
          type="button"
          className={`explore-tab ${activeTab === 'autores' ? 'active' : ''}`}
          onClick={() => handleTabChange('autores')}
        >
          Autores
        </button>
        <button
          type="button"
          className={`explore-tab ${activeTab === 'editoras' ? 'active' : ''}`}
          onClick={() => handleTabChange('editoras')}
        >
          Editoras
        </button>
      </nav>

      <div className="explore-meta">
        <span>
          <strong>{totalCount}</strong>{' '}
          {totalCount === 1 ? 'encontrado' : 'encontrados'}
        </span>
        {query.trim() && (
          <span>
            para <strong>“{query.trim()}”</strong>
          </span>
        )}
      </div>

      {loading && <p className="explore-status">Carregando...</p>}

      {!loading && error && <p className="explore-status">{error}</p>}

      {!loading && !error && activeTab === 'livros' && (
        <section aria-label="Resultados de livros">
          {books.length === 0 ? (
            <p className="explore-status">
              Nenhum livro encontrado para essa busca.
            </p>
          ) : (
            <div className="books-grid">
              {books.map((book) => (
                <BookCard
                  key={book.id}
                  book={book}
                  onSelect={(item) =>
                    navigate(`/books/${encodeURIComponent(item.id)}`)
                  }
                />
              ))}
            </div>
          )}
        </section>
      )}

      {!loading && !error && activeTab === 'autores' && (
        <section className="explore-list" aria-label="Resultados de autores">
          {authors.length === 0 ? (
            <p className="explore-status">
              Nenhum autor encontrado no catálogo.
            </p>
          ) : (
            authors.map((author) => (
              <article key={author.id} className="explore-card">
                <div className="explore-avatar" aria-hidden="true">
                  {author.name.charAt(0)}
                </div>
                <div className="explore-card-body">
                  <h2 className="explore-card-title">{author.name}</h2>
                  <p className="explore-card-stats">
                    <span>{author.publicationsCount} publicações</span>
                    <span>•</span>
                    <span>
                      {author.readersCount.toLocaleString('pt-BR')} leitores
                    </span>
                  </p>
                </div>
              </article>
            ))
          )}
        </section>
      )}

      {!loading && !error && activeTab === 'editoras' && (
        <section className="explore-list" aria-label="Resultados de editoras">
          {publishers.length === 0 ? (
            <p className="explore-status">
              Nenhuma editora encontrada no catálogo.
            </p>
          ) : (
            publishers.map((pub) => (
              <article key={pub.id} className="explore-card">
                <div className="explore-avatar square" aria-hidden="true">
                  {pub.name.charAt(0)}
                </div>
                <div className="explore-card-body">
                  <h2 className="explore-card-title">{pub.name}</h2>
                  <p className="explore-card-desc">{pub.description}</p>
                  <p className="explore-card-stats">
                    <span>
                      {pub.booksCount.toLocaleString('pt-BR')} livros
                    </span>
                    <span>•</span>
                    <span>
                      {pub.authorsCount.toLocaleString('pt-BR')} autores
                    </span>
                    <span>•</span>
                    <span>
                      {pub.followersCount.toLocaleString('pt-BR')} seguidores
                    </span>
                  </p>
                </div>
              </article>
            ))
          )}
        </section>
      )}
    </main>
  );
}

export default ExplorePage;