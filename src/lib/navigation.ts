import {
  LayoutDashboard,
  Users,
  GitBranch,
  UserCog,
  Bot,
  SlidersHorizontal,
  MessageSquareText,
  BookOpen,
  Inbox,
  Package,
  MapPin,
  Hotel,
  Boxes,
  Tags,
  Globe2,
  Radar,
  History,
  CalendarClock,
  Megaphone,
  Workflow,
  BarChart3,
  LineChart,
  Brain,
  Sparkles,
  FileSpreadsheet,
  Settings,
  Building2,
  ShieldCheck,
  Plug,
  type LucideIcon,
} from "lucide-react";

export interface NavItem {
  label: string;
  href: string;
  icon?: LucideIcon;
  badge?: string;
}

export interface NavGroup {
  title: string;
  items: NavItem[];
}

export const navigation: NavGroup[] = [
  {
    title: "General",
    items: [{ label: "Dashboard", href: "/dashboard", icon: LayoutDashboard }],
  },
  {
    title: "CRM & Leads",
    items: [
      { label: "Leads", href: "/leads", icon: Users, badge: "2.0k" },
      { label: "Pipeline", href: "/pipeline", icon: GitBranch },
      { label: "Vendedores", href: "/vendedores", icon: UserCog },
    ],
  },
  {
    title: "IA Conversacional",
    items: [
      { label: "Dashboard IA", href: "/ia", icon: Bot },
      { label: "Configuración IA", href: "/ia/configuracion", icon: SlidersHorizontal },
      { label: "Simulador", href: "/ia/simulador", icon: MessageSquareText },
      { label: "Base de Conocimiento", href: "/ia/conocimiento", icon: BookOpen },
    ],
  },
  {
    title: "Omnicanal",
    items: [{ label: "Bandeja Unificada", href: "/bandeja", icon: Inbox, badge: "12" }],
  },
  {
    title: "Productos Turísticos",
    items: [
      { label: "Catálogo", href: "/productos", icon: Package },
      { label: "Destinos", href: "/productos/destinos", icon: MapPin },
      { label: "Hoteles", href: "/productos/hoteles", icon: Hotel },
      { label: "Paquetes", href: "/productos/paquetes", icon: Boxes },
      { label: "Tarifas", href: "/productos/tarifas", icon: Tags },
    ],
  },
  {
    title: "Scraping",
    items: [
      { label: "Dashboard", href: "/scraping", icon: Globe2 },
      { label: "Operadores", href: "/scraping/operadores", icon: Radar },
      { label: "Historial", href: "/scraping/historial", icon: History },
      { label: "Programación", href: "/scraping/programacion", icon: CalendarClock },
    ],
  },
  {
    title: "Remarketing",
    items: [
      { label: "Campañas", href: "/remarketing", icon: Megaphone },
      { label: "Segmentación", href: "/remarketing/segmentacion", icon: Users },
      { label: "Automatizaciones", href: "/remarketing/automatizaciones", icon: Workflow },
    ],
  },
  {
    title: "Analytics & BI",
    items: [
      { label: "Analytics Comercial", href: "/analytics", icon: BarChart3 },
      { label: "Reportes", href: "/analytics/reportes", icon: LineChart },
      { label: "Comparativas", href: "/analytics/comparativas", icon: LineChart },
      { label: "Business Intelligence", href: "/bi", icon: Brain },
      { label: "Insights IA", href: "/bi/insights", icon: Sparkles },
      { label: "Consultas IA", href: "/bi/consultas", icon: MessageSquareText },
    ],
  },
  {
    title: "Reportes",
    items: [{ label: "Exportaciones", href: "/reportes", icon: FileSpreadsheet }],
  },
  {
    title: "Sistema",
    items: [
      { label: "Configuración", href: "/configuracion", icon: Settings },
      { label: "Empresa", href: "/configuracion/empresa", icon: Building2 },
      { label: "Usuarios y Roles", href: "/configuracion/usuarios", icon: ShieldCheck },
      { label: "Integraciones", href: "/configuracion/integraciones", icon: Plug },
    ],
  },
];

// Flat list for global search / breadcrumbs
export const allNavItems: NavItem[] = navigation.flatMap((g) => g.items);

export const breadcrumbLabels: Record<string, string> = {
  dashboard: "Dashboard",
  leads: "Leads",
  pipeline: "Pipeline",
  vendedores: "Vendedores",
  ia: "IA Conversacional",
  configuracion: "Configuración",
  simulador: "Simulador",
  conocimiento: "Base de Conocimiento",
  bandeja: "Bandeja Unificada",
  productos: "Productos",
  destinos: "Destinos",
  hoteles: "Hoteles",
  paquetes: "Paquetes",
  tarifas: "Tarifas",
  scraping: "Scraping",
  operadores: "Operadores",
  historial: "Historial",
  programacion: "Programación",
  remarketing: "Remarketing",
  segmentacion: "Segmentación",
  automatizaciones: "Automatizaciones",
  nueva: "Nueva",
  analytics: "Analytics",
  reportes: "Reportes",
  comparativas: "Comparativas",
  bi: "Business Intelligence",
  insights: "Insights IA",
  consultas: "Consultas IA",
  empresa: "Empresa",
  usuarios: "Usuarios y Roles",
  integraciones: "Integraciones",
};
