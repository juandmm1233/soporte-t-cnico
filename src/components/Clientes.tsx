/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { Client, ClientType, Computer, Maintenance } from '../types';
import { generateCompanyReportPDF } from '../utils/pdf';
import { 
  Building2, 
  User, 
  Search, 
  Plus, 
  Edit, 
  Trash2, 
  FileText, 
  Phone, 
  Mail, 
  MapPin, 
  FileDown, 
  Laptop, 
  ChevronRight,
  X
} from 'lucide-react';

interface ClientesProps {
  clients: Client[];
  computers: Computer[];
  maintenances: Maintenance[];
  onAddClient: (client: Omit<Client, 'id' | 'createdAt'>) => void;
  onEditClient: (client: Client) => void;
  onDeleteClient: (id: string) => void;
}

export default function Clientes({
  clients,
  computers,
  maintenances,
  onAddClient,
  onEditClient,
  onDeleteClient
}: ClientesProps) {
  // Estados de interfaz
  const [searchTerm, setSearchTerm] = useState('');
  const [filterType, setFilterType] = useState<'Todos' | 'Empresa' | 'Particular'>('Todos');
  const [selectedClient, setSelectedClient] = useState<Client | null>(null);
  
  // Estado para el modal de agregar / editar
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingClient, setEditingClient] = useState<Client | null>(null);
  
  // Camilla de datos del form
  const [formName, setFormName] = useState('');
  const [formType, setFormType] = useState<ClientType>('Particular');
  const [formIdentification, setFormIdentification] = useState('');
  const [formEmail, setFormEmail] = useState('');
  const [formPhone, setFormPhone] = useState('');
  const [formAddress, setFormAddress] = useState('');
  const [formNotes, setFormNotes] = useState('');

  // Filtrado de clientes
  const filteredClients = clients.filter(c => {
    const matchesSearch = c.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
                          c.identification.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          c.email.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesFilter = filterType === 'Todos' || c.type === filterType;
    return matchesSearch && matchesFilter;
  });

  // Abrir form para agregar nuevo
  const handleOpenAddForm = () => {
    setEditingClient(null);
    setFormName('');
    setFormType('Particular');
    setFormIdentification('');
    setFormEmail('');
    setFormPhone('');
    setFormAddress('');
    setFormNotes('');
    setIsFormOpen(true);
  };

  // Abrir form para editar existente
  const handleOpenEditForm = (client: Client) => {
    setEditingClient(client);
    setFormName(client.name);
    setFormType(client.type);
    setFormIdentification(client.identification);
    setFormEmail(client.email);
    setFormPhone(client.phone);
    setFormAddress(client.address);
    setFormNotes(client.notes || '');
    setIsFormOpen(true);
  };

  // Guardar formulario
  const handleSubmitForm = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formName.trim() || !formIdentification.trim()) {
      alert('Por favor complete los campos obligatorios: Nombre e Identificación.');
      return;
    }

    const clientPayload = {
      name: formName,
      type: formType,
      identification: formIdentification,
      email: formEmail,
      phone: formPhone,
      address: formAddress,
      notes: formNotes
    };

    if (editingClient) {
      onEditClient({
        ...editingClient,
        ...clientPayload
      });
    } else {
      onAddClient(clientPayload);
    }
    
    setIsFormOpen(false);
    setEditingClient(null);
  };

  // Eliminar cliente con confirmación
  const handleDeleteCheck = (id: string, name: string) => {
    const clientComputers = computers.filter(pc => pc.clientId === id);
    if (clientComputers.length > 0) {
      if (!confirm(`¡Atención! Este cliente tiene ${clientComputers.length} computador(es) registrado(s). Si lo eliminas, estos equipos y sus registros de mantenimiento quedarán huérfanos. ¿Deseas eliminar de todos modos a "${name}"?`)) {
        return;
      }
    } else {
      if (!confirm(`¿Estás seguro de eliminar al cliente "${name}"?`)) {
        return;
      }
    }
    
    onDeleteClient(id);
    if (selectedClient?.id === id) {
      setSelectedClient(null);
    }
  };

  // PDF Corporativo
  const handleDownloadCompanyReport = (client: Client) => {
    const clientComputers = computers.filter(pc => pc.clientId === client.id);
    generateCompanyReportPDF(client, clientComputers, maintenances);
  };

  return (
    <div className="space-y-6 animate-fade-in" id="clients-panel">
      {/* Encabezado y buscador */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4" id="clients-header">
        <div>
          <h2 className="text-xl font-bold text-zinc-100 font-sans">Administración de Clientes</h2>
          <p className="text-xs text-zinc-400">Registra y edita los perfiles de empresas y particulares contratantes.</p>
        </div>
        
        <button
          id="btn-add-client-modal"
          onClick={handleOpenAddForm}
          className="bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold py-2 px-4 rounded-lg flex items-center gap-1.5 transition-colors cursor-pointer shadow-lg shadow-indigo-600/15"
        >
          <Plus size={16} /> Registrar Cliente
        </button>
      </div>

      {/* Caja de Filtros de Búsqueda */}
      <div className="bg-zinc-900 border border-zinc-805/80 rounded-xl p-4 flex flex-col md:flex-row gap-3 shadow-lg items-center" id="clients-filters-box">
        <div className="relative w-full md:flex-1">
          <Search size={16} className="absolute left-3 top-2.5 text-zinc-500" />
          <input
            type="text"
            placeholder="Buscar por nombre, NIT, email..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-9 pr-4 py-2 border border-zinc-800 bg-zinc-950 text-zinc-100 text-xs placeholder:text-zinc-500 rounded-lg focus:outline-none focus:ring-1 focus:ring-indigo-500"
          />
        </div>
        
        <div className="flex bg-zinc-950 border border-zinc-850 p-1 rounded-lg w-full md:w-auto">
          {['Todos', 'Empresa', 'Particular'].map((t) => (
            <button
              key={t}
              onClick={() => setFilterType(t as any)}
              className={`flex-1 md:flex-none text-[11px] font-medium px-4 py-1.5 rounded-md transition-all cursor-pointer ${
                filterType === t 
                  ? 'bg-indigo-600/20 text-indigo-400 border border-indigo-500/30' 
                  : 'text-zinc-400 hover:text-zinc-200 border border-transparent'
              }`}
            >
              {t}s
            </button>
          ))}
        </div>
      </div>

      {/* Panel Dual: Listado de Clientes e Información Detallada */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6" id="clients-body-grid">
        
        {/* Tabla / Lista de Clientes */}
        <div className="lg:col-span-2 bg-zinc-900 border border-zinc-805/80 rounded-xl overflow-hidden shadow-lg">
          <div className="p-4 border-b border-zinc-800 bg-zinc-950/40 flex justify-between items-center">
            <span className="text-xs font-semibold text-zinc-200 uppercase tracking-wide">Resultados ({filteredClients.length})</span>
          </div>

          {filteredClients.length === 0 ? (
            <div className="py-12 text-center text-zinc-500 text-xs font-mono">
              Ningún cliente coincide con la búsqueda.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-zinc-800 bg-zinc-950/20 text-[10px] font-mono font-bold text-zinc-400 uppercase">
                    <th className="p-4">Tipo</th>
                    <th className="p-4">Nombre / Razón Social</th>
                    <th className="p-4">Identificación</th>
                    <th className="p-4">Equipos</th>
                    <th className="p-4 text-right">Acciones</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-zinc-800/80 text-zinc-300 text-xs text-left">
                  {filteredClients.map((client) => {
                    const clientCompsCount = computers.filter(pc => pc.clientId === client.id).length;
                    const isSelected = selectedClient?.id === client.id;
                    
                    return (
                      <tr 
                        key={client.id}
                        onClick={() => setSelectedClient(client)}
                        className={`hover:bg-zinc-800/40 transition-colors cursor-pointer ${
                          isSelected ? 'bg-indigo-950/25 border-l-2 border-l-indigo-500' : ''
                        }`}
                      >
                        <td className="p-4">
                          {client.type === 'Empresa' ? (
                            <span className="bg-zinc-950 text-indigo-400 border border-zinc-800 text-[9px] px-2 py-0.5 rounded font-mono font-semibold flex items-center gap-1.5 w-max">
                              <Building2 size={10} /> Empresa
                            </span>
                          ) : (
                            <span className="bg-indigo-950/40 border border-indigo-900/30 text-indigo-200 text-[9px] px-2 py-0.5 rounded font-mono font-semibold flex items-center gap-1.5 w-max">
                              <User size={10} /> Particular
                            </span>
                          )}
                        </td>
                        <td className="p-4 font-medium text-zinc-100">
                          {client.name}
                        </td>
                        <td className="p-4 font-mono text-zinc-400">
                          {client.identification}
                        </td>
                        <td className="p-4">
                          <span className="bg-zinc-950 border border-zinc-800 text-indigo-400 text-xs px-2 py-0.5 rounded font-mono font-medium">
                            {clientCompsCount} PCs
                          </span>
                        </td>
                        <td className="p-4 text-right space-x-1" onClick={(e) => e.stopPropagation()}>
                          <button
                            title="Editar"
                            onClick={() => handleOpenEditForm(client)}
                            className="p-1 rounded text-zinc-400 hover:text-indigo-400 hover:bg-zinc-800 transition-colors cursor-pointer"
                          >
                            <Edit size={14} />
                          </button>
                          <button
                            title="Eliminar"
                            onClick={() => handleDeleteCheck(client.id, client.name)}
                            className="p-1 rounded text-zinc-400 hover:text-rose-500 hover:bg-zinc-800 transition-colors cursor-pointer"
                          >
                            <Trash2 size={14} />
                          </button>
                          <button
                            title="Ver detalles adicionales"
                            onClick={() => setSelectedClient(client)}
                            className="p-1 rounded text-zinc-400 hover:text-zinc-100 hover:bg-zinc-800 transition-colors cursor-pointer"
                          >
                            <ChevronRight size={14} />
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

        {/* Ficha lateral de detalles del cliente seleccionado */}
        <div className="bg-zinc-900 border border-zinc-805/80 rounded-xl p-5 shadow-lg flex flex-col justify-between" id="client-detail-sidebar">
          {selectedClient ? (
            <div className="space-y-5">
              <div className="flex justify-between items-start">
                <div>
                  <span className={`text-[9px] uppercase tracking-wider font-mono font-bold px-2 py-0.5 rounded-full ${
                    selectedClient.type === 'Empresa' ? 'bg-zinc-950 text-indigo-400 border border-zinc-800' : 'bg-indigo-950/40 text-indigo-300 border border-indigo-900/30'
                  }`}>
                    {selectedClient.type}
                  </span>
                  <h3 className="text-base font-bold text-zinc-100 mt-2">{selectedClient.name}</h3>
                  <span className="text-xs text-zinc-500 font-mono block mt-1">{selectedClient.identification}</span>
                </div>
                
                <button
                  onClick={() => setSelectedClient(null)}
                  className="p-1 hover:bg-zinc-800 text-zinc-400 hover:text-zinc-200 rounded transition-colors cursor-pointer"
                >
                  <X size={16} />
                </button>
              </div>

              {/* Datos de contacto */}
              <div className="space-y-2 border-t border-b border-zinc-800/80 py-4 text-xs text-zinc-350">
                <div className="flex items-center gap-2">
                  <Phone size={13} className="text-zinc-500 shrink-0" />
                  <span className="font-mono">{selectedClient.phone || 'Sin télefono'}</span>
                </div>
                <div className="flex items-center gap-2">
                  <Mail size={13} className="text-zinc-500 shrink-0" />
                  <span className="truncate">{selectedClient.email || 'Sin correo directo'}</span>
                </div>
                <div className="flex items-center gap-2">
                  <MapPin size={13} className="text-zinc-500 shrink-0" />
                  <span>{selectedClient.address || 'Sin dirección registrada'}</span>
                </div>
              </div>

              {/* Lista resumida de PCs registrados */}
              <div className="space-y-2">
                <span className="text-[10px] font-mono font-bold text-zinc-400 uppercase tracking-wider block">
                  Computadores registrados ({computers.filter(pc => pc.clientId === selectedClient.id).length})
                </span>
                
                <div className="max-h-52 overflow-y-auto space-y-1.5 pr-1 text-left">
                  {computers.filter(pc => pc.clientId === selectedClient.id).length === 0 ? (
                    <span className="text-xs text-zinc-500 block py-1 font-sans italic">No hay equipos vinculados.</span>
                  ) : (
                    computers.filter(pc => pc.clientId === selectedClient.id).map((pc) => (
                      <div key={pc.id} className="p-2 bg-zinc-950 border border-zinc-800 text-xs flex items-center justify-between rounded">
                        <div className="flex items-center gap-1.5 min-w-0">
                          <Laptop size={12} className="text-zinc-455 shrink-0" />
                          <span className="truncate font-medium text-zinc-300">{pc.brand} {pc.model}</span>
                        </div>
                        <span className="text-[9px] font-mono text-zinc-500 truncate ml-2">S/N: {pc.serialNumber}</span>
                      </div>
                    ))
                  )}
                </div>
              </div>

              {/* Botón de impresión PDF Corporativo de todos los computadores del cliente */}
              <div className="pt-4 border-t border-zinc-800">
                <button
                  id="btn-print-company-all-mto"
                  onClick={() => handleDownloadCompanyReport(selectedClient)}
                  className="w-full bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold py-2.5 px-4 rounded-lg flex items-center justify-center gap-2 transition-colors cursor-pointer shadow-lg shadow-indigo-600/15"
                >
                  <FileDown size={14} /> Imprimir Mantenimientos (PDF)
                </button>
                <p className="text-[10px] text-zinc-500 text-center mt-2 leading-tight">
                  Genera una ficha contable consolidada de toda la empresa con inventario, servicios hechos, fotos y balances de facturación.
                </p>
              </div>
            </div>
          ) : (
            <div className="py-24 text-center text-zinc-500 text-xs font-mono space-y-2 h-full flex flex-col justify-center">
              <FileText size={32} className="mx-auto text-zinc-700 stroke-1" />
              <p>Selecciona un cliente del listado para detalles ampliados de hardware e imprimir reporte consolidado.</p>
            </div>
          )}
        </div>

      </div>

      {/* MODAL PARA AGREGAR O EDITAR CLIENTE */}
      {isFormOpen && (
        <div className="fixed inset-0 bg-black/65 backdrop-blur-xs flex items-center justify-center p-4 z-50 animate-fade-in" id="client-form-modal">
          <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-6 w-full max-w-lg shadow-xl relative space-y-4 text-zinc-100">
            
            <div className="flex justify-between items-center pb-2 border-b border-zinc-800">
              <h3 className="text-sm font-bold text-zinc-100 font-sans">
                {editingClient ? 'Editar Información del Cliente' : 'Registrar Nuevo Cliente'}
              </h3>
              <button 
                onClick={() => setIsFormOpen(false)}
                className="p-1 rounded hover:bg-zinc-800 text-zinc-400 hover:text-zinc-200 transition-colors cursor-pointer"
              >
                <X size={16} />
              </button>
            </div>

            <form onSubmit={handleSubmitForm} className="space-y-4 text-xs text-zinc-350">
              {/* Tipo de cliente */}
              <div className="space-y-1.5">
                <span className="font-semibold block text-zinc-400 text-left">Tipo de Cliente :</span>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => setFormType('Particular')}
                    className={`flex-1 py-3 text-center rounded-lg border transition-all font-medium flex items-center justify-center gap-1.5 cursor-pointer ${
                      formType === 'Particular' 
                        ? 'bg-indigo-950/40 border-indigo-500 text-indigo-300 shadow-md' 
                        : 'border-zinc-800 text-zinc-400 hover:bg-zinc-800'
                    }`}
                  >
                    <User size={13} /> Persona Particular
                  </button>
                  <button
                    type="button"
                    onClick={() => setFormType('Empresa')}
                    className={`flex-1 py-3 text-center rounded-lg border transition-all font-medium flex items-center justify-center gap-1.5 cursor-pointer ${
                      formType === 'Empresa' 
                        ? 'bg-zinc-950 border-zinc-700 text-indigo-405 shadow-md' 
                        : 'border-zinc-800 text-zinc-400 hover:bg-zinc-800'
                    }`}
                  >
                    <Building2 size={13} /> Empresa / Jurídica
                  </button>
                </div>
              </div>

              {/* Nombre e Identificación */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="space-y-1 text-left">
                  <label htmlFor="form-client-name" className="font-semibold text-zinc-400">Nombre o Razón Social *</label>
                  <input
                    id="form-client-name"
                    type="text"
                    required
                    value={formName}
                    onChange={(e) => setFormName(e.target.value)}
                    placeholder="Ej. Juan Pérez o InnovaTech S.A.S."
                    className="w-full px-3 py-2 bg-zinc-950 border border-zinc-800 focus:border-indigo-500 rounded-lg focus:outline-none focus:ring-1 focus:ring-indigo-500 text-zinc-100 text-xs"
                  />
                </div>
                <div className="space-y-1 text-left">
                  <label htmlFor="form-client-id" className="font-semibold text-zinc-400">Documento / NIT / RUT *</label>
                  <input
                    id="form-client-id"
                    type="text"
                    required
                    value={formIdentification}
                    onChange={(e) => setFormIdentification(e.target.value)}
                    placeholder="Ej. C.C. 1.123.. o NIT 901.."
                    className="w-full px-3 py-2 bg-zinc-950 border border-zinc-800 focus:border-indigo-500 rounded-lg focus:outline-none focus:ring-1 focus:ring-indigo-500 text-zinc-100 text-xs"
                  />
                </div>
              </div>

              {/* Correo y Teléfono */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="space-y-1 text-left">
                  <label htmlFor="form-client-email" className="font-semibold text-zinc-400">Correo Electrónico</label>
                  <input
                    id="form-client-email"
                    type="email"
                    value={formEmail}
                    onChange={(e) => setFormEmail(e.target.value)}
                    placeholder="correo@ejemplo.com"
                    className="w-full px-3 py-2 bg-zinc-950 border border-zinc-800 focus:border-indigo-500 rounded-lg focus:outline-none focus:ring-1 focus:ring-indigo-500 text-zinc-100 text-xs"
                  />
                </div>
                <div className="space-y-1 text-left">
                  <label htmlFor="form-client-phone" className="font-semibold text-zinc-400">Teléfono / Celular</label>
                  <input
                    id="form-client-phone"
                    type="text"
                    value={formPhone}
                    onChange={(e) => setFormPhone(e.target.value)}
                    placeholder="315 123 4567"
                    className="w-full px-3 py-2 bg-zinc-950 border border-zinc-800 focus:border-indigo-500 rounded-lg focus:outline-none focus:ring-1 focus:ring-indigo-500 text-zinc-100 text-xs"
                  />
                </div>
              </div>

              {/* Dirección */}
              <div className="space-y-1 text-left">
                <label htmlFor="form-client-address" className="font-semibold text-zinc-400 font-sans">Dirección de Sede / Domicilio</label>
                <input
                  id="form-client-address"
                  type="text"
                  value={formAddress}
                  onChange={(e) => setFormAddress(e.target.value)}
                  placeholder="Calle o Carrera y Nro de oficina o apto."
                  className="w-full px-3 py-2 bg-zinc-950 border border-zinc-800 focus:border-indigo-500 rounded-lg focus:outline-none focus:ring-1 focus:ring-indigo-500 text-zinc-100 text-xs"
                />
              </div>

              {/* Notas */}
              <div className="space-y-1 text-left">
                <label htmlFor="form-client-notes" className="font-semibold text-zinc-400 font-sans">Notas sobre el Cliente (Opcional)</label>
                <textarea
                  id="form-client-notes"
                  rows={2}
                  value={formNotes}
                  onChange={(e) => setFormNotes(e.target.value)}
                  placeholder="Detalles sobre facturación, horarios de atención, etc."
                  className="w-full px-3 py-1.5 bg-zinc-950 border border-zinc-800 focus:border-indigo-500 rounded-lg focus:outline-none focus:ring-1 focus:ring-indigo-500 text-zinc-100 text-xs resize-none"
                />
              </div>

              <div className="pt-3 flex gap-2 justify-end">
                <button
                  type="button"
                  onClick={() => setIsFormOpen(false)}
                  className="px-4 py-2 border border-zinc-800 hover:bg-zinc-800 text-zinc-400 font-semibold rounded-lg cursor-pointer transition-colors"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white font-semibold rounded-lg cursor-pointer transition-colors"
                >
                  {editingClient ? 'Guardar Cambios' : 'Registrar Cliente'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
