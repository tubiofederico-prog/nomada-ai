"use client";

import Link from "next/link";
import {
  Sparkles,
  TrendingUp,
  TrendingDown,
  AlertTriangle,
  Lightbulb,
  Target,
  Clock,
  Trophy,
  ArrowRight,
  MessageSquareText,
  type LucideIcon,
} from "lucide-react";
import { PageHeader, SectionCard } from "@/components/shared/page-header";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { topDestinos, destinos, vendedores } from "@/lib/data";
import { cn } from "@/lib/utils";

const top = topDestinos(4);
const mejorVendedor = [...vendedores].sort((a, b) => b.conversion - a.conversion)[0];
const tendenciaUp = [...destinos].sort((a, b) => b.tendencia - a.tendencia).slice(0, 3);
const tendenciaDown = [...destinos].sort((a, b) => a.tendencia - b.tendencia).slice(0, 3);

const OBJECIONES = [
  { label: "Precio elevado", pct: 38 },
  { label: "Fechas no disponibles", pct: 24 },
  { label: "Comparando opciones", pct: 21 },
  { label: "Falta de financiación", pct: 17 },
];

const ABANDONO = [
  { label: "Sin respuesta tras cotización", pct: 41 },
  { label: "Demora en seguimiento", pct: 28 },
  { label: "Eligió competencia", pct: 19 },
  { label: "Pospuso el viaje", pct: 12 },
];

type Category = "Oportunidad" | "Alerta" | "Tendencia" | "Recomendación";
const catVariant: Record<Category, string> = {
  Oportunidad: "success",
  Alerta: "danger",
  Tendencia: "info",
  Recomendación: "purple",
};

