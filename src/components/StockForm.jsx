import { useState, useEffect } from 'react';
import { TrendingUp, TrendingDown } from 'lucide-react';
import { getMateriasPrimas, createStock } from '../api';

export default function StockForm({ materiaPrimaId: initialId, onSaved }) {
  const [materias, setMaterias] = useState([]);
  const [form, setForm] = useState({
    materia_prima_id: initialId || '',
    quer_reduzir: false,
    quantidade: '',
    observacao: '',
  });
  const [loading, setLoading] = useState(false);
  const [erro, setErro] = useState('');
  const [sucesso, setSucesso] = useState('');
  const [materiaAtual, setMateriaAtual] = useState(null);

  useEffect(() => {
    getMateriasPrimas().then(setMaterias);
  }, []);

  useEffect(() => {
    if (form.materia_prima_id) {
      const mp = materias.find((m) => m.id === Number(form.materia_prima_id));
      setMateriaAtual(mp || null);
    } else {
      setMateriaAtual(null);
    }
  }, [form.materia_prima_id, materias]);

  // Se o ID inicial mudar (scan de QR), atualiza
  useEffect(() => {
    if (initialId) {
      setForm((f) => ({ ...f, materia_prima_id: initialId }));
    }
  }, [initialId]);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setForm((f) => ({ ...f, [name]: type === 'checkbox' ? checked : value }));
    setErro('');
    setSucesso('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setErro('');
    setSucesso('');
    try {
      const result = await createStock({
        materia_prima_id: Number(form.materia_prima_id),
        quer_reduzir: form.quer_reduzir,
        quantidade: Number(form.quantidade),
        observacao: form.observacao || undefined,
      });
      setSucesso(
        `${form.quer_reduzir ? 'Saída' : 'Entrada'} registada! Stock atual: ${result.quantidade_atual}`
      );
      setForm((f) => ({ ...f, quantidade: '', observacao: '' }));
      if (onSaved) onSaved(result);
      // Atualizar a lista de matérias para refletir novo stock
      getMateriasPrimas().then(setMaterias);
    } catch (err) {
      setErro(err.response?.data?.erro || 'Erro ao registar movimentação.');
    } finally {
      setLoading(false);
    }
  };

  const stockStatus = () => {
    if (!materiaAtual) return null;
    const q = Number(materiaAtual.quantidade);
    const min = Number(materiaAtual.estoque_minimo);
    const max = Number(materiaAtual.estoque_maximo);
    if (min > 0 && q <= min) return { label: 'Stock baixo', cls: 'badge-baixo' };
    if (max > 0 && q >= max) return { label: 'Stock alto', cls: 'badge-alto' };
    return { label: 'Normal', cls: 'badge-ok' };
  };

  const status = stockStatus();

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      {erro && (
        <div className="text-sm text-red-700 bg-red-50 border border-red-200 rounded-lg px-3 py-2">
          {erro}
        </div>
      )}
      {sucesso && (
        <div className="text-sm text-green-700 bg-green-50 border border-green-200 rounded-lg px-3 py-2">
          {sucesso}
        </div>
      )}

      {/* Selecionar matéria-prima */}
      <div>
        <label className="label">Matéria-Prima *</label>
        <select
          name="materia_prima_id"
          value={form.materia_prima_id}
          onChange={handleChange}
          required
          className="input"
        >
          <option value="">Selecionar...</option>
          {materias.map((m) => (
            <option key={m.id} value={m.id}>
              {m.descricao} — {m.largura}×{m.comprimento}×{m.espessura}mm
            </option>
          ))}
        </select>
      </div>

      {/* Info do stock atual */}
      {materiaAtual && (
        <div className="bg-gray-50 rounded-lg p-3 flex items-center justify-between text-sm">
          <span className="text-gray-600">Stock atual:</span>
          <div className="flex items-center gap-2">
            <span className="font-semibold text-gray-900">{Number(materiaAtual.quantidade)}</span>
            {status && <span className={status.cls}>{status.label}</span>}
          </div>
        </div>
      )}

      {/* Tipo de movimentação */}
      <div>
        <label className="label">Tipo de movimento *</label>
        <div className="grid grid-cols-2 gap-3">
          <button
            type="button"
            onClick={() => setForm((f) => ({ ...f, quer_reduzir: false }))}
            className={`flex items-center justify-center gap-2 py-3 rounded-xl border-2 font-medium text-sm transition-colors ${
              !form.quer_reduzir
                ? 'border-green-500 bg-green-50 text-green-700'
                : 'border-gray-200 bg-white text-gray-500 hover:border-gray-300'
            }`}
          >
            <TrendingUp size={18} />
            Entrada
          </button>
          <button
            type="button"
            onClick={() => setForm((f) => ({ ...f, quer_reduzir: true }))}
            className={`flex items-center justify-center gap-2 py-3 rounded-xl border-2 font-medium text-sm transition-colors ${
              form.quer_reduzir
                ? 'border-red-500 bg-red-50 text-red-700'
                : 'border-gray-200 bg-white text-gray-500 hover:border-gray-300'
            }`}
          >
            <TrendingDown size={18} />
            Saída
          </button>
        </div>
      </div>

      {/* Quantidade */}
      <div>
        <label className="label">Quantidade *</label>
        <input
          name="quantidade"
          type="number"
          step="0.001"
          min="0.001"
          value={form.quantidade}
          onChange={handleChange}
          required
          className="input"
          placeholder="0"
        />
      </div>

      {/* Observação */}
      <div>
        <label className="label">Observação (opcional)</label>
        <textarea
          name="observacao"
          value={form.observacao}
          onChange={handleChange}
          className="input resize-none"
          rows={2}
          placeholder="Ex: Receção de encomenda, produção do dia..."
        />
      </div>

      <button
        type="submit"
        disabled={loading}
        className={`w-full py-3 rounded-xl font-medium text-sm transition-colors ${
          form.quer_reduzir
            ? 'bg-red-600 hover:bg-red-700 text-white'
            : 'bg-green-600 hover:bg-green-700 text-white'
        } disabled:opacity-50`}
      >
        {loading ? 'A registar...' : `Registar ${form.quer_reduzir ? 'saída' : 'entrada'}`}
      </button>
    </form>
  );
}
