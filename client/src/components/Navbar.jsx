import { Link } from 'react-router-dom';
import { useReadingList } from '../context/ReadingListContext.jsx';

export default function Navbar() {
  const { books } = useReadingList();
  return (
    <header className="site-header">
      <Link to="/" className="brand">📚 Library Catalog</Link>
      <nav className="nav-links" aria-label="Main navigation">
        <Link to="/spaces/book">Book a space</Link>
        <Link to="/login">Sign in</Link>
        <span className="reading-count" aria-label={`${books.length} books in reading list`}>Reading list ({books.length})</span>
      </nav>
    </header>
  );
}
