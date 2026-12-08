// Page routes. Everything except login and signup needs a logged-in user.
import { Navigate, Route, Routes } from 'react-router-dom';
import NavBar from './components/NavBar';
import ProtectedRoute from './components/ProtectedRoute';
import Login from './pages/Login';
import Signup from './pages/Signup';

export default function App() {
  return (
    <>
      <NavBar />
      <main className="container">
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/signup" element={<Signup />} />
          <Route element={<ProtectedRoute />}>
            <Route path="/schedule" element={<p>Schedule coming soon.</p>} />
            <Route path="/notes" element={<p>Shift notes coming soon.</p>} />
          </Route>
          <Route path="*" element={<Navigate to="/schedule" replace />} />
        </Routes>
      </main>
    </>
  );
}
