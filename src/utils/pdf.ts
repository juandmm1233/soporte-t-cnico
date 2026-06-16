/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { jsPDF } from 'jspdf';
import autoTable from 'jspdf-autotable';
import { Client, Computer, Maintenance } from '../types';

// Formateador de moneda en pesos colombianos u otra moneda local
export const formatCurrency = (val?: number): string => {
  if (val === undefined || isNaN(val)) return '$0';
  return new Intl.NumberFormat('es-CO', {
    style: 'currency',
    currency: 'COP',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(val);
};

// Formateador de fecha legible
export const formatDateLegible = (dateStr: string): string => {
  if (!dateStr) return '';
  const parts = dateStr.split('-');
  if (parts.length === 3) {
    const year = parts[0];
    const month = parts[1];
    const day = parts[2];
    const months = [
      'Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio',
      'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'
    ];
    const monthName = months[parseInt(month, 10) - 1] || month;
    return `${day} de ${monthName} de ${year}`;
  }
  return dateStr;
};


let companyLogoDataUrl: string | null = null;
let companyLogoAspectRatio: number | null = null;

export async function preloadCompanyLogo(): Promise<void> {
  if (companyLogoDataUrl && companyLogoAspectRatio) return;
  const response = await fetch('/logoEmpresa.png');
  const blob = await response.blob();
  companyLogoDataUrl = await new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => resolve(reader.result as string);
    reader.onerror = reject;
    reader.readAsDataURL(blob);
  });

  companyLogoAspectRatio = await new Promise<number>((resolve) => {
    const img = new Image();
    img.onload = () => resolve(img.naturalWidth / img.naturalHeight);
    img.onerror = () => resolve(288 / 119);
    img.src = companyLogoDataUrl!;
  });
}

/**
 * Incrusta el logo de la empresa (logoEmpresa.png) preservando su relación de aspecto.
 * Escala dentro de maxWidthMm × maxHeightMm sin deformar la imagen.
 * @returns Altura renderizada en mm (0 si el logo no está cargado).
 */
export const drawCompanyLogo = (
  doc: jsPDF,
  x: number,
  y: number,
  maxWidthMm = 70,
  maxHeightMm = 20
): number => {
  if (!companyLogoDataUrl || !companyLogoAspectRatio) return 0;

  let width = maxWidthMm;
  let height = width / companyLogoAspectRatio;

  if (height > maxHeightMm) {
    height = maxHeightMm;
    width = height * companyLogoAspectRatio;
  }

  doc.addImage(companyLogoDataUrl, 'PNG', x, y, width, height);
  return height;
};

const PDF_LOGO_X = 14;
const PDF_LOGO_Y = 18;
const PDF_LOGO_GAP = 5;

/** Calcula Y de contenido a partir de una referencia fija del diseño original. */
const contentY = (contentStartY: number, referenceY: number, baseReferenceY: number) =>
  contentStartY + (referenceY - baseReferenceY);

/** Dibuja el logo y devuelve la Y donde debe comenzar el texto inferior. */
const drawPdfLogoHeader = (doc: jsPDF): { contentStartY: number; logoHeight: number } => {
  const logoHeight = drawCompanyLogo(doc, PDF_LOGO_X, PDF_LOGO_Y);
  const contentStartY = PDF_LOGO_Y + logoHeight + PDF_LOGO_GAP;
  return { contentStartY, logoHeight };
};

/**
 * 1. Genera un PDF de un Mantenimiento Específico (Recibo / Ficha de Servicio)
 */
