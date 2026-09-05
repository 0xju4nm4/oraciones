import type { Mensaje } from "@/data/types";

// Ancla estable por mensaje (los números pueden repetir formato entre PM y N°).
export function anchorId(m: Mensaje): string {
  return "m-" + m.n.replace(/\s+/g, "_");
}

// Año a partir de la fecha "d-m-yy".
export function year(fecha: string): number {
  const parts = fecha.split("-");
  const yy = parseInt(parts[parts.length - 1], 10);
  if (isNaN(yy)) return 0;
  if (yy < 100) return yy >= 80 ? 1900 + yy : 2000 + yy;
  return yy;
}

// Etiqueta de sección para el índice cronológico.
export function groupLabel(m: Mensaje): string {
  if (m.n.startsWith("PM")) return "Primeros Mensajes · 1983";
  const y = year(m.f);
  return `Mensajes · ${y || "s/f"}`;
}

// Texto plano de un mensaje, para búsqueda.
export function searchText(m: Mensaje): string {
  return (m.n + " " + m.f + " " + (m.nota ?? "") + " " + m.t.join(" ") + " " + (m.e?.join(" ") ?? "")).toLowerCase();
}

// Normaliza para búsqueda sin acentos.
export function norm(s: string): string {
  return s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
}
