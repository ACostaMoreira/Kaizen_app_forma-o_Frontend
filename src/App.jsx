import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import Layout from './components/Layout';
import Dashboard from './pages/Dashboard';
import MateriaPrimasPage from './pages/MateriaPrimasPage';
import ScannerPage from './pages/ScannerPage';
import MovimentacoesPage from './pages/MovimentacoesPage';

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Layout />}>
          <Route index element={<Dashboard />} />
          <Route path="materias-primas" element={<MateriaPrimasPage />} />
          <Route path="scanner" element={<ScannerPage />} />
          <Route path="movimentacoes" element={<MovimentacoesPage />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}
