/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { Settings, UserPlus, Trash2, Shield, Wrench, Check, AlertCircle } from 'lucide-react';
import { AppUser, UserRole } from '../types';
import { createUser, deleteUser } from '../utils/auth';

interface ConfiguracionProps {
  users: AppUser[];
  currentUserId: string;
  onUsersChange: () => void;
}

export default function Configuracion({ users, currentUserId, onUsersChange }: ConfiguracionProps) {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState<UserRole>('tecnico');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const showFeedback = (msg: string, isError = false) => {
    if (isError) {
      setError(msg);
      setSuccess('');
    } else {
      setSuccess(msg);
      setError('');
    }
    setTimeout(() => {
      setError('');
      setSuccess('');
    }, 4000);
  };

  const handleCreateUser = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    const result = await createUser(username, password, role);
    setIsSubmitting(false);

    if (!result.success) {
      showFeedback(result.error || 'No se pudo crear el usuario.', true);
      return;
    }

    setUsername('');
    setPassword('');
    setRole('tecnico');
    onUsersChange();
    showFeedback(`Usuario "${result.user?.username}" creado correctamente.`);
  };

  const handleDeleteUser = (userId: string, usernameToDelete: string) => {
    if (!confirm(`¿Eliminar al usuario "${usernameToDelete}"? Esta acción no se puede deshacer.`)) {
      return;
    }

    const result = deleteUser(userId, currentUserId);
    if (!result.success) {
      showFeedback(result.error || 'No se pudo eliminar el usuario.', true);
      return;
    }

    onUsersChange();
    showFeedback(`Usuario "${usernameToDelete}" eliminado.`);
  };

  return (
    <div className="max-w-3xl mx-auto space-y-6 animate-fade-in" id="config-view">
      <div className="bg-zinc-900 border border-zinc-800/80 rounded-xl p-6 shadow-xl space-y-4">
        <h2 className="text-base font-bold text-zinc-100 font-sans flex items-center gap-2">
          <Settings size={18} className="text-indigo-400" /> Configuración del Sistema
        </h2>
        <p className="text-xs text-zinc-400 leading-relaxed">
          Administra los usuarios que pueden acceder al ERP. Solo los administradores pueden crear o eliminar cuentas.
        </p>

        {error && (
          <div className="bg-rose-950/40 border border-rose-900/40 p-3 rounded-lg text-xs text-rose-300 flex gap-2 items-center">
            <AlertCircle size={16} className="text-rose-400 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {success && (
          <div className="bg-emerald-950/40 border border-emerald-800/50 p-3 rounded-lg text-xs text-emerald-400 flex gap-2 items-center">
            <Check size={16} className="text-emerald-400 shrink-0" />
            <span>{success}</span>
          </div>
        )}

        <form onSubmit={handleCreateUser} className="border border-zinc-800 bg-zinc-950/40 p-4 rounded-xl space-y-4">
          <h3 className="text-xs font-bold text-zinc-200 flex items-center gap-1.5">
            <UserPlus size={14} className="text-indigo-400" /> Crear nuevo usuario
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="space-y-1">
              <label htmlFor="config-username" className="text-[10px] font-semibold text-zinc-400 uppercase tracking-wide">
                Usuario
              </label>
              <input
                id="config-username"
                type="text"
                required
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="nombre.usuario"
                className="w-full px-3 py-2 bg-zinc-950 border border-zinc-800 text-zinc-100 text-xs rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>

            <div className="space-y-1">
              <label htmlFor="config-password" className="text-[10px] font-semibold text-zinc-400 uppercase tracking-wide">
                Contraseña
              </label>
              <input
                id="config-password"
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Mínimo 6 caracteres"
                className="w-full px-3 py-2 bg-zinc-950 border border-zinc-800 text-zinc-100 text-xs rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 font-mono"
              />
            </div>

            <div className="space-y-1">
              <label htmlFor="config-role" className="text-[10px] font-semibold text-zinc-400 uppercase tracking-wide">
                Rol
              </label>
              <select
                id="config-role"
                value={role}
                onChange={(e) => setRole(e.target.value as UserRole)}
                className="w-full px-3 py-2 bg-zinc-950 border border-zinc-800 text-zinc-100 text-xs rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
              >
                <option value="tecnico">Técnico</option>
                <option value="admin">Administrador</option>
              </select>
            </div>
          </div>

          <button
            type="submit"
            disabled={isSubmitting}
            className="bg-indigo-600 hover:bg-indigo-500 text-white font-semibold text-xs py-2 px-4 rounded-lg flex items-center gap-1.5 transition-colors cursor-pointer disabled:opacity-50"
          >
            <UserPlus size={14} />
            {isSubmitting ? 'Creando...' : 'Crear usuario'}
          </button>
        </form>
      </div>

      <div className="bg-zinc-900 border border-zinc-800/80 rounded-xl p-5 shadow-xl space-y-3">
        <h3 className="font-bold text-zinc-200 text-xs uppercase tracking-wide">Usuarios registrados ({users.length})</h3>

        <div className="space-y-2">
          {users.map((user) => (
            <div
              key={user.id}
              className="flex items-center justify-between p-3 border border-zinc-800/60 bg-zinc-950/40 rounded-lg"
            >
              <div className="flex items-center gap-3">
                <div className={`p-1.5 rounded-lg ${user.role === 'admin' ? 'bg-indigo-950/50 text-indigo-400' : 'bg-zinc-800 text-zinc-400'}`}>
                  {user.role === 'admin' ? <Shield size={14} /> : <Wrench size={14} />}
                </div>
                <div>
                  <span className="text-xs font-bold text-zinc-100 block">{user.username}</span>
                  <span className="text-[10px] text-zinc-500 font-mono">
                    {user.role === 'admin' ? 'Administrador' : 'Técnico'} • Creado {new Date(user.createdAt).toLocaleDateString('es-CO')}
                  </span>
                </div>
              </div>

              {user.id !== currentUserId && (
                <button
                  onClick={() => handleDeleteUser(user.id, user.username)}
                  className="p-1.5 text-zinc-500 hover:text-rose-400 hover:bg-rose-950/20 rounded-lg transition-colors cursor-pointer"
                  title="Eliminar usuario"
                >
                  <Trash2 size={14} />
                </button>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
