import { useEffect, useState } from 'react';
import { X, Download, Printer } from 'lucide-react';
import { getQRCode } from '../api';

export default function QRCodeModal({ materiaPrimaId, onClose }) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getQRCode(materiaPrimaId)
      .then(setData)
      .finally(() => setLoading(false));
  }, [materiaPrimaId]);

  const handleDownload = () => {
    const link = document.createElement('a');
    link.href = data.qrcode;
    link.download = `qr-mp-${materiaPrimaId}.png`;
    link.click();
  };

  const handlePrint = () => {
    const win = window.open('', '_blank');
    win.document.write(`
      <html><head><title>QR Code — ${data.dados.descricao}</title></head>
      <body style="text-align:center;font-family:sans-serif;padding:20px">
        <h2>${data.dados.descricao}</h2>
        <p>L: ${data.dados.largura}mm &nbsp;|&nbsp; C: ${data.dados.comprimento}mm &nbsp;|&nbsp; E: ${data.dados.espessura}mm</p>
        <img src="${data.qrcode}" style="width:250px;height:250px" />
        <p style="font-size:12px;color:#888">ID: ${materiaPrimaId}</p>
        <script>window.onload=()=>{window.print();window.close();}<\/script>
      </body></html>
    `);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40">
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-sm mx-4">
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
          <h2 className="font-semibold text-gray-900">QR Code</h2>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600">
            <X size={20} />
          </button>
        </div>

        <div className="p-6 flex flex-col items-center gap-4">
          {loading && <p className="text-gray-400 text-sm">A gerar QR Code...</p>}
          {data && (
            <>
              <div className="text-center mb-1">
                <p className="font-semibold text-gray-900">{data.dados.descricao}</p>
                <p className="text-xs text-gray-500 mt-0.5">
                  L {data.dados.largura} × C {data.dados.comprimento} × E {data.dados.espessura} mm
                </p>
              </div>
              <img
                src={data.qrcode}
                alt="QR Code"
                className="w-52 h-52 border border-gray-200 rounded-lg"
              />
              <p className="text-xs text-gray-400">ID: {materiaPrimaId}</p>
              <div className="flex gap-3 w-full">
                <button onClick={handleDownload} className="btn-secondary flex-1">
                  <Download size={16} />
                  Descarregar
                </button>
                <button onClick={handlePrint} className="btn-primary flex-1">
                  <Printer size={16} />
                  Imprimir
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
