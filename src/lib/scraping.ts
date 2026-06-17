// ============================================================================
// Nómada AI — Datos mock del módulo Scraping (deterministas, sin backend)
// ============================================================================
// Scraping de tarifas de operadores turísticos. Todo simulado y reproducible
// para evitar mismatches de hidratación (SSR === CSR).

function mulberry32(seed: number) {
  return function () {
    seed |= 0;
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
function makeRng(seed: number) {
  const r = mulberry32(seed);
  return {
    next: r,
    int: (min: number, max: number) => Math.floor(r() * (max - min + 1)) + min,
    pick: <T>(arr: T[]): T => arr[Math.floor(r() * arr.length)],
    bool: (p = 0.5) => r() < p,
  };
}

const BASE = new Date("2026-06-16T10:00:00").getTime();
const DAY = 86400000;
const minutesAgoISO = (m: number) => new Date(BASE - m * 60000).toISOString();

export type ConexionEstado = "Conectado" | "Error" | "Pausado";
export type RunEstado = "Exitoso" | "Parcial" | "Fallido";
export type RunTrigger = "Manual" | "Programado";
export type Frecuencia = "Diario" | "Semanal" | "Mensual";

export interface Operador {
  id: string;
  nombre: string;
  color: string; // gradiente tailwind para logo placeholder
  url: string;
  estado: ConexionEstado;
  ultimoScrapeMin: number; // minutos atrás
  totalRegistros: number;
  registrosHoy: number;
  frecuencia: Frecuencia;
  successRate: number;
  hora: string; // HH:MM programada
  dias: string[]; // para frecuencia Semanal
  diaMes: number; // para frecuencia Mensual
  activo: boolean;
  usuario: string;
}

export const DIAS_SEMANA = ["Lun", "Mar", "Mié", "Jue", "Vie", "Sáb", "Dom"];

export const operadores: Operador[] = [
  {
    id: "op-senda",
    nombre: "Senda",
    color: "from-indigo-500 to-violet-600",
    url: "https://tarifas.senda-turismo.com/b2b",
    estado: "Conectado",
    ultimoScrapeMin: 12,
    totalRegistros: 184_320,
    registrosHoy: 482,
    frecuencia: "Diario",
    successRate: 98.4,
    hora: "06:00",
    dias: ["Lun", "Mar", "Mié", "Jue", "Vie"],
    diaMes: 1,
    activo: true,
    usuario: "agencia.nomada",
  },
  {
    id: "op-ruta",
    nombre: "Ruta Tour",
    color: "from-sky-500 to-cyan-500",
    url: "https://portal.rutatour.com/operador/tarifas",
    estado: "Conectado",
    ultimoScrapeMin: 38,
    totalRegistros: 142_870,
    registrosHoy: 367,
    frecuencia: "Diario",
    successRate: 95.7,
    hora: "06:30",
    dias: ["Lun", "Mié", "Vie"],
    diaMes: 1,
    activo: true,
    usuario: "nomada_b2b",
  },
  {
    id: "op-semi",
    nombre: "Semi Tour",
    color: "from-emerald-500 to-teal-600",
    url: "https://semitour.travel/api/feed",
    estado: "Conectado",
    ultimoScrapeMin: 74,
    totalRegistros: 98_540,
    registrosHoy: 435,
    frecuencia: "Diario",
    successRate: 91.2,
    hora: "07:00",
    dias: ["Lun", "Mar", "Mié", "Jue", "Vie", "Sáb"],
    diaMes: 15,
    activo: true,
    usuario: "nomada.agencia",
  },
  {
    id: "op-directo",
    nombre: "Directo",
    color: "from-amber-500 to-orange-600",
    url: "https://directo-mayorista.com/tarifario",
    estado: "Error",
    ultimoScrapeMin: 1_412, // ~23.5 h
    totalRegistros: 61_230,
    registrosHoy: 0,
    frecuencia: "Semanal",
    successRate: 72.5,
    hora: "08:00",
    dias: ["Lun", "Jue"],
    diaMes: 1,
    activo: false,
    usuario: "nomada_directo",
  },
];

// ----------------------------------------------------------------------------
// Serie diaria: registros scrapeados últimos 14 días
// ----------------------------------------------------------------------------
export interface DiaSerie {
  mes: string; // etiqueta de eje (día/mes) — clave "mes" por compat con AreaTrend
  registros: number;
  fallidos: number;
}

export function serieDiaria(): DiaSerie[] {
  const rng = makeRng(910);
  const out: DiaSerie[] = [];
  for (let i = 13; i >= 0; i--) {
    const d = new Date(BASE - i * DAY);
    const dow = d.getDay();
    const finde = dow === 0 || dow === 6;
    const base = finde ? rng.int(420, 760) : rng.int(980, 1480);
    out.push({
      mes: `${String(d.getDate()).padStart(2, "0")}/${String(d.getMonth() + 1).padStart(2, "0")}`,
      registros: base,
      fallidos: rng.int(2, finde ? 28 : 54),
    });
  }
  return out;
}

// ----------------------------------------------------------------------------
// Historial de ejecuciones (~40 runs)
// ----------------------------------------------------------------------------
export interface Run {
  id: string;
  operadorId: string;
  operador: string;
  fecha: string; // ISO
  duracionSeg: number;
  registros: number;
  nuevos: number;
  estado: RunEstado;
  trigger: RunTrigger;
  log: { hora: string; nivel: "info" | "warn" | "error"; texto: string }[];
}

function genLog(rng: ReturnType<typeof makeRng>, op: string, estado: RunEstado, registros: number, nuevos: number) {
  const t0 = `${String(rng.int(6, 9)).padStart(2, "0")}:${String(rng.int(0, 59)).padStart(2, "0")}:0${rng.int(0, 9)}`;
  const log: Run["log"] = [
    { hora: t0, nivel: "info", texto: `Iniciando sesión en portal de ${op}…` },
    { hora: t0, nivel: "info", texto: "Autenticación exitosa · token válido 24h" },
    { hora: t0, nivel: "info", texto: `Recorriendo catálogo de tarifas (${rng.int(8, 32)} categorías)` },
    { hora: t0, nivel: "info", texto: `Parseados ${registros.toLocaleString("es-AR")} registros de tarifa` },
    { hora: t0, nivel: "info", texto: `${nuevos.toLocaleString("es-AR")} tarifas nuevas/actualizadas detectadas` },
  ];
  if (estado === "Parcial") {
    log.push({ hora: t0, nivel: "warn", texto: "Timeout parcial en 3 páginas · reintento automático aplicado" });
    log.push({ hora: t0, nivel: "warn", texto: "12 registros descartados por formato inválido" });
  }
  if (estado === "Fallido") {
    log.push({ hora: t0, nivel: "error", texto: "Error 503 del servidor remoto tras 3 reintentos" });
    log.push({ hora: t0, nivel: "error", texto: "Ejecución abortada · sin registros persistidos" });
  } else {
    log.push({ hora: t0, nivel: "info", texto: "Persistencia en base de tarifas completada ✓" });
  }
  return log;
}

export function genRuns(): Run[] {
  const rng = makeRng(1212);
  const runs: Run[] = [];
  for (let i = 0; i < 42; i++) {
    const op = operadores[rng.int(0, operadores.length - 1)];
    const estado: RunEstado =
      op.id === "op-directo"
        ? rng.pick<RunEstado>(["Fallido", "Fallido", "Parcial", "Exitoso"])
        : rng.pick<RunEstado>(["Exitoso", "Exitoso", "Exitoso", "Parcial", "Fallido"]);
    const registros = estado === "Fallido" ? 0 : rng.int(180, 1480);
    const nuevos = estado === "Fallido" ? 0 : Math.round(registros * (rng.int(8, 42) / 100));
    const minAtras = i * rng.int(280, 520) + rng.int(0, 120);
    runs.push({
      id: `run-${String(i + 1).padStart(3, "0")}`,
      operadorId: op.id,
      operador: op.nombre,
      fecha: minutesAgoISO(minAtras),
      duracionSeg: estado === "Fallido" ? rng.int(8, 45) : rng.int(38, 312),
      registros,
      nuevos,
      estado,
      trigger: rng.bool(0.68) ? "Programado" : "Manual",
      log: genLog(rng, op.nombre, estado, registros, nuevos),
    });
  }
  return runs.sort((a, b) => +new Date(b.fecha) - +new Date(a.fecha));
}

export const runs = genRuns();

// ----------------------------------------------------------------------------
// Métricas agregadas
// ----------------------------------------------------------------------------
export const scrapingMetrics = {
  ultimaEjecucionMin: Math.min(...operadores.map((o) => o.ultimoScrapeMin)),
  conectados: operadores.filter((o) => o.estado === "Conectado").length,
  totalOperadores: operadores.length,
  registrosHoy: operadores.reduce((a, o) => a + o.registrosHoy, 0),
  tarifasActualizadas: 3_842,
  tasaExito: +(
    operadores.reduce((a, o) => a + o.successRate, 0) / operadores.length
  ).toFixed(1),
  ejecucionesTotales: runs.length,
  exitosas: runs.filter((r) => r.estado === "Exitoso").length,
  parciales: runs.filter((r) => r.estado === "Parcial").length,
  fallidas: runs.filter((r) => r.estado === "Fallido").length,
  registrosTotales: runs.reduce((a, r) => a + r.registros, 0),
};

export const runEstadoBadge: Record<RunEstado, string> = {
  Exitoso: "success",
  Parcial: "warning",
  Fallido: "danger",
};
export const conexionBadge: Record<ConexionEstado, string> = {
  Conectado: "success",
  Error: "danger",
  Pausado: "slate",
};

// Próximas ejecuciones programadas (lista derivada, fija)
export interface ProximaEjecucion {
  operadorId: string;
  operador: string;
  cuando: string; // texto humano
  hora: string;
  frecuencia: Frecuencia;
  enMin: number; // minutos hasta la ejecución (para ordenar)
}

export function proximasEjecuciones(): ProximaEjecucion[] {
  const base: { id: string; cuando: string; enMin: number }[] = [
    { id: "op-senda", cuando: "Hoy", enMin: 1_160 },
    { id: "op-ruta", cuando: "Hoy", enMin: 1_190 },
    { id: "op-semi", cuando: "Mañana", enMin: 2_640 },
    { id: "op-directo", cuando: "Jueves 18 jun", enMin: 4_080 },
  ];
  return base
    .map((b) => {
      const op = operadores.find((o) => o.id === b.id)!;
      return {
        operadorId: op.id,
        operador: op.nombre,
        cuando: b.cuando,
        hora: op.hora,
        frecuencia: op.frecuencia,
        enMin: b.enMin,
      };
    })
    .sort((a, b) => a.enMin - b.enMin);
}
