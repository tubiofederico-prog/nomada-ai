"use client";

import * as React from "react";
import { Sparkles, Send, User, Lightbulb } from "lucide-react";
import Link from "next/link";
import { PageHeader } from "@/components/shared/page-header";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { BarSeries, DonutChart } from "@/components/shared/charts";
import {
  topDestinos,
  vendedores,
  leadsPorCanal,
  metrics,
  leads,
} from "@/lib/data";
import { formatCurrency, formatNumber } from "@/lib/utils";

const top = topDestinos(6);
const ranking = [...vendedores].sort((a, b) => b.conversion - a.conversion);
const canales = leadsPorCanal();
const ticketPromedio = Math.round(
  leads.filter((l) => l.estado === "Ganado").reduce((a, l) => a + l.presupuesto, 0) /
    Math.max(leads.filter((l) => l.estado === "Ganado").length, 1),
);

type RichAnswer = {
  text: string;
  chart?: React.ReactNode;
};

const SUGERENCIAS = [
  "¿Qué destino fue el más consultado?",
  "¿Qué vendedor convirtió más?",
  "¿Por qué se perdieron más oportunidades?",
  "¿Cuál es mi ticket promedio?",
  "¿Cuál es mi mejor canal de captación?",
];

function answerFor(q: string): RichAnswer {
  const n = q.toLowerCase();
  if (n.includes("destino")) {
    return {
      text: `El destino más consultado es ${top[0].nombre} (${top[0].pais}) con ${formatNumber(top[0].consultas)} consultas, seguido por ${top[1].nombre} y ${top[2].nombre}. La demanda del Caribe y Sudamérica concentra la mayor parte del interés.`,
      chart: (
        <BarSeries
          data={top.map((d) => ({ destino: d.nombre, consultas: d.consultas }))}
          xKey="destino"
          layout="vertical"
          bars={[{ key: "consultas", name: "Consultas", color: "var(--chart-1)" }]}
          height={220}
        />
      ),
    };
  }
  if (n.includes("vendedor") || n.includes("convir") || n.includes("convers")) {
    return {
      text: `${ranking[0].nombre} lidera el ranking con ${ranking[0].conversion}% de conversión y un tiempo de respuesta de ${ranking[0].tiempoRespuesta}. Le siguen ${ranking[1].nombre} (${ranking[1].conversion}%) y ${ranking[2].nombre} (${ranking[2].conversion}%).`,
      chart: (
        <BarSeries
          data={ranking.map((v) => ({ nombre: v.nombre.split(" ")[0], conversion: v.conversion }))}
          xKey="nombre"
          bars={[{ key: "conversion", name: "Conversión", color: "var(--chart-3)" }]}
          formatter={(v) => `${v}%`}
          height={220}
        />
      ),
    };
  }
  if (n.includes("perd") || n.includes("oportunidad") || n.includes("abandon")) {
    return {
      text: "Las principales causas de pérdida son: precio elevado (38%), fechas no disponibles (24%) y leads que estaban comparando opciones (21%). Activar la financiación en cuotas y un seguimiento automatizado a las 24 h podría recuperar parte de estas oportunidades.",
      chart: (
        <DonutChart
          data={[
            { name: "Precio elevado", value: 38 },
            { name: "Fechas no disp.", value: 24 },
            { name: "Comparando", value: 21 },
            { name: "Financiación", value: 17 },
          ]}
          formatter={(v) => `${v}%`}
        />
      ),
    };
  }
  if (n.includes("ticket") || n.includes("promedio")) {
    return {
      text: `Tu ticket promedio actual es de ${formatCurrency(ticketPromedio)} por venta cerrada. Sobre ${formatNumber(metrics.ventasMes)} ventas del mes, esto representa ${formatCurrency(metrics.ingresosMes)} de facturación. El segmento de alto presupuesto (>USD 8.000) tiene potencial de crecimiento.`,
    };
  }
  if (n.includes("canal")) {
    return {
      text: `WhatsApp es tu canal dominante con ${formatNumber(canales[0].cantidad)} leads, seguido por Instagram. La mensajería instantánea concentra la mayor parte de la captación, ideal para automatizar respuestas con IA.`,
      chart: (
        <DonutChart
          data={canales.map((c) => ({ name: c.canal, value: c.cantidad, color: c.color }))}
          formatter={(v) => `${v} leads`}
        />
      ),
    };
  }
  return {
    text: `Analicé tus datos y no encontré una respuesta exacta para esa consulta, pero acá hay un resumen: tenés ${formatNumber(metrics.leadsTotales)} leads totales, ${metrics.conversion}% de conversión y ${formatCurrency(metrics.ingresosMes)} facturados este mes. Probá con una de las preguntas sugeridas para un análisis más detallado.`,
  };
}