export default function InsightsPage() {
  return (
    <div>
      <PageHeader
        title="Insights IA"
        description="Hallazgos accionables generados automáticamente sobre tu operación comercial"
      >
        <Badge variant="purple" className="gap-1">
          <Sparkles className="h-3 w-3" /> Generado por Nora IA
        </Badge>
        <Link href="/bi/consultas">
          <Button variant="gradient" size="sm">
            <MessageSquareText className="h-4 w-4" /> Consultar IA
          </Button>
        </Link>
      </PageHeader>

      <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
        {/* Objeciones */}
        <InsightCard
          icon={AlertTriangle}
          category="Alerta"
          tone="text-rose-500 bg-rose-500/12"
          headline="El precio es la objeción #1 en pérdidas"
          detail="El 38% de los leads perdidos mencionaron precio. Considerá activar la campaña de financiación en 12 cuotas para este segmento."
        >
          <DistList items={OBJECIONES} barClass="bg-rose-500" />
        </InsightCard>

        {/* Destinos más buscados */}
        <InsightCard
          icon={Target}
          category="Oportunidad"
          tone="text-emerald-500 bg-emerald-500/12"
          headline={`${top[0].nombre} concentra la mayor demanda`}
          detail={`${top[0].nombre} lidera con ${top[0].consultas} consultas. Reforzá stock e inventario de paquetes para capitalizar el interés.`}
        >
          <div className="space-y-2">
            {top.map((d) => (
              <div key={d.id} className="flex items-center gap-2 text-sm">
                <span className="text-base">{d.emoji}</span>
                <span className="flex-1 truncate">{d.nombre}</span>
                <span className="font-medium">{d.consultas}</span>
              </div>
            ))}
          </div>
        </InsightCard>

        {/* Motivos de abandono */}
        <InsightCard
          icon={TrendingDown}
          category="Alerta"
          tone="text-amber-500 bg-amber-500/12"
          headline="41% abandona tras recibir la cotización"
          detail="La falta de seguimiento oportuno es la principal causa de abandono. Automatizá un recordatorio a las 24 h con IA."
        >
          <DistList items={ABANDONO} barClass="bg-amber-500" />
        </InsightCard>

        {/* Tendencias rising */}
        <InsightCard
          icon={TrendingUp}
          category="Tendencia"
          tone="text-sky-500 bg-sky-500/12"
          headline="Destinos en alza este trimestre"
          detail="Tres destinos muestran crecimiento sostenido de consultas. Buen momento para destacarlos en campañas y vidriera."
        >
          <div className="space-y-2">
            {tendenciaUp.map((d) => (
              <div key={d.id} className="flex items-center gap-2 text-sm">
                <span className="text-base">{d.emoji}</span>
                <span className="flex-1 truncate">{d.nombre}</span>
                <Badge variant="success">+{d.tendencia}%</Badge>
              </div>
            ))}
          </div>
        </InsightCard>

        {/* Tendencias falling */}
        <InsightCard
          icon={TrendingDown}
          category="Tendencia"
          tone="text-rose-500 bg-rose-500/12"
          headline="Destinos en baja a revisar"
          detail="El interés cayó en estos destinos. Evaluá ajustes de precio o promociones para reactivar la demanda."
        >
          <div className="space-y-2">
            {tendenciaDown.map((d) => (
              <div key={d.id} className="flex items-center gap-2 text-sm">
                <span className="text-base">{d.emoji}</span>
                <span className="flex-1 truncate">{d.nombre}</span>
                <Badge variant={d.tendencia < 0 ? "danger" : "warning"}>
                  {d.tendencia >= 0 ? "+" : ""}
                  {d.tendencia}%
                </Badge>
              </div>
            ))}
          </div>
        </InsightCard>

        {/* Best time to contact */}
        <InsightCard
          icon={Clock}
          category="Recomendación"
          tone="text-violet-500 bg-violet-500/12"
          headline="Mejor horario de contacto: 18–21 h"
          detail="Las respuestas son 2.3× más probables entre las 18 y 21 h, los días miércoles y jueves. Reprogramá los envíos a esa franja."
        >
          <div className="grid grid-cols-4 gap-1.5">
            {[12, 24, 31, 48, 55, 72, 88, 64].map((v, i) => (
              <div key={i} className="flex flex-col items-center gap-1">
                <div className="flex h-16 w-full items-end rounded bg-muted/40">
                  <div className="w-full rounded bg-violet-500" style={{ height: `${v}%` }} />
                </div>
                <span className="text-[10px] text-muted-foreground">{9 + i * 2}h</span>
              </div>
            ))}
          </div>
        </InsightCard>

        {/* Mejor conversión vendedor */}
        <InsightCard
          icon={Trophy}
          category="Oportunidad"
          tone="text-amber-500 bg-amber-500/12"
          headline={`${mejorVendedor.nombre} lidera en conversión`}
          detail={`Con ${mejorVendedor.conversion}% de conversión y tiempo de respuesta de ${mejorVendedor.tiempoRespuesta}. Replicá su playbook con el resto del equipo.`}
        >
          <div className="rounded-lg bg-muted/40 p-3">
            <div className="flex items-center justify-between text-sm">
              <span className="text-muted-foreground">Conversión</span>
              <span className="font-semibold text-emerald-600 dark:text-emerald-400">{mejorVendedor.conversion}%</span>
            </div>
            <Progress className="mt-2" value={mejorVendedor.conversion * 2.5} indicatorClassName="bg-amber-500" />
            <p className="mt-2 text-xs text-muted-foreground">{mejorVendedor.ventasMes} ventas · ⭐ {mejorVendedor.rating}</p>
          </div>
        </InsightCard>

        {/* Recomendación general */}
        <InsightCard
          icon={Lightbulb}
          category="Recomendación"
          tone="text-indigo-500 bg-indigo-500/12"
          headline="Activá remarketing para leads dormidos"
          detail="Detectamos un segmento de leads sin actividad reciente con alto score. Una campaña de reactivación podría recuperar hasta un 12% de ingresos."
        >
          <div className="flex items-center gap-3 rounded-lg bg-muted/40 p-3">
            <div className="text-2xl font-bold text-indigo-600 dark:text-indigo-400">+12%</div>
            <p className="text-xs text-muted-foreground">ingresos potenciales recuperables vía remarketing automatizado</p>
          </div>
        </InsightCard>
      </div>
    </div>
  );
}

function InsightCard({
  icon: Icon,
  category,
  tone,
  headline,
  detail,
  children,
}: {
  icon: LucideIcon;
  category: Category;
  tone: string;
  headline: string;
  detail: string;
  children: React.ReactNode;
}) {
  return (
    <div className="flex flex-col rounded-xl border border-border bg-card p-5 shadow-sm transition-all hover:shadow-md">
      <div className="flex items-start justify-between">
        <div className={cn("flex h-10 w-10 items-center justify-center rounded-xl", tone)}>
          <Icon className="h-5 w-5" />
        </div>
        <Badge variant={catVariant[category] as never}>{category}</Badge>
      </div>
      <h3 className="mt-3 font-semibold leading-snug">{headline}</h3>
      <p className="mt-1.5 text-sm text-muted-foreground">{detail}</p>
      <div className="mt-4">{children}</div>
      <Link href="/bi/consultas" className="mt-4 flex items-center gap-1 text-sm font-medium text-indigo-600 hover:underline dark:text-indigo-400">
        Profundizar <ArrowRight className="h-3.5 w-3.5" />
      </Link>
    </div>
  );
}

function DistList({ items, barClass }: { items: { label: string; pct: number }[]; barClass: string }) {
  return (
    <div className="space-y-2">
      {items.map((it) => (
        <div key={it.label}>
          <div className="mb-1 flex items-center justify-between text-sm">
            <span className="text-muted-foreground">{it.label}</span>
            <span className="font-medium">{it.pct}%</span>
          </div>
          <Progress value={it.pct} indicatorClassName={barClass} />
        </div>
      ))}
    </div>
  );
}
