# Nómada AI — Convenciones de build (LEER ANTES DE CODEAR)

Prototipo SaaS B2B premium para agencias de viajes con IA. Next.js 16 App Router + TS + Tailwind v4 + Recharts + Framer Motion + lucide-react. **Sin backend, sin APIs — todo mock.** Español (es-AR). Estética: Salesforce / HubSpot / Linear / Attio / Stripe. Debe verse como producto enterprise de USD 20.000+.

## Reglas duras
- Todas las páginas van bajo `src/app/(app)/<ruta>/page.tsx`. El layout `(app)/layout.tsx` ya envuelve todo con sidebar + header + breadcrumbs + búsqueda global. **NO** crear layouts ni headers nuevos.
- Páginas con interactividad (filtros, estado, drag, chat, tabs, modales) → `"use client"` al inicio.
- Cada página empieza con `<PageHeader title=... description=...>` con botones de acción a la derecha.
- **Todos los botones navegan o abren algo.** Nada muerto. Usá `<Link>` de `next/link` o `useRouter().push()`. Botones de acción de fila (Ver/Editar) llevan a detalle o abren un `Dialog`/`Sheet`.
- Datos: importar SIEMPRE de `@/lib/data`. No inventar otra fuente. Si falta un helper, derivá del dataset existente con `.filter/.map/.reduce`.
- Formatear con helpers de `@/lib/utils`: `formatCurrency`, `formatNumber`, `formatCompact`, `formatDate`, `relativeTime`, `initials`, `cn`.
- No usar `Date.now()` directo en render que cause mismatch — los datos ya tienen fechas fijas; `relativeTime` es estable contra la BASE del demo.

## Componentes disponibles (NO recrear)
UI primitivos en `@/components/ui/`:
- `button` → `Button` (variants: default, destructive, outline, secondary, ghost, link, gradient; sizes: default, sm, lg, icon, icon-sm)
- `card` → `Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter`
- `badge` → `Badge` (variants: default, secondary, outline, success, warning, danger, info, purple, slate)
- `input` `Input`, `textarea` `Textarea`, `label` `Label`, `select` `Select` (nativo con chevron; usar `<option>`)
- `tabs` → `Tabs, TabsList, TabsTrigger, TabsContent` (controlado con `value`/`onValueChange` o `defaultValue`)
- `table` → `Table, TableHeader, TableBody, TableRow, TableHead, TableCell`
- `dialog` → `Dialog (open,onClose,size), DialogHeader, DialogTitle, DialogBody, DialogFooter`
- `sheet` → `Sheet (open,onClose,side)`
- `dropdown` → `Dropdown (trigger,children), DropdownItem, DropdownLabel, DropdownSeparator`
- `avatar` → `Avatar (name, color?, className?)`
- `progress` → `Progress (value, indicatorClassName?)`
- `switch` → `Switch (checked, onCheckedChange)`
- `separator` → `Separator`
- `skeleton` → `Skeleton (className)`

Compartidos en `@/components/shared/`:
- `page-header` → `PageHeader`, `SectionCard (title, description?, action?, children, className?, bodyClassName?)`
- `kpi-card` → `KpiCard (label, value, delta?, icon?, tone?, hint?)` — tone: indigo|emerald|sky|amber|rose|violet
- `charts` → `AreaTrend, BarSeries, LineSeries, DonutChart, RadialGauge, CHART_COLORS`. Pasar colores como `var(--chart-1..5)`.
- `empty-state` → `EmptyState (icon, title, description?, action?)`
- `data-table` → `DataTable<T extends {id}>({ columns, data, pageSize?, onRowClick?, emptyMessage? })`. Column: `{ key, header, className?, sortable?, accessor?, render }`. Paginación incluida.
- `status-badge` → `StatusBadge ({status})`, `ChannelBadge ({channel})`

Iconos: `lucide-react`. Animaciones suaves: clases `animate-in fade-in-0` o Framer Motion si querés.

## Datos (`@/lib/data`)
Tipos: `Lead, Vendedor, Destino, Hotel, Paquete, Conversacion, Mensaje, Campania, LeadStatus, Channel`.
Arrays: `leads (2000), vendedores (5), destinos (30), hoteles (50), paquetes (150), conversaciones (300), campanias (50)`.
Constantes: `LEAD_STATUSES, CHANNELS, statusColor, channelColor`.
Métricas/helpers: `metrics, leadsPorEstado(), leadsPorCanal(), topDestinos(n), funnelData(), serieMensual(), actividadReciente()`.
Getters: `getLead(id), getPaquete(id), getConversacion(id), getCampania(id), conversacionesDeLead(leadId)`.

`Lead` campos: id, nombre, telefono, email, destino, destinoId, presupuesto, estado, canal, vendedorId, vendedor, fecha, ultimoContacto, viajeros, fechaViaje, atendidoPorIA, score, ciudad, notas.
`serieMensual()` → `[{mes, leads, ventas, ingresos, ia}]` (12 meses).
`Conversacion.mensajes` → `[{id, rol: 'lead'|'ia'|'agente', texto, hora}]`.

## Patrón de página tipo
```tsx
"use client";
import { PageHeader, SectionCard } from "@/components/shared/page-header";
// ...
export default function Page() {
  return (
    <div>
      <PageHeader title="..." description="...">{/* botones */}</PageHeader>
      {/* grids de KpiCard, SectionCard con charts, DataTable, etc */}
    </div>
  );
}
```
Grids: `grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4` para KPIs; `gap-6 lg:grid-cols-3` para secciones. Todo responsive y con dark mode (usar tokens `bg-card`, `text-muted-foreground`, `border-border`, etc., nunca colores hardcode salvo acentos de marca indigo/violet/emerald).

## Calidad
Mucho detalle: estados vacíos, badges de color por estado, métricas arriba de cada listado, mini-gráficos, avatares con gradiente, hover states, tablas densas tipo enterprise. Que cada pantalla parezca real y completa.
