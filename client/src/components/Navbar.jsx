import { Link } from 'react-router-dom';
import { useReadingList } from '../context/ReadingListContext.jsx';

export default function Navbar() {
  const { books } = useReadingList();
  return (
    <header className="site-header">
      <Link to="/" className="brand">📚 Library Catalog</Link>
      <nav className="nav-links" aria-label="Main navigation">
        <Link to="/spaces/book">Book a space</Link>
        <Link to="/reading-list">Reading list ({books.length})</Link>
        {localStorage.getItem('token') && <Link to="/admin">Admin</Link>}
        <Link to="/login">Sign in</Link>
      </nav>
    </header>
  );
}
