"use client";

import * as React from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import {
  ArrowLeft,
  Megaphone,
  Send,
  MailOpen,
  MousePointerClick,
  MessageSquare,
  Target,
  DollarSign,
  Pencil,
  Pause,
  Play,
  Copy,
  Users,
  Smartphone,
} from "lucide-react";
import { PageHeader, SectionCard } from "@/components/shared/page-header";
import { KpiCard } from "@/components/shared/kpi-card";
import { LineSeries } from "@/components/shared/charts";
import { EmptyState } from "@/components/shared/empty-state";
import { ChannelBadge } from "@/components/shared/status-badge";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Avatar } from "@/components/ui/avatar";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { getCampania, leads, channelColor, type Campania } from "@/lib/data";
import { formatNumber, formatCurrency, formatDate } from "@/lib/utils";

const ESTADO_VARIANT: Record<Campania["estado"], string> = {
  Activa: "success",
  Programada: "info",
  Finalizada: "slate",
  Pausada: "warning",
  Borrador: "secondary",
};

// Serie diaria mock determinística derivada del id de la campaña
function dailySerie(c: Campania) {
  const seed = c.enviados;
  const dias = ["L", "M", "X", "J", "V", "S", "D"];
  return dias.map((dia, i) => {
    const f = 0.6 + ((Math.sin(seed + i * 1.7) + 1) / 2) * 0.8;
    const enviados = Math.round((c.enviados / 7) * f);
    const abiertos = Math.round((c.abiertos / 7) * f);
    const clicks = Math.round((c.clicks / 7) * f);
    return { dia, enviados, abiertos, clicks };
  });
}

const MENSAJES: Record<Campania["canal"], string> = {
  WhatsApp:
    "¡Hola {nombre}! 👋 Tenemos una promo imperdible para {destino} con cuotas sin interés. ¿Querés que te arme una cotización personalizada? ✈️",
  Instagram:
    "Hola {nombre} 🌴 Vimos que te interesó {destino}. Tenemos cupos limitados con beneficios exclusivos. ¡Escribinos para reservar!",
  Facebook:
    "{nombre}, tu viaje a {destino} te espera. Aprovechá nuestra oferta especial antes de que se agote. Mensaje directo para más info.",
  Web: "Hola {nombre}, completá tu reserva a {destino}. Tu cotización sigue activa por 48 hs. Hacé clic para retomarla.",
  Referido:
    "¡Hola {nombre}! Gracias por tu confianza. Te dejamos una propuesta para {destino} con un beneficio especial por ser cliente referido.",
};

