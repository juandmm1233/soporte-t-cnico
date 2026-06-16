/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Client, Computer, Maintenance } from '../types';
import { formatCurrency, formatDateLegible } from '../utils/pdf';
import { 
  Building2, 
  User, 
  Laptop, 
  Wrench, 
  DollarSign, 
  AlertCircle, 
  CheckCircle,
  Clock,
  ArrowRight,
  TrendingUp,
  Cpu
} from 'lucide-react';

interface DashboardProps {
  clients: Client[];
  computers: Computer[];
  maintenances: Maintenance[];
  onNavigateToTab: (tab: string) => void;
  onSelectComputerForHistory: (computerId: string) => void;
}

export default function Dashboard({ 
  clients, 
  computers, 
  maintenances, 
  onNavigateToTab,
  onSelectComputerForHistory
}: DashboardProps) {

  // Cálculos estadísticos
  const totalClients = clients.length;
  const empresasCount = clients.filter(c => c.type === 'Empresa').length;
  const particularesCount = clients.filter(c => c.type === 'Particular').length;

  const totalComputers = computers.length;
  const totalMaint = maintenances.length;
  
  const mantsCompletesOrDelivered = maintenances.filter(m => m.status === 'Completado' || m.status === 'Entregado');
  const mantsInProgress = maintenances.filter(m => m.status === 'En Progreso');
  const mantsPendientes = maintenances.filter(m => m.status === 'Pendiente');

  // Ingresos totales (Suma de precios de mantenimientos completados y entregados)
  const totalRevenue = mantsCompletesOrDelivered.reduce((sum, curr) => sum + curr.price, 0);
  
  // Equipos con su historial financiero (Suma invertida por equipo)
  const statsByComputer = computers.map(pc => {
    const pcMants = maintenances.filter(m => m.computerId === pc.id);
    const totalSpent = pcMants.reduce((sum, curr) => sum + curr.price, 0);
    return {
      pc,
      totalSpent,
      maintCount: pcMants.length
    };
  }).sort((a, b) => b.totalSpent - a.totalSpent).slice(0, 4);

  // Tipos de mantenimiento counts
  const maintTypeCounts = maintenances.reduce((acc, curr) => {
    acc[curr.type] = (acc[curr.type] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);

  const recentServices = [...maintenances]
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
    .slice(0, 4);  return (
    <div className="space-y-6 animate-fade-in" id="dashboard-container">
      {/* Banner Principal */}
      <div className="bg-zinc-900 border border-zinc-800 text-zinc-100 rounded-2xl p-6 relative overflow-hidden shadow-xl shadow-zinc-950/40">
        <div className="absolute top-0 right-0 p-8 opacity-10 pointer-events-none">
          <Wrench size={160} className="text-indigo-500 animate-pulse" />
        </div>
        <div className="relative z-10 max-w-xl">
          <span className="bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 px-3 py-1 rounded-full text-xs font-mono font-medium tracking-wider">
            SISTEMA DE GESTIÓN TÉCNICA
          </span>
          <h1 className="text-3xl font-sans font-medium tracking-tight mt-3 text-zinc-100">
            Mantenimiento de Cómputo
          </h1>
          <p className="text-zinc-400 text-sm mt-2 leading-relaxed">
            Organiza el registro de computadores para empresas y particulares. Controla las especificaciones técnicas detailed, genera reportes de facturación, y exporta fichas de servicio técnico certificadas en formato PDF al instante.
          </p>
          <div className="mt-4 flex flex-wrap gap-2">
            <button 
              id="dash-btn-add-maint"
              onClick={() => onNavigateToTab('mantenimientos')}
              className="bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold py-2 px-4 rounded-lg flex items-center gap-1.5 transition-colors cursor-pointer shadow-lg shadow-indigo-600/15"
            >
              <Wrench size={14} /> Registrar Mantenimiento
            </button>
            <button 
              id="dash-btn-add-client"
              onClick={() => onNavigateToTab('clientes')}
              className="bg-zinc-800 hover:bg-zinc-700 text-zinc-300 text-xs font-semibold py-2 px-4 rounded-lg flex items-center gap-1.5 border border-zinc-700 transition-colors cursor-pointer"
            >
              <Building2 size={14} /> Gestión de Clientes
            </button>
          </div>
        </div>
      </div>

      {/* Grid de Métricas Principales */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4" id="dashboard-metrics-grid">
        {/* Metrica Clientes */}
        <div className="bg-zinc-900 border border-zinc-800/80 rounded-xl p-5 shadow-lg flex items-start justify-between">
          <div className="space-y-1">
            <span className="text-xs font-medium text-zinc-400 font-sans block">Clientes Activos</span>
            <span className="text-2xl font-bold font-sans text-zinc-100 block">{totalClients}</span>
            <div className="flex items-center gap-2 mt-2 text-xs font-mono text-zinc-400">
              <span className="flex items-center gap-0.5"><Building2 size={11} /> {empresasCount} Corp.</span>
              <span className="text-zinc-700">•</span>
              <span className="flex items-center gap-0.5"><User size={11} /> {particularesCount} Part.</span>
            </div>
          </div>
          <div className="p-3 bg-zinc-950 border border-zinc-800 rounded-lg text-zinc-300">
            <Building2 size={20} />
          </div>
        </div>

        {/* Metrica Equipos */}
        <div className="bg-zinc-900 border border-zinc-800/80 rounded-xl p-5 shadow-lg flex items-start justify-between">
          <div className="space-y-1">
            <span className="text-xs font-medium text-zinc-400 font-sans block">Equipos Registrados</span>
            <span className="text-2xl font-bold font-sans text-zinc-100 block">{totalComputers}</span>
            <div className="flex items-center gap-2 mt-2 text-xs font-mono text-zinc-400">
              <span className="flex items-center gap-0.5">
                <Laptop size={11} /> {computers.filter(c => c.type === 'Portátil').length} Laptops
              </span>
              <span className="text-zinc-700">•</span>
              <span className="flex items-center gap-0.5">
                <Cpu size={11} /> {computers.filter(c => c.type === 'Escritorio').length} Desktops
              </span>
            </div>
          </div>
          <div className="p-3 bg-indigo-950/40 border border-indigo-850/50 rounded-lg text-indigo-400">
            <Laptop size={20} />
          </div>
        </div>

        {/* Metrica Mantenimientos */}
        <div className="bg-zinc-900 border border-zinc-800/80 rounded-xl p-5 shadow-lg flex items-start justify-between">
          <div className="space-y-1">
            <span className="text-xs font-medium text-zinc-400 font-sans block">Servicios Técnicos</span>
            <span className="text-2xl font-bold font-sans text-zinc-100 block">{totalMaint}</span>
            <div className="flex items-center gap-2 mt-2 text-[10px] font-mono">
              <span className="text-emerald-400 bg-emerald-950/40 border border-emerald-900/30 px-1 py-0.5 rounded flex items-center gap-0.5">
                <CheckCircle size={10} /> {mantsCompletesOrDelivered.length} Ok
              </span>
              <span className="text-amber-400 bg-amber-955/40 border border-amber-900/30 px-1 py-0.5 rounded flex items-center gap-0.5">
                <Clock size={10} /> {mantsInProgress.length} Proc.
              </span>
              <span className="text-rose-400 bg-rose-955/40 border border-rose-909/30 px-1 py-0.5 rounded flex items-center gap-0.5">
                <AlertCircle size={10} /> {mantsPendientes.length} Pend
              </span>
            </div>
          </div>
          <div className="p-3 bg-amber-950/40 border border-amber-850/50 rounded-lg text-amber-400">
            <Wrench size={20} />
          </div>
        </div>

        {/* Metrica Facturación */}
        <div className="bg-zinc-900 border border-zinc-800/80 rounded-xl p-5 shadow-lg flex items-start justify-between">
          <div className="space-y-1">
            <span className="text-xs font-medium text-zinc-400 font-sans block">Recaudado / Facturado</span>
            <span className="text-2xl font-bold font-sans text-emerald-400 block">{formatCurrency(totalRevenue)}</span>
            <div className="flex items-center gap-1 mt-2 text-xs text-zinc-400 font-mono">
              <TrendingUp size={11} className="text-emerald-500" />
              <span>Facturación completada</span>
            </div>
          </div>
          <div className="p-3 bg-emerald-950/40 border border-emerald-850/50 rounded-lg text-emerald-400">
            <DollarSign size={20} />
          </div>
        </div>
      </div>

      {/* Secciones de Gráficos e Historial */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6" id="dashboard-graphics-columns">
        
        {/* Columna Izquierda & Centro: Datos y Trabajo Actual */}
        <div className="lg:col-span-2 space-y-6">
          
          {/* Gráfico de Categorías de Mantenimiento con puro Tailwind CSS (gorgeous design!) */}
          <div className="bg-zinc-900 border border-zinc-800/80 rounded-xl p-5 shadow-lg">
            <h3 className="text-sm font-semibold text-zinc-100 font-sans mb-4 flex items-center gap-2">
              <TrendingUp size={16} className="text-indigo-400" /> Mantenimiento por Categoría
            </h3>
            
            <div className="space-y-3">
              {['Preventivo', 'Correctivo', 'Mejora/Upgrade', 'Garantía', 'Otro'].map((type) => {
                const count = maintTypeCounts[type] || 0;
                const percentage = totalMaint > 0 ? (count / totalMaint) * 100 : 0;
                
                // Color mapping
                let barColor = 'bg-indigo-650';
                if (type === 'Correctivo') barColor = 'bg-rose-500';
                if (type === 'Mejora/Upgrade') barColor = 'bg-emerald-500';
                if (type === 'Garantía') barColor = 'bg-amber-550';
                if (type === 'Otro') barColor = 'bg-zinc-500';

                return (
                  <div key={type} className="space-y-1">
                    <div className="flex justify-between items-center text-xs font-mono">
                      <span className="text-zinc-300 font-medium">{type}</span>
                      <span className="text-zinc-500">{count} servicios ({Math.round(percentage)}%)</span>
                    </div>
                    <div className="w-full bg-zinc-950 rounded-full h-2 border border-zinc-800/50">
                      <div 
                        className={`h-1.5 rounded-full transition-all duration-500 ${barColor}`}
                        style={{ width: `${Math.max(percentage, 2)}%` }}
                      ></div>
                    </div>
                  </div>
                );
              })}
            </div>
            
            <div className="mt-5 p-3 bg-zinc-950/40 rounded-lg border border-zinc-805/50 flex items-center justify-between text-xs text-zinc-500 font-mono">
              <span>* Basado en la suma total del historial activo</span>
              <span className="text-zinc-400">Total: {totalMaint} órdenes</span>
            </div>
          </div>

          {/* Mantenimientos Recientes / Historial de Actividad */}
          <div className="bg-zinc-900 border border-zinc-800/80 rounded-xl p-5 shadow-lg">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-sm font-semibold text-zinc-100 font-sans flex items-center gap-2">
                <Wrench size={16} className="text-amber-400" /> Mantenimientos Recientes
              </h3>
              <button 
                id="dash-link-see-all-maints"
                onClick={() => onNavigateToTab('mantenimientos')}
                className="text-xs font-mono font-medium text-indigo-400 hover:text-indigo-300 hover:underline flex items-center gap-1 cursor-pointer"
              >
                Ver todos <ArrowRight size={12} />
              </button>
            </div>

            {recentServices.length === 0 ? (
              <div className="py-8 text-center text-zinc-500 text-xs font-mono">
                No hay mantenimientos registrados aún.
              </div>
            ) : (
              <div className="divide-y divide-zinc-800/80">
                {recentServices.map((m) => {
                  const pc = computers.find(c => c.id === m.computerId);
                  const client = clients.find(c => c.id === m.clientId);
                  
                  let statusBg = 'bg-zinc-800 text-zinc-300 border border-zinc-700/50';
                  if (m.status === 'Completado' || m.status === 'Entregado') statusBg = 'bg-emerald-950/40 text-emerald-405 border border-emerald-900/30';
                  if (m.status === 'En Progreso') statusBg = 'bg-amber-955/40 text-amber-405 border border-amber-900/30';
                  if (m.status === 'Pendiente') statusBg = 'bg-rose-955/40 text-rose-405 border border-rose-909/30';

                  return (
                    <div key={m.id} className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2 first:pt-0 last:pb-0">
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="text-xs font-mono font-bold text-zinc-200">
                            {pc ? `${pc.brand} ${pc.model}` : 'PC Desconocido'}
                          </span>
                          <span className={`text-[10px] px-2 py-0.5 rounded font-mono font-semibold ${statusBg}`}>
                            {m.status}
                          </span>
                        </div>
                        <p className="text-xs text-zinc-400 mt-1">
                          Cliente: <span className="font-medium text-zinc-200">{client?.name || 'Invitado'}</span>
                          <span className="mx-1.5 text-zinc-700">•</span>
                          Fecha: <span className="font-mono text-zinc-300">{formatDateLegible(m.date)}</span>
                        </p>
                        <p className="text-[11px] text-zinc-500 line-clamp-1 mt-0.5">
                          {m.tasksDone}
                        </p>
                      </div>
                      <div className="text-right sm:self-center flex flex-row sm:flex-col items-center sm:items-end justify-between sm:justify-center border-t sm:border-t-0 border-zinc-800 pt-2 sm:pt-0">
                        <span className="text-zinc-500 text-[10px] uppercase font-mono block sm:hidden">Precio:</span>
                        <span className="text-sm font-mono font-bold text-indigo-300 block">
                          {formatCurrency(m.price)}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        {/* Columna Derecha: Top PC Costos (Reparaciones Caras) */}
        <div className="space-y-6">
          {/* Equipos con Mayor Costo Técnico Acumulado */}
          <div className="bg-zinc-900 border border-zinc-800/80 rounded-xl p-5 shadow-lg">
            <h3 className="text-sm font-semibold text-zinc-100 font-sans mb-3 flex items-center gap-2">
              <DollarSign size={16} className="text-emerald-400" /> Equipos con mayor inversión
            </h3>
            <p className="text-xs text-zinc-400 mb-4 leading-normal">
              Equipos que han requerido mayor gasto técnico en reparación o mejoras.
            </p>

            <div className="space-y-3">
              {statsByComputer.map(({ pc, totalSpent, maintCount }) => {
                const client = clients.find(c => c.id === pc.clientId);
                return (
                  <div 
                    key={pc.id} 
                    className="p-3 bg-zinc-950/40 hover:bg-zinc-800/50 border border-zinc-800/60 rounded-lg transition-colors flex items-center justify-between cursor-pointer"
                    onClick={() => {
                      onSelectComputerForHistory(pc.id);
                      onNavigateToTab('equipos');
                    }}
                    title="Ver historial detallado de este equipo"
                  >
                    <div className="space-y-0.5">
                      <div className="flex items-center gap-1.5">
                        <Laptop size={13} className="text-zinc-455" />
                        <span className="text-xs font-bold text-zinc-200 line-clamp-1">
                          {pc.brand} {pc.model}
                        </span>
                      </div>
                      <span className="text-[10px] text-zinc-500 block line-clamp-1">
                        S/N: {pc.serialNumber} • Client: {client?.name.split(' ')[0]}
                      </span>
                      <span className="inline-block bg-indigo-950/55 text-indigo-400 text-[9px] px-1.5 py-0.5 rounded font-mono mt-1 border border-indigo-900/30">
                        {maintCount} servicios
                      </span>
                    </div>
                    
                    <div className="text-right">
                      <span className="text-xs font-mono font-bold text-emerald-400 block">
                        {formatCurrency(totalSpent)}
                      </span>
                      <span className="text-[9px] text-zinc-555 font-mono">
                        acumulado
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
            
            <button 
              id="dash-link-see-all-pcs"
              onClick={() => onNavigateToTab('equipos')}
              className="w-full text-center text-xs font-semibold text-indigo-400 hover:text-indigo-300 py-2 border border-dashed border-zinc-800 hover:border-indigo-500/30 mt-4 rounded-lg block cursor-pointer transition-colors"
            >
              Ver Inventario de Equipos
            </button>
          </div>

          {/* Información y Soporte */}
          <div className="bg-zinc-900 border border-zinc-800/60 rounded-xl p-5 shadow-lg space-y-3">
            <h4 className="text-xs font-semibold uppercase tracking-wider text-zinc-300 font-sans flex items-center gap-1.5">
              <AlertCircle size={14} className="text-indigo-400" /> Ayuda del Sistema
            </h4>
            <div className="text-xs text-zinc-400 space-y-2 leading-relaxed">
              <p>
                <strong>✔ Empresas / Particulares:</strong> En la pestaña <em>Clientes</em>, puedes filtrar por sector y generar informes consolidados de todos sus PCs agrupados en un solo PDF corporativo.
              </p>
              <p>
                <strong>✔ Descarga única:</strong> En la pestaña <em>Mantenimientos</em>, descarga para cada sesión una cotización/servicio imprimible listo con firma de recibo presencial.
              </p>
              <p>
                <strong>✔ Registro de Costo:</strong> Agrega el precio de manera individual para cada reparación, para que los balances financieros se consoliden de inmediato en tu panel de control.
              </p>
            </div>
          </div>

        </div>

      </div>
    </div>
  );
}
