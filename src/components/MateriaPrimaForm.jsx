import { useState, useEffect } from 'react';
import { X } from 'lucide-react';
import { createMateriaPrima, updateMateriaPrima } from '../api';

export default function MateriaPrimaForm({ item, onClose, onSaved }) {
  const isEdit = Boolean(item?.id);
  const [form, setForm] = useState({
    descricao: '',
    largura: '',
    comprimento: '',
    espessura: '',
    quantidade: '',
    estoque_minimo: '',
    estoque_maximo: '',
  });
  const [loading, setLoading] = useState(false);
  const [erro, setErro] = useState('');

  useEffect(() => {
    if (item) {
      setForm({
        descricao: item.descricao || '',
        largura: item.largura ?? '',
        comprimento: item.comprimento ?? '',
        espessura: item.espessura ?? '',
        quantidade: item.quantidade ?? '',
        estoque_minimo: item.estoque_minimo ?? '',
        estoque_maximo: item.estoque_maximo ?? '',
      });
    }
  }, [item]);

  const handleChange = (e) => {
    setForm((f) => ({ ...f, [e.target.name]: e.target.value }));
    setErro('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setErro('');
    try {
      const payload = {
        descricao: form.descricao,
        largura: Number(form.largura),
        comprimento: Number(form.comprimento),
        espessura: Number(form.espessura),
        estoque_minimo: Number(form.estoque_minimo) || 0,
        estoque_maximo: Number(form.estoque_maximo) || 0,
        ...(!isEdit && { quantidade: Number(form.quantidade) || 0 }),
      };
      const saved = isEdit
        ? await updateMateriaPrima(item.id, payload)
        : await createMateriaPrima(payload);
      onSaved(saved);
    } catch (err) {
      setErro(err.response?.data?.erro || 'Erro ao guardar.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40">
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-lg mx-4">
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
          <h2 className="font-semibold text-gray-900">
            {isEdit ? 'Editar Matéria-Prima' : 'Nova Matéria-Prima'}
          </h2>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600">
            <X size={20} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          {erro && (
            <div className="text-sm text-red-700 bg-red-50 border border-red-200 rounded-lg px-3 py-2">
              {erro}
            </div>
          )}

          <div>
            <label className="label">Descrição *</label>
            <input
              name="descricao"
              value={form.descricao}
              onChange={handleChange}
              required
              className="input"
              placeholder="Ex: Chapa de aço"
            />
          </div>

          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className="label">Largura (mm) *</label>
              <input
                name="largura"
                type="number"
                step="0.001"
                min="0"
                value={form.largura}
                onChange={handleChange}
                required
                className="input"
                placeholder="0.000"
              />
            </div>
            <div>
              <label className="label">Comprimento (mm) *</label>
              <input
                name="comprimento"
                type="number"
                step="0.001"
                min="0"
                value={form.comprimento}
                onChange={handleChange}
                required
                className="input"
                placeholder="0.000"
              />
            </div>
            <div>
              <label className="label">Espessura (mm) *</label>
              <input
                name="espessura"
                type="number"
                step="0.001"
                min="0"
                value={form.espessura}
                onChange={handleChange}
                required
                className="input"
                placeholder="0.000"
              />
            </div>
          </div>

          {!isEdit && (
            <div>
              <label className="label">Quantidade inicial</label>
              <input
                name="quantidade"
                type="number"
                step="0.001"
                min="0"
                value={form.quantidade}
                onChange={handleChange}
                className="input"
                placeholder="0"
              />
            </div>
          )}

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="label">Stock mínimo</label>
              <input
                name="estoque_minimo"
                type="number"
                step="0.001"
                min="0"
                value={form.estoque_minimo}
                onChange={handleChange}
                className="input"
                placeholder="0"
              />
            </div>
            <div>
              <label className="label">Stock máximo</label>
              <input
                name="estoque_maximo"
                type="number"
                step="0.001"
                min="0"
                value={form.estoque_maximo}
                onChange={handleChange}
                className="input"
                placeholder="0"
              />
            </div>
          </div>

          <div className="flex justify-end gap-3 pt-2">
            <button type="button" onClick={onClose} className="btn-secondary">
              Cancelar
            </button>
            <button type="submit" disabled={loading} className="btn-primary">
              {loading ? 'A guardar...' : isEdit ? 'Guardar alterações' : 'Criar matéria-prima'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
