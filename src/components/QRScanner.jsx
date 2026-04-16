import { useEffect, useRef, useState } from 'react';
import { Html5Qrcode } from 'html5-qrcode';
import { Camera, CameraOff } from 'lucide-react';

export default function QRScanner({ onResult }) {
  const containerRef = useRef(null);
  const scannerRef = useRef(null);
  const [active, setActive] = useState(false);
  const [erro, setErro] = useState('');

  const startScanner = async () => {
    setErro('');
    try {
      const scanner = new Html5Qrcode('qr-reader');
      scannerRef.current = scanner;
      await scanner.start(
        { facingMode: 'environment' },
        { fps: 10, qrbox: { width: 250, height: 250 } },
        (decodedText) => {
          handleDecode(decodedText);
        },
        () => {}
      );
      setActive(true);
    } catch (err) {
      setErro('Não foi possível aceder à câmara. Verifique as permissões.');
    }
  };

  const stopScanner = async () => {
    if (scannerRef.current) {
      try {
        await scannerRef.current.stop();
        scannerRef.current.clear();
      } catch (_) {}
      scannerRef.current = null;
    }
    setActive(false);
  };

  const handleDecode = (text) => {
    try {
      const data = JSON.parse(text);
      if (data.tipo === 'MP' && data.id) {
        stopScanner();
        onResult(Number(data.id));
      }
    } catch {
      setErro('QR Code inválido. Use o QR gerado pela aplicação.');
    }
  };

  useEffect(() => {
    return () => { stopScanner(); };
  }, []);

  return (
    <div className="space-y-3">
      <div
        id="qr-reader"
        ref={containerRef}
        className={`w-full rounded-xl overflow-hidden bg-gray-900 ${active ? 'min-h-64' : 'hidden'}`}
      />

      {!active && (
        <div className="flex flex-col items-center justify-center bg-gray-100 rounded-xl p-10 gap-4">
          <CameraOff size={40} className="text-gray-400" />
          <p className="text-sm text-gray-500">Câmara inativa</p>
        </div>
      )}

      {erro && (
        <p className="text-sm text-red-600 bg-red-50 rounded-lg px-3 py-2">{erro}</p>
      )}

      <button
        type="button"
        onClick={active ? stopScanner : startScanner}
        className={active ? 'btn-secondary w-full' : 'btn-primary w-full'}
      >
        <Camera size={16} />
        {active ? 'Parar câmara' : 'Ativar câmara'}
      </button>
    </div>
  );
}
