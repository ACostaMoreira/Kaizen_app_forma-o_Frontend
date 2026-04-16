import { useEffect, useState, useCallback } from 'react';
import { TrendingUp, TrendingDown, Filter, X } from 'lucide-react';
import { getStocks, getMateriasPrimas } from '../api';
import { format } from 'date-fns';
import { pt } from 'date-fns/locale';

export default function MovimentacoesPage() {
  const [data, setData] = useState({ total: 0, movimentacoes: [] });
  const [materias, setMaterias] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filtros, setFiltros] = useState({
    materiaId: '',
    dataInicio: '',
    dataFim: '',
    tipo: '',
  });
  const [page, setPage] = useState(0);
  const PER_PAGE = 50;

  useEffect(() => { getMateriasPrimas().then(setMaterias); }, []);

  const load = useCallback(() => {
    setLoading(true);
    const params = {
      limit: PER_PAGE,
      offset: page * PER_PAGE,
      ...(filtros.materiaId && { materiaId: filtros.materiaId }),
      ...(filtros.dataInicio && { dataInicio: filtros.dataInicio }),
      ...(filtros.dataFim && { dataFim: filtros.dataFim }),
      ...(filtros.tipo && { tipo: filtros.tipo }),
    };
    getStocks(params)
      .then(setData)
      .finally(() => setLoading(false));
  }, [filtros, page]);

  useEffect(() => { load(); }, [load]);

  const handleFiltro = (e) => {
    setFiltros((f) => ({ ...f, [e.target.name]: e.target.value }));
    setPage(0);
  };

  const limparFiltros = () => {
    setFiltros({ materiaId: '', dataInicio: '', dataFim: '', tipo: '' });
    setPage(0);
  };

  const temFiltros = Object.values(filtros).some(Boolean);
  const totalPages = Math.ceil(data.total / PER_PAGE);

  return (
    <div className="p-8 space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Movimentações</h1>
        <p className="text-sm text-gray-500 mt-1">Histórico de entradas e saídas de stock</p>
      </div>

      {/* Filtros */}
      <div className="card">
        <div className="flex items-center gap-2 mb-4">
          <Filter size={16} className="text-gray-500" />
          <span className="text-sm font-medium text-gray-700">Filtros</span>
          {temFiltros && (
            <button onClick={limparFiltros} className="ml-auto flex items-center gap-1 text-xs text-gray-500 hover:text-gray-700">
              <X size={12} /> Limpar filtros
            </button>
          )}
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          <div>
            <label className="label">Matéria-prima</label>
            <select name="materiaId" value={filtros.materiaId} onChange={handleFiltro} className="input">
              <option value="">Todas</option>
              {materias.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.descricao}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="label">Tipo</label>
            <select name="tipo" value={filtros.tipo} onChange={handleFiltro} className="input">
              <option value="">Todos</option>
              <option value="entrada">Entradas</option>
              <option value="saida">Saídas</option>
            </select>
          </div>
          <div>
            <label className="label">Data início</label>
            <input type="date" name="dataInicio" value={filtros.dataInicio} onChange={handleFiltro} className="input" />
          </div>
          <div>
            <label className="label">Data fim</label>
            <input type="date" name="dataFim" value={filtros.dataFim} onChange={handleFiltro} className="input" />
          </div>
        </div>
      </div>

      {/* Tabela */}
      <div className="card p-0 overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-gray-50 border-b border-gray-100">
            <tr>
              <th className="text-left px-5 py-3 font-medium text-gray-600">Data</th>
              <th className="text-left px-5 py-3 font-medium text-gray-600">Matéria-Prima</th>
              <th className="text-left px-5 py-3 font-medium text-gray-600">Dimensões (mm)</th>
              <th className="text-center px-5 py-3 font-medium text-gray-600">Tipo</th>
              <th className="text-right px-5 py-3 font-medium text-gray-600">Quantidade</th>
              <th className="text-right px-5 py-3 font-medium text-gray-600">Stock resultante</th>
              <th className="text-left px-5 py-3 font-medium text-gray-600">Observação</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-50">
            {loading && (
              <tr>
                <td colSpan={7} className="text-center py-8 text-gray-400">A carregar...</td>
              </tr>
            )}
            {!loading && data.movimentacoes.length === 0 && (
              <tr>
                <td colSpan={7} className="text-center py-10 text-gray-400">
                  Nenhuma movimentação encontrada.
                </td>
              </tr>
            )}
            {data.movimentacoes.map((mov) => (
              <tr key={mov.id} className="hover:bg-gray-50/60 transition-colors">
                <td className="px-5 py-3.5 text-gray-600 whitespace-nowrap">
                  {format(new Date(mov.data), "d MMM yyyy HH:mm", { locale: pt })}
                </td>
                <td className="px-5 py-3.5 font-medium text-gray-900">{mov.descricao}</td>
                <td className="px-5 py-3.5 text-gray-500 text-xs whitespace-nowrap">
                  {Number(mov.largura).toFixed(1)} × {Number(mov.comprimento).toFixed(1)} × {Number(mov.espessura).toFixed(1)}
                </td>
                <td className="px-5 py-3.5 text-center">
                  {mov.quer_reduzir ? (
                    <span className="badge-saida flex items-center gap-1 justify-center">
                      <TrendingDown size={11} /> Saída
                    </span>
                  ) : (
                    <span className="badge-entrada flex items-center gap-1 justify-center">
                      <TrendingUp size={11} /> Entrada
                    </span>
                  )}
                </td>
                <td className={`px-5 py-3.5 text-right font-semibold ${mov.quer_reduzir ? 'text-red-600' : 'text-green-600'}`}>
                  {mov.quer_reduzir ? '-' : '+'}{Number(mov.quantidade).toFixed(3)}
                </td>
                <td className="px-5 py-3.5 text-right text-gray-700 font-medium">
                  {Number(mov.quantidade_resultante).toFixed(3)}
                </td>
                <td className="px-5 py-3.5 text-gray-500 text-xs max-w-xs truncate">
                  {mov.observacao || '—'}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Paginação */}
      <div className="flex items-center justify-between text-sm text-gray-500">
        <span>{data.total} movimentação(ões) no total</span>
        {totalPages > 1 && (
          <div className="flex items-center gap-2">
            <button
              onClick={() => setPage((p) => Math.max(0, p - 1))}
              disabled={page === 0}
              className="btn-secondary py-1.5 px-3 disabled:opacity-40"
            >
              Anterior
            </button>
            <span>
              {page + 1} / {totalPages}
            </span>
            <button
              onClick={() => setPage((p) => Math.min(totalPages - 1, p + 1))}
              disabled={page >= totalPages - 1}
              className="btn-secondary py-1.5 px-3 disabled:opacity-40"
            >
              Seguinte
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
