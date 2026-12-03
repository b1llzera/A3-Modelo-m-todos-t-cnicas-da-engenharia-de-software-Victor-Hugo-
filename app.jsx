import React, { useState, useMemo } from 'react';
import {
  Thermometer, Droplets, Wind, Sun, AlertTriangle, CheckCircle2,
  Activity, Search, FileText, Users, ListChecks, Database,
  Download, RefreshCw, Plus, X, ShieldCheck, Sprout, Cpu,
  Sliders, Clock, ArrowRight, Key, Link2, Layers
} from 'lucide-react';

// --- DADOS INICIAIS DAS ZONAS (Z-21 a Z-26) ---
const INITIAL_ZONES = [
  { id: 'Z-21', name: 'Zona Z-21 • Mudas Hidropônicas', crop: 'Alface Crespa', temp: 22.4, humidity: 68, co2: 430, status: 'normal', health: 96 },
  { id: 'Z-22', name: 'Zona Z-22 • Cultivo Folhosas', crop: 'Rúcula Orgânica', temp: 23.1, humidity: 65, co2: 445, status: 'normal', health: 94 },
  { id: 'Z-23', name: 'Zona Z-23 • Tomate Cereja A', crop: 'Tomate Sweet', temp: 24.8, humidity: 62, co2: 490, status: 'normal', health: 91 },
  { id: 'Z-24', name: 'Zona Z-24 • Estufa Experimental', crop: 'Morango Albion', temp: 31.2, humidity: 44, co2: 610, status: 'alert', health: 68 },
  { id: 'Z-25', name: 'Zona Z-25 • Ervas Aromáticas', crop: 'Manjericão Roxo', temp: 23.6, humidity: 66, co2: 455, status: 'normal', health: 95 },
  { id: 'Z-26', name: 'Zona Z-26 • Floricultura Protegida', crop: 'Orquídea Phalaenopsis', temp: 22.0, humidity: 72, co2: 420, status: 'normal', health: 98 },
];

const HOURS = ['00h', '03h', '06h', '09h', '12h', '15h', '18h', '21h'];

function generateZoneCurve(zoneId, isAlert = false) {
  const base = isAlert ? 28.5 : 21.5 + (parseInt(zoneId.split('-')[1], 10) % 4) * 0.6;
  return HOURS.map((hour, idx) => {
    const diurnal = Math.sin((idx / (HOURS.length - 1)) * Math.PI) * (isAlert ? 4.2 : 3.1);
    const jitter = (Math.random() - 0.5) * 1.4;
    return {
      hour,
      value: Number((base + diurnal + jitter).toFixed(1)),
    };
  });
}

const INITIAL_REQUIREMENTS = [
  { id: 'RF01', type: 'Funcional', module: 'Monitoramento', desc: 'Exibir telemetria em tempo real de temperatura, umidade e CO₂ por zona.', status: 'Concluído' },
  { id: 'RF02', type: 'Funcional', module: 'Monitoramento', desc: 'Classificar automaticamente zonas em Normal ou Alerta com base em limiares.', status: 'Concluído' },
  { id: 'RF03', type: 'Funcional', module: 'Visualização', desc: 'Renderizar gráfico SVG de variação térmica de 24h dinâmico por zona selecionada.', status: 'Concluído' },
  { id: 'RF04', type: 'Funcional', module: 'Automação', desc: 'Permitir acionamento individual de Ventilação, Irrigação e Iluminação UV por zona.', status: 'Concluído' },
  { id: 'RF05', type: 'Funcional', module: 'Automação', desc: 'Atualizar leituras microclimáticas e registrar eventos no histórico ao acionar atuadores.', status: 'Concluído' },
  { id: 'RF06', type: 'Funcional', module: 'Análise de Risco', desc: 'Calcular Score de Risco ponderado por Pareto e exibir indicadores radiais (Gauges).', status: 'Concluído' },
  { id: 'RF07', type: 'Funcional', module: 'Relatórios', desc: 'Exportar relatórios técnicos e status das estufas em arquivo PDF nativo (PDF 1.4).', status: 'Concluído' },
  { id: 'RF26', type: 'Funcional', module: 'Banco de Dados', desc: 'Exibir Dicionário de Dados Físico com tipagem SQL e badges de chaves PK e FK.', status: 'Concluído' },
  { id: 'RF27', type: 'Funcional', module: 'Banco de Dados', desc: 'Renderizar Diagrama Entidade-Relacionamento (DER) interativo nativo sem dependências externas.', status: 'Concluído' },
  { id: 'RF28', type: 'Funcional', module: 'Requisitos', desc: 'Disponibilizar modal interativo para cadastro dinâmico de novos requisitos com ID automático.', status: 'Concluído' },
  { id: 'RNF01', type: 'Não Funcional', module: 'Usabilidade', desc: 'Interface responsiva em Tailwind CSS com feedback visual imediato para alertas críticos.', status: 'Concluído' },
  { id: 'RNF02', type: 'Não Funcional', module: 'Confiabilidade', desc: 'Geração de gráficos vetoriais e documentos PDF 100% client-side sem bloqueios de iframe.', status: 'Concluído' },
  { id: 'RNF03', type: 'Não Funcional', module: 'Manutenibilidade', desc: 'Arquitetura modular preparada para integração futura com sensores IoT ESP32 e APIs REST.', status: 'Em andamento' },
];

