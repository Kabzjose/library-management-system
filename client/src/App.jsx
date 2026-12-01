import { Route, Routes } from 'react-router-dom';
import HomePage from './pages/HomePage.jsx';
import BookDetail from './pages/BookDetail.jsx';
import LoginPage from './pages/LoginPage.jsx';
import RegisterPage from './pages/RegisterPage.jsx';
import SpaceBookingPage from './pages/SpaceBookingPage.jsx';
import ProtectedRoute from './components/ProtectedRoute.jsx';
import Navbar from './components/Navbar.jsx';
import { ReadingListProvider } from './context/ReadingListContext.jsx';
import ReadingListPage from './pages/ReadingListPage.jsx';
import AdminPage from './pages/AdminPage.jsx';

export default function App() {
  return (
    <ReadingListProvider>
      <Navbar />
      <main className="container">
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/books/:id" element={<BookDetail />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
          <Route path="/spaces/book" element={<ProtectedRoute><SpaceBookingPage /></ProtectedRoute>} />
          <Route path="/reading-list" element={<ProtectedRoute><ReadingListPage /></ProtectedRoute>} />
          <Route path="/admin" element={<ProtectedRoute><AdminPage /></ProtectedRoute>} />
          <Route path="*" element={<div className="state"><h2>Page not found</h2><a href="/">Back to the catalog</a></div>} />
        </Routes>
      </main>
    </ReadingListProvider>
  );
}