export const generateSingleMaintenancePDF = (
  maintenance: Maintenance,
  computer: Computer,
  client: Client
) => {
  const doc = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'letter'
  });

  // --- HEADER DISEÑO ---
  // Franja decorativa superior azul técnico
  doc.setFillColor(15, 23, 42); // slate-900
  doc.rect(0, 0, 216, 12, 'F');
  
  doc.setFillColor(37, 99, 235); // blue-600
  doc.rect(0, 12, 216, 2, 'F');

  // Incrustar el logo de la empresa prestadora del servicio en el encabezado
  const { contentStartY, logoHeight } = drawPdfLogoHeader(doc);
  const y = (ref: number) => contentY(contentStartY, ref, 39);

  // Título e info principal
  doc.setTextColor(15, 23, 42);
  doc.setFont('Helvetica', 'bold');
  doc.setFontSize(13.5);
  doc.text('ORDEN DE SERVICIO TÉCNICO', 14, y(39));
  doc.setFont('Helvetica', 'normal');
  doc.setFontSize(8.5);
  doc.setTextColor(100, 116, 139);
  doc.text(`ID Servicio: ${maintenance.id.toUpperCase()}  |  Fecha Emisión: ${formatDateLegible(maintenance.date)}`, 14, y(44));

  // Cuadro lateral de resumen de precio y estado
  const priceBoxHeight = Math.max(22, logoHeight + 4);
  doc.setFillColor(248, 250, 252); // slate-50
  doc.setDrawColor(226, 232, 240); // slate-200
  doc.roundedRect(135, PDF_LOGO_Y, 67, priceBoxHeight, 2, 2, 'FD');
  
  doc.setTextColor(37, 99, 235);
  doc.setFont('Helvetica', 'bold');
  doc.setFontSize(14);
  doc.text(formatCurrency(maintenance.price), 140, PDF_LOGO_Y + 8);
  
  doc.setTextColor(71, 85, 105);
  doc.setFontSize(8);
  doc.text('VALOR DE REPARACIÓN/MTO', 140, PDF_LOGO_Y + 13);
  
  // Estado badge
  const statusColor = maintenance.status === 'Completado' || maintenance.status === 'Entregado' ? [22, 163, 74] : [220, 38, 38];
  doc.setFillColor(241, 245, 249);
  doc.roundedRect(140, PDF_LOGO_Y + 15, 24, 4.5, 1, 1, 'F');
  doc.setFont('Helvetica', 'bold');
  doc.setFontSize(7);
  doc.setTextColor(statusColor[0], statusColor[1], statusColor[2]);
  doc.text(maintenance.status.toUpperCase(), 142, PDF_LOGO_Y + 18.5);

  // --- DATOS DEL CLIENTE ---
  doc.setFont('Helvetica', 'bold');
  doc.setFontSize(11);
  doc.setTextColor(15, 23, 42);
  doc.text('1. INFORMACIÓN DEL CLIENTE', 14, y(52));
  doc.setDrawColor(226, 232, 240);
  doc.line(14, y(54), 202, y(54));

  doc.setFont('Helvetica', 'bold');
  doc.setFontSize(9);
  doc.setTextColor(71, 85, 105);
  doc.text('Nombre / Razón Social:', 14, y(59));
  doc.text('NIT / Documento:', 14, y(64));
  doc.text('Teléfono:', 14, y(69));

  doc.text('Email / Contacto:', 110, y(59));
  doc.text('Dirección:', 110, y(64));
  doc.text('Tipo de Cliente:', 110, y(69));

  // Valores de cliente
  doc.setFont('Helvetica', 'normal');
  doc.setTextColor(15, 23, 42);
  doc.text(client.name, 52, y(59));
  doc.text(client.identification, 52, y(64));
  doc.text(client.phone, 52, y(69));

  doc.text(client.email, 140, y(59));
  doc.text(client.address, 140, y(64));
  doc.text(client.type, 140, y(69));

  // --- DATOS DEL EQUIPO (HARDWARE) ---
  doc.setFont('Helvetica', 'bold');
  doc.setFontSize(11);
  doc.setTextColor(15, 23, 42);
  doc.text('2. ESPECIFICACIONES DE HARDWARE', 14, y(79));
  doc.line(14, y(81), 202, y(81));

  doc.setFont('Helvetica', 'bold');
  doc.setFontSize(9);
  doc.setTextColor(71, 85, 105);
  doc.text('Equipo ID:', 14, y(86));
  doc.text('Marca / Modelo:', 14, y(91));
  doc.text('Nro. de Serie:', 14, y(96));
  doc.text('Procesador (CPU):', 14, y(101));
  doc.text('Memoria RAM:', 14, y(106));

  doc.text('Almacenamiento:', 110, y(86));
  doc.text('S. Operativo (S.O.):', 110, y(91));
  doc.text('Tarjeta Gráfica (GPU):', 110, y(96));
  doc.text('Precio de Referencia:', 110, y(101));
  doc.text('Tipo de Chasis:', 110, y(106));

  // Valores de hardware
  doc.setFont('Helvetica', 'normal');
  doc.setTextColor(15, 23, 42);
  doc.text(computer.id.toUpperCase(), 52, y(86));
  doc.text(`${computer.brand} ${computer.model}`, 52, y(91));
  doc.setFont('Courier', 'bold');
  doc.text(computer.serialNumber, 52, y(96));
  doc.setFont('Helvetica', 'normal');
  doc.text(computer.cpu, 52, y(101));
  doc.text(computer.ram, 52, y(106));

  doc.text(computer.storage, 148, y(86));
  doc.text(computer.os, 148, y(91));
  doc.text(computer.gpu || 'Integrada / No especificada', 148, y(96));
  doc.text(formatCurrency(computer.estimatedCost || 0), 148, y(101));
  doc.text(computer.type, 148, y(106));

  // --- DETALLES DEL MANTENIMIENTO ---
  doc.setFont('Helvetica', 'bold');
  doc.setFontSize(11);
  doc.setTextColor(15, 23, 42);
  doc.text('3. DETALLE DE MANTENIMIENTO REALIZADO', 14, y(116));
  doc.line(14, y(118), 202, y(118));

  doc.setFont('Helvetica', 'bold');
  doc.setFontSize(9);
  doc.setTextColor(71, 85, 105);
  doc.text('Técnico Responsable:', 14, y(123));
  doc.text('Tipo de Mantenimiento:', 110, y(123));

  doc.setFont('Helvetica', 'normal');
  doc.setTextColor(15, 23, 42);
  doc.text(maintenance.technicianName, 52, y(123));
  doc.text(maintenance.type, 148, y(123));

  // Tareas Realizadas Caja de texto
  doc.setFont('Helvetica', 'bold');
  doc.setTextColor(71, 85, 105);
  doc.text('TRABAJO REALIZADO Y REPARACIONES:', 14, y(131));
  
  doc.setFillColor(248, 250, 252);
  doc.roundedRect(14, y(133), 188, 38, 1, 1, 'F');
  doc.setFont('Helvetica', 'normal');
  doc.setFontSize(8.5);
  doc.setTextColor(51, 65, 85);
  
  // Manejo de multilínea
  const tasksLines = doc.splitTextToSize(maintenance.tasksDone || 'Sin tareas detalladas.', 180);
  doc.text(tasksLines, 18, y(138));

  // Notas Adicionales
  doc.setFont('Helvetica', 'bold');
  doc.setFontSize(9);
  doc.setTextColor(71, 85, 105);
  doc.text('OBSERVACIONES ADICIONALES Y RECOMENDACIONES:', 14, y(177));
  
  doc.setFillColor(254, 254, 254);
  doc.setDrawColor(241, 245, 249);
  doc.roundedRect(14, y(179), 188, 20, 1, 1, 'FD');
  doc.setFont('Helvetica', 'oblique');
  doc.setFontSize(8);
  doc.setTextColor(100, 116, 139);
  
  const notesLines = doc.splitTextToSize(maintenance.technicianNotes || 'Ninguna observación técnica adicional.', 180);
  doc.text(notesLines, 18, y(184));

  // --- FIRMAS & PIE DE PÁGINA (CENTERED ALIGNMENT UNDER TITLES) ---
  doc.setFont('Helvetica', 'bold');
  doc.setFontSize(9);
  doc.setTextColor(71, 85, 105);
  doc.line(25, y(228), 85, y(228));
  doc.text('FIRMA TÉCNICO', 55, y(232), { align: 'center' });
  doc.setFont('Helvetica', 'normal');
  doc.setFontSize(8);
  doc.text(maintenance.technicianName, 55, y(236), { align: 'center' });
  
  doc.setFont('Helvetica', 'bold');
  doc.setFontSize(9);
  doc.line(130, y(228), 190, y(228));
  doc.text('FIRMA CLIENTE (RECIBIDO)', 160, y(232), { align: 'center' });
  doc.setFont('Helvetica', 'normal');
  doc.setFontSize(8);
  doc.text(client.name, 160, y(236), { align: 'center' });

  // Términos de garantía sencillos en español
  doc.setFont('Helvetica', 'normal');
  doc.setFontSize(7.5);
  doc.setTextColor(148, 163, 184);
  const garantiaText = 'Nota: Este documento certifica la ejecución de los servicios de soporte detallados anteriormente. Los mantenimientos preventivos no expanden garantías preexistentes de hardware. Reparaciones correctivas tienen una garantía de 30 días en mano de obra técnica.';
  const garantiaLines = doc.splitTextToSize(garantiaText, 188);
  doc.text(garantiaLines, 14, y(252));

  // Pie de página final
  doc.setFillColor(241, 245, 249);
  doc.rect(0, 268, 216, 12, 'F');
  doc.setFont('Helvetica', 'bold');
  doc.setFontSize(8);
  doc.setTextColor(100, 116, 139);
  doc.text('REGISTRO TÉCNICO DE COMPUTADORES - ERP SOPORTE H&M', 14, 275.5);
  doc.text('Página 1 de 1', 185, 275.5);

  // Guardar archivo
  const safeFilename = `Mantenimiento_${maintenance.id}_${computer.brand}_${computer.model}`.replace(/[^a-z0-9_]/gi, '_').toLowerCase();
  doc.save(`${safeFilename}.pdf`);
};

