"use client";

import { useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  Plug,
  Plug2,
  RefreshCw,
  Settings2,
  Zap,
  Activity,
  Check,
  Copy,
  ExternalLink,
} from "lucide-react";
import { PageHeader, SectionCard } from "@/components/shared/page-header";
import { KpiCard } from "@/components/shared/kpi-card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import {
  Dialog,
  DialogBody,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

interface Integracion {
  id: string;
  nombre: string;
  descripcion: string;
  categoria: "Canales" | "CRM" | "Pagos" | "Otros";
  initial: string;
  color: string;
  conectado: boolean;
  ultimaSync?: string;
}

const INTEGRACIONES: Integracion[] = [
  { id: "whatsapp", nombre: "WhatsApp Business API", descripcion: "Recibí y respondé mensajes de leads por WhatsApp con Nora IA.", categoria: "Canales", initial: "W", color: "#22c55e", conectado: true, ultimaSync: "hace 2 min" },
  { id: "instagram", nombre: "Instagram", descripcion: "Mensajes directos y comentarios de Instagram en tu bandeja.", categoria: "Canales", initial: "IG", color: "#ec4899", conectado: true, ultimaSync: "hace 8 min" },
  { id: "messenger", nombre: "Facebook Messenger", descripcion: "Conversaciones de tu página de Facebook centralizadas.", categoria: "Canales", initial: "f", color: "#3b82f6", conectado: true, ultimaSync: "hace 15 min" },
  { id: "gmail", nombre: "Gmail", descripcion: "Sincronizá emails entrantes como leads y conversaciones.", categoria: "Canales", initial: "G", color: "#ef4444", conectado: false },
  { id: "bitrix", nombre: "Bitrix24", descripcion: "Sincronización bidireccional de contactos y negociaciones.", categoria: "CRM", initial: "B", color: "#0ea5e9", conectado: true, ultimaSync: "hace 1 h" },
  { id: "hubspot", nombre: "HubSpot", descripcion: "Exportá leads y etapas del pipeline a HubSpot CRM.", categoria: "CRM", initial: "H", color: "#f97316", conectado: false },
  { id: "gcal", nombre: "Google Calendar", descripcion: "Agendá llamadas y seguimientos directo en el calendario.", categoria: "Otros", initial: "C", color: "#6366f1", conectado: false },
  { id: "mercadopago", nombre: "Mercado Pago", descripcion: "Cobrá señas y reservas con links de pago automáticos.", categoria: "Pagos", initial: "MP", color: "#06b6d4", conectado: true, ultimaSync: "hace 30 min" },
  { id: "stripe", nombre: "Stripe", descripcion: "Procesá pagos internacionales en múltiples monedas.", categoria: "Pagos", initial: "S", color: "#8b5cf6", conectado: false },
  { id: "zapier", nombre: "Zapier", descripcion: "Conectá Nómada AI con +5.000 apps sin código.", categoria: "Otros", initial: "Z", color: "#f59e0b", conectado: false },
  { id: "webhooks", nombre: "Webhooks", descripcion: "Recibí eventos en tiempo real en tu propio endpoint.", categoria: "Otros", initial: "{}", color: "#64748b", conectado: true, ultimaSync: "hace 5 min" },
];

const CATEGORIAS: Integracion["categoria"][] = ["Canales", "CRM", "Pagos", "Otros"];

