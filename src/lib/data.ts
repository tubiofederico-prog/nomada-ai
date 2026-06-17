// ============================================================================
// Bestway — Capa de datos mock (determinística, sin backend)
// ============================================================================

// Seeded PRNG (mulberry32) para que SSR y CSR generen exactamente los mismos
// datos y no haya errores de hidratación.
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
    weighted: <T>(arr: { v: T; w: number }[]): T => {
      const total = arr.reduce((a, b) => a + b.w, 0);
      let x = r() * total;
      for (const item of arr) {
        if (x < item.w) return item.v;
        x -= item.w;
      }
      return arr[arr.length - 1].v;
    },
  };
}

// Base date fija para reproducibilidad (hoy en el contexto del demo)
const BASE = new Date("2026-06-16T10:00:00").getTime();
const DAY = 86400000;

function daysAgoISO(d: number) {
  return new Date(BASE - d * DAY).toISOString();
}
function hoursAgoISO(h: number) {
  return new Date(BASE - h * 3600000).toISOString();
}

// ----------------------------------------------------------------------------
// Tipos
// ----------------------------------------------------------------------------
export type LeadStatus =
  | "Nuevo"
  | "Interesado"
  | "Contactado"
  | "Calificado"
  | "Derivado"
  | "Seguimiento"
  | "Remarketing"
  | "Ganado"
  | "Perdido";

export type Channel = "WhatsApp" | "Instagram" | "Facebook" | "Web" | "Referido";

export interface Vendedor {
  id: string;
  nombre: string;
  email: string;
  rol: string;
  avatarColor: string;
  leadsAsignados: number;
  conversion: number;
  ventasMes: number;
  ingresosMes: number;
  rating: number;
  estado: "Activo" | "Ausente" | "Offline";
  tiempoRespuesta: string;
}

export interface Destino {
  id: string;
  nombre: string;
  pais: string;
  region: string;
  consultas: number;
  conversion: number;
  precioDesde: number;
  tendencia: number;
  imagen: string;
  emoji: string;
}

export interface Hotel {
  id: string;
  nombre: string;
  destinoId: string;
  destino: string;
  estrellas: number;
  regimen: string;
  precioNoche: number;
  rating: number;
  servicios: string[];
}

export interface Paquete {
  id: string;
  nombre: string;
  destinoId: string;
  destino: string;
  hotelId: string;
  hotel: string;
  noches: number;
  salida: string;
  precioBase: number;
  servicios: string[];
  estado: "Activo" | "Borrador" | "Agotado";
  vendidos: number;
  operador: string;
  tarifas: { tipo: string; precio: number }[];
}

export interface Lead {
  id: string;
  nombre: string;
  telefono: string;
  email: string;
  destino: string;
  destinoId: string;
  presupuesto: number;
  estado: LeadStatus;
  canal: Channel;
  vendedorId: string;
  vendedor: string;
  fecha: string;
  ultimoContacto: string;
  viajeros: number;
  fechaViaje: string;
  atendidoPorIA: boolean;
  score: number;
  ciudad: string;
  notas: string;
}

export interface Conversacion {
  id: string;
  leadId: string;
  lead: string;
  canal: Channel;
  asignado: "IA" | string;
  estado: "Abierta" | "Pendiente" | "Resuelta" | "Derivada";
  ultimoMensaje: string;
  ultimaActividad: string;
  noLeidos: number;
  etiquetas: string[];
  mensajes: Mensaje[];
  intencion: string;
}

export interface Mensaje {
  id: string;
  rol: "lead" | "ia" | "agente";
  texto: string;
  hora: string;
}

export interface Campania {
  id: string;
  nombre: string;
  canal: Channel;
  estado: "Activa" | "Programada" | "Finalizada" | "Pausada" | "Borrador";
  segmento: string;
  enviados: number;
  abiertos: number;
  clicks: number;
  respuestas: number;
  conversiones: number;
  inicio: string;
  presupuesto: number;
}

