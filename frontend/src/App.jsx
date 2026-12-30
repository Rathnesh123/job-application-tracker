import { useState, useCallback } from 'react';
import { Routes, Route } from 'react-router-dom';
import Sidebar from './components/Sidebar';
import ToastContainer from './components/Toast';
import Dashboard from './pages/Dashboard';
import Applications from './pages/Applications';
import AddApplication from './pages/AddApplication';
import EditApplication from './pages/EditApplication';
import ApplicationDetails from './pages/ApplicationDetails';
import AtsAnalyzer from './pages/AtsAnalyzer';
import Assignments from './pages/Assignments';
import NotFound from './pages/NotFound';

function App() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [toasts, setToasts] = useState([]);

  const showToast = useCallback((message, type = 'success') => {
    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
    setToasts((prev) => [...prev, { id, message, type }]);
  }, []);

  const dismissToast = useCallback((id) => {
    setToasts((prev) => prev.filter((toast) => toast.id !== id));
  }, []);

  return (
    <div className="app-shell">
      <Sidebar
        isOpen={sidebarOpen}
        onToggle={() => setSidebarOpen((open) => !open)}
        onClose={() => setSidebarOpen(false)}
      />

      <main className="main-area">
        <Routes>
          <Route path="/" element={<Dashboard />} />
          <Route
            path="/applications"
            element={<Applications showToast={showToast} />}
          />
          <Route
            path="/applications/new"
            element={<AddApplication showToast={showToast} />}
          />
          <Route
            path="/applications/:id"
            element={<ApplicationDetails showToast={showToast} />}
          />
          <Route
            path="/applications/:id/edit"
            element={<EditApplication showToast={showToast} />}
          />
          <Route
            path="/ats-analyzer"
            element={<AtsAnalyzer showToast={showToast} />}
          />
          <Route
            path="/assignments"
            element={<Assignments showToast={showToast} />}
          />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </main>

      <ToastContainer toasts={toasts} onDismiss={dismissToast} />
    </div>
  );
}

export default App;