/**
 * 2. Genera un PDF de Historial de Mantenimientos para un Computador Específico
 */
export const generateComputerHistoryPDF = (
  computer: Computer,
  client: Client,
  maintenances: Maintenance[]
) => {
  const doc = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'letter'
  });

  // Header azul corporativo
  doc.setFillColor(15, 23, 42); // slate-900
  doc.rect(0, 0, 216, 14, 'F');
  doc.setFillColor(37, 99, 235); // blue-600
  doc.rect(0, 14, 216, 2, 'F');

  // Incrustar el logo de la empresa prestadora del servicio en el encabezado
  const { contentStartY } = drawPdfLogoHeader(doc);
  const y = (ref: number) => contentY(contentStartY, ref, 37);

  doc.setFont('Helvetica', 'bold');
  doc.setFontSize(14);
  doc.setTextColor(15, 23, 42);
  doc.text('HISTORIAL DE MANTENIMIENTOS DE EQUIPO', 14, y(37));
  
  doc.setFont('Helvetica', 'normal');
  doc.setFontSize(9);
  doc.setTextColor(100, 116, 139);
  doc.text(`Propietario: ${client.name}`, 14, y(42));
  doc.text(`Serial del Equipo: ${computer.serialNumber}`, 14, y(46));
  doc.text(`Fecha de Reporte: ${formatDateLegible(new Date().toISOString().split('T')[0])}`, 115, y(42));
  doc.text(`Total Servicios Registrados: ${maintenances.length}`, 115, y(46));

  // Box specs del pc
  doc.setFillColor(248, 250, 252);
  doc.setDrawColor(226, 232, 240);
  doc.roundedRect(14, y(51), 188, 30, 1.5, 1.5, 'FD');

  doc.setFont('Helvetica', 'bold');
  doc.setFontSize(9.5);
  doc.setTextColor(30, 41, 59);
  doc.text(`ESPECIFICACIONES DEL COMPUTADOR: ${computer.brand} ${computer.model} (${computer.type})`, 18, y(56));

  doc.setFont('Helvetica', 'normal');
  doc.setFontSize(8.5);
  doc.setTextColor(71, 85, 105);
  doc.text(`Procesador: ${computer.cpu}`, 18, y(62));
  doc.text(`RAM: ${computer.ram}`, 18, y(67));
  doc.text(`Almacenamiento: ${computer.storage}`, 18, y(72));
  doc.text(`Sistema Operativo: ${computer.os}`, 18, y(77));

  doc.text(`Gráficos: ${computer.gpu || 'Integrados'}`, 115, y(62));
  doc.text(`Precio Referencia: ${formatCurrency(computer.estimatedCost)}`, 115, y(67));
  doc.text(`Serial: ${computer.serialNumber}`, 115, y(72));
  doc.text(`ID Interno: ${computer.id.toUpperCase()}`, 115, y(77));

  // Tabla de mantenimientos realizados
  doc.setFont('Helvetica', 'bold');
  doc.setFontSize(11);
  doc.setTextColor(15, 23, 42);
  doc.text('HISTORIAL CRONOLÓGICO DE SERVICIOS', 14, y(91));
  doc.setDrawColor(226, 232, 240);
  doc.line(14, y(93), 202, y(93));

  const tableBody = maintenances.map((m, index) => [
    m.date,
    m.type,
    m.technicianName,
    m.tasksDone.length > 100 ? `${m.tasksDone.substring(0, 100)}...` : m.tasksDone,
    m.status,
    formatCurrency(m.price)
  ]);

  const totalInvertido = maintenances.reduce((acc, current) => acc + current.price, 0);

  autoTable(doc, {
    startY: y(96),
    margin: { left: 14, right: 14 },
    head: [['Fecha', 'Tipo', 'Técnico', 'Trabajo Realizado', 'Estado', 'Costo']],
    body: tableBody,
    theme: 'striped',
    headStyles: {
      fillColor: [15, 23, 42],
      textColor: [255, 255, 255],
      fontSize: 8.5,
      halign: 'left',
      font: 'Helvetica',
      fontStyle: 'bold'
    },
    bodyStyles: {
      fontSize: 8,
      font: 'Helvetica'
    },
    columnStyles: {
      0: { cellWidth: 20 },
      1: { cellWidth: 22 },
      2: { cellWidth: 28 },
      3: { cellWidth: 70 },
      4: { cellWidth: 20 },
      5: { cellWidth: 28, halign: 'right' }
    }
  });

  // Suma total al final del cuadro
  const finalY = (doc as any).lastAutoTable.finalY + 8;
  doc.setFont('Helvetica', 'bold');
  doc.setFontSize(10);
  doc.setTextColor(15, 23, 42);
  doc.text('RESUMEN FINANCIERO DE MANTENIMIENTO DEL EQUIPO', 14, finalY);
  doc.line(14, finalY + 2, 202, finalY + 2);

  doc.setFont('Helvetica', 'normal');
  doc.setFontSize(9);
  doc.setTextColor(71, 85, 105);
  doc.text('Suma Total Invertida en Reparaciones / Mantenimientos:', 14, finalY + 8);
  doc.setFont('Helvetica', 'bold');
  doc.setFontSize(11);
  doc.setTextColor(37, 99, 235);
  doc.text(formatCurrency(totalInvertido), 160, finalY + 8);

  // Pie de página final
  doc.setFillColor(241, 245, 249);
  doc.rect(0, 268, 216, 12, 'F');
  doc.setFont('Helvetica', 'bold');
  doc.setFontSize(8);
  doc.setTextColor(100, 116, 139);
  doc.text(`ERP MTO EQUIPOS - HISTORIAL S/N: ${computer.serialNumber}`, 14, 275.5);
  doc.text('Página 1 de 1', 185, 275.5);

  const safeFilename = `Historial_${computer.brand}_${computer.model}_${computer.serialNumber}`.replace(/[^a-z0-9_]/gi, '_').toLowerCase();
  doc.save(`${safeFilename}.pdf`);
};

