"use client";

import * as React from "react";
import {
  FileText,
  Download,
  FileSpreadsheet,
  FileDown,
  Users,
  MapPin,
  MessageSquare,
  Trophy,
  CheckCircle2,
} from "lucide-react";
import { PageHeader, SectionCard } from "@/components/shared/page-header";
import { Button } from "@/components/ui/button";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { BarSeries, DonutChart } from "@/components/shared/charts";
import {
  Table,
  TableHeader,
  TableBody,
  TableRow,
  TableHead,
  TableCell,
} from "@/components/ui/table";
import { Dialog, DialogHeader, DialogTitle, DialogBody, DialogFooter } from "@/components/ui/dialog";
import { StatusBadge, ChannelBadge } from "@/components/shared/status-badge";
import { Avatar } from "@/components/ui/avatar";
import { Progress } from "@/components/ui/progress";
import {
  leadsPorEstado,
  leadsPorCanal,
  topDestinos,
  vendedores,
  conversaciones,
  metrics,
  CHANNELS,
  channelColor,
} from "@/lib/data";
import { formatCurrency, formatNumber } from "@/lib/utils";

const porEstado = leadsPorEstado();
const porCanal = leadsPorCanal();
const top = topDestinos(8);
const ranking = [...vendedores].sort((a, b) => b.ingresosMes - a.ingresosMes);
const totalLeads = porEstado.reduce((a, e) => a + e.cantidad, 0);

const convPorEstado = ["Abierta", "Pendiente", "Resuelta", "Derivada"].map((e) => ({
  estado: e,
  cantidad: conversaciones.filter((c) => c.estado === e).length,
}));
const convPorCanal = CHANNELS.map((c) => ({
  canal: c,
  cantidad: conversaciones.filter((conv) => conv.canal === c).length,
  color: channelColor[c],
}));

