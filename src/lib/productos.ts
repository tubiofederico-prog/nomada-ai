// Helpers derivados del dataset existente para el módulo de Productos Turísticos.
import { destinos, hoteles, paquetes, type Paquete } from "@/lib/data";

// Lista de operadores derivada de los paquetes existentes (no se exporta desde data).
export const OPERADORES_LIST = Array.from(new Set(paquetes.map((p) => p.operador))).sort();

// Regiones únicas de destinos.
export const REGIONES_LIST = Array.from(new Set(destinos.map((d) => d.region))).sort();

// Regímenes únicos de hoteles.
export const REGIMENES_LIST = Array.from(new Set(hoteles.map((h) => h.regimen))).sort();

export function destinoDe(destinoId: string) {
  return destinos.find((d) => d.id === destinoId);
}

export function hotelDe(hotelId: string) {
  return hoteles.find((h) => h.id === hotelId);
}

export function paqueteEstadoVariant(estado: Paquete["estado"]) {
  return estado === "Activo" ? "success" : estado === "Borrador" ? "warning" : "danger";
}
