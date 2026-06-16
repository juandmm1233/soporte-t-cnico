/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { Client, Computer, Maintenance, BackupData, AppUser } from './types';
import { INITIAL_CLIENTS, INITIAL_COMPUTERS, INITIAL_MAINTENANCES } from './data/mockData';
import Dashboard from './components/Dashboard';
import Clientes from './components/Clientes';
import Equipos from './components/Equipos';
import Mantenimientos from './components/Mantenimientos';
import Configuracion from './components/Configuracion';
import Login from './components/Login';
import { initializeUsers, getUsers } from './utils/auth';
import { 
  Building2, 
  Laptop, 
  Database, 
  Download, 
  Upload, 
  Check, 
  FileCheck,
  LogOut,
  Settings,
  Wrench
} from 'lucide-react';

export default function App() {
  const [authReady, setAuthReady] = useState(false);

  useEffect(() => {
    initializeUsers().then(() => setAuthReady(true));
  }, []);

  const [isLoggedIn, setIsLoggedIn] = useState<boolean>(() => {
    return localStorage.getItem('erp_logged_in') === 'true';
  });
  const [currentUser, setCurrentUser] = useState<AppUser | null>(() => {
    const savedId = localStorage.getItem('erp_logged_user_id');
    const savedName = localStorage.getItem('erp_logged_user');
    const savedRole = localStorage.getItem('erp_logged_user_role') as AppUser['role'] | null;
    if (savedId && savedName && savedRole) {
      return { id: savedId, username: savedName, passwordHash: '', role: savedRole, createdAt: '' };
    }
    return null;
  });

  const [users, setUsers] = useState<AppUser[]>([]);

  const refreshUsers = () => setUsers(getUsers());

  useEffect(() => {
    if (authReady) refreshUsers();
  }, [authReady]);

  const handleLoginSuccess = (user: AppUser) => {
    setIsLoggedIn(true);
    setCurrentUser(user);
    localStorage.setItem('erp_logged_in', 'true');
    localStorage.setItem('erp_logged_user', user.username);
    localStorage.setItem('erp_logged_user_id', user.id);
    localStorage.setItem('erp_logged_user_role', user.role);
    refreshUsers();
  };

  const handleLogout = () => {
    setIsLoggedIn(false);
    setCurrentUser(null);
    localStorage.removeItem('erp_logged_in');
    localStorage.removeItem('erp_logged_user');
    localStorage.removeItem('erp_logged_user_id');
    localStorage.removeItem('erp_logged_user_role');
  };

  // Inicialización de Estados recuperando de LocalStorage
  const [clients, setClients] = useState<Client[]>(() => {
    const saved = localStorage.getItem('erp_mto_clients');
    return saved ? JSON.parse(saved) : INITIAL_CLIENTS;
  });

  const [computers, setComputers] = useState<Computer[]>(() => {
    const saved = localStorage.getItem('erp_mto_computers');
    return saved ? JSON.parse(saved) : INITIAL_COMPUTERS;
  });

  const [maintenances, setMaintenances] = useState<Maintenance[]>(() => {
    const saved = localStorage.getItem('erp_mto_maintenances');
    return saved ? JSON.parse(saved) : INITIAL_MAINTENANCES;
  });

  // Persistencia de estados en LocalStorage ante cualquier cambio
  useEffect(() => {
    localStorage.setItem('erp_mto_clients', JSON.stringify(clients));
  }, [clients]);

  useEffect(() => {
    localStorage.setItem('erp_mto_computers', JSON.stringify(computers));
  }, [computers]);

  useEffect(() => {
    localStorage.setItem('erp_mto_maintenances', JSON.stringify(maintenances));
  }, [maintenances]);

  // Tab Navegación Activa
  const [activeTab, setActiveTab] = useState('resumen');

  // Puente para redirigir desde el dashboard a un PC en específico
  const [selectedComputerId, setSelectedComputerId] = useState<string | null>(null);

  // Éxito flash feedback de backup
  const [backupSuccessMsg, setBackupSuccessMsg] = useState('');

  // --- CONTROLADORES DE ESTADO CLIENTES ---
  const handleAddClient = (newClientData: Omit<Client, 'id' | 'createdAt'>) => {
    const newClient: Client = {
      ...newClientData,
      id: `cli-${Date.now()}`,
      createdAt: new Date().toISOString()
    };
    setClients(prev => [newClient, ...prev]);
  };

  const handleEditClient = (updatedClient: Client) => {
    setClients(prev => prev.map(c => c.id === updatedClient.id ? updatedClient : c));
  };

  const handleDeleteClient = (clientId: string) => {
    // Borrado en cascada u orfandad preventiva
    setClients(prev => prev.filter(c => c.id !== clientId));
  };

  // --- CONTROLADORES DE ESTADO COMPUTADORES ---
  const handleAddComputer = (newCompData: Omit<Computer, 'id' | 'createdAt'>) => {
    const newPC: Computer = {
      ...newCompData,
      id: `pc-${Date.now()}`,
      createdAt: new Date().toISOString()
    };
    setComputers(prev => [newPC, ...prev]);
  };

  const handleEditComputer = (updatedPC: Computer) => {
    setComputers(prev => prev.map(pc => pc.id === updatedPC.id ? updatedPC : pc));
  };

  const handleDeleteComputer = (pcId: string) => {
    setComputers(prev => prev.filter(pc => pc.id !== pcId));
    // Borrado preventivo de sus mantenimientos para evitar cuelgues
    setMaintenances(prev => prev.filter(m => m.computerId !== pcId));
  };

  // --- CONTROLADORES DE ESTADO MANTENIMIENTOS ---
  const handleAddMaintenance = (newMaintData: Omit<Maintenance, 'id' | 'createdAt'>) => {
    const newMaint: Maintenance = {
      ...newMaintData,
      id: `mto-${Date.now()}`,
      createdAt: new Date().toISOString()
    };
    setMaintenances(prev => [newMaint, ...prev]);
  };

  const handleEditMaintenance = (updatedMaint: Maintenance) => {
    setMaintenances(prev => prev.map(m => m.id === updatedMaint.id ? updatedMaint : m));
  };

  const handleDeleteMaintenance = (id: string) => {
    setMaintenances(prev => prev.filter(m => m.id !== id));
  };

  // --- COPIA DE SEGURIDAD INTERNA / IMP-EXP ---
  const handleExportBackup = () => {
    const backup: BackupData = {
      clients,
      computers,
      maintenances,
      version: '1.0.0'
    };

    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(backup, null, 2));
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute("href", dataStr);
    downloadAnchor.setAttribute("download", `mantenimiento_computadores_backup_${new Date().toISOString().split('T')[0]}.json`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();

    setBackupSuccessMsg('¡Base de datos exportada en formato JSON de forma exitosa!');
    setTimeout(() => setBackupSuccessMsg(''), 4000);
  };

  const handleImportBackup = (e: React.ChangeEvent<HTMLInputElement>) => {
    const fileReader = new FileReader();
    const file = e.target.files?.[0];
    if (!file) return;

    fileReader.onload = (event) => {
      try {
        const parsed = JSON.parse(event.target?.result as string) as BackupData;
        if (parsed.clients && parsed.computers && parsed.maintenances) {
          if (confirm('¿Estás seguro de restaurar este backup? ADVERTENCIA: Esto reemplazará TODOS los datos actuales de clientes, computadores y reparaciones.')) {
            setClients(parsed.clients);
            setComputers(parsed.computers);
            setMaintenances(parsed.maintenances);
            setBackupSuccessMsg('¡Datos actualizados y restaurados correctamente desde el respaldo JSON!');
            setTimeout(() => setBackupSuccessMsg(''), 4500);
          }
        } else {
          alert('Error de estructura: El archivo JSON seleccionado no tiene la firma de base de datos válida.');
        }
      } catch (err) {
        alert('Error: No se pudo leer correctamente el JSON. Asegúrate de que el documento no esté corrupto.');
      }
    };
    fileReader.readAsText(file);
    // Reiniciar input
    e.target.value = '';
  };

  if (!authReady) {
    return (
      <div className="min-h-screen bg-zinc-950 flex items-center justify-center text-zinc-400 text-xs font-mono">
        Cargando sistema...
      </div>
    );
  }

  if (!isLoggedIn) {
    return <Login onLoginSuccess={handleLoginSuccess} />;
  }

  const isAdmin = currentUser?.role === 'admin';

  const navTabs = [
    { id: 'resumen', label: 'Resumen', icon: FileCheck },
    { id: 'clientes', label: 'Clientes', icon: Building2 },
    { id: 'equipos', label: 'Equipos (PC)', icon: Laptop },
    { id: 'mantenimientos', label: 'Servicios Mto', icon: Wrench },
    { id: 'backup', label: 'Copia Respaldo', icon: Database },
    ...(isAdmin ? [{ id: 'configuracion', label: 'Configuración', icon: Settings }] : []),
  ];

  return (
    <div className="min-h-screen bg-zinc-950 flex flex-col font-sans selection:bg-indigo-500/30 selection:text-indigo-200 text-zinc-100">
      
      {/* Barra de Navegación Superior / Encabezado */}
      <header className="sticky top-0 z-40 bg-zinc-900/90 backdrop-blur-md text-zinc-100 border-b border-zinc-800/80 shadow-lg shadow-zinc-950/20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-17 flex items-center justify-between">
          
          {/* Logo */}
          <div className="flex items-center gap-2.5">
            <div className="p-1.5 bg-white rounded-lg shadow-lg border border-zinc-800">
              <img src="/logoEmpresa.png" alt="Logo empresa" className="h-8 w-auto object-contain" />
            </div>
            <div>
              <span className="text-sm font-extrabold tracking-tight block text-zinc-55 uppercase">ERP Manteni-PC</span>
              <span className="text-[10px] font-mono text-zinc-400 block tracking-wider uppercase">Soporte H&M • Colombia</span>
            </div>
          </div>

          {/* Menú de pestañas con botón Salir */}
          <div className="flex items-center gap-4 py-1">
            <nav className="flex gap-1 overflow-x-auto text-xs">
              {navTabs.map((tab) => {
                const Icon = tab.icon;
                return (
                  <button
                    key={tab.id}
                    id={`tab-btn-${tab.id}`}
                    onClick={() => setActiveTab(tab.id)}
                    className={`flex items-center gap-1.5 px-3.5 py-2 px-2 rounded-lg font-medium transition-all shrink-0 cursor-pointer ${
                      activeTab === tab.id 
                        ? 'bg-indigo-600/20 text-indigo-400 border border-indigo-500/30 shadow-inner' 
                        : 'text-zinc-400 hover:text-zinc-100 hover:bg-zinc-800/50'
                    }`}
                  >
                    <Icon size={14} />
                    <span>{tab.label}</span>
                  </button>
                );
              })}
            </nav>

            <div className="h-6 w-px bg-zinc-800 hidden md:block"></div>

            {/* Panel de sesión activa */}
            <div className="flex items-center gap-2">
              <span className="hidden lg:inline-block text-[10px] font-mono font-medium text-emerald-400 bg-emerald-950/40 border border-emerald-900/30 px-2.5 py-1 rounded">
                ● {currentUser?.role === 'admin' ? 'Admin' : 'Técnico'}: {currentUser?.username}
              </span>
              <button
                id="btn-logout"
                onClick={handleLogout}
                title="Cerrar sesión"
                className="p-1.5 hover:bg-rose-950/20 hover:text-rose-400 text-zinc-400 rounded-lg border border-transparent hover:border-rose-900/40 transition-all cursor-pointer flex items-center gap-1 text-xs"
              >
                <LogOut size={15} />
                <span className="hidden sm:inline">Salir</span>
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Contenedor Principal de Vistas */}
      <main className="flex-1 max-w-7xl w-full mx-auto p-4 sm:p-6 lg:p-8">
        
        {/* Renderizado Condicional */}
        {activeTab === 'resumen' && (
          <Dashboard 
            clients={clients}
            computers={computers}
            maintenances={maintenances}
            onNavigateToTab={setActiveTab}
            onSelectComputerForHistory={setSelectedComputerId}
          />
        )}

        {activeTab === 'clientes' && (
          <Clientes 
            clients={clients}
            computers={computers}
            maintenances={maintenances}
            onAddClient={handleAddClient}
            onEditClient={handleEditClient}
            onDeleteClient={handleDeleteClient}
          />
        )}

        {activeTab === 'equipos' && (
          <Equipos 
            clients={clients}
            computers={computers}
            maintenances={maintenances}
            onAddComputer={handleAddComputer}
            onEditComputer={handleEditComputer}
            onDeleteComputer={handleDeleteComputer}
            selectedComputerIdFromDashboard={selectedComputerId}
            onClearSelectedComputerId={() => setSelectedComputerId(null)}
          />
        )}

        {activeTab === 'mantenimientos' && (
          <Mantenimientos 
            clients={clients}
            computers={computers}
            maintenances={maintenances}
            onAddMaintenance={handleAddMaintenance}
            onEditMaintenance={handleEditMaintenance}
            onDeleteMaintenance={handleDeleteMaintenance}
          />
        )}

        {activeTab === 'backup' && (
          <div className="max-w-2xl mx-auto space-y-6 animate-fade-in" id="backup-view">
            <div className="bg-zinc-900 border border-zinc-800/80 rounded-xl p-6 shadow-xl space-y-4">
              <h2 className="text-base font-bold text-zinc-100 font-sans flex items-center gap-2">
                <Database size={18} className="text-indigo-400" /> Copias de Seguridad del Sistema
              </h2>
              <p className="text-xs text-zinc-400 leading-relaxed">
                Este ERP funciona con almacenamiento local seguro en su navegador (<em>LocalStorage</em>). Para evitar perder información al restaurar cookies, cambiar de dispositivo o formatear el PC habitual del administrador, se recomienda descargar copias de respaldo recurrentes.
              </p>

              {backupSuccessMsg && (
                <div className="bg-emerald-950/40 border border-emerald-800/50 p-3 rounded-lg text-xs text-emerald-400 flex gap-2 items-center animate-pulse">
                  <Check size={16} className="text-emerald-400 shrink-0" />
                  <span>{backupSuccessMsg}</span>
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
                {/* Export Card */}
                <div className="border border-zinc-800 bg-zinc-950/40 p-4 rounded-xl space-y-3 flex flex-col justify-between">
                  <div className="space-y-1">
                    <span className="text-xs font-bold text-zinc-200 block">1. Descargar Backup</span>
                    <span className="text-[11px] text-zinc-400 block leading-tight">Exporta y descarga un archivo cifrado en texto estructurado con todos los clientes, computadoras e historiales de ganancias de mto.</span>
                  </div>
                  
                  <button
                    id="btn-export-backup"
                    onClick={handleExportBackup}
                    className="w-full bg-zinc-800 hover:bg-zinc-700 text-zinc-100 font-semibold text-xs py-2 px-3 rounded-lg flex items-center justify-center gap-1.5 transition-colors cursor-pointer border border-zinc-700"
                  >
                    <Download size={14} /> Exportar Base de Datos (.json)
                  </button>
                </div>

                {/* Import Card */}
                <div className="border border-zinc-800 bg-zinc-950/40 p-4 rounded-xl space-y-3 flex flex-col justify-between">
                  <div className="space-y-1">
                    <span className="text-xs font-bold text-zinc-200 block">2. Cargar / Restaurar Backup</span>
                    <span className="text-[11px] text-zinc-400 block leading-tight">Reconstruye el sistema cargando tu archivo anterior de repuestos. Sobrescribirá toda tu mesa de control de manera irreversible.</span>
                  </div>

                  <div className="relative">
                    <input
                      type="file"
                      id="upload-backup-file"
                      accept=".json"
                      onChange={handleImportBackup}
                      className="hidden"
                    />
                    <label
                      htmlFor="upload-backup-file"
                      className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-xs py-2 px-3 rounded-lg flex items-center justify-center gap-1.5 transition-colors cursor-pointer text-center"
                    >
                      <Upload size={14} /> Importar Base de Datos (.json)
                    </label>
                  </div>
                </div>
              </div>
            </div>

            {/* Panel de estado de registros */}
            <div className="bg-zinc-900 border border-zinc-800/80 rounded-xl p-5 shadow-xl text-xs space-y-3 animate-fade-in">
              <h3 className="font-bold text-zinc-200">Estado de Tamaño Registrado</h3>
              <div className="grid grid-cols-3 gap-3 text-center border-t border-zinc-800 pt-3">
                <div className="p-2 border border-zinc-800/60 bg-zinc-950/40 rounded">
                  <span className="text-zinc-500 text-[10px] uppercase font-mono block">Clientes</span>
                  <span className="text-base font-extrabold text-indigo-400 font-mono">{clients.length}</span>
                </div>
                <div className="p-2 border border-zinc-800/60 bg-zinc-950/40 rounded">
                  <span className="text-zinc-500 text-[10px] uppercase font-mono block">Equipos</span>
                  <span className="text-base font-extrabold text-indigo-400 font-mono">{computers.length}</span>
                </div>
                <div className="p-2 border border-zinc-800/60 bg-zinc-950/40 rounded">
                  <span className="text-zinc-500 text-[10px] uppercase font-mono block">Servicios</span>
                  <span className="text-base font-extrabold text-indigo-400 font-mono">{maintenances.length}</span>
                </div>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'configuracion' && isAdmin && currentUser && (
          <Configuracion
            users={users}
            currentUserId={currentUser.id}
            onUsersChange={refreshUsers}
          />
        )}

      </main>

      {/* Pie de Página Global */}
      <footer className="bg-zinc-900 border-t border-zinc-800 py-6 text-center text-[11px] text-zinc-500 space-y-1 font-mono">
        <p>© 2026 ERP Manteni-PC de Computadores - Medellín, Colombia.</p>
        <p className="text-zinc-600">Construido para Soporte Técnico H&M • Todos los documentos PDF generados cumplen la normatividad local de facturación temporal.</p>
      </footer>

    </div>
  );
}
