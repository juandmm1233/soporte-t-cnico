/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { Lock, User, Eye, EyeOff, AlertCircle } from 'lucide-react';
import { AppUser } from '../types';
import { validateLogin } from '../utils/auth';

interface LoginProps {
  onLoginSuccess: (user: AppUser) => void;
}

export default function Login({ onLoginSuccess }: LoginProps) {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);

    try {
      const user = await validateLogin(username, password);
      if (user) {
        onLoginSuccess(user);
      } else {
        setError('Acceso denegado. Usuario o contraseña incorrectos.');
        setIsLoading(false);
      }
    } catch {
      setError('Error al validar credenciales. Intenta de nuevo.');
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-zinc-950 flex flex-col justify-center items-center p-4 font-sans selection:bg-indigo-500/30 selection:text-indigo-200 text-zinc-100" id="login-screen">
      
      <div className="w-full max-w-md space-y-6" id="login-container">
        
        <div className="text-center space-y-3" id="login-branding">
          <div className="inline-flex p-2 bg-white rounded-2xl shadow-xl shadow-indigo-600/10 border border-zinc-800">
            <img
              src="/logoEmpresa.png"
              alt="Mantenimiento y Diseño"
              className="h-14 w-auto object-contain"
            />
          </div>
          <div>
            <h1 className="text-2xl font-extrabold tracking-tight text-zinc-50 uppercase">ERP Manteni-PC</h1>
            <p className="text-xs text-zinc-400 mt-1 uppercase tracking-wider font-mono">Soporte Técnico H&M</p>
          </div>
        </div>

        <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-6 sm:p-8 shadow-2xl relative" id="login-card">
          <h2 className="text-lg font-bold text-zinc-100 font-sans text-center mb-6">Iniciar Sesión</h2>

          <form onSubmit={handleLoginSubmit} className="space-y-4">
            
            <div className="space-y-1.5 text-left">
              <label htmlFor="login-username" className="text-xs font-semibold text-zinc-400">Usuario Corporativo</label>
              <div className="relative">
                <User size={16} className="absolute left-3.5 top-3 text-zinc-500" />
                <input
                  type="text"
                  id="login-username"
                  required
                  autoComplete="username"
                  placeholder="Introduce tu usuario"
                  disabled={isLoading}
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  className="w-full pl-10 pr-4 py-2.5 bg-zinc-950 border border-zinc-800 text-zinc-100 placeholder:text-zinc-500 text-xs rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all"
                />
              </div>
            </div>

            <div className="space-y-1.5 text-left">
              <label htmlFor="login-password" className="text-xs font-semibold text-zinc-400">Contraseña de Acceso</label>
              <div className="relative">
                <Lock size={16} className="absolute left-3.5 top-3 text-zinc-500" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  id="login-password"
                  required
                  autoComplete="current-password"
                  placeholder="Introduce tu contraseña"
                  disabled={isLoading}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full pl-10 pr-11 py-2.5 bg-zinc-950 border border-zinc-800 text-zinc-100 placeholder:text-zinc-500 text-xs rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all font-mono"
                />
                <button
                  type="button"
                  tabIndex={-1}
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-2.5 p-1 text-zinc-500 hover:text-zinc-300 transition-colors cursor-pointer"
                  title={showPassword ? "Ocultar Contraseña" : "Mostrar Contraseña"}
                >
                  {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>

            {error && (
              <div className="bg-rose-950/40 border border-rose-900/40 p-3 rounded-xl text-xs text-rose-300 flex gap-2 items-center animate-shake" id="login-error-toast">
                <AlertCircle size={16} className="text-rose-400 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            <button
              type="submit"
              disabled={isLoading}
              className="w-full bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold py-3 px-4 rounded-xl flex items-center justify-center gap-2 transition-all cursor-pointer shadow-lg shadow-indigo-600/10 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isLoading ? (
                <>
                  <svg className="animate-spin h-4 w-4 text-white" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                  </svg>
                  <span>Validando credenciales...</span>
                </>
              ) : (
                <span>Ingresar al Sistema</span>
              )}
            </button>
          </form>
        </div>

      </div>

      <div className="mt-12 text-center text-[10px] text-zinc-650 font-mono tracking-wide">
        <p>CONEXIÓN SSL ENCRIPTADA • ERP MANTENI-PC COLOMBIA</p>
      </div>
    </div>
  );
}
