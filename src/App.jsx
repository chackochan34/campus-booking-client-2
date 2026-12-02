import { Navigate, Route, Routes } from 'react-router-dom';
import Layout from './components/Layout.jsx';
import ProtectedRoute from './components/ProtectedRoute.jsx';
import { BOOK_ROLES } from './config.js';
import Home from './pages/Home.jsx';
import Facilities from './pages/Facilities.jsx';
import Availability from './pages/Availability.jsx';
import Auth from './pages/Auth.jsx';
import BookIndex from './pages/BookIndex.jsx';
import Book from './pages/Book.jsx';
import MyBookings from './pages/MyBookings.jsx';
import Approvals from './pages/Approvals.jsx';
import Admin from './pages/Admin.jsx';

export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<Home />} />
        <Route path="facilities" element={<Facilities />} />
        <Route path="availability" element={<Availability />} />
        <Route path="login" element={<Auth />} />
        <Route
          path="book"
          element={
            <ProtectedRoute roles={BOOK_ROLES}>
              <BookIndex />
            </ProtectedRoute>
          }
        />
        <Route
          path="book/:id"
          element={
            <ProtectedRoute roles={BOOK_ROLES}>
              <Book />
            </ProtectedRoute>
          }
        />
        <Route
          path="my"
          element={
            <ProtectedRoute roles={BOOK_ROLES}>
              <MyBookings />
            </ProtectedRoute>
          }
        />
        <Route
          path="approvals"
          element={
            <ProtectedRoute roles={['admin', 'incharge']}>
              <Approvals />
            </ProtectedRoute>
          }
        />
        <Route
          path="admin"
          element={
            <ProtectedRoute roles={['admin']}>
              <Admin />
            </ProtectedRoute>
          }
        />
      </Route>
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
