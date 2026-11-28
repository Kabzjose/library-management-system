import { createContext, useContext, useEffect, useMemo, useReducer } from 'react';

const STORAGE_KEY = 'readingList';
const ReadingListContext = createContext(null);

function readList(key) {
  try {
    const value = JSON.parse(localStorage.getItem(key) || '[]');
    return Array.isArray(value) ? value : [];
  } catch {
    return [];
  }
}

export function readingListReducer(state, action) {
  switch (action.type) {
    case 'ADD_BOOK': {
      const book = action.book;
      if (!book || state.some((item) => String(item.id) === String(book.id))) return state;
      return [...state, book];
    }
    case 'REMOVE_BOOK':
      return state.filter((book) => String(book.id) !== String(action.id));
    case 'CLEAR_LIST':
      return [];
    case 'SET_LIST':
      return Array.isArray(action.books) ? action.books : [];
    default:
      return state;
  }
}

export function ReadingListProvider({ children }) {
  const [books, dispatch] = useReducer(readingListReducer, undefined, () => {
    const userId = localStorage.getItem('userId');
    return readList(userId ? `readingList:${userId}` : STORAGE_KEY);
  });

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(books));
    const userId = localStorage.getItem('userId');
    if (userId) localStorage.setItem(`readingList:${userId}`, JSON.stringify(books));
  }, [books]);

  const mergeGuestListForUser = (userId) => {
    if (!userId) return;
    const guestBooks = readList(STORAGE_KEY);
    const accountBooks = readList(`readingList:${userId}`);
    const merged = [...accountBooks];
    guestBooks.forEach((book) => {
      if (!merged.some((item) => String(item.id) === String(book.id))) merged.push(book);
    });
    localStorage.setItem(`readingList:${userId}`, JSON.stringify(merged));
    dispatch({ type: 'SET_LIST', books: merged });
  };

  const value = useMemo(() => ({
    books,
    dispatch,
    addBook: (book) => dispatch({ type: 'ADD_BOOK', book }),
    removeBook: (id) => dispatch({ type: 'REMOVE_BOOK', id }),
    clearList: () => dispatch({ type: 'CLEAR_LIST' }),
    mergeGuestListForUser,
  }), [books]);

  return <ReadingListContext.Provider value={value}>{children}</ReadingListContext.Provider>;
}

export function useReadingList() {
  const context = useContext(ReadingListContext);
  if (!context) throw new Error('useReadingList must be used within ReadingListProvider');
  return context;
}
