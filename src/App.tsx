import React, { useState } from 'react';
import { 
  AreaChart, Area, BarChart, Bar, PieChart, Pie, Cell, 
  XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, Line 
} from 'recharts';
import { 
  ArrowDownIcon, ArrowUpIcon, MinusIcon, Upload, Download, 
  TrendingDown, AlertTriangle, CheckCircle 
} from 'lucide-react';

// ==========================================
// 1. DADOS DE EXEMPLO (MOCKS)
// ==========================================
const totais = {
  receitaBruta: { orcado: 41212815.31, realizado: 27290327.68 },
  receitaLiquida: { orcado: 37255223.48, realizado: 24689869.98 },
  lucroBruto: { orcado: 8820674.05, realizado: -157789.51 },
  resultadoOperacional: { orcado: 7185158.52, realizado: -1097812.77 },
  lucroLiquido: { orcado: 4352712.88, realizado: -724556.43 },
};

// Distribuindo os totais ficticiamente por 12 meses para visualização
const dadosMensais = [
  { mes: 'Jan', receitaOrcada: 3434401, receitaRealizada: 2274193, lucroOrcado: 362726, lucroRealizado: -60379 },
  { mes: 'Fev', receitaOrcada: 3434401, receitaRealizada: 2057489, lucroOrcado: 362726, lucroRealizado: -72455 },
  { mes: 'Mar', receitaOrcada: 3434401, receitaRealizada: 2282527, lucroOrcado: 362726, lucroRealizado: -45231 },
  { mes: 'Abr', receitaOrcada: 3434401, receitaRealizada: 2150000, lucroOrcado: 362726, lucroRealizado: -80120 },
  { mes: 'Mai', receitaOrcada: 3434401, receitaRealizada: 2300000, lucroOrcado: 362726, lucroRealizado: -55000 },
  { mes: 'Jun', receitaOrcada: 3434401, receitaRealizada: 2400000, lucroOrcado: 362726, lucroRealizado: -40000 },
  { mes: 'Jul', receitaOrcada: 3434401, receitaRealizada: 2100000, lucroOrcado: 362726, lucroRealizado: -90000 },
  { mes: 'Ago', receitaOrcada: 3434401, receitaRealizada: 2250000, lucroOrcado: 362726, lucroRealizado: -65000 },
  { mes: 'Set', receitaOrcada: 3434401, receitaRealizada: 2500000, lucroOrcado: 362726, lucroRealizado: -30000 },
  { mes: 'Out', receitaOrcada: 3434401, receitaRealizada: 2450000, lucroOrcado: 362726, lucroRealizado: -35000 },
  { mes: 'Nov', receitaOrcada: 3434401, receitaRealizada: 2350000, lucroOrcado: 362726, lucroRealizado: -45000 },
  { mes: 'Dez', receitaOrcada: 3434401, receitaRealizada: 2176118, lucroOrcado: 362726, lucroRealizado: -106371 },
];

const dadosComposicaoReceita = [
  { name: 'Camarão CELM', value: 12500000 },
  { name: 'Peixe CELM', value: 5200000 },
  { name: 'Camarão Terceiros', value: 6500000 },
  { name: 'Peixe Terceiros', value: 2090327 },
  { name: 'Outras (Gelo, etc)', value: 1000000 },
];

const CORES_PIE = ['#3B82F6', '#10B981', '#F59E0B', '#8B5CF6', '#64748B'];

const dadosMargens = [
  { name: 'Margem Bruta', orcado: 23.6, realizado: -0.6 },
  { name: 'Margem Operacional', orcado: 19.2, realizado: -4.4 },
  { name: 'Margem Líquida', orcado: 11.6, realizado: -2.9 },
];

// ==========================================
// 2. FUNÇÕES UTILITÁRIAS
// ==========================================
const formatCurrency = (value: number) => {
  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL',
    notation: 'compact',
    maximumFractionDigits: 1,
  }).format(value);
};

const formatPercent = (value: number) => `${value > 0 ? '+' : ''}${value.toFixed(1)}%`;

const calcVariacao = (orcado: number, realizado: number) => {
  if (orcado === 0) return 0;
  return ((realizado - orcado) / Math.abs(orcado)) * 100;
};