const DB_TABLES = [
  {
    name: 'estufas',
    description: 'Cadastro principal das unidades produtivas protegidas.',
    columns: [
      { name: 'id_estufa', type: 'INT', key: 'PK' },
      { name: 'nome', type: 'VARCHAR(100)', key: null },
      { name: 'localizacao', type: 'VARCHAR(150)', key: null },
      { name: 'area_m2', type: 'DECIMAL(8,2)', key: null },
      { name: 'status_operacional', type: 'ENUM', key: null },
    ],
  },
  {
    name: 'zonas_cultivo',
    description: 'Subdivisões internas de monitoramento microclimático (Z-21 a Z-26).',
    columns: [
      { name: 'id_zona', type: 'VARCHAR(10)', key: 'PK' },
      { name: 'id_estufa', type: 'INT', key: 'FK' },
      { name: 'cultura_atual', type: 'VARCHAR(80)', key: null },
      { name: 'temp_ideal_min', type: 'DECIMAL(4,1)', key: null },
      { name: 'temp_ideal_max', type: 'DECIMAL(4,1)', key: null },
    ],
  },
  {
    name: 'sensores',
    description: 'Dispositivos IoT instalados em cada zona de cultivo.',
    columns: [
      { name: 'id_sensor', type: 'INT', key: 'PK' },
      { name: 'id_zona', type: 'VARCHAR(10)', key: 'FK' },
      { name: 'tipo_grandeza', type: 'ENUM', key: null },
      { name: 'modelo_hardware', type: 'VARCHAR(60)', key: null },
      { name: 'ativo', type: 'BOOLEAN', key: null },
    ],
  },
  {
    name: 'leituras_telemetria',
    description: 'Séries temporais coletadas continuamente pelos sensores.',
    columns: [
      { name: 'id_leitura', type: 'BIGINT', key: 'PK' },
      { name: 'id_sensor', type: 'INT', key: 'FK' },
      { name: 'valor_medido', type: 'DECIMAL(6,2)', key: null },
      { name: 'coletado_em', type: 'TIMESTAMP', key: null },
    ],
  },
  {
    name: 'atuadores',
    description: 'Equipamentos de controle climático (ventilação, irrigação, UV).',
    columns: [
      { name: 'id_atuador', type: 'INT', key: 'PK' },
      { name: 'id_zona', type: 'VARCHAR(10)', key: 'FK' },
      { name: 'tipo_atuador', type: 'ENUM', key: null },
      { name: 'estado_ligado', type: 'BOOLEAN', key: null },
    ],
  },
  {
    name: 'eventos_alertas',
    description: 'Histórico de acionamentos manuais/automáticos e anomalias.',
    columns: [
      { name: 'id_evento', type: 'INT', key: 'PK' },
      { name: 'id_zona', type: 'VARCHAR(10)', key: 'FK' },
      { name: 'id_usuario', type: 'INT', key: 'FK' },
      { name: 'descricao', type: 'TEXT', key: null },
      { name: 'registrado_em', type: 'TIMESTAMP', key: null },
    ],
  },
  {
    name: 'usuarios',
    description: 'Operadores, agrônomos e administradores do sistema.',
    columns: [
      { name: 'id_usuario', type: 'INT', key: 'PK' },
      { name: 'nome_completo', type: 'VARCHAR(120)', key: null },
      { name: 'email', type: 'VARCHAR(120)', key: null },
      { name: 'perfil_acesso', type: 'ENUM', key: null },
    ],
  },
];

