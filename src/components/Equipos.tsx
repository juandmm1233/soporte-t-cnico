/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { Client, Computer, ComputerType, Maintenance } from '../types';
import { generateComputerHistoryPDF, formatCurrency, formatDateLegible } from '../utils/pdf';
import { 
  Laptop, 
  Search, 
  Plus, 
  Edit, 
  Trash2, 
  FileText, 
  Cpu, 
  HardDrive, 
  HardHat,
  Monitor, 
  User, 
  Building2,
  Calendar,
  DollarSign, 
  X,
  FileDown
} from 'lucide-react';

interface EquiposProps {
  clients: Client[];
  computers: Computer[];
  maintenances: Maintenance[];
  onAddComputer: (computer: Omit<Computer, 'id' | 'createdAt'>) => void;
  onEditComputer: (computer: Computer) => void;
  onDeleteComputer: (id: string) => void;
  selectedComputerIdFromDashboard: string | null;
  onClearSelectedComputerId: () => void;
}

export default function Equipos({
  clients,
  computers,
  maintenances,
  onAddComputer,
  onEditComputer,
  onDeleteComputer,
  selectedComputerIdFromDashboard,
  onClearSelectedComputerId
}: EquiposProps) {
  // Búsqueda y filtrado
  const [searchTerm, setSearchTerm] = useState('');
  const [filterType, setFilterType] = useState<string>('Todos');
  const [selectedComputer, setSelectedComputer] = useState<Computer | null>(null);

  // Modal form de agregar/editar
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingComputer, setEditingComputer] = useState<Computer | null>(null);

  // Campos de formulario
  const [formClientId, setFormClientId] = useState('');
  const [formType, setFormType] = useState<ComputerType>('Escritorio');
  const [formBrand, setFormBrand] = useState('');
  const [formModel, setFormModel] = useState('');
  const [formSerialNumber, setFormSerialNumber] = useState('');
  const [formCpu, setFormCpu] = useState('');
  const [formRam, setFormRam] = useState('');
  const [formStorage, setFormStorage] = useState('');
  const [formGpu, setFormGpu] = useState('');
  const [formOs, setFormOs] = useState('');
  const [formExtraSpecs, setFormExtraSpecs] = useState('');
  const [formNotes, setFormNotes] = useState('');
  const [formEstimatedCost, setFormEstimatedCost] = useState<number>(0);

  // Auto-selección desde el Dashboard si existe un ID seleccionado
  useEffect(() => {
    if (selectedComputerIdFromDashboard) {
      const pc = computers.find(c => c.id === selectedComputerIdFromDashboard);
      if (pc) {
        setSelectedComputer(pc);
      }
      onClearSelectedComputerId();
    }
  }, [selectedComputerIdFromDashboard, computers, onClearSelectedComputerId]);

  // Filtrado de ordenadores
  const filteredComputers = computers.filter(c => {
    const client = clients.find(cl => cl.id === c.clientId);
    const clientName = client ? client.name.toLowerCase() : '';
    
    const matchesSearch = 
      c.brand.toLowerCase().includes(searchTerm.toLowerCase()) ||
      c.model.toLowerCase().includes(searchTerm.toLowerCase()) ||
      c.serialNumber.toLowerCase().includes(searchTerm.toLowerCase()) ||
      clientName.includes(searchTerm.toLowerCase());
      
    const matchesFilter = filterType === 'Todos' || c.type === filterType;
    return matchesSearch && matchesFilter;
  });

  // Limpiar y abrir form para agregar PC
  const handleOpenAddForm = () => {
    setEditingComputer(null);
    setFormClientId(clients[0]?.id || '');
    setFormType('Escritorio');
    setFormBrand('');
    setFormModel('');
    setFormSerialNumber('');
    setFormCpu('');
    setFormRam('16 GB DDR4');
    setFormStorage('512 GB SSD');
    setFormGpu('Gráficos Integrados');
    setFormOs('Windows 11 Home');
    setFormExtraSpecs('');
    setFormNotes('');
    setFormEstimatedCost(150000); // 150 mil pesos por defecto o aproximado
    setIsFormOpen(true);
  };

  // Cargar y abrir form para editar PC
  const handleOpenEditForm = (pc: Computer) => {
    setEditingComputer(pc);
    setFormClientId(pc.clientId);
    setFormType(pc.type);
    setFormBrand(pc.brand);
    setFormModel(pc.model);
    setFormSerialNumber(pc.serialNumber);
    setFormCpu(pc.cpu);
    setFormRam(pc.ram);
    setFormStorage(pc.storage);
    setFormGpu(pc.gpu || '');
    setFormOs(pc.os);
    setFormExtraSpecs(pc.extraSpecs || '');
    setFormNotes(pc.notes || '');
    setFormEstimatedCost(pc.estimatedCost || 0);
    setIsFormOpen(true);
  };

  // Guardar formulario
  const handleSubmitForm = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formClientId || !formBrand.trim() || !formModel.trim() || !formSerialNumber.trim()) {
      alert('Por favor complete los campos obligatorios: Cliente, Marca, Modelo y Serial.');
      return;
    }

    const payload = {
      clientId: formClientId,
      type: formType,
      brand: formBrand,
      model: formModel,
      serialNumber: formSerialNumber,
      cpu: formCpu,
      ram: formRam,
      storage: formStorage,
      gpu: formGpu,
      os: formOs,
      extraSpecs: formExtraSpecs,
      notes: formNotes,
      estimatedCost: Number(formEstimatedCost)
    };

    if (editingComputer) {
      onEditComputer({
        ...editingComputer,
        ...payload
      });
    } else {
      onAddComputer(payload);
    }

    setIsFormOpen(false);
    setEditingComputer(null);
  };

  // Validar y confirmar eliminación
  const handleDeleteCheck = (id: string, label: string) => {
    const pcMants = maintenances.filter(m => m.computerId === id);
    if (pcMants.length > 0) {
      if (!confirm(`¡ADVERTENCIA! Este equipo tiene ${pcMants.length} mantenimientos grabados. Si lo eliminas, estos registros técnicos se borrarán también. ¿Estás seguro de eliminar el computador "${label}"?`)) {
        return;
      }
    } else {
      if (!confirm(`¿Deseas eliminar el computador "${label}"?`)) {
        return;
      }
    }

    onDeleteComputer(id);
    if (selectedComputer?.id === id) {
      setSelectedComputer(null);
    }
  };

  // Generar reporte individual del PC con su historial completo
  const handleDownloadComputerHistory = (pc: Computer) => {
    const pcClient = clients.find(c => c.id === pc.clientId);
    if (!pcClient) return;
    const pcMants = maintenances
      .filter(m => m.computerId === pc.id)
      .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
    
    generateComputerHistoryPDF(pc, pcClient, pcMants);
  };

  return (
    <div className="space-y-6 animate-fade-in" id="computers-panel">
      {/* Encabezado e invocación */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4" id="computers-header">
        <div>
          <h2 className="text-xl font-bold text-zinc-100 font-sans">Inventario de Equipos (Hardware)</h2>
          <p className="text-xs text-zinc-400">Asigna computadores a clientes, deﬁne características de procesador, RAM y discos.</p>
        </div>

        <button
          id="btn-add-pc-modal"
          onClick={handleOpenAddForm}
          className="bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold py-2 px-4 rounded-lg flex items-center gap-1.5 transition-colors cursor-pointer shadow-lg shadow-indigo-600/15"
          disabled={clients.length === 0}
          title={clients.length === 0 ? 'Debe registrar primero al menos un cliente.' : ''}
        >
          <Plus size={16} /> Registrar Computador
        </button>
      </div>

      {clients.length === 0 && (
        <div className="bg-amber-950/40 border border-amber-900/30 rounded-xl p-4 text-xs text-amber-200 flex gap-2">
          <Building2 size={16} className="shrink-0 text-amber-400" />
          <div>
            <span className="font-bold">¡Requerimiento Inicial!</span> Para poder registrar un computador, primero debes ir a la sección de <strong>Clientes</strong> e ingresar al menos un cliente corporativo o un particular.
          </div>
        </div>
      )}

      {/* Buscador de equipos */}
      <div className="bg-zinc-900 border border-zinc-805/80 rounded-xl p-4 flex flex-col md:flex-row gap-3 shadow-lg items-center" id="computers-filter-box">
        <div className="relative w-full md:flex-1">
          <Search size={16} className="absolute left-3 top-2.5 text-zinc-500" />
          <input
            type="text"
            placeholder="Buscar por marca, modelo, serial, nombre del cliente propietario..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-9 pr-4 py-2 border border-zinc-800 bg-zinc-950 text-zinc-100 placeholder:text-zinc-500 text-xs rounded-lg focus:outline-none focus:ring-1 focus:ring-indigo-500"
          />
        </div>

        <div className="flex bg-zinc-950 border border-zinc-850 p-1 rounded-lg w-full md:w-auto">
          {['Todos', 'Escritorio', 'Portátil', 'Servidor', 'Otro'].map((t) => (
            <button
              key={t}
              onClick={() => setFilterType(t)}
              className={`flex-1 md:flex-none text-[11px] font-medium px-4 py-1.5 rounded-md transition-all cursor-pointer ${
                filterType === t 
                  ? 'bg-indigo-600/20 text-indigo-400 border border-indigo-500/30' 
                  : 'text-zinc-400 hover:text-zinc-200 border border-transparent'
              }`}
            >
              {t === 'Todos' ? 'Todos' : t}
            </button>
          ))}
        </div>
      </div>

      {/* Estructura Dual: Lista de Equipos e Historial Técnico */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 animate-fade-in" id="computers-body-grid">
        
        {/* Tabla de Equipos */}
        <div className="lg:col-span-2 bg-zinc-900 border border-zinc-805/80 rounded-xl overflow-hidden shadow-lg">
          <div className="p-4 border-b border-zinc-800 bg-zinc-950/40 flex justify-between items-center">
            <span className="text-xs font-semibold text-zinc-200 uppercase tracking-wide">Equipos en Inventario ({filteredComputers.length})</span>
          </div>

          {filteredComputers.length === 0 ? (
            <div className="py-12 text-center text-zinc-500 text-xs font-mono">
              No hay computadores registrados de acuerdo a la búsqueda.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-zinc-800 bg-zinc-950/20 text-[10px] font-mono font-bold text-zinc-400 uppercase">
                    <th className="p-4">Arquitectura</th>
                    <th className="p-4">Marca y Modelo</th>
                    <th className="p-4">Número Serial</th>
                    <th className="p-4">Propietario / Cliente</th>
                    <th className="p-4">Precio Ref. Mto</th>
                    <th className="p-4 text-right">Acciones</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-zinc-800/80 text-zinc-300 text-xs text-left">
                  {filteredComputers.map((pc) => {
                    const client = clients.find(cl => cl.id === pc.clientId);
                    const isSelected = selectedComputer?.id === pc.id;

                    return (
                      <tr 
                        key={pc.id}
                        onClick={() => setSelectedComputer(pc)}
                        className={`hover:bg-zinc-800/40 transition-colors cursor-pointer ${
                          isSelected ? 'bg-indigo-950/25 border-l-2 border-l-indigo-500' : ''
                        }`}
                      >
                        <td className="p-4">
                          <span className="inline-flex items-center gap-1.5 font-sans font-medium text-indigo-400 bg-zinc-950 border border-zinc-800 text-[10px] px-2 py-0.5 rounded">
                            <Laptop size={11} className="text-zinc-400" />
                            {pc.type}
                          </span>
                        </td>
                        <td className="p-4 font-semibold text-zinc-100">
                          {pc.brand} {pc.model}
                        </td>
                        <td className="p-4 font-mono font-bold text-zinc-400">
                          {pc.serialNumber}
                        </td>
                        <td className="p-4 truncate max-w-[140px]" title={client?.name}>
                          <span className="flex items-center gap-1 text-xs text-zinc-350">
                            {client?.type === 'Empresa' ? <Building2 size={11} className="text-zinc-500" /> : <User size={11} className="text-zinc-500" />}
                            {client?.name || 'Cliente desconocido'}
                          </span>
                        </td>
                        <td className="p-4 font-mono font-bold text-emerald-400">
                          {formatCurrency(pc.estimatedCost)}
                        </td>
                        <td className="p-4 text-right space-x-1" onClick={(e) => e.stopPropagation()}>
                          <button
                            title="Editar"
                            onClick={() => handleOpenEditForm(pc)}
                            className="p-1 rounded text-zinc-400 hover:text-indigo-400 hover:bg-zinc-800 transition-colors cursor-pointer"
                          >
                            <Edit size={14} />
                          </button>
                          <button
                            title="Eliminar"
                            onClick={() => handleDeleteCheck(pc.id, `${pc.brand} ${pc.model}`)}
                            className="p-1 rounded text-zinc-400 hover:text-rose-500 hover:bg-zinc-800 transition-colors cursor-pointer"
                          >
                            <Trash2 size={14} />
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Ficha Lateral de Especificaciones Técnicas e Historial del PC seleccionado */}
        <div className="bg-zinc-900 border border-zinc-805/80 rounded-xl p-5 shadow-lg flex flex-col justify-between" id="computer-detail-sidebar">
          {selectedComputer ? (
            (() => {
              const pcMants = []; // we do direct filter below
              const filteredActualMants = maintenances
                .filter(m => m.computerId === selectedComputer.id)
                .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
              const pcClient = clients.find(c => c.id === selectedComputer.clientId);
              const totalSpent = filteredActualMants.reduce((sum, curr) => sum + curr.price, 0);

              return (
                <div className="space-y-5">
                  {/* Encabezado Sidebar PC */}
                  <div className="flex justify-between items-start">
                    <div>
                      <span className="text-[9px] uppercase tracking-wider font-mono font-bold bg-zinc-950 text-indigo-400 border border-zinc-800 px-2 py-0.5 rounded">
                        {selectedComputer.type}
                      </span>
                      <h3 className="text-base font-bold text-zinc-100 mt-2">{selectedComputer.brand} {selectedComputer.model}</h3>
                      <span className="text-xs text-zinc-550 font-mono block mt-1">S/N: {selectedComputer.serialNumber}</span>
                    </div>

                    <button
                      onClick={() => setSelectedComputer(null)}
                      className="p-1 hover:bg-zinc-800 text-zinc-400 hover:text-zinc-200 rounded transition-colors cursor-pointer"
                    >
                      <X size={16} />
                    </button>
                  </div>

                  {/* Propietario */}
                  <div className="bg-zinc-950 p-2.5 rounded-lg border border-zinc-805/65 text-xs flex items-center justify-between">
                    <div className="text-left">
                      <span className="text-[10px] text-zinc-500 uppercase font-mono tracking-wider block">Propietario del Equipo</span>
                      <span className="font-semibold text-zinc-300 line-clamp-1">{pcClient?.name || 'Cliente Desconocido'}</span>
                    </div>
                    <span className="text-[10px] text-indigo-400 font-mono bg-indigo-950/40 border border-indigo-900/30 px-2 py-0.5 rounded">
                      {pcClient?.type}
                    </span>
                  </div>

                  {/* Especificaciones de Componentes */}
                  <div className="space-y-2">
                    <span className="text-[10px] font-mono font-bold text-zinc-400 uppercase tracking-wider block text-left">Ficha Técnica de Componentes</span>
                    <div className="grid grid-cols-1 gap-2 bg-zinc-950/40 p-3 rounded-lg border border-zinc-805/50 text-[11px] text-zinc-300 text-left">
                      <div className="flex items-center gap-2">
                        <Cpu size={12} className="text-zinc-500 shrink-0" />
                        <div><span className="font-semibold text-zinc-400">Procesador:</span> <span className="text-zinc-300 font-mono">{selectedComputer.cpu || 'No especificado'}</span></div>
                      </div>
                      <div className="flex items-center gap-2">
                        <Monitor size={12} className="text-zinc-500 shrink-0" />
                        <div><span className="font-semibold text-zinc-400">Memoria RAM:</span> <span className="text-zinc-300 font-mono">{selectedComputer.ram || 'No especificado'}</span></div>
                      </div>
                      <div className="flex items-center gap-2">
                        <HardDrive size={12} className="text-zinc-500 shrink-0" />
                        <div><span className="font-semibold text-zinc-400">Almacenamiento:</span> <span className="text-zinc-300 font-mono">{selectedComputer.storage || 'No especificado'}</span></div>
                      </div>
                      {selectedComputer.gpu && (
                        <div className="flex items-center gap-2">
                          <Cpu size={12} className="text-zinc-500 shrink-0" />
                          <div><span className="font-semibold text-zinc-400">GPU dedicada:</span> <span className="text-zinc-300 font-mono">{selectedComputer.gpu}</span></div>
                        </div>
                      )}
                      <div className="flex items-center gap-2">
                        <Laptop size={12} className="text-zinc-500 shrink-0" />
                        <div><span className="font-semibold text-zinc-400">S. Operativo S.O:</span> <span className="text-zinc-300 font-mono">{selectedComputer.os || 'Windows / macOS'}</span></div>
                      </div>
                      {selectedComputer.estimatedCost && (
                        <div className="flex items-center gap-2">
                          <DollarSign size={12} className="text-zinc-500 shrink-0" />
                          <div><span className="font-semibold text-zinc-400">Precio Referencial Mnt:</span> <span className="text-emerald-400 font-mono font-bold">{formatCurrency(selectedComputer.estimatedCost)}</span></div>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Historial Técnico Simple */}
                  <div className="space-y-2">
                    <div className="flex justify-between items-center">
                      <span className="text-[10px] font-mono font-bold text-zinc-400 uppercase tracking-wider">Historial de Mantenimientos ({filteredActualMants.length})</span>
                      <span className="text-xs font-mono font-bold text-emerald-400">{formatCurrency(totalSpent)} total</span>
                    </div>

                    <div className="max-h-40 overflow-y-auto space-y-1.5 pr-1 divide-y divide-zinc-800 text-left">
                      {filteredActualMants.length === 0 ? (
                        <span className="text-xs text-zinc-550 block py-2 italic font-sans">No se han realizado mantenimientos en este PC.</span>
                      ) : (
                        filteredActualMants.map((m) => (
                          <div key={m.id} className="pt-2 first:pt-0 text-[11px] space-y-0.5">
                            <div className="flex justify-between items-center">
                              <span className="font-bold text-zinc-300 font-mono flex items-center gap-1">
                                <Calendar size={10} /> {formatDateLegible(m.date)}
                              </span>
                              <span className="font-mono text-emerald-400 font-medium">{formatCurrency(m.price)}</span>
                            </div>
                            <div className="flex justify-between text-[10px] text-zinc-500 italic">
                              <span>Mto. {m.type}</span>
                              <span className="text-[9px] font-mono font-semibold uppercase bg-zinc-950 border border-zinc-800 text-zinc-450 px-1 py-0.25 rounded">{m.status}</span>
                            </div>
                          </div>
                        ))
                      )}
                    </div>
                  </div>

                  {/* Descarga de PDF de especificaciones y acumulado */}
                  <div className="pt-4 border-t border-zinc-800">
                    <button
                      id="btn-print-pc-history-pdf"
                      onClick={() => handleDownloadComputerHistory(selectedComputer)}
                      className="w-full bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold py-2.5 px-4 rounded-lg flex items-center justify-center gap-2 transition-colors cursor-pointer shadow-lg shadow-indigo-600/15"
                    >
                      <FileDown size={14} /> Imprimir Historial de Mto (PDF)
                    </button>
                    <p className="text-[10px] text-zinc-500 text-center mt-2 leading-tight">
                      Descarga la hoja de vida completa de este equipo en PDF con ficha técnica detallada y todos los servicios realizados impresos con su costo.
                    </p>
                  </div>
                </div>
              );
            })()
          ) : (
            <div className="py-24 text-center text-zinc-550 text-xs font-mono space-y-2 h-full flex flex-col justify-center">
              <FileText size={32} className="mx-auto text-zinc-700 stroke-1" />
              <p>Selecciona un equipo para revisar especificaciones detalladas e imprimir su historial y ficha en PDF.</p>
            </div>
          )}
        </div>

      </div>

      {/* MODAL PARA AGREGAR O EDITAR COMPUTADOR */}
      {isFormOpen && (
        <div className="fixed inset-0 bg-black/65 backdrop-blur-xs flex items-center justify-center p-4 z-50 animate-fade-in" id="computer-form-modal">
          <div className="bg-zinc-900 border border-zinc-800 text-zinc-105 rounded-2xl p-6 w-full max-w-xl shadow-2xl relative max-h-[90vh] overflow-y-auto space-y-4">
            
            <div className="flex justify-between items-center pb-2 border-b border-zinc-800">
              <h3 className="text-sm font-bold text-zinc-100 font-sans">
                {editingComputer ? 'Editar Hoja de Vida de PC' : 'Registrar Nuevo Computador'}
              </h3>
              <button 
                onClick={() => setIsFormOpen(false)}
                className="p-1 rounded hover:bg-zinc-800 text-zinc-400 hover:text-zinc-200 transition-colors cursor-pointer"
              >
                <X size={16} />
              </button>
            </div>

            <form onSubmit={handleSubmitForm} className="space-y-4 text-xs text-zinc-350">
              {/* Asignación a un cliente o empresa */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-left">
                <div className="space-y-1">
                  <label htmlFor="form-pc-client" className="font-semibold text-zinc-400">Propietario / Cliente *</label>
                  <select
                    id="form-pc-client"
                    required
                    value={formClientId}
                    onChange={(e) => setFormClientId(e.target.value)}
                    className="w-full px-3 py-2 border border-zinc-800 bg-zinc-950 text-zinc-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-indigo-505"
                  >
                    {clients.map(c => (
                      <option key={c.id} className="bg-zinc-950 text-zinc-100" value={c.id}>{c.name} ({c.type})</option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1">
                  <label htmlFor="form-pc-type" className="font-semibold text-zinc-400 font-sans">Tipo de Chasis / Equipamiento *</label>
                  <select
                    id="form-pc-type"
                    required
                    value={formType}
                    onChange={(e) => setFormType(e.target.value as ComputerType)}
                    className="w-full px-3 py-2 border border-zinc-800 bg-zinc-950 text-zinc-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-indigo-505"
                  >
                    <option value="Escritorio" className="bg-zinc-950 text-zinc-100">Escritorio</option>
                    <option value="Portátil" className="bg-zinc-950 text-zinc-100">Portátil</option>
                    <option value="Servidor" className="bg-zinc-950 text-zinc-100">Servidor</option>
                    <option value="Otro" className="bg-zinc-950 text-zinc-100">Otro</option>
                  </select>
                </div>
              </div>

              {/* Marca, Modelo y Serial */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-left">
                <div className="space-y-1">
                  <label htmlFor="form-pc-brand" className="font-semibold text-zinc-400">Marca *</label>
                  <input
                    id="form-pc-brand"
                    type="text"
                    required
                    value={formBrand}
                    onChange={(e) => setFormBrand(e.target.value)}
                    placeholder="Ej. Dell, Lenovo, Apple"
                    className="w-full px-3 py-2 bg-zinc-950 border border-zinc-800 focus:border-indigo-500 rounded-lg focus:outline-none focus:ring-1 focus:ring-indigo-500 text-zinc-100 text-xs"
                  />
                </div>
                <div className="space-y-1">
                  <label htmlFor="form-pc-model" className="font-semibold text-zinc-400">Modelo *</label>
                  <input
                    id="form-pc-model"
                    type="text"
                    required
                    value={formModel}
                    onChange={(e) => setFormModel(e.target.value)}
                    placeholder="Ej. Precision 5560 o Clon Custom"
                    className="w-full px-3 py-2 bg-zinc-950 border border-zinc-800 focus:border-indigo-500 rounded-lg focus:outline-none focus:ring-1 focus:ring-indigo-500 text-zinc-100 text-xs"
                  />
                </div>
                <div className="space-y-1">
                  <label htmlFor="form-pc-serial" className="font-semibold text-zinc-400">Número de Serie (S/N) *</label>
                  <input
                    id="form-pc-serial"
                    type="text"
                    required
                    value={formSerialNumber}
                    onChange={(e) => setFormSerialNumber(e.target.value)}
                    placeholder="S/N único"
                    className="w-full px-3 py-2 bg-zinc-950 border border-zinc-800 focus:border-indigo-500 rounded-lg focus:outline-none focus:ring-1 focus:ring-indigo-500 text-zinc-100 text-xs font-mono font-bold"
                  />
                </div>
              </div>

              {/* Ficha de Componentes (CPU, RAM, Discos) */}
              <div className="bg-zinc-950/45 p-4 rounded-xl border border-zinc-805/65 space-y-3">
                <span className="text-[10px] font-mono font-bold text-zinc-400 uppercase tracking-wider block text-left">Ficha Técnica de Componentes</span>
                
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-left">
                  <div className="space-y-1">
                    <label htmlFor="form-pc-cpu" className="font-semibold text-zinc-405">Procesador (CPU)</label>
                    <input
                      id="form-pc-cpu"
                      type="text"
                      value={formCpu}
                      onChange={(e) => setFormCpu(e.target.value)}
                      placeholder="Ej. Intel Core i7-11700F"
                      className="w-full px-3 py-1.5 bg-zinc-950 border border-zinc-800 focus:border-indigo-500 rounded-lg focus:outline-none focus:ring-1 focus:ring-indigo-500 text-zinc-105 font-mono text-xs"
                    />
                  </div>
                  <div className="space-y-1">
                    <label htmlFor="form-pc-ram" className="font-semibold text-zinc-405">Memoria RAM</label>
                    <input
                      id="form-pc-ram"
                      type="text"
                      value={formRam}
                      onChange={(e) => setFormRam(e.target.value)}
                      placeholder="Ej. 16 GB DDR4 Dual-Channel"
                      className="w-full px-3 py-1.5 bg-zinc-950 border border-zinc-800 focus:border-indigo-500 rounded-lg focus:outline-none focus:ring-1 focus:ring-indigo-500 text-zinc-105 font-mono text-xs"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-left">
                  <div className="space-y-1">
                    <label htmlFor="form-pc-storage" className="font-semibold text-zinc-405">Almacenamiento (HDD/SSD)</label>
                    <input
                      id="form-pc-storage"
                      type="text"
                      value={formStorage}
                      onChange={(e) => setFormStorage(e.target.value)}
                      placeholder="Ej. 512 GB NVMe SSD PCIe 4.0"
                      className="w-full px-3 py-1.5 bg-zinc-950 border border-zinc-800 focus:border-indigo-500 rounded-lg focus:outline-none focus:ring-1 focus:ring-indigo-500 text-zinc-105 font-mono text-xs"
                    />
                  </div>
                  <div className="space-y-1">
                    <label htmlFor="form-pc-gpu" className="font-semibold text-zinc-405">Tarjeta de Video (GPU, Opcional)</label>
                    <input
                      id="form-pc-gpu"
                      type="text"
                      value={formGpu}
                      onChange={(e) => setFormGpu(e.target.value)}
                      placeholder="Ej. NVIDIA RTX 3060 Ti 8GB o Integrada"
                      className="w-full px-3 py-1.5 bg-zinc-950 border border-zinc-800 focus:border-indigo-500 rounded-lg focus:outline-none focus:ring-1 focus:ring-indigo-500 text-zinc-105 font-mono text-xs"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-left">
                  <div className="space-y-1">
                    <label htmlFor="form-pc-os" className="font-semibold text-zinc-405">Sistema Operativo (S.O.)</label>
                    <input
                      id="form-pc-os"
                      type="text"
                      value={formOs}
                      onChange={(e) => setFormOs(e.target.value)}
                      placeholder="Ej. Windows 11 Pro"
                      className="w-full px-3 py-1.5 bg-zinc-950 border border-zinc-800 focus:border-indigo-500 rounded-lg focus:outline-none focus:ring-1 focus:ring-indigo-500 text-zinc-105 font-mono text-xs"
                    />
                  </div>
                  
                  <div className="space-y-1">
                    <label htmlFor="form-pc-estcost" className="font-semibold text-zinc-405">Precio Reparación / Costo Mto COP *</label>
                    <div className="relative">
                      <span className="absolute left-3 top-2.5 text-zinc-500">$</span>
                      <input
                        id="form-pc-estcost"
                        type="number"
                        required
                        value={formEstimatedCost}
                        onChange={(e) => setFormEstimatedCost(Math.max(0, Number(e.target.value)))}
                        placeholder="Ej. 150000"
                        className="w-full pl-7 pr-3 py-1.5 bg-zinc-950 border border-zinc-800 focus:border-indigo-500 rounded-lg focus:outline-none focus:ring-1 focus:ring-indigo-500 text-emerald-400 font-mono font-bold text-xs"
                      />
                    </div>
                  </div>
                </div>
              </div>

              {/* Especificaciones Extras */}
              <div className="space-y-1 text-left">
                <label htmlFor="form-pc-extras" className="font-semibold text-zinc-400">Otros Accesorios (Monitor, Teclado, UPS, Opcional)</label>
                <input
                  id="form-pc-extras"
                  type="text"
                  value={formExtraSpecs}
                  onChange={(e) => setFormExtraSpecs(e.target.value)}
                  placeholder="Ej. Monitor 24 Asus, Cargador Dell de 65W original"
                  className="w-full px-3 py-2 bg-zinc-950 border border-zinc-800 focus:border-indigo-500 rounded-lg focus:outline-none focus:ring-1 focus:ring-indigo-500 text-zinc-100 text-xs"
                />
              </div>

              {/* Observación técnica del PC */}
              <div className="space-y-1 text-left">
                <label htmlFor="form-pc-notes" className="font-semibold text-zinc-400 font-sans">Detalles adicionales del PC relevantes (Opcional)</label>
                <textarea
                  id="form-pc-notes"
                  rows={2}
                  value={formNotes}
                  onChange={(e) => setFormNotes(e.target.value)}
                  placeholder="Ej. El puerto USB lateral derecho no funciona o Chasis rayado en la tapa superior."
                  className="w-full px-3 py-1.5 bg-zinc-950 border border-zinc-800 focus:border-indigo-500 rounded-lg focus:outline-none focus:ring-1 focus:ring-indigo-500 text-zinc-100 text-xs resize-none"
                />
              </div>

              {/* Action buttons */}
              <div className="pt-3 flex gap-2 justify-end">
                <button
                  type="button"
                  onClick={() => setIsFormOpen(false)}
                  className="px-4 py-2 border border-zinc-800 hover:bg-zinc-800 text-zinc-405 font-semibold rounded-lg cursor-pointer transition-colors"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white font-semibold rounded-lg cursor-pointer transition-colors"
                >
                  {editingComputer ? 'Guardar Cambios' : 'Registrar Computador'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
