"use client";

import { useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  UserPlus,
  MoreHorizontal,
  Pencil,
  UserX,
  Mail,
  Shield,
  Check,
  X,
  Plus,
  Users,
  Bot,
  Eye,
} from "lucide-react";
import { PageHeader, SectionCard } from "@/components/shared/page-header";
import { Button } from "@/components/ui/button";
import { Avatar } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Dropdown, DropdownItem, DropdownSeparator } from "@/components/ui/dropdown";
import {
  Dialog,
  DialogBody,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { DataTable, type Column } from "@/components/shared/data-table";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { vendedores } from "@/lib/data";

interface Usuario {
  id: string;
  nombre: string;
  email: string;
  rol: string;
  avatarColor: string;
  estado: "Activo" | "Ausente" | "Offline" | "Invitado";
  ultimoAcceso: string;
}

const usuarios: Usuario[] = [
  {
    id: "u0",
    nombre: "Federico Tubio",
    email: "admin@bestway.com",
    rol: "Administrador",
    avatarColor: "linear-gradient(135deg,#6366f1,#a855f7)",
    estado: "Activo",
    ultimoAcceso: "hace 4 min",
  },
  ...vendedores.map((v, i) => ({
    id: v.id,
    nombre: v.nombre,
    email: v.email,
    rol: i === 0 ? "Gerente comercial" : "Travel Advisor",
    avatarColor: v.avatarColor,
    estado: v.estado as Usuario["estado"],
    ultimoAcceso: ["hace 12 min", "hace 1 h", "ayer", "hace 3 h", "hace 2 d"][i] ?? "hace 1 h",
  })),
  {
    id: "u-ia",
    nombre: "Nora IA",
    email: "nora@bestway.com",
    rol: "Agente IA",
    avatarColor: "linear-gradient(135deg,#10b981,#06b6d4)",
    estado: "Activo",
    ultimoAcceso: "en línea",
  },
  {
    id: "u-inv",
    nombre: "Renata Aguirre",
    email: "renata@bestway.com",
    rol: "Solo lectura",
    avatarColor: "linear-gradient(135deg,#f59e0b,#ef4444)",
    estado: "Invitado",
    ultimoAcceso: "—",
  },
];

const estadoVariant: Record<Usuario["estado"], "success" | "warning" | "slate" | "info"> = {
  Activo: "success",
  Ausente: "warning",
  Offline: "slate",
  Invitado: "info",
};

const ROLES = [
  {
    id: "admin",
    nombre: "Administrador",
    icon: Shield,
    tone: "from-indigo-500 to-violet-500",
    descripcion: "Acceso total a la plataforma, configuración y facturación.",
    usuarios: 1,
    permisos: ["Gestión total", "Facturación", "Usuarios y roles", "Integraciones"],
  },
  {
    id: "gerente",
    nombre: "Gerente comercial",
    icon: Users,
    tone: "from-sky-500 to-cyan-500",
    descripcion: "Supervisa el equipo, ve analytics y gestiona el pipeline completo.",
    usuarios: 1,
    permisos: ["Analytics completo", "Pipeline", "Equipo", "Campañas"],
  },
  {
    id: "advisor",
    nombre: "Travel Advisor",
    icon: UserPlus,
    tone: "from-emerald-500 to-teal-500",
    descripcion: "Gestiona sus leads, cotizaciones y conversaciones asignadas.",
    usuarios: 4,
    permisos: ["Sus leads", "Conversaciones", "Productos", "Cotizador"],
  },
  {
    id: "ia",
    nombre: "Agente IA",
    icon: Bot,
    tone: "from-fuchsia-500 to-purple-500",
    descripcion: "Nora atiende, califica y deriva leads automáticamente.",
    usuarios: 1,
    permisos: ["Leads (auto)", "Conversaciones", "Cotizador IA"],
  },
  {
    id: "lectura",
    nombre: "Solo lectura",
    icon: Eye,
    tone: "from-slate-500 to-slate-600",
    descripcion: "Consulta dashboards y reportes sin permisos de edición.",
    usuarios: 1,
    permisos: ["Ver dashboard", "Ver analytics", "Ver reportes"],
  },
];

const MODULOS = ["Leads", "Pipeline", "Conversaciones", "IA Nora", "Productos", "Remarketing", "Analytics", "Configuración"];
const PERM_ROLES = ["Administrador", "Gerente", "Advisor", "IA", "Lectura"];

// nivel: 0 = sin acceso, 1 = ver, 2 = editar/total
const initialMatrix: Record<string, number[]> = {
  Leads: [2, 2, 2, 2, 1],
  Pipeline: [2, 2, 2, 1, 1],
  Conversaciones: [2, 2, 2, 2, 0],
  "IA Nora": [2, 2, 1, 2, 1],
  Productos: [2, 2, 2, 1, 1],
  Remarketing: [2, 2, 1, 0, 1],
  Analytics: [2, 2, 1, 0, 1],
  Configuración: [2, 1, 0, 0, 0],
};

function PermCell({ level, onClick }: { level: number; onClick: () => void }) {
  const map = [
    { label: "Sin acceso", cls: "bg-muted text-muted-foreground", icon: X },
    { label: "Ver", cls: "bg-sky-500/12 text-sky-600 dark:text-sky-400", icon: Eye },
    { label: "Editar", cls: "bg-emerald-500/12 text-emerald-600 dark:text-emerald-400", icon: Check },
  ];
  const m = map[level];
  const Icon = m.icon;
  return (
    <button
      onClick={onClick}
      title={`${m.label} (click para cambiar)`}
      className={`inline-flex h-7 min-w-[4.5rem] items-center justify-center gap-1 rounded-md px-2 text-xs font-medium transition-colors ${m.cls}`}
    >
      <Icon className="h-3.5 w-3.5" /> {m.label}
    </button>
  );
}

export default function UsuariosPage() {
  const [tab, setTab] = useState("usuarios");
  const [inviteOpen, setInviteOpen] = useState(false);
  const [rolOpen, setRolOpen] = useState(false);
  const [matrix, setMatrix] = useState(initialMatrix);

  function cycle(modulo: string, col: number) {
    setMatrix((prev) => {
      const row = [...prev[modulo]];
      row[col] = (row[col] + 1) % 3;
      return { ...prev, [modulo]: row };
    });
  }

  const columns: Column<Usuario>[] = [
    {
      key: "nombre",
      header: "Usuario",
      sortable: true,
      accessor: (u) => u.nombre,
      render: (u) => (
        <div className="flex items-center gap-3">
          <Avatar name={u.nombre} color={u.avatarColor} />
          <div className="min-w-0">
            <p className="truncate text-sm font-medium">{u.nombre}</p>
            <p className="truncate text-xs text-muted-foreground">{u.email}</p>
          </div>
        </div>
      ),
    },
    {
      key: "rol",
      header: "Rol",
      sortable: true,
      accessor: (u) => u.rol,
      render: (u) => <Badge variant={u.rol === "Administrador" ? "purple" : "secondary"}>{u.rol}</Badge>,
    },
    {
      key: "estado",
      header: "Estado",
      sortable: true,
      accessor: (u) => u.estado,
      render: (u) => <Badge variant={estadoVariant[u.estado]}>{u.estado}</Badge>,
    },
    {
      key: "ultimoAcceso",
      header: "Último acceso",
      render: (u) => <span className="text-sm text-muted-foreground">{u.ultimoAcceso}</span>,
    },
    {
      key: "acciones",
      header: "",
      className: "text-right w-12",
      render: (u) => (
        <Dropdown
          trigger={
            <Button variant="ghost" size="icon-sm">
              <MoreHorizontal className="h-4 w-4" />
            </Button>
          }
        >
          <DropdownItem onClick={() => setInviteOpen(true)}>
            <Pencil /> Editar usuario
          </DropdownItem>
          <DropdownItem>
            <Mail /> Reenviar invitación
          </DropdownItem>
          <DropdownItem>
            <Shield /> Cambiar rol
          </DropdownItem>
          <DropdownSeparator />
          <DropdownItem className="text-rose-600 dark:text-rose-400">
            <UserX /> Desactivar
          </DropdownItem>
        </Dropdown>
      ),
    },
  ];

  return (
    <div>
      <PageHeader
        title="Usuarios, Roles y Permisos"
        description="Gestioná tu equipo, los roles y qué puede hacer cada uno"
      >
        <Link href="/configuracion">
          <Button variant="outline" size="sm">
            <ArrowLeft className="h-4 w-4" /> Configuración
          </Button>
        </Link>
        <Button variant="gradient" size="sm" onClick={() => setInviteOpen(true)}>
          <UserPlus className="h-4 w-4" /> Invitar usuario
        </Button>
      </PageHeader>

      <Tabs value={tab} onValueChange={setTab}>
        <TabsList>
          <TabsTrigger value="usuarios">Usuarios</TabsTrigger>
          <TabsTrigger value="roles">Roles</TabsTrigger>
          <TabsTrigger value="permisos">Permisos</TabsTrigger>
        </TabsList>

        {/* USUARIOS */}
        <TabsContent value="usuarios">
          <DataTable columns={columns} data={usuarios} pageSize={10} />
        </TabsContent>

        {/* ROLES */}
        <TabsContent value="roles">
          <div className="mb-4 flex justify-end">
            <Button variant="outline" size="sm" onClick={() => setRolOpen(true)}>
              <Plus className="h-4 w-4" /> Nuevo rol
            </Button>
          </div>
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
            {ROLES.map((r) => {
              const Icon = r.icon;
              return (
                <div
                  key={r.id}
                  className="flex flex-col rounded-xl border border-border bg-card p-5 shadow-sm"
                >
                  <div className="flex items-start justify-between">
                    <div
                      className={`flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br ${r.tone} text-white`}
                    >
                      <Icon className="h-5 w-5" />
                    </div>
                    <Badge variant="secondary">
                      {r.usuarios} {r.usuarios === 1 ? "usuario" : "usuarios"}
                    </Badge>
                  </div>
                  <p className="mt-3 font-semibold">{r.nombre}</p>
                  <p className="mt-1 flex-1 text-sm leading-snug text-muted-foreground">
                    {r.descripcion}
                  </p>
                  <div className="mt-3 flex flex-wrap gap-1.5">
                    {r.permisos.map((p) => (
                      <span
                        key={p}
                        className="rounded-md bg-muted px-2 py-0.5 text-[11px] text-muted-foreground"
                      >
                        {p}
                      </span>
                    ))}
                  </div>
                  <div className="mt-4 flex gap-2 border-t border-border pt-4">
                    <Button variant="outline" size="sm" className="flex-1" onClick={() => setTab("permisos")}>
                      <Pencil className="h-4 w-4" /> Editar permisos
                    </Button>
                  </div>
                </div>
              );
            })}
          </div>
        </TabsContent>

        {/* PERMISOS */}
        <TabsContent value="permisos">
          <SectionCard
            title="Matriz de permisos"
            description="Click en cada celda para alternar Sin acceso → Ver → Editar"
            bodyClassName="p-0"
            action={
              <div className="flex items-center gap-3 text-xs text-muted-foreground">
                <span className="flex items-center gap-1">
                  <X className="h-3 w-3" /> Sin acceso
                </span>
                <span className="flex items-center gap-1 text-sky-600 dark:text-sky-400">
                  <Eye className="h-3 w-3" /> Ver
                </span>
                <span className="flex items-center gap-1 text-emerald-600 dark:text-emerald-400">
                  <Check className="h-3 w-3" /> Editar
                </span>
              </div>
            }
          >
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow className="hover:bg-transparent">
                    <TableHead className="min-w-[10rem]">Módulo</TableHead>
                    {PERM_ROLES.map((r) => (
                      <TableHead key={r} className="text-center">
                        {r}
                      </TableHead>
                    ))}
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {MODULOS.map((m) => (
                    <TableRow key={m}>
                      <TableCell className="font-medium">{m}</TableCell>
                      {matrix[m].map((lvl, col) => (
                        <TableCell key={col} className="text-center">
                          <PermCell level={lvl} onClick={() => cycle(m, col)} />
                        </TableCell>
                      ))}
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
            <div className="flex justify-end gap-2 border-t border-border px-5 py-3">
              <Button variant="ghost" size="sm" onClick={() => setMatrix(initialMatrix)}>
                Restablecer
              </Button>
              <Button variant="gradient" size="sm">
                Guardar permisos
              </Button>
            </div>
          </SectionCard>
        </TabsContent>
      </Tabs>

      {/* Invitar usuario dialog */}
      <Dialog open={inviteOpen} onClose={() => setInviteOpen(false)}>
        <DialogHeader>
          <DialogTitle>Invitar usuario</DialogTitle>
        </DialogHeader>
        <DialogBody className="space-y-4">
          <p className="text-sm text-muted-foreground">
            Se enviará una invitación por email para unirse al espacio de trabajo.
          </p>
          <div className="space-y-1.5">
            <Label>Email</Label>
            <Input type="email" placeholder="nombre@empresa.com" />
          </div>
          <div className="space-y-1.5">
            <Label>Rol</Label>
            <Select defaultValue="advisor">
              <option value="admin">Administrador</option>
              <option value="gerente">Gerente comercial</option>
              <option value="advisor">Travel Advisor</option>
              <option value="lectura">Solo lectura</option>
            </Select>
          </div>
          <div className="space-y-1.5">
            <Label>Mensaje (opcional)</Label>
            <Input placeholder="¡Bienvenido al equipo!" />
          </div>
        </DialogBody>
        <DialogFooter>
          <Button variant="ghost" onClick={() => setInviteOpen(false)}>
            Cancelar
          </Button>
          <Button variant="gradient" onClick={() => setInviteOpen(false)}>
            <Mail className="h-4 w-4" /> Enviar invitación
          </Button>
        </DialogFooter>
      </Dialog>

      {/* Nuevo rol dialog */}
      <Dialog open={rolOpen} onClose={() => setRolOpen(false)}>
        <DialogHeader>
          <DialogTitle>Nuevo rol</DialogTitle>
        </DialogHeader>
        <DialogBody className="space-y-4">
          <div className="space-y-1.5">
            <Label>Nombre del rol</Label>
            <Input placeholder="Ej: Supervisor de calidad" />
          </div>
          <div className="space-y-1.5">
            <Label>Descripción</Label>
            <Input placeholder="¿Qué puede hacer este rol?" />
          </div>
          <div className="space-y-1.5">
            <Label>Basado en</Label>
            <Select defaultValue="advisor">
              <option value="blank">Rol en blanco</option>
              <option value="advisor">Travel Advisor</option>
              <option value="gerente">Gerente comercial</option>
              <option value="lectura">Solo lectura</option>
            </Select>
          </div>
          <div className="flex items-center justify-between rounded-lg border border-border px-3 py-2.5">
            <div>
              <p className="text-sm font-medium">Acceso a configuración</p>
              <p className="text-xs text-muted-foreground">Permitir editar ajustes del sistema</p>
            </div>
            <Switch checked={false} onCheckedChange={() => {}} />
          </div>
        </DialogBody>
        <DialogFooter>
          <Button variant="ghost" onClick={() => setRolOpen(false)}>
            Cancelar
          </Button>
          <Button variant="gradient" onClick={() => setRolOpen(false)}>
            Crear rol
          </Button>
        </DialogFooter>
      </Dialog>
    </div>
  );
}