export default function ReportesPage() {
  const [exportDialog, setExportDialog] = React.useState<string | null>(null);

  return (
    <div>
      <PageHeader
        title="Reportes"
        description="Análisis detallado por categoría con exportación a Excel, CSV y PDF"
      >
        <Button variant="outline" size="sm" onClick={() => setExportDialog("Reporte completo")}>
          <FileText className="h-4 w-4" /> Generar reporte
        </Button>
        <Button variant="gradient" size="sm" onClick={() => setExportDialog("Exportación general")}>
          <Download className="h-4 w-4" /> Exportar
        </Button>
      </PageHeader>

      <Tabs defaultValue="leads">
        <TabsList>
          <TabsTrigger value="leads">
            <Users /> Leads
          </TabsTrigger>
          <TabsTrigger value="conversaciones">
            <MessageSquare /> Conversaciones
          </TabsTrigger>
          <TabsTrigger value="vendedores">
            <Trophy /> Vendedores
          </TabsTrigger>
          <TabsTrigger value="destinos">
            <MapPin /> Destinos
          </TabsTrigger>
        </TabsList>

        {/* LEADS */}
        <TabsContent value="leads">
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-5">
            <SectionCard
              title="Leads por estado"
              description="Distribución en el pipeline"
              className="lg:col-span-3"
              action={<ExportGroup onExport={() => setExportDialog("Reporte de Leads")} />}
            >
              <BarSeries
                data={porEstado}
                xKey="estado"
                bars={[{ key: "cantidad", name: "Leads", color: "var(--chart-1)" }]}
                height={300}
              />
            </SectionCard>
            <SectionCard title="Resumen" description="Por estado" className="lg:col-span-2">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Estado</TableHead>
                    <TableHead className="text-right">Cantidad</TableHead>
                    <TableHead className="text-right">%</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {porEstado.map((e) => (
                    <TableRow key={e.estado}>
                      <TableCell>
                        <StatusBadge status={e.estado} />
                      </TableCell>
                      <TableCell className="text-right font-medium">{formatNumber(e.cantidad)}</TableCell>
                      <TableCell className="text-right text-muted-foreground">
                        {((e.cantidad / totalLeads) * 100).toFixed(1)}%
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </SectionCard>
          </div>
        </TabsContent>

        {/* CONVERSACIONES */}
        <TabsContent value="conversaciones">
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            <SectionCard
              title="Conversaciones por canal"
              description="Volumen por origen"
              action={<ExportGroup onExport={() => setExportDialog("Reporte de Conversaciones")} />}
            >
              <DonutChart
                data={convPorCanal.map((c) => ({ name: c.canal, value: c.cantidad, color: c.color }))}
                formatter={(v) => `${v} conv.`}
              />
            </SectionCard>
            <SectionCard title="Conversaciones por estado" description="Estado de atención">
              <BarSeries
                data={convPorEstado}
                xKey="estado"
                bars={[{ key: "cantidad", name: "Conversaciones", color: "var(--chart-2)" }]}
                height={260}
              />
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Estado</TableHead>
                    <TableHead className="text-right">Cantidad</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {convPorEstado.map((c) => (
                    <TableRow key={c.estado}>
                      <TableCell>{c.estado}</TableCell>
                      <TableCell className="text-right font-medium">{c.cantidad}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </SectionCard>
          </div>
        </TabsContent>

        {/* VENDEDORES */}
        <TabsContent value="vendedores">
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-5">
            <SectionCard
              title="Ranking de vendedores"
              description="Conversión e ingresos del mes"
              className="lg:col-span-3"
              action={<ExportGroup onExport={() => setExportDialog("Reporte de Vendedores")} />}
            >
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>#</TableHead>
                    <TableHead>Asesor</TableHead>
                    <TableHead className="text-right">Leads</TableHead>
                    <TableHead className="text-right">Conv.</TableHead>
                    <TableHead className="text-right">Ventas</TableHead>
                    <TableHead className="text-right">Ingresos</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {ranking.map((v, i) => (
                    <TableRow key={v.id}>
                      <TableCell className="font-semibold text-muted-foreground">{i + 1}</TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          <Avatar name={v.nombre} color={v.avatarColor} className="h-7 w-7 text-[11px]" />
                          <div className="min-w-0">
                            <p className="truncate text-sm font-medium">{v.nombre}</p>
                            <p className="text-xs text-muted-foreground">{v.rol}</p>
                          </div>
                        </div>
                      </TableCell>
                      <TableCell className="text-right">{v.leadsAsignados}</TableCell>
                      <TableCell className="text-right">
                        <Badge variant={v.conversion >= 30 ? "success" : "warning"}>{v.conversion}%</Badge>
                      </TableCell>
                      <TableCell className="text-right">{v.ventasMes}</TableCell>
                      <TableCell className="text-right font-medium">{formatCurrency(v.ingresosMes)}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </SectionCard>
            <SectionCard title="Conversión comparada" description="Por asesor" className="lg:col-span-2">
              <BarSeries
                data={ranking.map((v) => ({ nombre: v.nombre.split(" ")[0], conversion: v.conversion }))}
                xKey="nombre"
                layout="vertical"
                bars={[{ key: "conversion", name: "Conversión", color: "var(--chart-3)" }]}
                formatter={(v) => `${v}%`}
                height={260}
              />
            </SectionCard>
          </div>
        </TabsContent>

        {/* DESTINOS */}
        <TabsContent value="destinos">
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-5">
            <SectionCard
              title="Top destinos"
              description="Consultas, conversión y ticket"
              className="lg:col-span-3"
              action={<ExportGroup onExport={() => setExportDialog("Reporte de Destinos")} />}
            >
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Destino</TableHead>
                    <TableHead className="text-right">Consultas</TableHead>
                    <TableHead className="text-right">Conv.</TableHead>
                    <TableHead className="text-right">Desde</TableHead>
                    <TableHead className="text-right">Tend.</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {top.map((d) => (
                    <TableRow key={d.id}>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          <span className="text-base">{d.emoji}</span>
                          <div className="min-w-0">
                            <p className="truncate text-sm font-medium">{d.nombre}</p>
                            <p className="text-xs text-muted-foreground">{d.pais}</p>
                          </div>
                        </div>
                      </TableCell>
                      <TableCell className="text-right font-medium">{formatNumber(d.consultas)}</TableCell>
                      <TableCell className="text-right">{d.conversion}%</TableCell>
                      <TableCell className="text-right">{formatCurrency(d.precioDesde)}</TableCell>
                      <TableCell className="text-right">
                        <span className={d.tendencia >= 0 ? "text-emerald-600 dark:text-emerald-400" : "text-rose-600 dark:text-rose-400"}>
                          {d.tendencia >= 0 ? "+" : ""}
                          {d.tendencia}%
                        </span>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </SectionCard>
            <SectionCard title="Share de consultas" description="Top destinos" className="lg:col-span-2">
              <DonutChart
                data={top.map((d) => ({ name: d.nombre, value: d.consultas }))}
                formatter={(v) => `${v} consultas`}
              />
            </SectionCard>
          </div>
        </TabsContent>
      </Tabs>

      <ExportDialog
        open={!!exportDialog}
        name={exportDialog ?? ""}
        onClose={() => setExportDialog(null)}
      />
    </div>
  );
}

function ExportGroup({ onExport }: { onExport: () => void }) {
  return (
    <div className="flex gap-1.5">
      <Button variant="outline" size="sm" onClick={onExport}>
        <FileSpreadsheet className="h-3.5 w-3.5" /> Excel
      </Button>
      <Button variant="outline" size="sm" onClick={onExport}>
        <FileDown className="h-3.5 w-3.5" /> CSV
      </Button>
      <Button variant="outline" size="sm" onClick={onExport}>
        <FileText className="h-3.5 w-3.5" /> PDF
      </Button>
    </div>
  );
}

function ExportDialog({ open, name, onClose }: { open: boolean; name: string; onClose: () => void }) {
  const [progress, setProgress] = React.useState(0);
  const [done, setDone] = React.useState(false);

  React.useEffect(() => {
    if (!open) {
      setProgress(0);
      setDone(false);
      return;
    }
    setProgress(0);
    setDone(false);
    const t = setInterval(() => {
      setProgress((p) => {
        if (p >= 100) {
          clearInterval(t);
          setDone(true);
          return 100;
        }
        return p + 10;
      });
    }, 120);
    return () => clearInterval(t);
  }, [open]);

  return (
    <Dialog open={open} onClose={onClose}>
      <DialogHeader>
        <DialogTitle>Exportar · {name}</DialogTitle>
      </DialogHeader>
      <DialogBody>
        {done ? (
          <div className="flex flex-col items-center gap-3 py-4 text-center">
            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-emerald-500/12">
              <CheckCircle2 className="h-6 w-6 text-emerald-500" />
            </div>
            <div>
              <p className="font-medium">Reporte generado</p>
              <p className="text-sm text-muted-foreground">{name.toLowerCase()}.xlsx · 2.4 MB · listo para descargar</p>
            </div>
          </div>
        ) : (
          <div className="space-y-3 py-2">
            <p className="text-sm text-muted-foreground">Generando reporte… consolidando datos y aplicando formato.</p>
            <Progress value={progress} indicatorClassName="bg-chart-1" />
            <p className="text-right text-xs text-muted-foreground">{progress}%</p>
          </div>
        )}
      </DialogBody>
      <DialogFooter>
        <Button variant="outline" size="sm" onClick={onClose}>
          Cerrar
        </Button>
        <Button variant="gradient" size="sm" disabled={!done} onClick={onClose}>
          <Download className="h-4 w-4" /> Descargar
        </Button>
      </DialogFooter>
    </Dialog>
  );
}