export default function IntegracionesPage() {
  const [integraciones, setIntegraciones] = useState(INTEGRACIONES);
  const [configuring, setConfiguring] = useState<Integracion | null>(null);
  const [autoSync, setAutoSync] = useState(true);

  function toggle(id: string) {
    setIntegraciones((prev) =>
      prev.map((i) =>
        i.id === id
          ? { ...i, conectado: !i.conectado, ultimaSync: !i.conectado ? "hace instantes" : undefined }
          : i,
      ),
    );
  }

  const activas = integraciones.filter((i) => i.conectado).length;
  const canales = integraciones.filter((i) => i.categoria === "Canales" && i.conectado).length;

  return (
    <div>
      <PageHeader
        title="Integraciones"
        description="Conectá Nómada AI con tus canales, CRM, pasarelas de pago y herramientas"
      >
        <Link href="/configuracion">
          <Button variant="outline" size="sm">
            <ArrowLeft className="h-4 w-4" /> Configuración
          </Button>
        </Link>
        <Button variant="outline" size="sm">
          <RefreshCw className="h-4 w-4" /> Sincronizar ahora
        </Button>
      </PageHeader>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <KpiCard label="Integraciones activas" value={activas} icon={Plug} tone="emerald" hint={`de ${integraciones.length} disponibles`} />
        <KpiCard label="Canales conectados" value={canales} icon={Activity} tone="indigo" hint="WhatsApp, IG, FB" />
        <KpiCard label="Mensajes sincronizados" value="12.4k" icon={Zap} tone="sky" hint="últimas 24 h" />
        <KpiCard label="Automatizaciones" value={9} icon={Settings2} tone="violet" hint="reglas activas" />
      </div>

      {CATEGORIAS.map((cat) => {
        const items = integraciones.filter((i) => i.categoria === cat);
        if (!items.length) return null;
        return (
          <div key={cat} className="mt-8">
            <div className="mb-3 flex items-center gap-2">
              <h2 className="text-sm font-semibold">{cat}</h2>
              <Badge variant="secondary">{items.length}</Badge>
            </div>
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
              {items.map((i) => (
                <div
                  key={i.id}
                  className="flex flex-col rounded-xl border border-border bg-card p-5 shadow-sm transition-shadow hover:shadow-md"
                >
                  <div className="flex items-start justify-between">
                    <div className="flex items-center gap-3">
                      <div
                        className="flex h-11 w-11 items-center justify-center rounded-xl text-sm font-bold text-white shadow-sm"
                        style={{ background: i.color }}
                      >
                        {i.initial}
                      </div>
                      <div>
                        <p className="font-semibold leading-tight">{i.nombre}</p>
                        {i.conectado ? (
                          <Badge variant="success" className="mt-1 gap-1">
                            <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" /> Conectado
                          </Badge>
                        ) : (
                          <Badge variant="slate" className="mt-1">
                            Desconectado
                          </Badge>
                        )}
                      </div>
                    </div>
                  </div>

                  <p className="mt-3 flex-1 text-sm leading-snug text-muted-foreground">
                    {i.descripcion}
                  </p>

                  {i.conectado && i.ultimaSync && (
                    <p className="mt-3 flex items-center gap-1.5 text-xs text-muted-foreground">
                      <RefreshCw className="h-3 w-3" /> Última sincronización {i.ultimaSync}
                    </p>
                  )}

                  <div className="mt-4 flex gap-2 border-t border-border pt-4">
                    {i.conectado ? (
                      <>
                        <Button variant="outline" size="sm" className="flex-1" onClick={() => setConfiguring(i)}>
                          <Settings2 className="h-4 w-4" /> Configurar
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          className="text-rose-600 dark:text-rose-400"
                          onClick={() => toggle(i.id)}
                        >
                          <Plug2 className="h-4 w-4" /> Desconectar
                        </Button>
                      </>
                    ) : (
                      <Button variant="gradient" size="sm" className="flex-1" onClick={() => toggle(i.id)}>
                        <Plug className="h-4 w-4" /> Conectar
                      </Button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        );
      })}

      {/* Configurar dialog */}
      <Dialog open={!!configuring} onClose={() => setConfiguring(null)} size="lg">
        {configuring && (
          <>
            <DialogHeader>
              <div className="flex items-center gap-3">
                <div
                  className="flex h-10 w-10 items-center justify-center rounded-xl text-sm font-bold text-white"
                  style={{ background: configuring.color }}
                >
                  {configuring.initial}
                </div>
                <div>
                  <DialogTitle>{configuring.nombre}</DialogTitle>
                  <p className="text-xs text-muted-foreground">{configuring.descripcion}</p>
                </div>
              </div>
            </DialogHeader>
            <DialogBody className="space-y-4">
              <div className="space-y-1.5">
                <Label>API Key</Label>
                <Input type="password" defaultValue="sk_live_••••••••••••••••4242" />
              </div>
              <div className="space-y-1.5">
                <Label>Access Token</Label>
                <Input type="password" defaultValue="EAAB••••••••••••••••" />
              </div>
              <div className="space-y-1.5">
                <Label>Webhook URL</Label>
                <div className="flex gap-2">
                  <Input readOnly defaultValue={`https://api.nomada.ai/webhooks/${configuring.id}`} className="font-mono text-xs" />
                  <Button variant="outline" size="icon">
                    <Copy className="h-4 w-4" />
                  </Button>
                </div>
              </div>
              <div className="flex items-center justify-between rounded-lg border border-border px-3 py-2.5">
                <div>
                  <p className="text-sm font-medium">Sincronización automática</p>
                  <p className="text-xs text-muted-foreground">Sincroniza cada 5 minutos</p>
                </div>
                <Switch checked={autoSync} onCheckedChange={setAutoSync} />
              </div>
              <div className="flex items-center gap-2 rounded-lg bg-emerald-500/10 px-3 py-2.5 text-sm text-emerald-700 dark:text-emerald-400">
                <Check className="h-4 w-4" /> Conexión verificada correctamente
                <a href="#" className="ml-auto inline-flex items-center gap-1 text-xs hover:underline">
                  Ver docs <ExternalLink className="h-3 w-3" />
                </a>
              </div>
            </DialogBody>
            <DialogFooter>
              <Button variant="ghost" onClick={() => setConfiguring(null)}>
                Cancelar
              </Button>
              <Button variant="gradient" onClick={() => setConfiguring(null)}>
                Guardar configuración
              </Button>
            </DialogFooter>
          </>
        )}
      </Dialog>
    </div>
  );
}