// ----------------------------------------------------------------------------
// Catálogos base
// ----------------------------------------------------------------------------
const NOMBRES = [
  "Sofía","Mateo","Valentina","Santiago","Isabella","Benjamín","Camila","Thiago","Martina","Joaquín",
  "Lucía","Tomás","Emma","Lucas","Catalina","Agustín","Renata","Bautista","Victoria","Felipe",
  "Mía","Dylan","Julieta","Ignacio","Florencia","Maximiliano","Delfina","Lautaro","Paulina","Gael",
  "Carolina","Federico","Antonella","Nicolás","Guadalupe","Emiliano","Pilar","Ramiro","Abril","Diego",
];
const APELLIDOS = [
  "González","Rodríguez","Gómez","Fernández","López","Díaz","Martínez","Pérez","García","Romero",
  "Sánchez","Torres","Flores","Acosta","Benítez","Medina","Suárez","Herrera","Aguirre","Vega",
  "Castro","Rojas","Molina","Ortiz","Silva","Núñez","Luna","Cabrera","Ríos","Ramírez",
];
const CIUDADES = [
  "Buenos Aires","Córdoba","Rosario","Mendoza","La Plata","Mar del Plata","Montevideo","Santiago",
  "Lima","Asunción","Salta","Tucumán","Neuquén","Bariloche",
];

const DESTINOS_DATA: Omit<Destino, "id" | "consultas" | "conversion" | "precioDesde" | "tendencia">[] = [
  { nombre: "Cancún", pais: "México", region: "Caribe", imagen: "from-cyan-400 to-blue-500", emoji: "🏝️" },
  { nombre: "Punta Cana", pais: "Rep. Dominicana", region: "Caribe", imagen: "from-teal-400 to-cyan-600", emoji: "🌴" },
  { nombre: "Río de Janeiro", pais: "Brasil", region: "Sudamérica", imagen: "from-green-400 to-yellow-500", emoji: "🇧🇷" },
  { nombre: "Buzios", pais: "Brasil", region: "Sudamérica", imagen: "from-emerald-400 to-teal-500", emoji: "⛱️" },
  { nombre: "Florianópolis", pais: "Brasil", region: "Sudamérica", imagen: "from-blue-400 to-indigo-500", emoji: "🏖️" },
  { nombre: "Madrid", pais: "España", region: "Europa", imagen: "from-amber-400 to-red-500", emoji: "🇪🇸" },
  { nombre: "Barcelona", pais: "España", region: "Europa", imagen: "from-orange-400 to-rose-500", emoji: "🏛️" },
  { nombre: "París", pais: "Francia", region: "Europa", imagen: "from-indigo-400 to-purple-500", emoji: "🗼" },
  { nombre: "Roma", pais: "Italia", region: "Europa", imagen: "from-rose-400 to-amber-500", emoji: "🏟️" },
  { nombre: "Londres", pais: "Reino Unido", region: "Europa", imagen: "from-slate-400 to-blue-600", emoji: "🎡" },
  { nombre: "Miami", pais: "Estados Unidos", region: "Norteamérica", imagen: "from-pink-400 to-orange-500", emoji: "🌆" },
  { nombre: "Orlando", pais: "Estados Unidos", region: "Norteamérica", imagen: "from-violet-400 to-pink-500", emoji: "🎢" },
  { nombre: "Nueva York", pais: "Estados Unidos", region: "Norteamérica", imagen: "from-slate-500 to-indigo-600", emoji: "🗽" },
  { nombre: "Bariloche", pais: "Argentina", region: "Sudamérica", imagen: "from-sky-400 to-blue-600", emoji: "🏔️" },
  { nombre: "Mendoza", pais: "Argentina", region: "Sudamérica", imagen: "from-purple-400 to-rose-500", emoji: "🍷" },
  { nombre: "Salta", pais: "Argentina", region: "Sudamérica", imagen: "from-amber-500 to-orange-600", emoji: "⛰️" },
  { nombre: "Iguazú", pais: "Argentina", region: "Sudamérica", imagen: "from-green-500 to-teal-600", emoji: "💦" },
  { nombre: "Cartagena", pais: "Colombia", region: "Caribe", imagen: "from-yellow-400 to-orange-500", emoji: "🌅" },
  { nombre: "Cusco", pais: "Perú", region: "Sudamérica", imagen: "from-amber-400 to-yellow-600", emoji: "🏔️" },
  { nombre: "Santiago", pais: "Chile", region: "Sudamérica", imagen: "from-blue-400 to-slate-500", emoji: "🏙️" },
  { nombre: "Bali", pais: "Indonesia", region: "Asia", imagen: "from-emerald-400 to-green-600", emoji: "🛕" },
  { nombre: "Tokio", pais: "Japón", region: "Asia", imagen: "from-rose-400 to-red-500", emoji: "🗾" },
  { nombre: "Dubái", pais: "Emiratos Árabes", region: "Asia", imagen: "from-amber-400 to-yellow-500", emoji: "🏜️" },
  { nombre: "Cancún Riviera", pais: "México", region: "Caribe", imagen: "from-teal-400 to-emerald-500", emoji: "🐬" },
  { nombre: "Aruba", pais: "Aruba", region: "Caribe", imagen: "from-cyan-400 to-teal-500", emoji: "🏖️" },
  { nombre: "Lisboa", pais: "Portugal", region: "Europa", imagen: "from-yellow-400 to-amber-500", emoji: "🚋" },
  { nombre: "Atenas", pais: "Grecia", region: "Europa", imagen: "from-sky-400 to-blue-500", emoji: "🏛️" },
  { nombre: "Estambul", pais: "Turquía", region: "Asia", imagen: "from-red-400 to-rose-600", emoji: "🕌" },
  { nombre: "Marrakech", pais: "Marruecos", region: "África", imagen: "from-orange-400 to-red-500", emoji: "🐪" },
  { nombre: "Ciudad de México", pais: "México", region: "Norteamérica", imagen: "from-lime-400 to-green-500", emoji: "🌮" },
];

