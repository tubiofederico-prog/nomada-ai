"use client";

import { useState } from "react";
import Link from "next/link";
import {
  Building2,
  Users,
  Plug,
  Receipt,
  Shield,
  Bell,
  Palette,
  ChevronRight,
  Pencil,
  Mail,
  BadgeCheck,
  Clock,
  Sparkles,
  Moon,
  Sun,
  Globe,
} from "lucide-react";
import { PageHeader, SectionCard } from "@/components/shared/page-header";
import { Button } from "@/components/ui/button";
import { Avatar } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import {
  Dialog,
  DialogBody,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { vendedores } from "@/lib/data";

const ADMIN = {
  nombre: "Federico Tubio",
  email: "admin@nomada.ai",
  rol: "Administrador",
  avatarColor: "linear-gradient(135deg,#6366f1,#a855f7)",
};

const areas = [
  {
    icon: Building2,
    title: "Empresa",
    description: "Datos fiscales, marca, zona horaria y moneda de la agencia.",
    href: "/configuracion/empresa",
    tone: "from-indigo-500 to-violet-500",
    badge: "Nómada Travel S.A.",
  },
  {
    icon: Users,
    title: "Usuarios y Roles",
    description: "Gestión de equipo, roles y matriz de permisos por módulo.",
    href: "/configuracion/usuarios",
    tone: "from-sky-500 to-cyan-500",
    badge: `${vendedores.length + 1} usuarios`,
  },
  {
    icon: Plug,
    title: "Integraciones",
    description: "WhatsApp, Instagram, Bitrix24, pagos y automatizaciones.",
    href: "/configuracion/integraciones",
    tone: "from-emerald-500 to-teal-500",
    badge: "4 conectadas",
  },
  {
    icon: Receipt,
    title: "Facturación",
    description: "Plan Enterprise, método de pago e historial de facturas.",
    href: "/configuracion/empresa",
    tone: "from-amber-500 to-orange-500",
    badge: "Enterprise",
  },
  {
    icon: Shield,
    title: "Seguridad",
    description: "Autenticación en dos pasos, sesiones activas y registro de acceso.",
    href: "/configuracion/empresa",
    tone: "from-rose-500 to-pink-500",
    badge: "2FA activo",
  },
  {
    icon: Bell,
    title: "Notificaciones",
    description: "Alertas por email, push y WhatsApp para eventos clave.",
    href: "/configuracion/empresa",
    tone: "from-fuchsia-500 to-purple-500",
  },
  {
    icon: Palette,
    title: "Apariencia",
    description: "Tema claro / oscuro, color de acento y densidad de la interfaz.",
    href: "/configuracion/empresa",
    tone: "from-violet-500 to-indigo-500",
  },
];

export default function ConfiguracionPage() {
  const [editOpen, setEditOpen] = useState(false);
  const [theme, setTheme] = useState<"system" | "light" | "dark">("system");
  const [prefs, setPrefs] = useState({
    nuevoLead: true,
    derivacionIA: true,
    resumenDiario: false,
    menciones: true,
  });

  return (
    <div>
      <PageHeader
        title="Configuración"
        description="Administrá tu cuenta, equipo, integraciones y preferencias de la plataforma"
      >
        <Link href="/configuracion/integraciones">
          <Button variant="outline" size="sm">
            <Plug className="h-4 w-4" /> Integraciones
          </Button>
        </Link>
        <Link href="/configuracion/usuarios">
          <Button variant="gradient" size="sm">
            <Users className="h-4 w-4" /> Invitar usuario
          </Button>
        </Link>
      </PageHeader>

      {/* Mi cuenta */}
      <SectionCard title="Mi cuenta" description="Tu perfil de administrador en Nómada AI" bodyClassName="p-0">
        <div className="flex flex-col gap-4 p-5 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-4">
            <Avatar name={ADMIN.nombre} color={ADMIN.avatarColor} className="h-14 w-14 text-base" />
            <div>
              <div className="flex items-center gap-2">
                <p className="text-base font-semibold">{ADMIN.nombre}</p>
                <Badge variant="purple" className="gap-1">
                  <BadgeCheck className="h-3 w-3" /> {ADMIN.rol}
                </Badge>
              </div>
              <p className="mt-0.5 flex items-center gap-1.5 text-sm text-muted-foreground">
                <Mail className="h-3.5 w-3.5" /> {ADMIN.email}
              </p>
              <p className="mt-0.5 flex items-center gap-1.5 text-xs text-muted-foreground/80">
                <Clock className="h-3 w-3" /> Último acceso hace 4 min · Buenos Aires, AR
              </p>
            </div>
          </div>
          <div className="flex gap-2">
            <Button variant="outline" size="sm" onClick={() => setEditOpen(true)}>
              <Pencil className="h-4 w-4" /> Editar perfil
            </Button>
            <Link href="/configuracion/empresa">
              <Button variant="ghost" size="sm">
                Cambiar contraseña
              </Button>
            </Link>
          </div>
        </div>
      </SectionCard>

      {/* Áreas de configuración */}
      <h2 className="mb-3 mt-8 text-sm font-semibold text-muted-foreground">Áreas de configuración</h2>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {areas.map((a) => {
          const Icon = a.icon;
          return (
            <Link key={a.title} href={a.href} className="group">
              <div className="flex h-full items-start gap-4 rounded-xl border border-border bg-card p-5 shadow-sm transition-all hover:-translate-y-0.5 hover:border-primary/40 hover:shadow-md">
                <div className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br ${a.tone} text-white shadow-sm`}>
                  <Icon className="h-5 w-5" />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <p className="font-semibold">{a.title}</p>
                    <ChevronRight className="h-4 w-4 text-muted-foreground transition-transform group-hover:translate-x-0.5" />
                  </div>
                  <p className="mt-1 text-sm leading-snug text-muted-foreground">{a.description}</p>
                  {a.badge && (
                    <Badge variant="secondary" className="mt-2.5">
                      {a.badge}
                    </Badge>
                  )}
                </div>
              </div>
            </Link>
          );
        })}
      </div>

      {/* Preferencias */}
      <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-2">
        <SectionCard title="Apariencia" description="Cómo se ve Nómada AI para vos">
          <div className="grid grid-cols-3 gap-3">
            {(
              [
                { v: "light", label: "Claro", icon: Sun },
                { v: "dark", label: "Oscuro", icon: Moon },
                { v: "system", label: "Sistema", icon: Globe },
              ] as const
            ).map((t) => {
              const Icon = t.icon;
              const active = theme === t.v;
              return (
                <button
                  key={t.v}
                  onClick={() => setTheme(t.v)}
                  className={`flex flex-col items-center gap-2 rounded-xl border p-4 text-sm font-medium transition-colors ${
                    active
                      ? "border-primary bg-primary/5 text-foreground"
                      : "border-border text-muted-foreground hover:border-primary/40 hover:text-foreground"
                  }`}
                >
                  <Icon className="h-5 w-5" />
                  {t.label}
                </button>
              );
            })}
          </div>
          <p className="mt-3 flex items-center gap-1.5 text-xs text-muted-foreground">
            <Sparkles className="h-3.5 w-3.5" /> El tema sigue tu sistema operativo por defecto. Preferencia visual (mock).
          </p>
        </SectionCard>

        <SectionCard
          title="Notificaciones"
          description="Qué eventos querés recibir"
          action={
            <Link href="/configuracion/empresa">
              <Button variant="ghost" size="sm">
                Avanzado
              </Button>
            </Link>
          }
        >
          <div className="divide-y divide-border">
            {(
              [
                { key: "nuevoLead", label: "Nuevo lead asignado", hint: "Cuando se te asigna un lead nuevo" },
                { key: "derivacionIA", label: "Derivación de la IA", hint: "Cuando Nora deriva una conversación" },
                { key: "resumenDiario", label: "Resumen diario", hint: "Reporte de actividad cada mañana" },
                { key: "menciones", label: "Menciones del equipo", hint: "Cuando te mencionan en una nota" },
              ] as const
            ).map((n) => (
              <div key={n.key} className="flex items-center justify-between gap-4 py-3 first:pt-0 last:pb-0">
                <div className="min-w-0">
                  <p className="text-sm font-medium">{n.label}</p>
                  <p className="text-xs text-muted-foreground">{n.hint}</p>
                </div>
                <Switch
                  checked={prefs[n.key]}
                  onCheckedChange={(v) => setPrefs((p) => ({ ...p, [n.key]: v }))}
                />
              </div>
            ))}
          </div>
        </SectionCard>
      </div>

      {/* Editar perfil dialog */}
      <Dialog open={editOpen} onClose={() => setEditOpen(false)}>
        <DialogHeader>
          <DialogTitle>Editar perfil</DialogTitle>
        </DialogHeader>
        <DialogBody className="space-y-4">
          <div className="flex items-center gap-4">
            <Avatar name={ADMIN.nombre} color={ADMIN.avatarColor} className="h-14 w-14 text-base" />
            <Button variant="outline" size="sm">
              Cambiar foto
            </Button>
          </div>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label>Nombre completo</Label>
              <Input defaultValue={ADMIN.nombre} />
            </div>
            <div className="space-y-1.5">
              <Label>Email</Label>
              <Input type="email" defaultValue={ADMIN.email} />
            </div>
            <div className="space-y-1.5">
              <Label>Cargo</Label>
              <Input defaultValue="CEO / Administrador" />
            </div>
            <div className="space-y-1.5">
              <Label>Teléfono</Label>
              <Input defaultValue="+54 9 11 4000-1234" />
            </div>
          </div>
        </DialogBody>
        <DialogFooter>
          <Button variant="ghost" onClick={() => setEditOpen(false)}>
            Cancelar
          </Button>
          <Button variant="gradient" onClick={() => setEditOpen(false)}>
            Guardar cambios
          </Button>
        </DialogFooter>
      </Dialog>
    </div>
  );
}
