import { useEffect, useState } from 'react';
import { Package, TrendingDown, TrendingUp, AlertTriangle, ArrowRight } from 'lucide-react';
import { getDashboard } from '../api';
import { format } from 'date-fns';
import { pt } from 'date-fns/locale';
import { Link } from 'react-router-dom';

function StatCard({ label, value, icon: Icon, color, sub }) {
  return (
    <div className="card flex items-start justify-between">
      <div>
        <p className="text-sm text-gray-500">{label}</p>
        <p className="text-3xl font-bold text-gray-900 mt-1">{value}</p>
        {sub && <p className="text-xs text-gray-400 mt-1">{sub}</p>}
      </div>
      <div className={`p-3 rounded-xl ${color}`}>
        <Icon size={22} className="text-white" />
      </div>
    </div>
  );
}

export default function Dashboard() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getDashboard()
      .then(setData)
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-full">
        <p className="text-gray-400">A carregar...</p>
      </div>
    );
  }

  return (
    <div className="p-8 space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Dashboard</h1>
        <p className="text-gray-500 text-sm mt-1">Visão geral do stock da fábrica</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        <StatCard
          label="Total de materiais"
          value={data?.total_materias ?? 0}
          icon={Package}
          color="bg-blue-500"
        />
        <StatCard
          label="Unidades em stock"
          value={Number(data?.quantidade_total ?? 0).toFixed(0)}
          icon={TrendingUp}
          color="bg-green-500"
          sub="soma de todos os materiais"
        />
        <StatCard
          label="Stock abaixo do mínimo"
          value={data?.stock_baixo ?? 0}
          icon={AlertTriangle}
          color="bg-amber-500"
          sub="requer reposição"
        />
        <StatCard
          label="Stock acima do máximo"
          value={data?.stock_alto ?? 0}
          icon={TrendingDown}
          color="bg-purple-500"
          sub="em excesso"
        />
      </div>

      {/* Alertas de stock baixo */}
      {data?.stock_baixo > 0 && (
        <div className="bg-amber-50 border border-amber-200 rounded-xl px-5 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <AlertTriangle size={20} className="text-amber-600" />
            <span className="text-sm font-medium text-amber-800">
              {data.stock_baixo} material(is) abaixo do stock mínimo — verifique o inventário.
            </span>
          </div>
          <Link to="/materias-primas" className="text-sm text-amber-700 font-medium flex items-center gap-1 hover:underline">
            Ver <ArrowRight size={14} />
          </Link>
        </div>
      )}

      {/* Movimentações recentes */}
      <div className="card">
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-semibold text-gray-900">Últimas movimentações</h2>
          <Link to="/movimentacoes" className="text-sm text-blue-600 hover:underline flex items-center gap-1">
            Ver todas <ArrowRight size={14} />
          </Link>
        </div>

        {data?.movimentacoes_recentes?.length === 0 ? (
          <p className="text-sm text-gray-400 py-4 text-center">Sem movimentações registadas.</p>
        ) : (
          <div className="divide-y divide-gray-100">
            {data?.movimentacoes_recentes?.map((mov) => (
              <div key={mov.id} className="flex items-center justify-between py-3 text-sm">
                <div className="flex items-center gap-3">
                  <div className={`p-1.5 rounded-lg ${mov.quer_reduzir ? 'bg-red-100' : 'bg-green-100'}`}>
                    {mov.quer_reduzir
                      ? <TrendingDown size={14} className="text-red-600" />
                      : <TrendingUp size={14} className="text-green-600" />
                    }
                  </div>
                  <div>
                    <p className="font-medium text-gray-900">{mov.descricao}</p>
                    <p className="text-xs text-gray-400">
                      {format(new Date(mov.data), "d MMM yyyy 'às' HH:mm", { locale: pt })}
                    </p>
                  </div>
                </div>
                <span className={`font-semibold ${mov.quer_reduzir ? 'text-red-600' : 'text-green-600'}`}>
                  {mov.quer_reduzir ? '-' : '+'}{Number(mov.quantidade).toFixed(3)}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