// ==========================================
// 3. COMPONENTES MENORES
// ==========================================
const KpiCard = ({ title, orcado, realizado, inverseColors = false }: { title: string, orcado: number, realizado: number, inverseColors?: boolean }) => {
  const variacao = calcVariacao(orcado, realizado);
  const isPositive = variacao >= 0;
  const isGood = inverseColors ? !isPositive : isPositive;
  const colorClass = isGood ? 'text-emerald-500' : 'text-red-500';

  return (
    <div className="bg-slate-800 p-5 rounded-xl border border-slate-700 shadow-lg flex flex-col gap-2 transition-all hover:border-slate-600">
      <h3 className="text-slate-400 text-xs font-bold uppercase tracking-wider">{title}</h3>
      <div className="flex items-end justify-between">
        <div className="text-2xl lg:text-3xl font-black text-slate-50 font-mono tracking-tighter">
          {formatCurrency(realizado)}
        </div>
        <div className={`flex items-center gap-1 text-sm font-bold ${colorClass} bg-slate-900/50 px-2 py-1 rounded`}>
          {variacao > 0 ? <ArrowUpIcon size={14} /> : variacao < 0 ? <ArrowDownIcon size={14} /> : <MinusIcon size={14} />}
          <span>{Math.abs(variacao).toFixed(1)}%</span>
        </div>
      </div>
      <div className="text-xs text-slate-400 mt-2 flex justify-between items-center border-t border-slate-700/50 pt-2">
        <span>Meta: <strong className="text-slate-300">{formatCurrency(orcado)}</strong></span>
        <span className="font-mono">Δ {formatCurrency(realizado - orcado)}</span>
      </div>
    </div>
  );
};

const CustomTooltip = ({ active, payload, label }: any) => {
  if (active && payload && payload.length) {
    return (
      <div className="bg-slate-900 border border-slate-700 p-3 rounded-lg shadow-xl">
        <p className="text-slate-300 font-bold mb-2">{label}</p>
        {payload.map((entry: any, index: number) => (
          <div key={index} className="flex items-center gap-2 text-sm">
            <div className="w-2 h-2 rounded-full" style={{ backgroundColor: entry.color }} />
            <span className="text-slate-400">{entry.name}:</span>
            <span className="text-slate-50 font-mono">{
              entry.name.includes('Margem') ? `${entry.value}%` : formatCurrency(entry.value)
            }</span>
          </div>
        ))}
      </div>
    );
  }
  return null;
};

