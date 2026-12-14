import { useState } from 'react';
import { HashRouter, Navigate, Route, Routes } from 'react-router-dom';
import { Layout, getHomePath } from './components/Layout';
import { LoginPage } from './pages/LoginPage';
import { EmployeePage } from './pages/EmployeePage';
import { StaffPage } from './pages/StaffPage';
import { AdminPage } from './pages/AdminPage';
import { TicketDetailsPage } from './pages/TicketDetailsPage';

function loadStoredUser() {
  try {
    const raw = localStorage.getItem('mern_helpdesk_user');
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export default function App() {
  const [user, setUser] = useState(loadStoredUser);

  function handleLogin(loggedInUser) {
    localStorage.setItem('mern_helpdesk_user', JSON.stringify(loggedInUser));
    setUser(loggedInUser);
  }

  function handleLogout() {
    localStorage.removeItem('mern_helpdesk_user');
    setUser(null);
  }

  return (
    <HashRouter>
      <Routes>
        <Route
          path="/"
          element={user ? <Navigate to={getHomePath(user.role)} replace /> : <LoginPage onLogin={handleLogin} />}
        />

        <Route element={user ? <Layout user={user} onLogout={handleLogout} /> : <Navigate to="/" replace />}>
          <Route
            path="/employee"
            element={user && (user.role === 'EMPLOYEE' || user.role === 'ADMIN') ? <EmployeePage user={user} /> : <Navigate to="/" replace />}
          />
          <Route
            path="/staff"
            element={user && (user.role === 'IT_STAFF' || user.role === 'ADMIN') ? <StaffPage user={user} /> : <Navigate to="/" replace />}
          />
          <Route
            path="/admin"
            element={user && user.role === 'ADMIN' ? <AdminPage user={user} /> : <Navigate to="/" replace />}
          />
          <Route
            path="/tickets/:id"
            element={user ? <TicketDetailsPage user={user} /> : <Navigate to="/" replace />}
          />
        </Route>

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </HashRouter>
  );
}
