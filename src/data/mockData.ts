/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Client, Computer, Maintenance } from '../types';

export const INITIAL_CLIENTS: Client[] = [
  {
    id: 'cli-1',
    name: 'InnovaTech Colombia S.A.S.',
    type: 'Empresa',
    identification: 'NIT 901.345.876-2',
    email: 'contacto@innovatech.com.co',
    phone: '+57 (601) 345-6789',
    address: 'Calle 100 # 15-32, Oficina 501, Bogotá',
    notes: 'Cliente corporativo. Requiere mantenimiento preventivo semestral en todos sus equipos.',
    createdAt: '2026-01-15T08:30:00Z'
  },
  {
    id: 'cli-2',
    name: 'Consultores Aliados del Caribe',
    type: 'Empresa',
    identification: 'NIT 890.223.114-5',
    email: 'soporte@consultoresaliados.com',
    phone: '+57 (605) 301-1224',
    address: 'Carrera 53 # 74-122, Barranquilla',
    notes: 'Agencia de consultoría. Mantenimientos de hardware programados para fines de semana.',
    createdAt: '2026-02-10T10:15:00Z'
  },
  {
    id: 'cli-3',
    name: 'María Camila Gómez',
    type: 'Particular',
    identification: 'C.C. 1.037.654.321',
    email: 'mariacamilagomez@gmail.com',
    phone: '312 456 7890',
    address: 'Transversal 39A # 78-45, Laureles, Medellín',
    notes: 'Diseñadora gráfica. Su equipo es de alto rendimiento y requiere pasta térmica premium.',
    createdAt: '2026-03-05T14:20:00Z'
  },
  {
    id: 'cli-4',
    name: 'Carlos Alberto Restrepo',
    type: 'Particular',
    identification: 'C.C. 71.456.123',
    email: 'carlos.restrepo@outlook.com',
    phone: '315 789 1234',
    address: 'Calle 45 Sur # 23-11, Envigado',
    notes: 'Desarrollador independiente. Valora mucho el silencio; revisar ventiladores ruidosos.',
    createdAt: '2026-04-12T11:00:00Z'
  }
];

