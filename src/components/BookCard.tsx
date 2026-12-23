import type { BookSummary } from "../types/book";

interface Props {
  book: BookSummary;
}

export default function BookCard({ book }: Props) {
  return (
    <li className="book-card">
      {book.thumbnail ? (
        <img src={book.thumbnail} alt={`${book.title} 封面`} />
      ) : (
        <div className="book-card__placeholder">無封面</div>
      )}
      <div>
        <h3>{book.title}</h3>
        <p>{book.authors.join("、") || "作者不詳"}</p>
      </div>
    </li>
  );
}