const REGIMENES = ["Solo desayuno", "Media pensión", "Pensión completa", "All Inclusive", "Sin régimen"];
const HOTEL_SERVICIOS = ["WiFi","Piscina","Spa","Gimnasio","Playa privada","Restaurante","Bar","Estacionamiento","Kids Club","Vista al mar","Pet friendly","Centro de negocios"];
const PAQUETE_SERVICIOS = ["Aéreo ida y vuelta","Traslados","Excursiones","Asistencia al viajero","Desayuno","City tour","Seguro médico","Guía bilingüe"];
const OPERADORES = ["Senda", "Ruta Tour", "Semi Tour", "Directo"];
const OBJECIONES = ["Precio elevado","Fechas no disponibles","Comparando opciones","Falta de financiación","Indeciso con destino","Esperando acompañante"];
const HOTEL_PREFIX = ["Grand","Hotel","Resort","Hilton","Meliá","NH","Sheraton","Riu","Iberostar","Bahía","Palace","Casa","Sol","Royal","Ocean","Plaza"];
const HOTEL_SUFFIX = ["Beach","Resort & Spa","Palace","Suites","Premium","Garden","Bay","Towers","Boutique","Collection","Real","Plaza"];

const VENDEDORES: Vendedor[] = [
  { id: "v1", nombre: "Lucía Fernández", email: "lucia@bestway.com", rol: "Senior Travel Advisor", avatarColor: "linear-gradient(135deg,#6366f1,#a855f7)", leadsAsignados: 412, conversion: 34.2, ventasMes: 38, ingresosMes: 142800, rating: 4.9, estado: "Activo", tiempoRespuesta: "2.1 min" },
  { id: "v2", nombre: "Martín Rossi", email: "martin@bestway.com", rol: "Travel Advisor", avatarColor: "linear-gradient(135deg,#0ea5e9,#22d3ee)", leadsAsignados: 388, conversion: 28.7, ventasMes: 31, ingresosMes: 118400, rating: 4.7, estado: "Activo", tiempoRespuesta: "3.4 min" },
  { id: "v3", nombre: "Camila Duarte", email: "camila@bestway.com", rol: "Senior Travel Advisor", avatarColor: "linear-gradient(135deg,#ec4899,#f43f5e)", leadsAsignados: 401, conversion: 31.5, ventasMes: 35, ingresosMes: 131200, rating: 4.8, estado: "Ausente", tiempoRespuesta: "2.8 min" },
  { id: "v4", nombre: "Diego Salinas", email: "diego@bestway.com", rol: "Travel Advisor", avatarColor: "linear-gradient(135deg,#16a34a,#22c55e)", leadsAsignados: 356, conversion: 25.9, ventasMes: 27, ingresosMes: 96700, rating: 4.5, estado: "Activo", tiempoRespuesta: "4.2 min" },
  { id: "v5", nombre: "Valentina Ortiz", email: "valentina@bestway.com", rol: "Junior Travel Advisor", avatarColor: "linear-gradient(135deg,#f59e0b,#f97316)", leadsAsignados: 298, conversion: 22.3, ventasMes: 21, ingresosMes: 71500, rating: 4.4, estado: "Offline", tiempoRespuesta: "5.6 min" },
];