export const INITIAL_COMPUTERS: Computer[] = [
  // InnovaTech Computers
  {
    id: 'pc-1',
    clientId: 'cli-1',
    type: 'Escritorio',
    brand: 'Dell',
    model: 'OptiPlex 7090 Tower',
    serialNumber: 'MXL93848FK',
    cpu: 'Intel Core i7-11700 (8 núcleos, 2.5 GHz)',
    ram: '16 GB DDR4 3200MHz',
    storage: '512 GB NVMe M.2 SSD',
    gpu: 'Intel UHD Graphics 750',
    os: 'Windows 10 Pro (Actualizado a Win 11)',
    extraSpecs: 'Fuente de poder 80 Plus Platino 260W. Monitor Dell 24 pulgadas.',
    notes: 'PC de área administrativa. Presenta acumulación constante de polvo.',
    estimatedCost: 150000,
    createdAt: '2026-01-15T09:00:00Z'
  },
  {
    id: 'pc-2',
    clientId: 'cli-1',
    type: 'Portátil',
    brand: 'Lenovo',
    model: 'ThinkPad T14 Gen 2',
    serialNumber: 'PF38F9ZK',
    cpu: 'AMD Ryzen 5 Pro 5650U',
    ram: '16 GB DDR4 (Solapada)',
    storage: '512 GB SSD PCIe Gen 3',
    gpu: 'AMD Radeon Graphics Vega 7',
    os: 'Windows 11 Pro 64-bit',
    extraSpecs: 'Teclado retroiluminado en español. Lector de huellas.',
    notes: 'Equipo del Director de Tecnología. Batería con degradación del 15%.',
    estimatedCost: 180000,
    createdAt: '2026-01-15T09:12:00Z'
  },
  {
    id: 'pc-3',
    clientId: 'cli-1',
    type: 'Servidor',
    brand: 'HP',
    model: 'ProLiant ML30 Gen10',
    serialNumber: 'SGH2249K8D',
    cpu: 'Intel Xeon E-2314 (4 núcleos a 2.8 GHz)',
    ram: '32 GB ECC DDR4 Unbuffered',
    storage: '2x 2TB HDD SATA Raid 1 + 1x 240GB SSD S.O.',
    gpu: 'Matrox G200 integrada',
    os: 'Windows Server 2022 Standard',
    extraSpecs: 'Controladora Smart Array S100i. Doble fuente de poder redundante.',
    notes: 'Servidor local de archivos y bases de datos Active Directory.',
    estimatedCost: 450000,
    createdAt: '2026-01-20T15:30:00Z'
  },

  // Consultores Aliados
  {
    id: 'pc-4',
    clientId: 'cli-2',
    type: 'Portátil',
    brand: 'ASUS',
    model: 'ZenBook UX425',
    serialNumber: 'L3N0CX04987K',
    cpu: 'Intel Core i5-1135G7',
    ram: '8 GB LPDDR4X (No ampliable)',
    storage: '256 GB NVMe SSD PCIe 3.0',
    gpu: 'Intel Iris Xe Graphics',
    os: 'Windows 11 Home',
    extraSpecs: 'Chasis ultra-delgado de aluminio, puerto Thunderbolt 4.',
    notes: 'Equipo de analista de negocios. Se calienta rápido al trabajar sobre la cama.',
    estimatedCost: 140000,
    createdAt: '2026-02-10T10:30:00Z'
  },

  // María Camila Gómez
  {
    id: 'pc-5',
    clientId: 'cli-3',
    type: 'Portátil',
    brand: 'Apple',
    model: 'MacBook Pro 16" (M1 Pro)',
    serialNumber: 'C02F89DKMD6M',
    cpu: 'Apple M1 Pro (10 núcleos CPU)',
    ram: '16 GB RAM Unificada',
    storage: '1 TB SSD Ultrarrápido',
    gpu: 'GPU de 16 núcleos integrada',
    os: 'macOS Sonoma 14.2',
    extraSpecs: 'Pantalla Liquid Retina XDR. Color Gris Espacial.',
    notes: 'Equipo para producción audiovisual. Limpiar ventilación dos veces al año por presencia de mascotas en el estudio.',
    estimatedCost: 250000,
    createdAt: '2026-03-05T14:35:00Z'
  },

  // Carlos Alberto Restrepo
  {
    id: 'pc-6',
    clientId: 'cli-4',
    type: 'Escritorio',
    brand: 'Clon Custom',
    model: 'Pc Gamer / Workstation RGB',
    serialNumber: 'TEMP-CR-908',
    cpu: 'AMD Ryzen 9 5900X (12 núcleos, 3.7 GHz)',
    ram: '32 GB DDR4 Corsair Vengeance RGB (2x16GB)',
    storage: '1 TB Samsung 980 Pro M.2 NVMe + 2 TB HDD Seagate',
    gpu: 'NVIDIA RTX 3080 Ti 12GB GDDR6X',
    os: 'Windows 11 Pro / Dual Boot Pop!_OS',
    extraSpecs: 'Disipador Líquido Corsair H100i RGB, Caja Lian Li O11 Dynamic, Fuente Corsair RM850x.',
    notes: 'Estación de trabajo gamer personalizada. Limpieza líquida si se requiere. Pasta térmica Grizzly Kryonaut.',
    estimatedCost: 350000,
    createdAt: '2026-04-12T11:20:00Z'
  }
];