// --- GERADOR NATIVO DE PDF 1.4 ---
function downloadNativePDF(filename, title, lines) {
  const escapePdfText = (str) =>
    String(str)
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/\\/g, '\\\\')
      .replace(/\(/g, '\\(')
      .replace(/\)/g, '\\)');

  let streamContent = '';
  // Cabeçalho verde VitaGuard
  streamContent += '0.08 0.45 0.25 rg\n36 742 540 44 re f\n';
  streamContent += 'BT\n/F1 15 Tf\n1 1 1 rg\n48 759 Td\n(' + escapePdfText(title) + ') Tj\nET\n';

  let y = 716;
  lines.forEach((line) => {
    if (y < 52) return;
    const isHeader = line.startsWith('==');
    const cleanLine = line.replace(/^==\s*/, '');
    streamContent += `BT\n/F1 ${isHeader ? 11 : 9.5} Tf\n${isHeader ? '0.08 0.45 0.25' : '0.15 0.18 0.22'} rg\n42 ${y} Td\n(${escapePdfText(cleanLine)}) Tj\nET\n`;
    y -= isHeader ? 20 : 15;
  });

  const objects = [
    '1 0 obj << /Type /Catalog /Pages 2 0 R >> endobj',
    '2 0 obj << /Type /Pages /Kids [3 0 R] /Count 1 >> endobj',
    '3 0 obj << /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Contents 4 0 R /Resources << /Font << /F1 5 0 R >> >> >> endobj',
    `4 0 obj << /Length ${streamContent.length} >> stream\n${streamContent}\nendstream endobj`,
    '5 0 obj << /Type /Font /Subtype /Type1 /BaseFont /Helvetica >> endobj',
  ];

  let pdf = '%PDF-1.4\n';
  const offsets = [0];
  objects.forEach((obj) => {
    offsets.push(pdf.length);
    pdf += obj + '\n';
  });
  const xrefOffset = pdf.length;
  pdf += `xref\n0 ${objects.length + 1}\n0000000000 65535 f \n`;
  offsets.slice(1).forEach((off) => {
    pdf += String(off).padStart(10, '0') + ' 00000 n \n';
  });
  pdf += `trailer << /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xrefOffset}\n%%EOF`;

  const blob = new Blob([pdf], { type: 'application/pdf' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  return url;
}

export default function App() {
  const [activeTab, setActiveTab] = useState('estufas');
  const [zones, setZones] = useState(INITIAL_ZONES);
  const [selectedZoneId, setSelectedZoneId] = useState('Z-21');
  const [curves, setCurves] = useState(() => {
    const initial = {};
    INITIAL_ZONES.forEach((z) => {
      initial[z.id] = generateZoneCurve(z.id, z.status === 'alert');
    });
    return initial;
  });

  const [actuators, setActuators] = useState(() => {
    const state = {};
    INITIAL_ZONES.forEach((z) => {
      state[z.id] = { ventilation: false, irrigation: false, uv: false };
    });
    return state;
  });

  const [events, setEvents] = useState([
    { time: '14:20', zone: 'Z-24', text: 'Alerta térmico detectado: temperatura atingiu 31.2°C.' },
    { time: '12:05', zone: 'Z-21', text: 'Ciclo preventivo de irrigação concluído com sucesso.' },
    { time: '09:30', zone: 'Z-26', text: 'Calibração automática de sensores CO₂ finalizada.' },
  ]);

  const [searchQuery, setSearchQuery] = useState('');
  const [requirements, setRequirements] = useState(INITIAL_REQUIREMENTS);
  const [isReqModalOpen, setIsReqModalOpen] = useState(false);
  const [newReq, setNewReq] = useState({ id: 'RF29', type: 'Funcional', module: 'Monitoramento', desc: '', status: 'Futuro' });
  const [lastPdfUrl, setLastPdfUrl] = useState(null);

  const selectedZone = useMemo(
    () => zones.find((z) => z.id === selectedZoneId) || zones[0],
    [zones, selectedZoneId]
  );

  const currentCurve = curves[selectedZone.id] || [];
  const currentActuators = actuators[selectedZone.id] || { ventilation: false, irrigation: false, uv: false };

  const handleRegenerateData = () => {
    const updatedCurves = {};
    zones.forEach((z) => {
      updatedCurves[z.id] = generateZoneCurve(z.id, z.status === 'alert');
    });
    setCurves(updatedCurves);
  };

  const toggleActuator = (key, label) => {
    const nextState = !currentActuators[key];
    setActuators((prev) => ({
      ...prev,
      [selectedZone.id]: { ...prev[selectedZone.id], [key]: nextState },
    }));

    setZones((prev) =>
      prev.map((z) => {
        if (z.id !== selectedZone.id) return z;
        let temp = z.temp;
        let humidity = z.humidity;
        if (key === 'ventilation') temp = Number((temp + (nextState ? -3.0 : 3.0)).toFixed(1));
        if (key === 'irrigation') humidity = Math.min(98, Math.max(20, humidity + (nextState ? 10 : -10)));
        if (key === 'uv') temp = Number((temp + (nextState ? 1.0 : -1.0)).toFixed(1));
        const status = temp > 28.5 ? 'alert' : 'normal';
        const health = status === 'alert' ? 68 : Math.min(99, z.health + (nextState ? 4 : -2));
        return { ...z, temp, humidity, status, health };
      })
    );

    const now = new Date();
    const timeStr = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
    setEvents((prev) => [
      {
        time: timeStr,
        zone: selectedZone.id,
        text: `${label} ${nextState ? 'LIGADA' : 'DESLIGADA'} manualmente pelo operador.`,
      },
      ...prev,
    ]);
  };

  const handleExportZonePdf = () => {
    const lines = [
      `== Relatorio Operacional - ${selectedZone.name}`,
      `Cultura Monitorada: ${selectedZone.crop} | Status: ${selectedZone.status.toUpperCase()}`,
      `Temperatura Atual: ${selectedZone.temp} C | Umidade: ${selectedZone.humidity}% | CO2: ${selectedZone.co2} ppm`,
      `Atuadores Ativos: Ventilacao=${currentActuators.ventilation ? 'ON' : 'OFF'}, Irrigacao=${currentActuators.irrigation ? 'ON' : 'OFF'}, UV=${currentActuators.uv ? 'ON' : 'OFF'}`,
      '== Curva Termica (24h)',
      ...currentCurve.map((pt) => `Horario ${pt.hour}: ${pt.value} C`),
      '== Ultimos Eventos Registrados',
      ...events.slice(0, 5).map((ev) => `[${ev.time}] (${ev.zone}) ${ev.text}`),
    ];
    const url = downloadNativePDF(`VitaGuard_Estufas_Zona_${selectedZone.id}.pdf`, 'VitaGuard Estufas - Telemetria', lines);
    setLastPdfUrl(url);
  };

  const openAddReqModal = () => {
    const rfCount = requirements.filter((r) => r.type === 'Funcional').length + 22;
    setNewReq({ id: `RF${rfCount}`, type: 'Funcional', module: 'Monitoramento', desc: '', status: 'Futuro' });
    setIsReqModalOpen(true);
  };

  const handleAddRequirement = (e) => {
    e.preventDefault();
    if (!newReq.desc.trim()) return;
    setRequirements((prev) => [...prev, newReq]);
    setIsReqModalOpen(false);
  };

  // Cálculo dos pontos SVG do gráfico térmico
  const svgPoints = useMemo(() => {
    if (!currentCurve.length) return '';
    const minVal = 18;
    const maxVal = 35;
    return currentCurve
      .map((pt, i) => {
        const x = 40 + (i / (currentCurve.length - 1)) * 520;
        const y = 170 - ((pt.value - minVal) / (maxVal - minVal)) * 130;
        return `${x},${y}`;
      })
      .join(' ');
  }, [currentCurve]);

  const filteredZones = zones.filter(
    (z) =>
      z.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      z.crop.toLowerCase().includes(searchQuery.toLowerCase()) ||
      z.id.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const navTabs = [
    { id: 'estufas', label: 'Estufas', icon: Sprout },
    { id: 'painel', label: 'Painel', icon: Activity },
    { id: 'buscador', label: 'Buscador', icon: Search },
    { id: 'relatorios', label: 'Relatórios', icon: FileText },
    { id: 'usuarios', label: 'Usuários', icon: Users },
    { id: 'requisitos', label: 'Requisitos', icon: ListChecks },
    { id: 'dados', label: 'Dados (DB)', icon: Database },
  ];

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 font-sans">
      {/* NAVBAR SUPERIOR */}
      <header className="bg-emerald-900 text-white shadow-md sticky top-0 z-20">
        <div className="max-w-7xl mx-auto px-4 py-3 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="bg-emerald-500/20 p-2 rounded-xl border border-emerald-400/30">
              <ShieldCheck className="w-6 h-6 text-emerald-300" />
            </div>
            <div>
              <h1 className="font-bold text-lg tracking-tight">VitaGuard Estufas</h1>
              <p className="text-xs text-emerald-200">Monitoramento Microclimático & Automação IoT</p>
            </div>
          </div>

          <nav className="flex flex-wrap gap-1.5">
            {navTabs.map((tab) => {
              const Icon = tab.icon;
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-medium transition ${
                    active
                      ? 'bg-emerald-500 text-white shadow-sm'
                      : 'text-emerald-100 hover:bg-emerald-800/70'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  {tab.label}
                </button>
              );
            })}
          </nav>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 py-6">
        {/* ABA 1: ESTUFAS */}
        {activeTab === 'estufas' && (
          <div className="space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <h2 className="text-xl font-bold text-slate-900">Visão Geral das Estufas</h2>
                <p className="text-sm text-slate-500">Selecione uma zona abaixo para inspecionar a curva térmica e acionar atuadores.</p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={handleRegenerateData}
                  className="flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-white border border-slate-200 text-slate-700 text-sm font-medium hover:bg-slate-100 transition"
                >
                  <RefreshCw className="w-4 h-4 text-emerald-600" />
                  Novos Dados
                </button>
                <button
                  onClick={handleExportZonePdf}
                  className="flex items-center gap-1.5 px-4 py-2 rounded-lg bg-emerald-600 text-white text-sm font-medium hover:bg-emerald-700 transition shadow-sm"
                >
                  <Download className="w-4 h-4" />
                  Baixar PDF
                </button>
              </div>
            </div>

            {lastPdfUrl && (
              <div className="bg-emerald-50 border border-emerald-200 text-emerald-800 px-4 py-2.5 rounded-xl flex items-center justify-between text-sm">
                <span>Relatório PDF gerado com sucesso para <strong>{selectedZone.id}</strong>.</span>
                <a href={lastPdfUrl} download={`VitaGuard_Estufas_Zona_${selectedZone.id}.pdf`} className="font-semibold underline">
                  Baixar Novamente
                </a>
              </div>
            )}

            {/* MAPA DE ZONAS INTERATIVO */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {zones.map((zone) => {
                const isSelected = zone.id === selectedZone.id;
                const isAlert = zone.status === 'alert';
                return (
                  <button
                    key={zone.id}
                    onClick={() => setSelectedZoneId(zone.id)}
                    className={`text-left p-4 rounded-2xl border transition-all ${
                      isSelected
                        ? 'bg-white border-emerald-500 ring-2 ring-emerald-500/20 shadow-md'
                        : 'bg-white border-slate-200 hover:border-emerald-300 shadow-sm'
                    }`}
                  >
                    <div className="flex items-center justify-between mb-2">
                      <span className="font-bold text-sm text-slate-900">{zone.id}</span>
                      <span
                        className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold ${
                          isAlert ? 'bg-red-100 text-red-700' : 'bg-emerald-100 text-emerald-700'
                        }`}
                      >
                        {isAlert ? <AlertTriangle className="w-3.5 h-3.5" /> : <CheckCircle2 className="w-3.5 h-3.5" />}
                        {isAlert ? 'Alerta Térmico' : 'Normal'}
                      </span>
                    </div>
                    <p className="text-sm font-medium text-slate-700 truncate">{zone.crop}</p>
                    <div className="mt-3 grid grid-cols-3 gap-2 text-xs text-slate-600 bg-slate-50 p-2 rounded-xl">
                      <div className="flex items-center gap-1">
                        <Thermometer className="w-3.5 h-3.5 text-rose-500" />
                        <span>{zone.temp}°C</span>
                      </div>
                      <div className="flex items-center gap-1">
                        <Droplets className="w-3.5 h-3.5 text-sky-500" />
                        <span>{zone.humidity}%</span>
                      </div>
                      <div className="flex items-center gap-1">
                        <Wind className="w-3.5 h-3.5 text-teal-600" />
                        <span>{zone.co2}ppm</span>
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>

            {/* GRÁFICO TÉRMICO + ATUADORES + HISTÓRICO */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {/* Gráfico SVG */}
              <div className="lg:col-span-2 bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
                <div className="flex items-center justify-between mb-4">
                  <div>
                    <h3 className="font-bold text-slate-900">Variação Térmica (24h) — {selectedZone.name}</h3>
                    <p className="text-xs text-slate-500">Atualizado dinamicamente conforme a zona selecionada no mapa</p>
                  </div>
                  <span className="text-sm font-semibold px-3 py-1 rounded-lg bg-slate-100 text-slate-700">
                    Atual: {selectedZone.temp}°C
                  </span>
                </div>

                <svg viewBox="0 0 600 210" className="w-full h-56 overflow-visible">
                  {[20, 25, 30, 35].map((t) => {
                    const y = 170 - ((t - 18) / 17) * 130;
                    return (
                      <g key={t}>
                        <line x1="40" y1={y} x2="560" y2={y} stroke="#e2e8f0" strokeDasharray="4 4" />
                        <text x="8" y={y + 4} fontSize="11" fill="#64748b">{t}°C</text>
                      </g>
                    );
                  })}
                  <polyline
                    fill="none"
                    stroke={selectedZone.status === 'alert' ? '#ef4444' : '#10b981'}
                    strokeWidth="3"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    points={svgPoints}
                  />
                  {currentCurve.map((pt, i) => {
                    const x = 40 + (i / (currentCurve.length - 1)) * 520;
                    const y = 170 - ((pt.value - 18) / 17) * 130;
                    return (
                      <g key={pt.hour}>
                        <circle
                          cx={x}
                          cy={y}
                          r="4.5"
                          fill="#ffffff"
                          stroke={selectedZone.status === 'alert' ? '#ef4444' : '#10b981'}
                          strokeWidth="2.5"
                        />
                        <text x={x - 10} y="195" fontSize="11" fill="#64748b">{pt.hour}</text>
                        <text x={x - 12} y={y - 10} fontSize="10" fontWeight="600" fill="#334155">{pt.value}°</text>
                      </g>
                    );
                  })}
                </svg>
              </div>

              {/* Controle de Atuadores */}
              <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex flex-col justify-between">
                <div>
                  <div className="flex items-center gap-2 mb-4">
                    <Sliders className="w-5 h-5 text-emerald-600" />
                    <h3 className="font-bold text-slate-900">Controle de Atuadores ({selectedZone.id})</h3>
                  </div>

                  <div className="space-y-3">
                    {[
                      { key: 'ventilation', label: 'Ventilação Principal', effect: '-3.0°C na zona', icon: Wind },
                      { key: 'irrigation', label: 'Irrigação Gotejamento', effect: '+10% umidade', icon: Droplets },
                      { key: 'uv', label: 'Iluminação UV Auxiliar', effect: '+1.0°C fotossíntese', icon: Sun },
                    ].map((item) => {
                      const Icon = item.icon;
                      const active = currentActuators[item.key];
                      return (
                        <div
                          key={item.key}
                          className={`p-3 rounded-xl border flex items-center justify-between transition ${
                            active ? 'bg-emerald-50/70 border-emerald-300' : 'bg-slate-50 border-slate-200'
                          }`}
                        >
                          <div className="flex items-center gap-3">
                            <Icon className={`w-5 h-5 ${active ? 'text-emerald-600 animate-pulse' : 'text-slate-400'}`} />
                            <div>
                              <p className="text-sm font-semibold text-slate-800">{item.label}</p>
                              <p className="text-xs text-slate-500">{item.effect}</p>
                            </div>
                          </div>
                          <button
                            onClick={() => toggleActuator(item.key, item.label)}
                            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition ${
                              active ? 'bg-emerald-600 text-white' : 'bg-slate-200 text-slate-700 hover:bg-slate-300'
                            }`}
                          >
                            {active ? 'LIGADO' : 'DESLIGADO'}
                          </button>
                        </div>
                      );
                    })}
                  </div>
                </div>

                <div className="mt-5 pt-4 border-t border-slate-100">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-2 flex items-center gap-1">
                    <Clock className="w-3.5 h-3.5" /> Registro de Eventos
                  </h4>
                  <div className="space-y-2 max-h-36 overflow-y-auto pr-1">
                    {events.map((ev, idx) => (
                      <div key={idx} className="text-xs bg-slate-50 p-2 rounded-lg border border-slate-100">
                        <span className="font-bold text-emerald-700">[{ev.time}] {ev.zone}:</span>{' '}
                        <span className="text-slate-600">{ev.text}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ABA 2: PAINEL */}
        {activeTab === 'painel' && (
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
              <p className="text-xs text-slate-500 font-medium">Temperatura Média Global</p>
              <p className="text-2xl font-bold text-slate-900 mt-1">
                {(zones.reduce((acc, z) => acc + z.temp, 0) / zones.length).toFixed(1)}°C
              </p>
              <span className="text-xs text-emerald-600 font-medium">Faixa ideal: 21°C – 26°C</span>
            </div>
            <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
              <p className="text-xs text-slate-500 font-medium">Umidade Relativa Média</p>
              <p className="text-2xl font-bold text-slate-900 mt-1">
                {Math.round(zones.reduce((acc, z) => acc + z.humidity, 0) / zones.length)}%
              </p>
              <span className="text-xs text-sky-600 font-medium">Controle hídrico ativo</span>
            </div>
            <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
              <p className="text-xs text-slate-500 font-medium">Zonas em Alerta</p>
              <p className="text-2xl font-bold text-rose-600 mt-1">
                {zones.filter((z) => z.status === 'alert').length} / {zones.length}
              </p>
              <span className="text-xs text-slate-500">Priorização Pareto ativa</span>
            </div>
            <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
              <p className="text-xs text-slate-500 font-medium">Índice Médio de Saúde</p>
              <p className="text-2xl font-bold text-emerald-600 mt-1">
                {Math.round(zones.reduce((acc, z) => acc + z.health, 0) / zones.length)}%
              </p>
              <span className="text-xs text-emerald-600 font-medium">Operação estável</span>
            </div>
          </div>
        )}

        {/* ABA 3: BUSCADOR */}
        {activeTab === 'buscador' && (
          <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-4">
            <div className="relative">
              <Search className="w-5 h-5 text-slate-400 absolute left-3.5 top-2.5" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Buscar por zona (ex: Z-24) ou cultura (ex: Morango, Alface)..."
                className="w-full pl-11 pr-4 py-2 border border-slate-200 rounded-xl text-sm focus:outline-none focus:border-emerald-500"
              />
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {filteredZones.map((z) => (
                <div key={z.id} className="p-4 rounded-xl border border-slate-200 flex items-center justify-between">
                  <div>
                    <h4 className="font-bold text-slate-900">{z.name}</h4>
                    <p className="text-xs text-slate-500">Cultura: {z.crop} • Score de Saúde: {z.health}%</p>
                  </div>
                  <div className="text-right text-xs font-semibold">
                    <p>{z.temp}°C • {z.humidity}%</p>
                    <p className={z.status === 'alert' ? 'text-rose-600' : 'text-emerald-600'}>
                      Risco: {100 - z.health}%
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ABA 4: RELATÓRIOS */}
        {activeTab === 'relatorios' && (
          <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-lg font-bold text-slate-900">Relatório Analítico Consolidado</h2>
                <p className="text-sm text-slate-500">Saúde operacional por setor e diagnóstico de risco.</p>
              </div>
              <button
                onClick={() =>
                  downloadNativePDF(
                    'VitaGuard_Relatorio_Analitico.pdf',
                    'VitaGuard Estufas - Relatorio Analitico',
                    zones.map((z) => `${z.id} (${z.crop}): Temp=${z.temp}C | Umid=${z.humidity}% | Saude=${z.health}%`)
                  )
                }
                className="flex items-center gap-1.5 px-4 py-2 rounded-lg bg-emerald-600 text-white text-sm font-medium hover:bg-emerald-700"
              >
                <Download className="w-4 h-4" /> Baixar Relatório PDF
              </button>
            </div>
            <table className="w-full text-sm text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-200 text-slate-500">
                  <th className="py-2">Zona</th>
                  <th className="py-2">Cultura</th>
                  <th className="py-2">Temp.</th>
                  <th className="py-2">Umidade</th>
                  <th className="py-2">Saúde</th>
                </tr>
              </thead>
              <tbody>
                {zones.map((z) => (
                  <tr key={z.id} className="border-b border-slate-100">
                    <td className="py-2.5 font-bold">{z.id}</td>
                    <td className="py-2.5">{z.crop}</td>
                    <td className="py-2.5">{z.temp}°C</td>
                    <td className="py-2.5">{z.humidity}%</td>
                    <td className="py-2.5 font-semibold text-emerald-700">{z.health}%</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* ABA 5: USUÁRIOS */}
        {activeTab === 'usuarios' && (
          <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
            <h2 className="text-lg font-bold text-slate-900 mb-4">Equipe & Controle de Acesso</h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {[
                { name: 'Victor Hugo Carlos Moreira', role: 'Arquiteto de Software & Dados', access: 'Administrador' },
                { name: 'Prof. Msc. Edquel B. Prado Farias', role: 'Orientador Acadêmico', access: 'Auditor' },
                { name: 'Operador Agrícola Turno A', role: 'Técnico de Estufas', access: 'Operador Atuadores' },
              ].map((u, idx) => (
                <div key={idx} className="p-4 rounded-xl border border-slate-200 bg-slate-50">
                  <p className="font-bold text-slate-900 text-sm">{u.name}</p>
                  <p className="text-xs text-slate-500 mt-0.5">{u.role}</p>
                  <span className="inline-block mt-2 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-100 text-emerald-800">
                    {u.access}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ABA 6: MATRIZ DE REQUISITOS */}
        {activeTab === 'requisitos' && (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <h2 className="text-xl font-bold text-slate-900">Matriz de Requisitos</h2>
                <p className="text-sm text-slate-500">Rastreabilidade funcional e não funcional do VitaGuard Estufas.</p>
              </div>
              <button
                onClick={openAddReqModal}
                className="flex items-center gap-1.5 px-4 py-2 rounded-lg bg-emerald-600 text-white text-sm font-medium hover:bg-emerald-700 shadow-sm"
              >
                <Plus className="w-4 h-4" /> Adicionar Requisito
              </button>
            </div>

            <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
              <table className="w-full text-sm text-left">
                <thead className="bg-slate-50 border-b border-slate-200 text-slate-600">
                  <tr>
                    <th className="px-4 py-3">Código</th>
                    <th className="px-4 py-3">Tipo</th>
                    <th className="px-4 py-3">Módulo</th>
                    <th className="px-4 py-3">Descrição</th>
                    <th className="px-4 py-3">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {requirements.map((req) => (
                    <tr key={req.id} className="hover:bg-slate-50/60">
                      <td className="px-4 py-3 font-bold text-emerald-700">{req.id}</td>
                      <td className="px-4 py-3 text-xs">{req.type}</td>
                      <td className="px-4 py-3 text-xs font-medium">{req.module}</td>
                      <td className="px-4 py-3 text-slate-700">{req.desc}</td>
                      <td className="px-4 py-3">
                        <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-100 text-emerald-800">
                          {req.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {isReqModalOpen && (
              <div className="fixed inset-0 bg-slate-900/50 flex items-center justify-center p-4 z-50">
                <form onSubmit={handleAddRequirement} className="bg-white rounded-2xl max-w-md w-full p-6 space-y-4 shadow-xl">
                  <div className="flex items-center justify-between">
                    <h3 className="font-bold text-lg text-slate-900">Novo Requisito</h3>
                    <button type="button" onClick={() => setIsReqModalOpen(false)}>
                      <X className="w-5 h-5 text-slate-400" />
                    </button>
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="text-xs font-semibold text-slate-600">Código</label>
                      <input
                        value={newReq.id}
                        onChange={(e) => setNewReq({ ...newReq, id: e.target.value })}
                        className="w-full mt-1 px-3 py-2 border border-slate-200 rounded-lg text-sm"
                      />
                    </div>
                    <div>
                      <label className="text-xs font-semibold text-slate-600">Tipo</label>
                      <select
                        value={newReq.type}
                        onChange={(e) => setNewReq({ ...newReq, type: e.target.value })}
                        className="w-full mt-1 px-3 py-2 border border-slate-200 rounded-lg text-sm"
                      >
                        <option>Funcional</option>
                        <option>Não Funcional</option>
                      </select>
                    </div>
                  </div>
                  <div>
                    <label className="text-xs font-semibold text-slate-600">Módulo</label>
                    <input
                      value={newReq.module}
                      onChange={(e) => setNewReq({ ...newReq, module: e.target.value })}
                      className="w-full mt-1 px-3 py-2 border border-slate-200 rounded-lg text-sm"
                    />
                  </div>
                  <div>
                    <label className="text-xs font-semibold text-slate-600">Descrição</label>
                    <textarea
                      required
                      rows={3}
                      value={newReq.desc}
                      onChange={(e) => setNewReq({ ...newReq, desc: e.target.value })}
                      className="w-full mt-1 px-3 py-2 border border-slate-200 rounded-lg text-sm"
                      placeholder="Descreva o comportamento esperado..."
                    />
                  </div>
                  <div className="flex justify-end gap-2">
                    <button type="button" onClick={() => setIsReqModalOpen(false)} className="px-4 py-2 text-sm text-slate-600">
                      Cancelar
                    </button>
                    <button type="submit" className="px-4 py-2 rounded-lg bg-emerald-600 text-white text-sm font-semibold">
                      Salvar Requisito
                    </button>
                  </div>
                </form>
              </div>
            )}
          </div>
        )}

        {/* ABA 7: DADOS (DB) — DICIONÁRIO FÍSICO + DIAGRAMA DER NATIVO */}
        {activeTab === 'dados' && (
          <div className="space-y-8">
            {/* PARTE 1: MODELO FÍSICO / DICIONÁRIO DE DADOS */}
            <div>
              <div className="flex items-center gap-2 mb-4">
                <Layers className="w-5 h-5 text-emerald-600" />
                <div>
                  <h2 className="text-xl font-bold text-slate-900">Modelo Físico de Banco de Dados (Dicionário de Dados)</h2>
                  <p className="text-sm text-slate-500">Estrutura relacional das 7 entidades com tipagem SQL e chaves PK/FK.</p>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {DB_TABLES.map((table) => (
                  <div key={table.name} className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
                    <div className="bg-slate-900 text-white px-4 py-2.5 flex items-center justify-between">
                      <span className="font-mono text-sm font-bold text-emerald-400">{table.name}</span>
                      <span className="text-[11px] text-slate-400">{table.columns.length} colunas</span>
                    </div>
                    <p className="px-4 py-2 text-xs text-slate-500 border-b border-slate-100">{table.description}</p>
                    <div className="divide-y divide-slate-100">
                      {table.columns.map((col) => (
                        <div key={col.name} className="px-4 py-2 flex items-center justify-between text-xs">
                          <div className="flex items-center gap-1.5">
                            {col.key === 'PK' && (
                              <span className="px-1.5 py-0.5 rounded bg-amber-100 text-amber-800 font-bold text-[10px]">PK</span>
                            )}
                            {col.key === 'FK' && (
                              <span className="px-1.5 py-0.5 rounded bg-sky-100 text-sky-800 font-bold text-[10px]">FK</span>
                            )}
                            <span className="font-mono font-medium text-slate-800">{col.name}</span>
                          </div>
                          <span className="font-mono text-[11px] text-slate-400">{col.type}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* PARTE 2: DIAGRAMA ENTIDADE-RELACIONAMENTO (DER) INTERATIVO */}
            <div className="bg-slate-900 text-white p-6 rounded-2xl shadow-md border border-slate-800">
              <div className="mb-5">
                <h3 className="text-lg font-bold text-emerald-400">Diagrama Entidade-Relacionamento (DER)</h3>
                <p className="text-xs text-slate-400">Representação visual das cardinalidades (1:N) entre estufas, zonas, sensores, leituras e atuadores.</p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-4 gap-4 items-center">
                <div className="p-4 rounded-xl bg-slate-800 border border-emerald-500/40">
                  <p className="font-mono font-bold text-emerald-300 text-sm">ESTUFAS</p>
                  <p className="text-xs text-slate-400 mt-1">PK: id_estufa</p>
                  <span className="inline-block mt-2 text-[11px] bg-emerald-500/20 text-emerald-300 px-2 py-0.5 rounded">1 : N</span>
                </div>

                <div className="p-4 rounded-xl bg-slate-800 border border-sky-500/40">
                  <p className="font-mono font-bold text-sky-300 text-sm">ZONAS_CULTIVO</p>
                  <p className="text-xs text-slate-400 mt-1">PK: id_zona | FK: id_estufa</p>
                  <span className="inline-block mt-2 text-[11px] bg-sky-500/20 text-sky-300 px-2 py-0.5 rounded">1 : N</span>
                </div>

                <div className="space-y-3">
                  <div className="p-3.5 rounded-xl bg-slate-800 border border-amber-500/40">
                    <p className="font-mono font-bold text-amber-300 text-sm">SENSORES</p>
                    <p className="text-xs text-slate-400">PK: id_sensor | FK: id_zona</p>
                  </div>
                  <div className="p-3.5 rounded-xl bg-slate-800 border border-purple-500/40">
                    <p className="font-mono font-bold text-purple-300 text-sm">ATUADORES</p>
                    <p className="text-xs text-slate-400">PK: id_atuador | FK: id_zona</p>
                  </div>
                </div>

                <div className="space-y-3">
                  <div className="p-3.5 rounded-xl bg-slate-800 border border-slate-600">
                    <p className="font-mono font-bold text-slate-200 text-sm">LEITURAS_TELEMETRIA</p>
                    <p className="text-xs text-slate-400">PK: id_leitura | FK: id_sensor</p>
                  </div>
                  <div className="p-3.5 rounded-xl bg-slate-800 border border-slate-600">
                    <p className="font-mono font-bold text-slate-200 text-sm">EVENTOS_ALERTAS</p>
                    <p className="text-xs text-slate-400">PK: id_evento | FK: id_zona, id_usuario</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