const STATUS_WEIGHTS: { v: LeadStatus; w: number }[] = [
  { v: "Nuevo", w: 18 },
  { v: "Interesado", w: 16 },
  { v: "Contactado", w: 14 },
  { v: "Calificado", w: 11 },
  { v: "Derivado", w: 8 },
  { v: "Seguimiento", w: 10 },
  { v: "Remarketing", w: 7 },
  { v: "Ganado", w: 9 },
  { v: "Perdido", w: 7 },
];
const CHANNEL_WEIGHTS: { v: Channel; w: number }[] = [
  { v: "WhatsApp", w: 48 },
  { v: "Instagram", w: 22 },
  { v: "Facebook", w: 14 },
  { v: "Web", w: 11 },
  { v: "Referido", w: 5 },
];

// ----------------------------------------------------------------------------
// Generadores
// ----------------------------------------------------------------------------
function genDestinos(): Destino[] {
  const rng = makeRng(101);
  return DESTINOS_DATA.map((d, i) => ({
    ...d,
    id: `dest-${i + 1}`,
    consultas: rng.int(120, 1450),
    conversion: +(rng.int(120, 380) / 10).toFixed(1),
    precioDesde: rng.int(680, 4200),
    tendencia: rng.int(-12, 38),
  }));
}

function genHoteles(destinos: Destino[]): Hotel[] {
  const rng = makeRng(202);
  const hoteles: Hotel[] = [];
  for (let i = 0; i < 50; i++) {
    const dest = rng.pick(destinos);
    const servicios = [...HOTEL_SERVICIOS].sort(() => rng.next() - 0.5).slice(0, rng.int(4, 8));
    hoteles.push({
      id: `hotel-${i + 1}`,
      nombre: `${rng.pick(HOTEL_PREFIX)} ${dest.nombre} ${rng.pick(HOTEL_SUFFIX)}`,
      destinoId: dest.id,
      destino: dest.nombre,
      estrellas: rng.int(3, 5),
      regimen: rng.pick(REGIMENES),
      precioNoche: rng.int(75, 620),
      rating: +(rng.int(38, 50) / 10).toFixed(1),
      servicios,
    });
  }
  return hoteles;
}

function genPaquetes(destinos: Destino[], hoteles: Hotel[]): Paquete[] {
  const rng = makeRng(303);
  const paquetes: Paquete[] = [];
  for (let i = 0; i < 150; i++) {
    const hotel = rng.pick(hoteles);
    const dest = destinos.find((d) => d.id === hotel.destinoId)!;
    const noches = rng.pick([3, 4, 5, 7, 7, 10, 14]);
    const base = rng.int(620, 5200);
    const servicios = [...PAQUETE_SERVICIOS].sort(() => rng.next() - 0.5).slice(0, rng.int(3, 6));
    paquetes.push({
      id: `pkg-${i + 1}`,
      nombre: `${dest.nombre} ${noches} noches ${rng.pick(["Premium", "Clásico", "Family", "Luxury", "Promo", "Aventura"])}`,
      destinoId: dest.id,
      destino: dest.nombre,
      hotelId: hotel.id,
      hotel: hotel.nombre,
      noches,
      salida: daysAgoISO(-rng.int(10, 220)),
      precioBase: base,
      servicios,
      estado: rng.weighted([
        { v: "Activo", w: 70 },
        { v: "Borrador", w: 18 },
        { v: "Agotado", w: 12 },
      ]),
      vendidos: rng.int(0, 84),
      operador: rng.pick(OPERADORES),
      tarifas: [
        { tipo: "Simple", precio: Math.round(base * 1.35) },
        { tipo: "Doble", precio: base },
        { tipo: "Triple", precio: Math.round(base * 0.92) },
        { tipo: "Cuádruple", precio: Math.round(base * 0.85) },
      ],
    });
  }
  return paquetes;
}