export const INITIAL_MAINTENANCES: Maintenance[] = [
  {
    id: 'maint-1',
    computerId: 'pc-1',
    clientId: 'cli-1',
    date: '2026-01-20',
    type: 'Preventivo',
    status: 'Completado',
    tasksDone: '- Limpieza interna profunda con soplador de aire y brochas antiestáticas.\n- Cambio de pasta térmica vencida en CPU por Arctic MX-4.\n- Organización y limpieza externa del teclado, mouse y monitor.\n- Desinstalación de software de terceros basura (bloatware) y optimización de arranque del sistema.',
    technicianNotes: 'El ventilador del procesador acumula mucha pelusa por estar el chasis en el piso. Se sugirió levantarlo sobre un soporte.',
    price: 150000,
    technicianName: 'Andrés Felipe Restrepo',
    createdAt: '2026-01-20T17:00:00Z'
  },
  {
    id: 'maint-2',
    computerId: 'pc-2',
    clientId: 'cli-1',
    date: '2026-01-21',
    type: 'Preventivo',
    status: 'Completado',
    tasksDone: '- Apertura cuidadosa de chasis ThinkPad.\n- Sopleteo de disipador y aspas del ventilador.\n- Cambio de pasta térmica.\n- Limpieza profunda de teclado y puertos USB/C.\n- Actualización de BIOS Lenovo y controladores de red mediante Lenovo Vantage.',
    technicianNotes: 'La batería está cargando de manera normal pero su salud está al 84%. El cliente dice que aún le rinde lo suficiente.',
    price: 180000,
    technicianName: 'Andrés Felipe Restrepo',
    createdAt: '2026-01-21T11:30:00Z'
  },
  {
    id: 'maint-3',
    computerId: 'pc-3',
    clientId: 'cli-1',
    date: '2026-02-15',
    type: 'Correctivo',
    status: 'Completado',
    tasksDone: '- Diagnóstico de caída de servidor: se identificó falla en disco duro SATA HDD Nro 2 (Raid Desincronizado).\n- Reemplazo inmediato de disco averiado por uno nuevo HP 2TB Enterprise SATA HDD (Suministrado por cliente).\n- Reconstrucción de arreglo RAID 1 (Espejo) exitosa mediante Smart Storage Administrator.\n- Actualización y respaldo de la base de datos de Active Directory en disco externo e inspección de logs del sistema.',
    technicianNotes: 'El disco duro 2 presentaba múltiples sectores defectuosos irreparables. Se recomienda monitorear alertas de falla del disco 1 que ya tiene más de 4 años.',
    price: 450000,
    technicianName: 'Soporte Especializado S.A.S.',
    createdAt: '2026-02-15T18:45:00Z'
  },
  {
    id: 'maint-4',
    computerId: 'pc-4',
    clientId: 'cli-2',
    date: '2026-03-10',
    type: 'Mejora/Upgrade',
    status: 'Completado',
    tasksDone: '- Reemplazo de pasta térmica vieja por Thermal Grizzly.\n- Limpieza del extractor ultrafino de aire.\n- Reinstalación de suite ofimática Office 2021 LTSC con licencia original provista por la empresa.\n- Formateo e instalación limpia de Windows 11 Home conservando los documentos personales del usuario mediante respaldo temporal.',
    technicianNotes: 'El chasis de aluminio disipa el calor directo pero el ventilador estaba obstruido por hilos de cobija. Se instruyó al usuario no utilizar el portátil apoyado directamente sobre mantas o telas.',
    price: 135000,
    technicianName: 'Andrés Felipe Restrepo',
    createdAt: '2026-03-10T16:00:00Z'
  },
  {
    id: 'maint-5',
    computerId: 'pc-5',
    clientId: 'cli-3',
    date: '2026-04-05',
    type: 'Preventivo',
    status: 'Completado',
    tasksDone: '- Limpieza de doble canal de ventilación y aspas utilizando aire comprimido calibrado y pinzas de precisión.\n- Eliminación notable de pelos de gato acumulados en las tomas de aire laterales.\n- Limpieza superficial de pantalla Retina utilizando paño de microfibra de alta densidad y solución no corrosiva libre de alcohol.\n- Diagnóstico de fatiga de batería mediante ciclo de hardware de Apple (Salud al 91%, excelente).',
    technicianNotes: 'Pantalla impecable, no usar limpiador de vidrios común. El equipo funciona óptimo.',
    price: 250000,
    technicianName: 'Juan Diego Martínez',
    createdAt: '2026-04-05T12:00:00Z'
  },
  {
    id: 'maint-6',
    computerId: 'pc-6',
    clientId: 'cli-4',
    date: '2026-05-18',
    type: 'Correctivo',
    status: 'Completado',
    tasksDone: '- El equipo no encendía de forma aleatoria y se apagaba bajo carga pesada de GPU.\n- Pruebas cruzadas de fuente de poder: se encontró ruido eléctrico y caídas de voltaje de 12V a 10.9V en carga. Fuente defectuosa.\n- Instalación de nueva fuente de poder modular Corsair RM850x provista por el técnico.\n- Limpieza profunda de radiador enfriamiento líquido, filtros magnéticos de polvo y soplado del chasis Lian Li.\n- Re-aplicación de pasta térmica Thermal Grizzly Kryonaut en CPU.\n- Gestión de cables (Cable Management) reorganizado con amarras plásticas.',
    technicianNotes: 'Se reemplazó fuente de poder por daño físico en el embobinado interno de la misma. Pruebas de estrés estables en OCCT y FurMark por 1 hora completa. Temperatura CPU max 68°C, GPU max 72°C.',
    price: 350000,
    technicianName: 'Juan Diego Martínez',
    createdAt: '2026-05-18T19:30:00Z'
  },
  {
    id: 'maint-7',
    computerId: 'pc-1',
    clientId: 'cli-1',
    date: '2026-06-02',
    type: 'Mejora/Upgrade',
    status: 'En Progreso',
    tasksDone: '- Se realizará upgrade de RAM: pasar de 16GB a 32GB (Instalación de 2 módulos de 16GB Kingston Fury Beast 3200Mhz).\n- Añadir disco duro secundario de almacenamiento Crucial MX500 de 1TB SATA SSD.',
    technicianNotes: 'Módulos instalados en Dual Channel. Pendiente realizar formateo opcional solicitado por la gerencia para renovar perfiles de usuario.',
    price: 320000,
    technicianName: 'Juan Diego Martínez',
    createdAt: '2026-06-02T09:00:00Z'
  }
];
