import { useEffect, useState } from 'react';
import { Plus, Search, Pencil, Trash2, QrCode, AlertTriangle } from 'lucide-react';
import { getMateriasPrimas, deleteMateriaPrima } from '../api';
import MateriaPrimaForm from '../components/MateriaPrimaForm';
import QRCodeModal from '../components/QRCodeModal';

function stockBadge(mp) {
  const q = Number(mp.quantidade);
  const min = Number(mp.estoque_minimo);
  const max = Number(mp.estoque_maximo);
  if (min > 0 && q <= min) return <span className="badge-baixo">Stock baixo</span>;
  if (max > 0 && q >= max) return <span className="badge-alto">Stock alto</span>;
  return <span className="badge-ok">Normal</span>;
}

export default function MateriaPrimasPage() {
  const [materias, setMaterias] = useState([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [formItem, setFormItem] = useState(null); // null = fechado, {} = novo, {...} = editar
  const [formOpen, setFormOpen] = useState(false);
  const [qrId, setQrId] = useState(null);
  const [confirmDelete, setConfirmDelete] = useState(null);

  const load = (s = search) => {
    setLoading(true);
    getMateriasPrimas(s)
      .then(setMaterias)
      .finally(() => setLoading(false));
  };

  useEffect(() => { load(''); }, []);

  useEffect(() => {
    const t = setTimeout(() => load(search), 300);
    return () => clearTimeout(t);
  }, [search]);

  const handleSaved = (saved) => {
    setFormOpen(false);
    setFormItem(null);
    load();
  };

  const handleDelete = async (id) => {
    await deleteMateriaPrima(id);
    setConfirmDelete(null);
    load();
  };

  return (
    <div className="p-8 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Matérias-Primas</h1>
          <p className="text-sm text-gray-500 mt-1">Gerir o catálogo de materiais</p>
        </div>
        <button
          onClick={() => { setFormItem({}); setFormOpen(true); }}
          className="btn-primary"
        >
          <Plus size={16} />
          Nova matéria-prima
        </button>
      </div>

      {/* Pesquisa */}
      <div className="relative max-w-sm">
        <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Pesquisar por descrição..."
          className="input pl-9"
        />
      </div>

      {/* Tabela */}
      <div className="card p-0 overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-gray-50 border-b border-gray-100">
            <tr>
              <th className="text-left px-5 py-3 font-medium text-gray-600">Descrição</th>
              <th className="text-right px-5 py-3 font-medium text-gray-600">Largura (mm)</th>
              <th className="text-right px-5 py-3 font-medium text-gray-600">Comprimento (mm)</th>
              <th className="text-right px-5 py-3 font-medium text-gray-600">Espessura (mm)</th>
              <th className="text-right px-5 py-3 font-medium text-gray-600">Qtd. atual</th>
              <th className="text-center px-5 py-3 font-medium text-gray-600">Estado</th>
              <th className="text-center px-5 py-3 font-medium text-gray-600">Ações</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-50">
            {loading && (
              <tr>
                <td colSpan={7} className="text-center py-8 text-gray-400">
                  A carregar...
                </td>
              </tr>
            )}
            {!loading && materias.length === 0 && (
              <tr>
                <td colSpan={7} className="text-center py-10 text-gray-400">
                  Nenhuma matéria-prima encontrada.
                </td>
              </tr>
            )}
            {materias.map((mp) => (
              <tr key={mp.id} className="hover:bg-gray-50/60 transition-colors">
                <td className="px-5 py-3.5 font-medium text-gray-900">{mp.descricao}</td>
                <td className="px-5 py-3.5 text-right text-gray-600">{Number(mp.largura).toFixed(3)}</td>
                <td className="px-5 py-3.5 text-right text-gray-600">{Number(mp.comprimento).toFixed(3)}</td>
                <td className="px-5 py-3.5 text-right text-gray-600">{Number(mp.espessura).toFixed(3)}</td>
                <td className="px-5 py-3.5 text-right">
                  <span className={`font-semibold ${
                    Number(mp.estoque_minimo) > 0 && Number(mp.quantidade) <= Number(mp.estoque_minimo)
                      ? 'text-amber-600'
                      : 'text-gray-900'
                  }`}>
                    {Number(mp.quantidade).toFixed(3)}
                  </span>
                  {Number(mp.estoque_minimo) > 0 && Number(mp.quantidade) <= Number(mp.estoque_minimo) && (
                    <AlertTriangle size={12} className="inline ml-1 text-amber-500" />
                  )}
                </td>
                <td className="px-5 py-3.5 text-center">{stockBadge(mp)}</td>
                <td className="px-5 py-3.5">
                  <div className="flex items-center justify-center gap-1">
                    <button
                      onClick={() => setQrId(mp.id)}
                      title="Ver QR Code"
                      className="p-1.5 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                    >
                      <QrCode size={16} />
                    </button>
                    <button
                      onClick={() => { setFormItem(mp); setFormOpen(true); }}
                      title="Editar"
                      className="p-1.5 text-gray-400 hover:text-gray-700 hover:bg-gray-100 rounded-lg transition-colors"
                    >
                      <Pencil size={16} />
                    </button>
                    <button
                      onClick={() => setConfirmDelete(mp)}
                      title="Eliminar"
                      className="p-1.5 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <p className="text-xs text-gray-400">{materias.length} material(is) encontrado(s)</p>

      {/* Modal formulário */}
      {formOpen && (
        <MateriaPrimaForm
          item={formItem?.id ? formItem : null}
          onClose={() => { setFormOpen(false); setFormItem(null); }}
          onSaved={handleSaved}
        />
      )}

      {/* Modal QR Code */}
      {qrId && (
        <QRCodeModal
          materiaPrimaId={qrId}
          onClose={() => setQrId(null)}
        />
      )}

      {/* Modal confirmação de eliminação */}
      {confirmDelete && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-sm mx-4 p-6">
            <h3 className="font-semibold text-gray-900 mb-2">Confirmar eliminação</h3>
            <p className="text-sm text-gray-600 mb-5">
              Tem a certeza que quer eliminar <strong>{confirmDelete.descricao}</strong>?
              Esta ação é irreversível e irá apagar todas as movimentações associadas.
            </p>
            <div className="flex justify-end gap-3">
              <button onClick={() => setConfirmDelete(null)} className="btn-secondary">
                Cancelar
              </button>
              <button onClick={() => handleDelete(confirmDelete.id)} className="btn-danger">
                Eliminar
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