function genLeads(destinos: Destino[]): Lead[] {
  const rng = makeRng(404);
  const leads: Lead[] = [];
  for (let i = 0; i < 2000; i++) {
    const nombre = `${rng.pick(NOMBRES)} ${rng.pick(APELLIDOS)}`;
    const dest = rng.pick(destinos);
    const vend = rng.pick(VENDEDORES);
    const estado = rng.weighted(STATUS_WEIGHTS);
    const canal = rng.weighted(CHANNEL_WEIGHTS);
    const diasAtras = rng.int(0, 120);
    const atendidoPorIA = rng.bool(0.72);
    leads.push({
      id: `lead-${i + 1}`,
      nombre,
      telefono: `+54 9 11 ${rng.int(3000, 6999)}-${rng.int(1000, 9999)}`,
      email: `${nombre.toLowerCase().replace(/\s+/g, ".").normalize("NFD").replace(/[̀-ͯ]/g, "")}@${rng.pick(["gmail.com", "hotmail.com", "outlook.com", "yahoo.com"])}`,
      destino: dest.nombre,
      destinoId: dest.id,
      presupuesto: rng.int(800, 12000),
      estado,
      canal,
      vendedorId: vend.id,
      vendedor: vend.nombre,
      fecha: daysAgoISO(diasAtras),
      ultimoContacto: hoursAgoISO(rng.int(1, diasAtras * 24 + 1)),
      viajeros: rng.int(1, 6),
      fechaViaje: daysAgoISO(-rng.int(15, 280)),
      atendidoPorIA,
      score: rng.int(12, 98),
      ciudad: rng.pick(CIUDADES),
      notas: rng.pick([
        "Consultó por paquete familiar con all inclusive.",
        "Busca financiación en cuotas sin interés.",
        "Interesado en viajar en temporada baja.",
        "Quiere comparar 2 destinos antes de decidir.",
        "Viaje de luna de miel, presupuesto flexible.",
        "Grupo de amigos, prioriza precio.",
        "Solicitó cotización para fechas específicas.",
        "Cliente recurrente, viajó el año pasado.",
      ]),
    });
  }
  return leads;
}

const MENSAJES_LEAD = [
  "Hola! Quería consultar por un paquete a {dest} 😊",
  "Para cuándo tienen salidas a {dest}?",
  "Cuánto sale {dest} para 2 personas?",
  "Incluye los vuelos el paquete?",
  "Tienen financiación en cuotas?",
  "Me interesa pero necesito pensarlo",
  "Qué hoteles tienen disponibles?",
];
const MENSAJES_IA = [
  "¡Hola! 👋 Soy Nora, tu asesora virtual. Tenemos excelentes opciones para {dest}. ¿Para qué fechas estás pensando viajar?",
  "Para {dest} contamos con paquetes desde USD {precio} por persona, aéreo + hotel + traslados incluidos. ¿Cuántos viajeros serían?",
  "¡Genial! Te puedo armar una cotización personalizada. ¿Tenés alguna preferencia de hotel o régimen (all inclusive, media pensión)?",
  "Sí, ofrecemos financiación hasta en 12 cuotas sin interés 💳. ¿Querés que te envíe la propuesta completa?",
  "Perfecto, derivo tu consulta a un asesor especializado para cerrar los últimos detalles. ¡En breve te contactan!",
];

