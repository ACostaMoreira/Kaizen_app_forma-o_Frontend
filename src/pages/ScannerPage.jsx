import { useState } from 'react';
import { QrCode, Keyboard } from 'lucide-react';
import QRScanner from '../components/QRScanner';
import StockForm from '../components/StockForm';

export default function ScannerPage() {
  const [modo, setModo] = useState('manual'); // 'qr' | 'manual'
  const [materiaPrimaId, setMateriaPrimaId] = useState(null);
  const [feedbackScan, setFeedbackScan] = useState('');

  const handleScanResult = (id) => {
    setMateriaPrimaId(id);
    setFeedbackScan(`QR Code lido! Matéria-Prima ID: ${id}`);
    setModo('manual'); // troca para o form
  };

  return (
    <div className="p-8 max-w-2xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Registar Movimentação</h1>
        <p className="text-sm text-gray-500 mt-1">
          Leia o QR Code da matéria-prima ou selecione manualmente
        </p>
      </div>

      {/* Toggle modo */}
      <div className="flex gap-2 p-1 bg-gray-100 rounded-xl w-fit">
        <button
          onClick={() => setModo('qr')}
          className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
            modo === 'qr' ? 'bg-white text-gray-900 shadow-sm' : 'text-gray-500 hover:text-gray-700'
          }`}
        >
          <QrCode size={16} />
          Ler QR Code
        </button>
        <button
          onClick={() => setModo('manual')}
          className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
            modo === 'manual' ? 'bg-white text-gray-900 shadow-sm' : 'text-gray-500 hover:text-gray-700'
          }`}
        >
          <Keyboard size={16} />
          Seleção manual
        </button>
      </div>

      {/* Feedback scan */}
      {feedbackScan && modo === 'manual' && (
        <div className="text-sm text-blue-700 bg-blue-50 border border-blue-200 rounded-lg px-3 py-2 flex items-center gap-2">
          <QrCode size={14} />
          {feedbackScan}
        </div>
      )}

      {/* Scanner QR */}
      {modo === 'qr' && (
        <div className="card">
          <h2 className="font-medium text-gray-900 mb-4">Câmara</h2>
          <QRScanner onResult={handleScanResult} />
        </div>
      )}

      {/* Formulário de movimentação */}
      {modo === 'manual' && (
        <div className="card">
          <h2 className="font-medium text-gray-900 mb-5">Movimento de stock</h2>
          <StockForm
            materiaPrimaId={materiaPrimaId}
            onSaved={() => {
              setMateriaPrimaId(null);
              setFeedbackScan('');
            }}
          />
        </div>
      )}
    </div>
  );
}