interface ChatMsg {
  id: number;
  role: "user" | "ai";
  text: string;
  chart?: React.ReactNode;
}

export default function ConsultasPage() {
  const [messages, setMessages] = React.useState<ChatMsg[]>([
    {
      id: 0,
      role: "ai",
      text: "¡Hola! Soy Nora, tu copiloto de analítica. Hacé una pregunta sobre tus leads, ventas, destinos o vendedores y te respondo con datos y gráficos al instante. Probá una de las sugerencias de abajo 👇",
    },
  ]);
  const [input, setInput] = React.useState("");
  const idRef = React.useRef(1);
  const endRef = React.useRef<HTMLDivElement>(null);

  React.useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  function ask(q: string) {
    const question = q.trim();
    if (!question) return;
    const a = answerFor(question);
    setMessages((prev) => [
      ...prev,
      { id: idRef.current++, role: "user", text: question },
      { id: idRef.current++, role: "ai", text: a.text, chart: a.chart },
    ]);
    setInput("");
  }

  return (
    <div className="flex flex-col" style={{ minHeight: "calc(100vh - 8rem)" }}>
      <PageHeader title="Consultas con IA" description="Copiloto de analítica · preguntá en lenguaje natural sobre tu negocio">
        <Link href="/bi/insights">
          <Button variant="outline" size="sm">
            <Lightbulb className="h-4 w-4" /> Ver Insights
          </Button>
        </Link>
      </PageHeader>

      <div className="flex flex-1 flex-col overflow-hidden rounded-xl border border-border bg-card shadow-sm">
        {/* Messages */}
        <div className="flex-1 space-y-5 overflow-y-auto p-5">
          {messages.map((m) => (
            <div key={m.id} className={m.role === "user" ? "flex justify-end" : "flex gap-3"}>
              {m.role === "ai" && (
                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br from-indigo-600 to-violet-600 text-white">
                  <Sparkles className="h-4 w-4" />
                </div>
              )}
              <div
                className={
                  m.role === "user"
                    ? "max-w-[75%] rounded-2xl rounded-tr-sm bg-primary px-4 py-2.5 text-sm text-primary-foreground"
                    : "max-w-[80%] space-y-3"
                }
              >
                {m.role === "ai" ? (
                  <>
                    <div className="rounded-2xl rounded-tl-sm border border-border bg-muted/40 px-4 py-2.5 text-sm">
                      {m.text}
                    </div>
                    {m.chart && (
                      <div className="rounded-xl border border-border bg-background p-4">{m.chart}</div>
                    )}
                  </>
                ) : (
                  m.text
                )}
              </div>
              {m.role === "user" && (
                <div className="ml-3 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-muted">
                  <User className="h-4 w-4 text-muted-foreground" />
                </div>
              )}
            </div>
          ))}
          <div ref={endRef} />
        </div>

        {/* Suggestions + input */}
        <div className="border-t border-border p-4">
          <div className="mb-3 flex flex-wrap gap-2">
            {SUGERENCIAS.map((s) => (
              <button
                key={s}
                onClick={() => ask(s)}
                className="rounded-full border border-border bg-background px-3 py-1.5 text-xs font-medium text-muted-foreground transition-colors hover:border-indigo-400 hover:text-foreground"
              >
                {s}
              </button>
            ))}
          </div>
          <form
            className="flex items-center gap-2"
            onSubmit={(e) => {
              e.preventDefault();
              ask(input);
            }}
          >
            <Input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Preguntá lo que quieras sobre tus datos…"
              className="flex-1"
            />
            <Button type="submit" variant="gradient" size="icon" disabled={!input.trim()}>
              <Send className="h-4 w-4" />
            </Button>
          </form>
          <p className="mt-2 flex items-center gap-1 text-[11px] text-muted-foreground">
            <Badge variant="purple" className="gap-1">
              <Sparkles className="h-3 w-3" /> Nora IA
            </Badge>
            Respuestas generadas sobre tu dataset · demo
          </p>
        </div>
      </div>
    </div>
  );
}
