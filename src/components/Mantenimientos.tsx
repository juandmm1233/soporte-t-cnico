/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { Client, Computer, Maintenance, MaintenanceStatus, MaintenanceType } from '../types';
import { generateSingleMaintenancePDF } from '../utils/pdf';
import { formatDateLegible, formatCurrency } from '../utils/pdf';
import { 
  Wrench, 
  Search, 
  Plus, 
  Edit, 
  Trash2, 
  FileDown, 
  FileText, 
  Calendar, 
  Clock, 
  User, 
  AlertCircle,
  HelpCircle,
  Laptop,
  X,
  PlusCircle
} from 'lucide-react';

interface MantenimientosProps {
  clients: Client[];
  computers: Computer[];
  maintenances: Maintenance[];
  onAddMaintenance: (maintenance: Omit<Maintenance, 'id' | 'createdAt'>) => void;
  onEditMaintenance: (maintenance: Maintenance) => void;
  onDeleteMaintenance: (id: string) => void;
}

export default function Mantenimientos({
  clients,
  computers,
  maintenances,
  onAddMaintenance,
  onEditMaintenance,
  onDeleteMaintenance
}: MantenimientosProps) {
  // Búsqueda y filtrado
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState<string>('Todos');
  const [filterType, setFilterType] = useState<string>('Todos');

  // Modal form
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingMaint, setEditingMaint] = useState<Maintenance | null>(null);

  // Campos de formulario
  const [formClientId, setFormClientId] = useState('');
  const [formComputerId, setFormComputerId] = useState('');
  const [formDate, setFormDate] = useState(() => new Date().toISOString().split('T')[0]);
  const [formType, setFormType] = useState<MaintenanceType>('Preventivo');
  const [formStatus, setFormStatus] = useState<MaintenanceStatus>('Completado');
  const [formTasksDone, setFormTasksDone] = useState('');
  const [formTechnicianNotes, setFormTechnicianNotes] = useState('');
  const [formPrice, setFormPrice] = useState<number>(0);
  const [formTechnicianName, setFormTechnicianName] = useState('Juan Diego Martínez');

  // Filtrado de mantenimientos
  const filteredMaint = maintenances.filter(m => {
    const client = clients.find(cl => cl.id === m.clientId);
    const computer = computers.find(co => co.id === m.computerId);
    
    const clientName = client ? client.name.toLowerCase() : '';
    const compDesc = computer ? `${computer.brand} ${computer.model} ${computer.serialNumber}`.toLowerCase() : '';
    const techName = m.technicianName.toLowerCase();

    const matchesSearch = 
      clientName.includes(searchTerm.toLowerCase()) ||
      compDesc.includes(searchTerm.toLowerCase()) ||
      techName.includes(searchTerm.toLowerCase()) ||
      m.id.toLowerCase().includes(searchTerm.toLowerCase());

    const matchesStatus = filterStatus === 'Todos' || m.status === filterStatus;
    const matchesType = filterType === 'Todos' || m.type === filterType;

    return matchesSearch && matchesStatus && matchesType;
  }).sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

  // Computadores del cliente seleccionado en el formulario
  const formClientComputers = computers.filter(c => c.clientId === formClientId);

  // Manejador de cambio de cliente en form (auto-selecciona primer equipo y carga su precio de mto base)
  const handleClientChange = (clientId: string) => {
    setFormClientId(clientId);
    const clientComps = computers.filter(c => c.clientId === clientId);
    if (clientComps.length > 0) {
      setFormComputerId(clientComps[0].id);
      setFormPrice(clientComps[0].estimatedCost || 120000);
    } else {
      setFormComputerId('');
      setFormPrice(0);
    }
  };

  // Manejador de cambio de computador en form (recarga el costo predefinido)
  const handleComputerChange = (computerId: string) => {
    setFormComputerId(computerId);
    const pc = computers.find(c => c.id === computerId);
    if (pc) {
      setFormPrice(pc.estimatedCost || 120000);
    }
  };

  // Abrir formulario de agregar
  const handleOpenAddForm = () => {
    setEditingMaint(null);
    const initialClientId = clients[0]?.id || '';
    setFormClientId(initialClientId);
    
    const clientComps = computers.filter(c => c.clientId === initialClientId);
    if (clientComps.length > 0) {
      setFormComputerId(clientComps[0].id);
      setFormPrice(clientComps[0].estimatedCost || 120000);
    } else {
      setFormComputerId('');
      setFormPrice(120000);
    }

    setFormDate(new Date().toISOString().split('T')[0]);
    setFormType('Preventivo');
    setFormStatus('Completado');
    setFormTasksDone('');
    setFormTechnicianNotes('');
    setFormTechnicianName('Juan Diego Martínez');
    setIsFormOpen(true);
  };

  // Abrir formulario para editar
  const handleOpenEditForm = (m: Maintenance) => {
    setEditingMaint(m);
    setFormClientId(m.clientId);
    setFormComputerId(m.computerId);
    setFormDate(m.date);
    setFormType(m.type);
    setFormStatus(m.status);
    setFormTasksDone(m.tasksDone);
    setFormTechnicianNotes(m.technicianNotes || '');
    setFormPrice(m.price);
    setFormTechnicianName(m.technicianName);
    setIsFormOpen(true);
  };

  // Guardar formulario
  const handleSubmitForm = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formClientId || !formComputerId || !formTasksDone.trim()) {
      alert('Por favor complete los campos obligatorios: Cliente, Computador y Trabajo realizado.');
      return;
    }

    const payload = {
      computerId: formComputerId,
      clientId: formClientId,
      date: formDate,
      type: formType,
      status: formStatus,
      tasksDone: formTasksDone,
      technicianNotes: formTechnicianNotes,
      price: Number(formPrice),
      technicianName: formTechnicianName
    };

    if (editingMaint) {
      onEditMaintenance({
        ...editingMaint,
        ...payload
      });
    } else {
      onAddMaintenance(payload);
    }

    setIsFormOpen(false);
    setEditingMaint(null);
  };

  // Confirmar antes de borrar un mantenimiento
  const handleDeleteCheck = (id: string) => {
    if (confirm(`¿Estás seguro de eliminar de forma permanente la orden o registro de mantenimiento "${id.toUpperCase()}"?`)) {
      onDeleteMaintenance(id);
    }
  };

  // Invocar descarga de PDF individual
  const handleDownloadSinglePDF = (maint: Maintenance) => {
    const pc = computers.find(c => c.id === maint.computerId);
    const client = clients.find(c => c.id === maint.clientId);
    if (!pc || !client) {
      alert('Información incompleta para generar el PDF. Asegúrate de que el cliente y el equipo aún existen.');
      return;
    }
    generateSingleMaintenancePDF(maint, pc, client);
  };

  return (
    <div className="space-y-6" id="maintenance-panel">
      {/* Encabezado */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 animate-fade-in" id="mto-header">
        <div>
          <h2 className="text-xl font-bold text-zinc-100 font-sans">Órdenes de Servicio y Mantenimiento</h2>
          <p className="text-xs text-zinc-400">Registra reparaciones periódicas, formatea, limpia chasis e ingresa el cobro por computador.</p>
        </div>

        <button
          id="btn-add-maint-modal"
          onClick={handleOpenAddForm}
          className="bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold py-2 px-4 rounded-lg flex items-center gap-1.5 transition-colors cursor-pointer shadow-lg shadow-indigo-600/15"
          disabled={computers.length === 0}
          title={computers.length === 0 ? 'Debe registrar primero computadores.' : ''}
        >
          <Plus size={16} /> Registrar Mantenimiento
        </button>
      </div>

      {computers.length === 0 && (
        <div className="bg-amber-950/40 border border-amber-900/30 rounded-xl p-4 text-xs text-amber-200 flex gap-2">
          <Laptop size={16} className="shrink-0 text-amber-400" />
          <div>
            <span className="font-bold">¡Paso Pendiente!</span> Para ingresar un mantenimiento técnico, primero debes agregar un <strong>Computador</strong> asignado a un cliente en la pestaña de Equipos.
          </div>
        </div>
      )}

      {/* Grid de Búsqueda y Filtros Doble */}
      <div className="bg-zinc-900 border border-zinc-805/80 rounded-xl p-4 space-y-3 shadow-lg" id="maint-filters-box">
        <div className="relative w-full">
          <Search size={16} className="absolute left-3 top-2.5 text-zinc-500" />
          <input
            type="text"
            placeholder="Buscar por cliente, marca, procesador, serial o técnico..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-9 pr-4 py-2 bg-zinc-950 border border-zinc-800 rounded-lg text-xs placeholder:text-zinc-500 focus:outline-none focus:ring-1 focus:ring-indigo-500 text-zinc-100"
          />
        </div>

        <div className="flex flex-wrap gap-4 pt-1 font-mono text-[10px] items-center">
          {/* Filtro de Estado */}
          <div className="flex gap-1.5 items-center flex-wrap">
            <span className="text-zinc-500">Estado:</span>
            {['Todos', 'Completado', 'En Progreso', 'Pendiente'].map((st) => (
              <button
                key={st}
                onClick={() => setFilterStatus(st)}
                className={`px-2.5 py-1 rounded border transition-all cursor-pointer ${
                  filterStatus === st 
                    ? 'bg-indigo-600/20 border-indigo-500/30 text-indigo-400 font-semibold' 
                    : 'border-zinc-800 bg-zinc-950/50 hover:bg-zinc-800 text-zinc-400'
                }`}
              >
                {st}s
              </button>
            ))}
          </div>

          <div className="h-4 w-px bg-zinc-800 self-center hidden sm:block mx-1"></div>

          {/* Filtro de Categoría */}
          <div className="flex gap-1.5 items-center flex-wrap">
            <span className="text-zinc-500">Categoría:</span>
            {['Todos', 'Preventivo', 'Correctivo', 'Mejora/Upgrade', 'Garantía'].map((ty) => (
              <button
                key={ty}
                onClick={() => setFilterType(ty)}
                className={`px-2.5 py-1 rounded border transition-all cursor-pointer ${
                  filterType === ty
                    ? 'bg-indigo-600 text-white font-semibold shadow-md shadow-indigo-600/15'
                    : 'border-zinc-800 bg-zinc-950/50 hover:bg-zinc-800 text-zinc-400'
                }`}
              >
                {ty}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Listado Gráfico de Mantenimientos formato Cards Ejecutivas */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 animate-fade-in" id="maintenances-list-grid">
        {filteredMaint.length === 0 ? (
          <div className="col-span-full bg-zinc-900 border border-zinc-805/80 rounded-xl py-12 text-center text-zinc-500 text-xs font-mono">
            No se han programado o completado mantenimientos bajo esos filtros de búsqueda.
          </div>
        ) : (
          filteredMaint.map((m) => {
            const pc = computers.find(c => c.id === m.computerId);
            const client = clients.find(c => c.id === m.clientId);

            let statusColor = 'bg-zinc-950 text-zinc-400 border border-zinc-800';
            if (m.status === 'Completado' || m.status === 'Entregado') statusColor = 'bg-emerald-950/40 text-emerald-400 border border-emerald-900/40';
            if (m.status === 'En Progreso') statusColor = 'bg-amber-950/40 text-amber-400 border border-amber-900/40';
            if (m.status === 'Pendiente') statusColor = 'bg-rose-950/40 text-rose-400 border border-rose-900/40';

            return (
              <div 
                key={m.id} 
                className="bg-zinc-900 border border-zinc-805/80 rounded-xl p-5 hover:shadow-xl transition-shadow flex flex-col justify-between space-y-4"
              >
                {/* Header Card */}
                <div>
                  <div className="flex justify-between items-start">
                    <div className="space-y-1 text-left">
                      <span className="text-[9px] font-mono text-zinc-500 font-bold block uppercase tracking-wide">ID ORDEN: {m.id.toUpperCase()}</span>
                      
                      {pc ? (
                        <h3 className="text-sm font-bold text-zinc-200 font-sans flex items-center gap-1.5">
                          <Laptop size={14} className="text-zinc-400 shrink-0" />
                          {pc.brand} {pc.model}
                        </h3>
                      ) : (
                        <h3 className="text-sm font-bold text-rose-400 font-sans">Equipo Eliminado</h3>
                      )}
                    </div>

                    <span className={`text-[9px] px-2.5 py-0.5 rounded-full font-mono font-bold uppercase ${statusColor}`}>
                      {m.status}
                    </span>
                  </div>

                  {/* Propietario e info de tiempo */}
                  <div className="grid grid-cols-2 gap-2 mt-3 text-[11px] text-zinc-400 font-mono border-t border-b border-zinc-805/60 py-2 text-left">
                    <div className="space-y-0.5">
                      <span className="text-[9px] text-zinc-500 block uppercase">Propietario / Cliente</span>
                      <span className="font-sans font-semibold text-zinc-200 line-clamp-1">{client ? client.name : 'Desconocido'}</span>
                    </div>

                    <div className="space-y-0.5">
                      <span className="text-[9px] text-zinc-500 block uppercase">Fecha Servicio</span>
                      <span className="text-zinc-200 font-medium flex items-center gap-1 shrink-0">
                        <Calendar size={11} className="text-zinc-500 shrink-0" /> {formatDateLegible(m.date)}
                      </span>
                    </div>
                  </div>

                  {/* Tareas detalladas */}
                  <div className="mt-3 space-y-1 text-left">
                    <span className="text-[9px] font-mono text-zinc-500 font-bold block uppercase tracking-wider">Tareas Realizadas:</span>
                    <p className="text-xs text-zinc-300 whitespace-pre-wrap leading-relaxed line-clamp-4 font-sans font-normal">
                      {m.tasksDone}
                    </p>
                  </div>

                  {/* Notas Técnicas si hay */}
                  {m.technicianNotes && (
                    <div className="mt-3 p-2.5 bg-zinc-950 rounded-lg text-[11px] border border-zinc-805/60 text-left">
                      <span className="font-bold text-zinc-400 font-sans block">Notas de Observación:</span>
                      <span className="text-zinc-400 font-serif italic">{m.technicianNotes}</span>
                    </div>
                  )}
                </div>

                {/* Footer Card con cobros y descarga individual */}
                <div className="flex justify-between items-center bg-zinc-950/40 -mx-5 -mb-5 px-5 py-3 rounded-b-xl border-t border-zinc-800">
                  <div className="space-y-0.5 text-left">
                    <span className="text-[9px] text-zinc-500 block uppercase font-mono">Cobro Servicio</span>
                    <span className="text-sm font-mono font-extrabold text-emerald-400">
                      {formatCurrency(m.price)}
                    </span>
                  </div>

                  <div className="flex items-center gap-1.5">
                    <button
                      id={`edit-${m.id}`}
                      onClick={() => handleOpenEditForm(m)}
                      title="Editar registro"
                      className="p-1 px-2 text-zinc-400 hover:text-indigo-400 border border-zinc-800 bg-zinc-950 hover:bg-zinc-800 rounded transition-colors cursor-pointer text-xs flex items-center gap-1"
                    >
                      <Edit size={12} /> Editar
                    </button>
                    <button
                      id={`delete-${m.id}`}
                      onClick={() => handleDeleteCheck(m.id)}
                      title="Borrar registro"
                      className="p-1 px-2 text-zinc-400 hover:text-rose-500 border border-zinc-800 bg-zinc-950 hover:bg-zinc-800 rounded transition-colors cursor-pointer text-xs"
                    >
                      <Trash2 size={12} />
                    </button>
                    <button
                      id={`print-${m.id}`}
                      onClick={() => handleDownloadSinglePDF(m)}
                      title="Descargar orden en PDF"
                      className="p-1.5 bg-indigo-600 hover:bg-indigo-500 text-white font-semibold rounded flex items-center gap-1.5 transition-colors cursor-pointer text-xs"
                    >
                      <FileDown size={13} /> PDF
                    </button>
                  </div>
                </div>

              </div>
            );
          })
        )}
      </div>

      {/* FORMULARIO MODAL REGISTRO DE MANTENIMIENTO */}
      {isFormOpen && (
        <div className="fixed inset-0 bg-black/65 backdrop-blur-xs flex items-center justify-center p-4 z-50 animate-fade-in" id="maint-form-modal">
          <div className="bg-zinc-900 border border-zinc-800 text-zinc-105 rounded-2xl p-6 w-full max-w-xl shadow-2xl relative max-h-[90vh] overflow-y-auto space-y-4">
            
            <div className="flex justify-between items-center pb-2 border-b border-zinc-800 animate-fade-in">
              <h3 className="text-sm font-bold text-zinc-100 font-sans">
                {editingMaint ? 'Editar Orden de Servicio Técnico' : 'Registrar Orden de Servicio y Cobro'}
              </h3>
              <button 
                onClick={() => setIsFormOpen(false)}
                className="p-1 rounded hover:bg-zinc-800 text-zinc-400 hover:text-zinc-200 transition-colors cursor-pointer"
              >
                <X size={16} />
              </button>
            </div>

            <form onSubmit={handleSubmitForm} className="space-y-4 text-xs text-zinc-350">
              {/* Cliente y su Computador */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-left">
                <div className="space-y-1">
                  <label htmlFor="form-maint-client" className="font-semibold text-zinc-400">Cliente *</label>
                  <select
                    id="form-maint-client"
                    required
                    value={formClientId}
                    onChange={(e) => handleClientChange(e.target.value)}
                    className="w-full px-3 py-2 border border-zinc-800 bg-zinc-950 text-zinc-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-indigo-505"
                  >
                    <option value="" className="bg-zinc-950 text-zinc-400" disabled>-- Selecciona un Cliente --</option>
                    {clients.map(c => (
                      <option key={c.id} className="bg-zinc-950 text-zinc-100" value={c.id}>{c.name} ({c.type})</option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1">
                  <label htmlFor="form-maint-pc" className="font-semibold text-zinc-400">Equipo *</label>
                  <select
                    id="form-maint-pc"
                    required
                    value={formComputerId}
                    onChange={(e) => handleComputerChange(e.target.value)}
                    className="w-full px-3 py-2 border border-zinc-800 bg-zinc-950 text-zinc-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-indigo-505"
                    disabled={formClientId === ''}
                  >
                    <option value="" className="bg-zinc-950 text-zinc-400" disabled>-- Selecciona Computador (S/N) --</option>
                    {formClientComputers.map(pc => (
                      <option key={pc.id} className="bg-zinc-950 text-zinc-100" value={pc.id}>{pc.brand} {pc.model} | Serial: {pc.serialNumber}</option>
                    ))}
                  </select>
                </div>
              </div>

              {formClientId && formClientComputers.length === 0 && (
                <div className="bg-amber-955/40 border border-amber-900/30 text-amber-200 p-2.5 rounded-lg flex gap-1.5 items-center">
                  <AlertCircle size={14} className="text-amber-400 shrink-0" />
                  <span>Este cliente no tiene computadores asignados. Registra primero un PC para este cliente.</span>
                </div>
              )}

              {/* Fecha, Categoría y Estado del Servicio */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-left">
                <div className="space-y-1">
                  <label htmlFor="form-maint-date" className="font-semibold text-zinc-400">Fecha de Mantenimiento *</label>
                  <input
                    id="form-maint-date"
                    type="date"
                    required
                    value={formDate}
                    onChange={(e) => setFormDate(e.target.value)}
                    className="w-full px-3 py-2 bg-zinc-950 border border-zinc-800 rounded-lg focus:outline-none focus:ring-1 focus:ring-indigo-505 focus:border-indigo-500 text-zinc-100 font-mono"
                  />
                </div>

                <div className="space-y-1">
                  <label htmlFor="form-maint-type" className="font-semibold text-zinc-400">Categoría Servicio *</label>
                  <select
                    id="form-maint-type"
                    required
                    value={formType}
                    onChange={(e) => setFormType(e.target.value as MaintenanceType)}
                    className="w-full px-3 py-2 border border-zinc-800 bg-zinc-950 text-zinc-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-indigo-505"
                  >
                    <option value="Preventivo" className="bg-zinc-950 text-zinc-105">Preventivo</option>
                    <option value="Correctivo" className="bg-zinc-950 text-zinc-105">Correctivo</option>
                    <option value="Mejora/Upgrade" className="bg-zinc-950 text-zinc-105">Mejora/Upgrade</option>
                    <option value="Garantía" className="bg-zinc-950 text-zinc-105">Garantía</option>
                    <option value="Otro" className="bg-zinc-950 text-zinc-105">Otro</option>
                  </select>
                </div>

                <div className="space-y-1">
                  <label htmlFor="form-maint-status" className="font-semibold text-zinc-400">Estado del Trabajo *</label>
                  <select
                    id="form-maint-status"
                    required
                    value={formStatus}
                    onChange={(e) => setFormStatus(e.target.value as MaintenanceStatus)}
                    className="w-full px-3 py-2 border border-zinc-800 bg-zinc-950 text-zinc-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-indigo-505"
                  >
                    <option value="Pendiente" className="bg-zinc-950 text-zinc-105">Pendiente</option>
                    <option value="En Progreso" className="bg-zinc-950 text-zinc-105">En Progreso</option>
                    <option value="Completado" className="bg-zinc-950 text-zinc-105">Completado</option>
                    <option value="Entregado" className="bg-zinc-950 text-zinc-105">Entregado</option>
                  </select>
                </div>
              </div>

              {/* Técnico Responsable y Precio de este Mantenimiento */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-left">
                <div className="space-y-1">
                  <label htmlFor="form-maint-tech" className="font-semibold text-zinc-400">Técnico Responsable *</label>
                  <input
                    id="form-maint-tech"
                    type="text"
                    required
                    value={formTechnicianName}
                    onChange={(e) => setFormTechnicianName(e.target.value)}
                    placeholder="Ej. Andrés Restrepo"
                    className="w-full px-3 py-2 bg-zinc-950 border border-zinc-800 focus:border-indigo-500 rounded-lg focus:outline-none focus:ring-1 focus:ring-indigo-500 text-zinc-100 text-xs"
                  />
                </div>

                <div className="space-y-1">
                  <label htmlFor="form-maint-price" className="font-semibold text-zinc-400">Precio / Costo del Servicio ($ COP) *</label>
                  <div className="relative">
                    <span className="absolute left-3 top-2.5 text-zinc-500">$</span>
                    <input
                      id="form-maint-price"
                      type="number"
                      required
                      value={formPrice}
                      onChange={(e) => setFormPrice(Math.max(0, Number(e.target.value)))}
                      placeholder="Ej. 120000"
                      className="w-full pl-7 pr-3 py-2 bg-zinc-950 border border-zinc-800 focus:border-indigo-500 rounded-lg focus:outline-none focus:ring-1 focus:ring-indigo-500 font-mono font-bold text-emerald-400 text-xs"
                    />
                  </div>
                </div>
              </div>

              {/* Tareas Realizadas (Texto Amplio) */}
              <div className="space-y-1 text-left">
                <label htmlFor="form-maint-tasks" className="font-semibold text-zinc-400">Detalles de Tareas Realizadas y Cambios *</label>
                <textarea
                  id="form-maint-tasks"
                  required
                  rows={4}
                  value={formTasksDone}
                  onChange={(e) => setFormTasksDone(e.target.value)}
                  placeholder="Describe con viñetas todo lo realizado. Ej.:&#10;- Limpieza interna de ventiladores.&#10;- Cambio de pasta térmica CPU.&#10;- Formateo de disco HDD a SSD M.2 Kingston.&#10;- Activación de S.O."
                  className="w-full px-3 py-2 bg-zinc-950 border border-zinc-800 focus:border-indigo-500 rounded-lg focus:outline-none focus:ring-1 focus:ring-indigo-500 resize-none font-mono text-zinc-100 text-xs"
                />
              </div>

              {/* Observaciones técnicas */}
              <div className="space-y-1 text-left">
                <label htmlFor="form-maint-notes" className="font-semibold text-zinc-400">Observaciones Técnicas Adicionales (Opcional)</label>
                <textarea
                  id="form-maint-notes"
                  rows={2}
                  value={formTechnicianNotes}
                  onChange={(e) => setFormTechnicianNotes(e.target.value)}
                  placeholder="Condiciones específicas, fallas futuras previstas o recomendaciones para el cliente."
                  className="w-full px-3 py-2 bg-zinc-950 border border-zinc-800 focus:border-indigo-500 rounded-lg focus:outline-none focus:ring-1 focus:ring-indigo-500 resize-none font-sans text-zinc-100 text-xs"
                />
              </div>

              {/* Botones de acción */}
              <div className="pt-3 flex gap-2 justify-end">
                <button
                  type="button"
                  onClick={() => setIsFormOpen(false)}
                  className="px-4 py-2 border border-zinc-850 hover:bg-zinc-800 text-zinc-400 font-semibold rounded-lg cursor-pointer transition-colors"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={formClientComputers.length === 0}
                  className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 disabled:bg-zinc-800 disabled:text-zinc-650 text-white font-semibold rounded-lg cursor-pointer transition-colors"
                >
                  {editingMaint ? 'Guardar Cambios' : 'Registrar Mantenimiento'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