/**
 * 3. Genera un PDF Corporativo de Empresa / Cliente completo (All computers with their full maintenance)
 */
export const generateCompanyReportPDF = (
  client: Client,
  computers: Computer[],
  allMaintenances: Maintenance[]
) => {
  const doc = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'letter'
  });

  const clientComputersIds = computers.map(c => c.id);
  const clientMaintenances = allMaintenances.filter(m => clientComputersIds.includes(m.computerId));

  // Cabezote Corporativo
  doc.setFillColor(15, 23, 42); // slate-900
  doc.rect(0, 0, 216, 14, 'F');
  doc.setFillColor(79, 70, 229); // indigo-600
  doc.rect(0, 14, 216, 2, 'F');

  // Incrustar el logo de la empresa prestadora del servicio en el encabezado
  const { contentStartY } = drawPdfLogoHeader(doc);
  const y = (ref: number) => contentY(contentStartY, ref, 37);

  doc.setFont('Helvetica', 'bold');
  doc.setFontSize(14);
  doc.setTextColor(15, 23, 42);
  doc.text(`REPORTE DE MANTENIMIENTO`, 14, y(37));
  
  doc.setFont('Helvetica', 'normal');
  doc.setFontSize(9.5);
  doc.setTextColor(100, 116, 139);
  doc.text(`Cliente / Empresa: ${client.name}`, 14, y(43));
  doc.text(`NIT / Identificación: ${client.identification}`, 14, y(47));
  doc.text(`Email o Contacto: ${client.email} | Tel: ${client.phone}`, 14, y(51));
  
  doc.text(`Fecha de Reporte: ${formatDateLegible(new Date().toISOString().split('T')[0])}`, 130, y(43));
  doc.text(`Computadores Registrados: ${computers.length}`, 130, y(47));
  doc.text(`Total Servicios Realizados: ${clientMaintenances.length}`, 130, y(51));

  // Sección de lista de equipos y costos
  doc.setFont('Helvetica', 'bold');
  doc.setFontSize(11);
  doc.setTextColor(15, 23, 42);
  doc.text('I. INVENTARIO DE COMPUTADORES Y COSTOS DE SOPORTE', 14, y(59));
  doc.setDrawColor(226, 232, 240);
  doc.line(14, y(61), 202, y(61));

  // Armar tabla de equipos
  const compsTableBody = computers.map((c, index) => {
    // Calcular cuántos mantenimientos tiene este pc en esp.
    const pcMants = clientMaintenances.filter(m => m.computerId === c.id);
    const sumMantsCost = pcMants.reduce((acc, curr) => acc + curr.price, 0);
    return [
      `PC-${c.id.split('-')[1] || c.id}`,
      c.type,
      `${c.brand} ${c.model}`,
      c.serialNumber,
      c.cpu.substring(0, 35) + (c.cpu.length > 35 ? '...' : ''),
      pcMants.length,
      formatCurrency(sumMantsCost)
    ];
  });

  const grandTotalCost = clientMaintenances.reduce((acc, curr) => acc + curr.price, 0);

  autoTable(doc, {
    startY: y(64),
    margin: { left: 14, right: 14 },
    head: [['ID', 'Tipo', 'Marca / Modelo', 'Serial S/N', 'Procesador', 'Servicios', 'Total Mtos']],
    body: compsTableBody,
    theme: 'striped',
    headStyles: {
      fillColor: [30, 41, 59], // slate-800
      textColor: [255, 255, 255],
      fontSize: 8,
      font: 'Helvetica',
      fontStyle: 'bold'
    },
    bodyStyles: {
      fontSize: 7.5,
      font: 'Helvetica'
    },
    columnStyles: {
      0: { cellWidth: 10 },
      1: { cellWidth: 15 },
      2: { cellWidth: 32 },
      3: { cellWidth: 26 },
      4: { cellWidth: 55 },
      5: { cellWidth: 18, halign: 'center' },
      6: { cellWidth: 32, halign: 'right' }
    }
  });

  let currentY = (doc as any).lastAutoTable.finalY + 10;

  // Añadir un salto de página si estamos muy abajo para meter la tabla de mantenimientos
  if (currentY > 170) {
    doc.addPage();
    currentY = 25;
  }

  // Segunda sección: Detalle de los mantenimientos
  doc.setFont('Helvetica', 'bold');
  doc.setFontSize(11);
  doc.setTextColor(15, 23, 42);
  doc.text('II. HISTORIAL DETALLADO DE TRABAJOS MANUALES', 14, currentY);
  doc.line(14, currentY + 2, 202, currentY + 2);

  const mantsTableBody = clientMaintenances.map((m) => {
    const pc = computers.find(c => c.id === m.computerId);
    return [
      m.date,
      pc ? `${pc.brand} (${pc.serialNumber})` : 'PC Eliminado',
      m.type,
      m.tasksDone.length > 120 ? `${m.tasksDone.substring(0, 120)}...` : m.tasksDone,
      m.technicianName,
      formatCurrency(m.price)
    ];
  });

  autoTable(doc, {
    startY: currentY + 5,
    margin: { left: 14, right: 14 },
    head: [['Fecha', 'Equipo (Serial)', 'Categoría', 'Resumen de Trabajo Realizado', 'Técnico', 'Costo']],
    body: mantsTableBody,
    theme: 'grid',
    headStyles: {
      fillColor: [71, 85, 105], // slate-600
      textColor: [255, 255, 255],
      fontSize: 8,
      font: 'Helvetica',
      fontStyle: 'bold'
    },
    bodyStyles: {
      fontSize: 7.5,
      font: 'Helvetica'
    },
    columnStyles: {
      0: { cellWidth: 18 },
      1: { cellWidth: 32 },
      2: { cellWidth: 20 },
      3: { cellWidth: 70 },
      4: { cellWidth: 24 },
      5: { cellWidth: 24, halign: 'right' }
    }
  });

  const finalY2 = (doc as any).lastAutoTable.finalY + 8;
  doc.setFont('Helvetica', 'bold');
  doc.setFontSize(10);
  doc.setTextColor(15, 23, 42);
  doc.text('III. RESUMEN DE LIQUIDACIÓN CORPORATIVA', 14, finalY2);
  doc.line(14, finalY2 + 2, 202, finalY2 + 2);

  doc.setFont('Helvetica', 'normal');
  doc.setFontSize(9);
  doc.setTextColor(71, 85, 105);
  doc.text('Inversión total acumulada en mantenimiento de infraestructura de cómputo:', 14, finalY2 + 8);
  doc.setFont('Helvetica', 'bold');
  doc.setFontSize(12);
  doc.setTextColor(37, 99, 235);
  doc.text(formatCurrency(grandTotalCost), 160, finalY2 + 8);

  // Firmitas de cierre corporativo
  doc.setFont('Helvetica', 'bold');
  doc.setFontSize(8.5);
  doc.setTextColor(100, 116, 139);
  doc.line(25, finalY2 + 30, 85, finalY2 + 30);
  doc.text('APROBADO POR CONTABILIDAD', 55, finalY2 + 34, { align: 'center' });
  
  doc.line(130, finalY2 + 30, 190, finalY2 + 30);
  doc.text('FIRMA GERENCIA DE TECNOLOGÍA', 160, finalY2 + 34, { align: 'center' });

  // Pie de página final
  doc.setFillColor(241, 245, 249);
  doc.rect(0, 268, 216, 12, 'F');
  doc.setFont('Helvetica', 'bold');
  doc.setFontSize(8);
  doc.setTextColor(100, 116, 139);
  doc.text(`ERP MTO EQUIPOS - INFORME CORPORATIVO: ${client.name}`, 14, 275.5);
  doc.text('Página 1 de 1', 185, 275.5);

  const safeFilename = `Informe_Corporativo_${client.name}`.replace(/[^a-z0-9_]/gi, '_').toLowerCase();
  doc.save(`${safeFilename}.pdf`);
};