export default function CampaniaDetallePage() {
  const params = useParams<{ id: string }>();
  const campania = getCampania(params.id);

  if (!campania) {
    return (
      <div>
        <PageHeader title="Campaña" description="Detalle de campaña de remarketing">
          <Link href="/remarketing">
            <Button variant="outline" size="sm">
              <ArrowLeft className="h-4 w-4" /> Volver
            </Button>
          </Link>
        </PageHeader>
        <EmptyState
          icon={Megaphone}
          title="Campaña no encontrada"
          description="La campaña que buscás no existe o fue eliminada."
          action={
            <Link href="/remarketing">
              <Button variant="gradient" size="sm">Ver todas las campañas</Button>
            </Link>
          }
        />
      </div>
    );
  }

  const c = campania;
  const activa = c.estado === "Activa";
  const apertura = c.enviados ? (c.abiertos / c.enviados) * 100 : 0;
  const ctr = c.abiertos ? (c.clicks / c.abiertos) * 100 : 0;
  const convRate = c.enviados ? (c.conversiones / c.enviados) * 100 : 0;
  const serie = dailySerie(c);

  const funnel = [
    { etapa: "Enviados", valor: c.enviados, color: "bg-chart-1" },
    { etapa: "Abiertos", valor: c.abiertos, color: "bg-chart-2" },
    { etapa: "Clicks", valor: c.clicks, color: "bg-chart-3" },
    { etapa: "Respuestas", valor: c.respuestas, color: "bg-chart-4" },
    { etapa: "Conversiones", valor: c.conversiones, color: "bg-emerald-500" },
  ];

  // Muestra de destinatarios: leads del mismo canal
  const destinatarios = leads.filter((l) => l.canal === c.canal).slice(0, 6);

  return (
    <div>
      <PageHeader title={c.nombre} description={`Campaña de remarketing · iniciada el ${formatDate(c.inicio)}`}>
        <Link href="/remarketing">
          <Button variant="outline" size="sm">
            <ArrowLeft className="h-4 w-4" /> Volver
          </Button>
        </Link>
        <Button variant="outline" size="sm">
          <Pencil className="h-4 w-4" /> Editar
        </Button>
        <Button variant="outline" size="sm">
          {activa ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
          {activa ? "Pausar" : "Activar"}
        </Button>
        <Link href="/remarketing/nueva">
          <Button variant="gradient" size="sm">
            <Copy className="h-4 w-4" /> Duplicar
          </Button>
        </Link>
      </PageHeader>

      {/* Cabecera */}
      <div className="mb-6 flex flex-wrap items-center gap-3 rounded-xl border border-border bg-card p-4 shadow-sm">
        <div
          className="flex h-12 w-12 items-center justify-center rounded-xl text-white"
          style={{ background: channelColor[c.canal] }}
        >
          <Megaphone className="h-6 w-6" />
        </div>
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="text-lg font-semibold">{c.nombre}</h2>
            <Badge variant={ESTADO_VARIANT[c.estado] as never}>{c.estado}</Badge>
            <ChannelBadge channel={c.canal} />
          </div>
          <p className="mt-0.5 text-sm text-muted-foreground">Segmento: {c.segmento}</p>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
        <KpiCard label="Enviados" value={formatNumber(c.enviados)} icon={Send} tone="indigo" hint="total alcanzado" />
        <KpiCard label="Abiertos" value={formatNumber(c.abiertos)} delta={+apertura.toFixed(1)} icon={MailOpen} tone="sky" hint={`${apertura.toFixed(1)}% apertura`} />
        <KpiCard label="Clicks" value={formatNumber(c.clicks)} delta={+ctr.toFixed(1)} icon={MousePointerClick} tone="amber" hint={`${ctr.toFixed(1)}% CTR`} />
        <KpiCard label="Respuestas" value={formatNumber(c.respuestas)} icon={MessageSquare} tone="violet" hint="interacciones" />
        <KpiCard label="Conversiones" value={formatNumber(c.conversiones)} delta={+convRate.toFixed(1)} icon={Target} tone="emerald" hint={`${convRate.toFixed(2)}% conversión`} />
        <KpiCard label="Presupuesto" value={formatCurrency(c.presupuesto)} icon={DollarSign} tone="rose" hint="asignado" />
      </div>

      <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-3">
        <SectionCard title="Embudo de la campaña" description="Recorrido desde el envío a la conversión">
          <div className="space-y-4">
            {funnel.map((f) => {
              const pct = c.enviados ? (f.valor / c.enviados) * 100 : 0;
              return (
                <div key={f.etapa}>
                  <div className="mb-1 flex items-center justify-between text-sm">
                    <span className="font-medium">{f.etapa}</span>
                    <span className="text-muted-foreground tabular-nums">
                      {formatNumber(f.valor)} · {pct.toFixed(1)}%
                    </span>
                  </div>
                  <Progress value={pct} indicatorClassName={f.color} />
                </div>
              );
            })}
          </div>
        </SectionCard>

        <SectionCard
          title="Rendimiento diario"
          description="Envíos, aperturas y clicks por día"
          className="lg:col-span-2"
        >
          <LineSeries
            data={serie}
            xKey="dia"
            lines={[
              { key: "enviados", name: "Enviados", color: "var(--chart-1)" },
              { key: "abiertos", name: "Abiertos", color: "var(--chart-2)" },
              { key: "clicks", name: "Clicks", color: "var(--chart-3)" },
            ]}
          />
        </SectionCard>
      </div>

      <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-3">
        <SectionCard title="Segmento" description="Audiencia objetivo de la campaña">
          <div className="space-y-3 text-sm">
            <div className="flex items-center justify-between">
              <span className="text-muted-foreground">Nombre del segmento</span>
              <span className="font-medium">{c.segmento}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-muted-foreground">Canal</span>
              <ChannelBadge channel={c.canal} />
            </div>
            <div className="flex items-center justify-between">
              <span className="text-muted-foreground">Contactos alcanzados</span>
              <span className="font-medium tabular-nums">{formatNumber(c.enviados)}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-muted-foreground">Inicio</span>
              <span className="font-medium">{formatDate(c.inicio, true)}</span>
            </div>
            <Link href="/remarketing/segmentacion" className="mt-2 block">
              <Button variant="outline" size="sm" className="w-full">
                <Users className="h-4 w-4" /> Ver segmentación
              </Button>
            </Link>
          </div>
        </SectionCard>

        <SectionCard title="Vista previa del mensaje" description={`Plantilla enviada por ${c.canal}`}>
          <div className="rounded-xl bg-muted/40 p-4">
            <div className="mb-2 flex items-center gap-2 text-xs text-muted-foreground">
              <Smartphone className="h-3.5 w-3.5" /> {c.canal} · Nómada AI
            </div>
            <div
              className="max-w-[85%] rounded-2xl rounded-tl-sm px-3.5 py-2.5 text-sm text-white shadow-sm"
              style={{ background: channelColor[c.canal] }}
            >
              {MENSAJES[c.canal]}
            </div>
            <p className="mt-3 text-[11px] text-muted-foreground">
              Las variables {"{nombre}"} y {"{destino}"} se reemplazan por los datos de cada destinatario.
            </p>
          </div>
        </SectionCard>

        <SectionCard
          title="Destinatarios"
          description="Muestra de contactos incluidos"
          action={
            <Link href="/leads">
              <Button variant="ghost" size="sm">Ver todos</Button>
            </Link>
          }
        >
          <div className="overflow-hidden rounded-lg border border-border">
            <Table>
              <TableHeader>
                <TableRow className="hover:bg-transparent">
                  <TableHead>Lead</TableHead>
                  <TableHead className="text-right">Score</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {destinatarios.map((l) => (
                  <TableRow key={l.id}>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <Avatar name={l.nombre} className="h-7 w-7 text-[10px]" />
                        <div className="min-w-0">
                          <p className="truncate text-sm font-medium">{l.nombre}</p>
                          <p className="truncate text-xs text-muted-foreground">{l.destino}</p>
                        </div>
                      </div>
                    </TableCell>
                    <TableCell className="text-right">
                      <Badge variant={l.score >= 70 ? "success" : l.score >= 40 ? "warning" : "slate"}>
                        {l.score}
                      </Badge>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </SectionCard>
      </div>
    </div>
  );
}