// ==========================================
// 4. COMPONENTE PRINCIPAL (DASHBOARD)
// ==========================================
export default function DashboardExecutivo() {
  const [isKMode, setIsKMode] = useState(true); // Toggle para mostrar K em vez de números inteiros grandes

  return (
    <div className="min-h-screen bg-[#0F172A] text-slate-50 font-sans p-4 lg:p-8">
      
      {/* HEADER */}
      <header className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8 bg-slate-800/50 p-4 rounded-2xl border border-slate-700/50">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 bg-blue-600 rounded-xl flex items-center justify-center font-black text-2xl shadow-lg shadow-blue-500/20">
            C
          </div>
          <div>
            <h1 className="font-extrabold text-2xl tracking-tight text-white">Dashboard DRE</h1>
            <p className="text-sm text-slate-400 font-medium">COMPESCAL COMERCIO DE PESCADO ARACATIENSE LTDA</p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <button className="flex items-center gap-2 bg-slate-800 hover:bg-slate-700 border border-slate-600 px-4 py-2.5 rounded-lg text-sm font-semibold transition-all text-slate-200">
            <Upload size={18} /> Importar Base
          </button>
          <button className="flex items-center gap-2 bg-blue-600 hover:bg-blue-500 px-4 py-2.5 rounded-lg text-sm font-semibold transition-all shadow-lg shadow-blue-500/20 text-white">
            <Download size={18} /> Exportar PDF
          </button>
        </div>
      </header>

      {/* KPI GRID */}
      <section className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <KpiCard title="Receita Bruta" orcado={totais.receitaBruta.orcado} realizado={totais.receitaBruta.realizado} />
        <KpiCard title="Receita Líquida" orcado={totais.receitaLiquida.orcado} realizado={totais.receitaLiquida.realizado} />
        <KpiCard title="Lucro Bruto" orcado={totais.lucroBruto.orcado} realizado={totais.lucroBruto.realizado} />
        <KpiCard title="Lucro Líquido" orcado={totais.lucroLiquido.orcado} realizado={totais.lucroLiquido.realizado} />
      </section>

      {/* CHARTS GRID */}
      <section className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
        
        {/* GRÁFICO 1: EVOLUÇÃO MENSAL (Ocupa 2 colunas) */}
        <div className="lg:col-span-2 bg-slate-800 border border-slate-700 rounded-2xl p-6 shadow-lg">
          <h2 className="text-lg font-bold text-slate-100 mb-6">Evolução de Receita e Resultado (2025)</h2>
          <div className="h-[300px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={dadosMensais} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorRealizado" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#3B82F6" stopOpacity={0.8}/>
                    <stop offset="95%" stopColor="#3B82F6" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#334155" vertical={false} />
                <XAxis dataKey="mes" stroke="#94A3B8" fontSize={12} tickLine={false} axisLine={false} />
                <YAxis stroke="#94A3B8" fontSize={12} tickLine={false} axisLine={false} tickFormatter={(val) => `R$ ${(val/1000000).toFixed(1)}M`} />
                <Tooltip content={<CustomTooltip />} />
                <Legend iconType="circle" wrapperStyle={{ fontSize: '12px', paddingTop: '10px' }} />
                
                <Area type="monotone" dataKey="receitaRealizada" name="Receita Realizada" stroke="#3B82F6" strokeWidth={3} fillOpacity={1} fill="url(#colorRealizado)" />
                <Area type="monotone" dataKey="receitaOrcada" name="Receita Orçada" stroke="#94A3B8" strokeWidth={2} strokeDasharray="5 5" fill="none" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* PAINEL DE INSIGHTS (Ocupa 1 coluna) */}
        <div className="bg-slate-800 border border-slate-700 rounded-2xl p-6 shadow-lg flex flex-col gap-6">
          <h2 className="text-lg font-bold text-slate-100 flex items-center gap-2">
            <AlertTriangle className="text-amber-500" size={20} /> 
            Diagnóstico Executivo
          </h2>
          
          <div className="p-4 bg-red-500/10 border border-red-500/20 rounded-xl">
            <p className="text-red-400 font-medium text-sm leading-relaxed">
              A empresa está operando com um <strong className="text-red-300">déficit de R$ 724 mil</strong> (Lucro Líquido), representando uma variação crítica de -116% em relação à meta anual.
            </p>
          </div>

          <div className="flex-1 flex flex-col gap-4">
            <h3 className="text-xs font-bold text-slate-400 uppercase tracking-widest border-b border-slate-700 pb-2">Principais Alertas</h3>
            
            <div className="flex gap-3">
              <TrendingDown className="text-red-500 shrink-0 mt-0.5" size={16} />
              <p className="text-sm text-slate-300 leading-tight">
                <strong className="text-slate-100 block mb-0.5">Queda na Receita Bruta</strong> 
                O faturamento ficou R$ 13,9 milhões (-33,8%) abaixo da meta orçamentária.
              </p>
            </div>

            <div className="flex gap-3">
              <TrendingDown className="text-amber-500 shrink-0 mt-0.5" size={16} />
              <p className="text-sm text-slate-300 leading-tight">
                <strong className="text-slate-100 block mb-0.5">Margem Bruta Negativa</strong> 
                Os custos de serviços prestados e fabricação superaram a receita líquida.
              </p>
            </div>

            <div className="flex gap-3">
              <CheckCircle className="text-emerald-500 shrink-0 mt-0.5" size={16} />
              <p className="text-sm text-slate-300 leading-tight">
                <strong className="text-slate-100 block mb-0.5">Recomendação</strong> 
                Revisar precificação de prestação de serviços a terceiros e auditar os custos fixos operacionais.
              </p>
            </div>
          </div>
        </div>

      </section>

      {/* SECOND ROW CHARTS */}
      <section className="grid grid-cols-1 md:grid-cols-2 gap-6">
        
        {/* GRÁFICO 2: COMPOSIÇÃO DE RECEITA */}
        <div className="bg-slate-800 border border-slate-700 rounded-2xl p-6 shadow-lg">
          <h2 className="text-lg font-bold text-slate-100 mb-6 text-center">Composição da Receita (Realizado)</h2>
          <div className="h-[250px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={dadosComposicaoReceita}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={90}
                  paddingAngle={5}
                  dataKey="value"
                  stroke="none"
                >
                  {dadosComposicaoReceita.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={CORES_PIE[index % CORES_PIE.length]} />
                  ))}
                </Pie>
                <Tooltip content={<CustomTooltip />} />
                <Legend layout="vertical" verticalAlign="middle" align="right" wrapperStyle={{ fontSize: '12px', color: '#94A3B8' }} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* GRÁFICO 3: COMPARATIVO DE MARGENS */}
        <div className="bg-slate-800 border border-slate-700 rounded-2xl p-6 shadow-lg">
          <h2 className="text-lg font-bold text-slate-100 mb-6 text-center">Análise de Margens (%)</h2>
          <div className="h-[250px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={dadosMargens} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#334155" vertical={false} />
                <XAxis dataKey="name" stroke="#94A3B8" fontSize={12} tickLine={false} axisLine={false} />
                <YAxis stroke="#94A3B8" fontSize={12} tickLine={false} axisLine={false} tickFormatter={(val) => `${val}%`} />
                <Tooltip content={<CustomTooltip />} cursor={{fill: '#334155', opacity: 0.4}} />
                <Legend wrapperStyle={{ fontSize: '12px' }} />
                <Bar dataKey="orcado" name="Meta Orçada" fill="#94A3B8" radius={[4, 4, 0, 0]} />
                <Bar dataKey="realizado" name="Realizado" fill="#10B981" radius={[4, 4, 0, 0]}>
                  {
                    dadosMargens.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.realizado < 0 ? '#EF4444' : '#10B981'} />
                    ))
                  }
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

      </section>
    </div>
  );
}