function genConversaciones(leads: Lead[], destinos: Destino[]): Conversacion[] {
  const rng = makeRng(505);
  const convs: Conversacion[] = [];
  const sample = leads.slice(0, 300);
  for (let i = 0; i < 300; i++) {
    const lead = sample[i];
    const dest = destinos.find((d) => d.id === lead.destinoId)!;
    const asignado = rng.bool(0.55) ? "IA" : rng.pick(VENDEDORES).nombre;
    const nMsg = rng.int(3, 8);
    const mensajes: Mensaje[] = [];
    for (let m = 0; m < nMsg; m++) {
      const esLead = m % 2 === 0;
      const plantilla = esLead ? rng.pick(MENSAJES_LEAD) : rng.pick(MENSAJES_IA);
      mensajes.push({
        id: `msg-${i}-${m}`,
        rol: esLead ? "lead" : asignado === "IA" ? "ia" : "agente",
        texto: plantilla.replace("{dest}", dest.nombre).replace("{precio}", String(dest.precioDesde)),
        hora: hoursAgoISO(rng.int(0, 48) + (nMsg - m) * 0.2),
      });
    }
    convs.push({
      id: `conv-${i + 1}`,
      leadId: lead.id,
      lead: lead.nombre,
      canal: lead.canal,
      asignado,
      estado: rng.weighted([
        { v: "Abierta", w: 30 },
        { v: "Pendiente", w: 22 },
        { v: "Resuelta", w: 33 },
        { v: "Derivada", w: 15 },
      ]),
      ultimoMensaje: mensajes[mensajes.length - 1].texto,
      ultimaActividad: mensajes[mensajes.length - 1].hora,
      noLeidos: rng.bool(0.4) ? rng.int(1, 4) : 0,
      etiquetas: [...["Caliente", "Cotización", "VIP", "Reincidente", "Urgente", "Familia"]]
        .sort(() => rng.next() - 0.5)
        .slice(0, rng.int(0, 3)),
      intencion: rng.pick(["Consulta de precio", "Solicitud de cotización", "Disponibilidad", "Financiación", "Información general"]),
      mensajes,
    });
  }
  return convs;
}

function genCampanias(): Campania[] {
  const rng = makeRng(606);
  const camps: Campania[] = [];
  const nombres = ["Verano Brasil","Reactivación inactivos","Black Friday Caribe","Europa Otoño","Cyber Travel","Luna de miel","Escapadas fin de semana","Promo Cancún","Ski Bariloche","Semana Santa","Vacaciones de invierno","Disney Family"];
  for (let i = 0; i < 50; i++) {
    const enviados = rng.int(450, 8200);
    const abiertos = Math.round(enviados * (rng.int(28, 62) / 100));
    const clicks = Math.round(abiertos * (rng.int(14, 38) / 100));
    const respuestas = Math.round(clicks * (rng.int(20, 55) / 100));
    const conversiones = Math.round(respuestas * (rng.int(8, 28) / 100));
    camps.push({
      id: `camp-${i + 1}`,
      nombre: `${rng.pick(nombres)} ${rng.pick(["2026", "Q2", "VIP", "Edición", "Flash"])}`,
      canal: rng.weighted(CHANNEL_WEIGHTS),
      estado: rng.weighted([
        { v: "Activa", w: 28 },
        { v: "Programada", w: 18 },
        { v: "Finalizada", w: 32 },
        { v: "Pausada", w: 12 },
        { v: "Borrador", w: 10 },
      ]),
      segmento: rng.pick(["Leads calientes","Inactivos 90d","Compradores Caribe","Alto presupuesto","Sin respuesta","Cumpleaños del mes","Abandonaron cotización"]),
      enviados,
      abiertos,
      clicks,
      respuestas,
      conversiones,
      inicio: daysAgoISO(rng.int(-30, 90)),
      presupuesto: rng.int(200, 5000),
    });
  }
  return camps;
}

// ----------------------------------------------------------------------------
// Datasets (instanciados una vez)
// ----------------------------------------------------------------------------
export const destinos = genDestinos();
export const hoteles = genHoteles(destinos);
export const paquetes = genPaquetes(destinos, hoteles);
export const vendedores = VENDEDORES;
export const leads = genLeads(destinos);
export const conversaciones = genConversaciones(leads, destinos);
export const campanias = genCampanias();

export const LEAD_STATUSES: LeadStatus[] = [
  "Nuevo","Interesado","Contactado","Calificado","Derivado","Seguimiento","Remarketing","Ganado","Perdido",
];
export const CHANNELS: Channel[] = ["WhatsApp", "Instagram", "Facebook", "Web", "Referido"];

