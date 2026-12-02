import React from 'react';
import './PurchaseCard.css';

export type Book = {
  id: string;
  title: string;
  author: string;
  description: string;
  coverUrl?: string;
};

type BookCardProps = {
  book: Book;
  onSelect?: (book: Book) => void;
};

function PurchaseCard({ book, onSelect }: BookCardProps) {
  return (
    <article className="book-card">
      <figure className="book-cover">
        {book.coverUrl ? (
          <img src={book.coverUrl} alt={`Capa de ${book.title}`} />
        ) : (
          <span className="book-cover-fallback" aria-hidden="true">
            {book.title.slice(0, 2).toUpperCase()}
          </span>
        )}
      </figure>

      <section className="book-body">
        <header className="book-meta">
          <h3 className="book-title">{book.title}</h3>
          <p className="book-author">{book.author}</p>
        </header>

        {/* <p className="book-description">{book.description}</p> */}
      </section>
    </article>
  );
}

export default PurchaseCard;