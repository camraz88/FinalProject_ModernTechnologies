// Page routes. Everything except login and signup needs a logged-in user.
import { Navigate, Route, Routes } from 'react-router-dom';
import ProtectedRoute from './components/ProtectedRoute';
import Login from './pages/Login';
import Signup from './pages/Signup';

export default function App() {
  return (
    <>
      <main className="container">
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/signup" element={<Signup />} />
          <Route element={<ProtectedRoute />}>
            <Route path="/schedule" element={<p>Schedule coming soon.</p>} />
          </Route>
          <Route path="*" element={<Navigate to="/schedule" replace />} />
        </Routes>
      </main>
    </>
  );
}
