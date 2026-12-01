import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useReadingList } from '../context/ReadingListContext.jsx';

const API = import.meta.env.VITE_API_URL || 'http://localhost:3000';

export default function ReadingListPage() {
  const { books, removeBook, clearList } = useReadingList();
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  async function requestBorrow() {
    setBusy(true); setError(''); setMessage('');
    try {
      const response = await fetch(`${API}/borrow-requests`, {
        method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${localStorage.getItem('token')}` },
        body: JSON.stringify({ bookIds: books.map((book) => Number(book.id)) }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.message || 'Unable to submit borrow request.');
      setMessage(`Submitted ${Array.isArray(data) ? data.length : 1} borrow request(s).`);
      clearList();
    } catch (err) { setError(err.message || 'Unable to submit borrow request.'); }
    finally { setBusy(false); }
  }

  return <section>
    <h1>Your reading list</h1>
    {!books.length && <p className="state">Your reading list is empty. <Link to="/">Browse books</Link></p>}
    {books.length > 0 && <>
      <ul className="admin-list">{books.map((book) => <li key={book.id}><span><strong>{book.title}</strong> by {book.author}</span><button type="button" onClick={() => removeBook(book.id)}>Remove</button></li>)}</ul>
      {error && <p className="form-error" role="alert">{error}</p>}{message && <p className="form-success" role="status">{message}</p>}
      <button disabled={busy} onClick={requestBorrow}>{busy ? 'Submitting…' : 'Request to borrow all books'}</button>
    </>}
  </section>;
}
