/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export type ClientType = 'Empresa' | 'Particular';

export interface Client {
  id: string;
  name: string;
  type: ClientType;
  identification: string; // NIT/RUT o Cédula
  email: string;
  phone: string;
  address: string;
  notes?: string;
  createdAt: string;
}

export type ComputerType = 'Escritorio' | 'Portátil' | 'Servidor' | 'Otro';

export interface Computer {
  id: string;
  clientId: string; // FK to Client
  type: ComputerType;
  brand: string;
  model: string;
  serialNumber: string;
  cpu: string;
  ram: string; // e.g. "16 GB"
  storage: string; // e.g. "512 GB SSD"
  gpu?: string; // e.g. "NVIDIA RTX 3060" or "Integrada Intel"
  os: string; // e.g. "Windows 11 Home"
  extraSpecs?: string; // Other relevant specs
  notes?: string; // PC-specific technician notes
  estimatedCost?: number; // Precio predefinido o costo aproximado de mantenimiento/reparación de este PC
  createdAt: string;
}

export type MaintenanceType = 'Preventivo' | 'Correctivo' | 'Mejora/Upgrade' | 'Garantía' | 'Otro';
export type MaintenanceStatus = 'Pendiente' | 'En Progreso' | 'Completado' | 'Entregado';

export interface Maintenance {
  id: string;
  computerId: string; // FK to Computer
  clientId: string; // FK to Client (redundant but practical for queries)
  date: string; // ISO yyyy-mm-dd
  type: MaintenanceType;
  status: MaintenanceStatus;
  tasksDone: string; // Detalle de lo realizado
  technicianNotes?: string; // Observaciones técnicas
  price: number; // Precio del mantenimiento o reparación de este PC (específico de este servicio)
  technicianName: string; // Técnico asignado
  createdAt: string;
}

export interface BackupData {
  clients: Client[];
  computers: Computer[];
  maintenances: Maintenance[];
  version: string;
}

export type UserRole = 'admin' | 'tecnico';

export interface AppUser {
  id: string;
  username: string;
  passwordHash: string;
  role: UserRole;
  createdAt: string;
}