export const statusColor: Record<LeadStatus, string> = {
  Nuevo: "info",
  Interesado: "purple",
  Contactado: "default",
  Calificado: "warning",
  Derivado: "slate",
  Seguimiento: "warning",
  Remarketing: "purple",
  Ganado: "success",
  Perdido: "danger",
};

export const channelColor: Record<Channel, string> = {
  WhatsApp: "#22c55e",
  Instagram: "#ec4899",
  Facebook: "#3b82f6",
  Web: "#6366f1",
  Referido: "#f59e0b",
};

// ----------------------------------------------------------------------------
// Métricas agregadas
// ----------------------------------------------------------------------------
export const metrics = {
  leadsTotales: leads.length,
  conversacionesActivas: conversaciones.filter((c) => c.estado === "Abierta" || c.estado === "Pendiente").length,
  ventasMes: leads.filter((l) => l.estado === "Ganado").length,
  ingresosMes: leads.filter((l) => l.estado === "Ganado").reduce((a, l) => a + l.presupuesto, 0),
  conversion: +((leads.filter((l) => l.estado === "Ganado").length / leads.length) * 100).toFixed(1),
  leadsIA: leads.filter((l) => l.atendidoPorIA).length,
  leadsHumano: leads.filter((l) => !l.atendidoPorIA).length,
  precisionIA: 94.3,
  ahorroHoras: 1284,
  tasaDerivacion: 23.6,
};

export function leadsPorEstado() {
  return LEAD_STATUSES.map((s) => ({
    estado: s,
    cantidad: leads.filter((l) => l.estado === s).length,
  }));
}

export function leadsPorCanal() {
  return CHANNELS.map((c) => ({
    canal: c,
    cantidad: leads.filter((l) => l.canal === c).length,
    color: channelColor[c],
  }));
}

export function topDestinos(n = 6) {
  return [...destinos].sort((a, b) => b.consultas - a.consultas).slice(0, n);
}

export function funnelData() {
  const order: LeadStatus[] = ["Nuevo", "Interesado", "Contactado", "Calificado", "Derivado", "Ganado"];
  return order.map((s) => ({
    etapa: s,
    valor: leads.filter((l) => l.estado === s).length,
  }));
}

// Serie temporal últimos 12 meses
export function serieMensual() {
  const rng = makeRng(707);
  const meses = ["Jul","Ago","Sep","Oct","Nov","Dic","Ene","Feb","Mar","Abr","May","Jun"];
  return meses.map((mes, i) => {
    const leadsM = rng.int(120, 240) + i * 6;
    return {
      mes,
      leads: leadsM,
      ventas: Math.round(leadsM * (rng.int(18, 32) / 100)),
      ingresos: rng.int(48000, 142000) + i * 2000,
      ia: Math.round(leadsM * 0.72),
    };
  });
}

export function actividadReciente() {
  const rng = makeRng(808);
  const tipos = [
    { t: "Nuevo lead", d: "ingresó por" },
    { t: "Venta cerrada", d: "ganó" },
    { t: "Conversación IA", d: "atendió" },
    { t: "Lead derivado", d: "derivó" },
    { t: "Cotización enviada", d: "cotizó" },
  ];
  return Array.from({ length: 12 }).map((_, i) => {
    const lead = leads[rng.int(0, 200)];
    const tipo = rng.pick(tipos);
    return {
      id: `act-${i}`,
      tipo: tipo.t,
      descripcion: `${rng.pick(["Nora IA", ...VENDEDORES.map((v) => v.nombre)])} ${tipo.d} ${lead.nombre} — ${lead.destino}`,
      hora: hoursAgoISO(i * 1.5 + rng.int(0, 2)),
    };
  });
}

export function getLead(id: string) {
  return leads.find((l) => l.id === id);
}
export function getPaquete(id: string) {
  return paquetes.find((p) => p.id === id);
}
export function getConversacion(id: string) {
  return conversaciones.find((c) => c.id === id);
}
export function getCampania(id: string) {
  return campanias.find((c) => c.id === id);
}
export function conversacionesDeLead(leadId: string) {
  return conversaciones.filter((c) => c.leadId === leadId);
}
