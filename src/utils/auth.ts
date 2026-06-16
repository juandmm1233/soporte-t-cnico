/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { AppUser, UserRole } from '../types';

const USERS_STORAGE_KEY = 'erp_mto_users';

const DEFAULT_ADMIN: Omit<AppUser, 'passwordHash'> & { password: string } = {
  id: 'usr-admin-001',
  username: 'juandmm',
  password: 'imM2H:RCEi6t9EnY',
  role: 'admin',
  createdAt: new Date().toISOString(),
};

export async function hashPassword(password: string): Promise<string> {
  const encoder = new TextEncoder();
  const data = encoder.encode(password);
  const hashBuffer = await crypto.subtle.digest('SHA-256', data);
  const hashArray = Array.from(new Uint8Array(hashBuffer));
  return hashArray.map((b) => b.toString(16).padStart(2, '0')).join('');
}

function readUsers(): AppUser[] {
  const saved = localStorage.getItem(USERS_STORAGE_KEY);
  return saved ? (JSON.parse(saved) as AppUser[]) : [];
}

function saveUsers(users: AppUser[]): void {
  localStorage.setItem(USERS_STORAGE_KEY, JSON.stringify(users));
}

export async function initializeUsers(): Promise<void> {
  const existing = readUsers();
  if (existing.length > 0) return;

  const passwordHash = await hashPassword(DEFAULT_ADMIN.password);
  const adminUser: AppUser = {
    id: DEFAULT_ADMIN.id,
    username: DEFAULT_ADMIN.username,
    passwordHash,
    role: DEFAULT_ADMIN.role,
    createdAt: DEFAULT_ADMIN.createdAt,
  };
  saveUsers([adminUser]);
}

export function getUsers(): AppUser[] {
  return readUsers();
}

export async function validateLogin(
  username: string,
  password: string
): Promise<AppUser | null> {
  await initializeUsers();
  const users = readUsers();
  const passwordHash = await hashPassword(password.trim());
  const user = users.find(
    (u) => u.username.toLowerCase() === username.trim().toLowerCase() && u.passwordHash === passwordHash
  );
  return user ?? null;
}

export async function createUser(
  username: string,
  password: string,
  role: UserRole
): Promise<{ success: boolean; error?: string; user?: AppUser }> {
  await initializeUsers();
  const trimmedUser = username.trim();
  const trimmedPass = password.trim();

  if (!trimmedUser || trimmedUser.length < 3) {
    return { success: false, error: 'El usuario debe tener al menos 3 caracteres.' };
  }
  if (!trimmedPass || trimmedPass.length < 6) {
    return { success: false, error: 'La contraseña debe tener al menos 6 caracteres.' };
  }

  const users = readUsers();
  if (users.some((u) => u.username.toLowerCase() === trimmedUser.toLowerCase())) {
    return { success: false, error: 'Ya existe un usuario con ese nombre.' };
  }

  const passwordHash = await hashPassword(trimmedPass);
  const newUser: AppUser = {
    id: `usr-${Date.now()}`,
    username: trimmedUser,
    passwordHash,
    role,
    createdAt: new Date().toISOString(),
  };

  saveUsers([...users, newUser]);
  return { success: true, user: newUser };
}

export function deleteUser(
  userId: string,
  currentUserId: string
): { success: boolean; error?: string } {
  if (userId === currentUserId) {
    return { success: false, error: 'No puedes eliminar tu propio usuario mientras estás conectado.' };
  }

  const users = readUsers();
  const target = users.find((u) => u.id === userId);
  if (!target) {
    return { success: false, error: 'Usuario no encontrado.' };
  }

  if (target.role === 'admin') {
    const adminCount = users.filter((u) => u.role === 'admin').length;
    if (adminCount <= 1) {
      return { success: false, error: 'Debe existir al menos un administrador en el sistema.' };
    }
  }

  saveUsers(users.filter((u) => u.id !== userId));
  return { success: true };
}

export function getUserByUsername(username: string): AppUser | undefined {
  return readUsers().find((u) => u.username.toLowerCase() === username.toLowerCase());
}
