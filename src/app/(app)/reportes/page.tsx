"use client";

import * as React from "react";
import {
  FileSpreadsheet,
  FileDown,
  FileText,
  Download,
  CalendarClock,
  Plus,
  Mail,
  Clock,
  CheckCircle2,
  Users,
  ShoppingBag,
  MessageSquare,
  Trophy,
  MapPin,
  Megaphone,
  type LucideIcon,
} from "lucide-react";
import { PageHeader, SectionCard } from "@/components/shared/page-header";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Progress } from "@/components/ui/progress";
import { Select } from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import {
  Table,
  TableHeader,
  TableBody,
  TableRow,
  TableHead,
  TableCell,
} from "@/components/ui/table";
import { Dialog, DialogHeader, DialogTitle, DialogBody, DialogFooter } from "@/components/ui/dialog";
import { formatDate } from "@/lib/utils";

interface ReportDef {
  id: string;
  nombre: string;
  descripcion: string;
  icon: LucideIcon;
  tono: string;
  tamano: string;
  ultima: string;
}

const REPORTES: ReportDef[] = [
  { id: "leads", nombre: "Leads", descripcion: "Pipeline completo, estado, canal y score", icon: Users, tono: "text-indigo-500 bg-indigo-500/12", tamano: "3.2 MB", ultima: "2026-06-16" },
  { id: "ventas", nombre: "Ventas", descripcion: "Ventas cerradas, ingresos y ticket promedio", icon: ShoppingBag, tono: "text-emerald-500 bg-emerald-500/12", tamano: "1.8 MB", ultima: "2026-06-15" },
  { id: "conversaciones", nombre: "Conversaciones", descripcion: "Volumen, estado e intención por canal", icon: MessageSquare, tono: "text-sky-500 bg-sky-500/12", tamano: "5.6 MB", ultima: "2026-06-16" },
  { id: "vendedores", nombre: "Vendedores", descripcion: "Ranking, conversión y productividad", icon: Trophy, tono: "text-amber-500 bg-amber-500/12", tamano: "0.9 MB", ultima: "2026-06-14" },
  { id: "destinos", nombre: "Destinos", descripcion: "Consultas, conversión y tendencias", icon: MapPin, tono: "text-rose-500 bg-rose-500/12", tamano: "1.1 MB", ultima: "2026-06-13" },
  { id: "campanias", nombre: "Campañas", descripcion: "Performance de campañas y ROI", icon: Megaphone, tono: "text-violet-500 bg-violet-500/12", tamano: "2.4 MB", ultima: "2026-06-12" },
];

interface Programado {
  id: string;
  reporte: string;
  frecuencia: "Diario" | "Semanal" | "Mensual";
  formato: string;
  destinatarios: string[];
  proxima: string;
  activo: boolean;
}

const PROGRAMADOS_INIT: Programado[] = [
  { id: "s1", reporte: "Ventas", frecuencia: "Diario", formato: "PDF", destinatarios: ["direccion@bestway.com", "ventas@bestway.com"], proxima: "2026-06-17", activo: true },
  { id: "s2", reporte: "Leads", frecuencia: "Semanal", formato: "Excel", destinatarios: ["marketing@bestway.com"], proxima: "2026-06-22", activo: true },
  { id: "s3", reporte: "Vendedores", frecuencia: "Mensual", formato: "PDF", destinatarios: ["rrhh@bestway.com", "direccion@bestway.com"], proxima: "2026-07-01", activo: true },
  { id: "s4", reporte: "Conversaciones", frecuencia: "Semanal", formato: "CSV", destinatarios: ["operaciones@bestway.com"], proxima: "2026-06-21", activo: false },
];

const freqVariant: Record<string, string> = { Diario: "success", Semanal: "info", Mensual: "purple" };

export default function ReportesExportPage() {
  const [exportTarget, setExportTarget] = React.useState<ReportDef | null>(null);
  const [exportFmt, setExportFmt] = React.useState("Excel");
  const [programados, setProgramados] = React.useState(PROGRAMADOS_INIT);
  const [nuevoOpen, setNuevoOpen] = React.useState(false);

  function toggleProgramado(id: string) {
    setProgramados((prev) => prev.map((p) => (p.id === id ? { ...p, activo: !p.activo } : p)));
  }

  return (
    <div>
      <PageHeader title="Reportes y exportaciones" description="Descargá reportes bajo demanda o programá envíos recurrentes automáticos">
        <Button variant="gradient" size="sm" onClick={() => setNuevoOpen(true)}>
          <Plus className="h-4 w-4" /> Programar reporte
        </Button>
      </PageHeader>

      <Tabs defaultValue="export">
        <TabsList>
          <TabsTrigger value="export">
            <Download /> Exportaciones
          </TabsTrigger>
          <TabsTrigger value="schedule">
            <CalendarClock /> Programación
          </TabsTrigger>
        </TabsList>

        {/* EXPORTACIONES */}
        <TabsContent value="export">
          <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
            {REPORTES.map((r) => (
              <div key={r.id} className="flex flex-col rounded-xl border border-border bg-card p-5 shadow-sm transition-all hover:shadow-md">
                <div className="flex items-start gap-3">
                  <div className={`flex h-11 w-11 items-center justify-center rounded-xl ${r.tono}`}>
                    <r.icon className="h-5 w-5" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <h3 className="font-semibold">Reporte de {r.nombre}</h3>
                    <p className="text-xs text-muted-foreground">{r.descripcion}</p>
                  </div>
                </div>
                <div className="mt-4 flex items-center gap-3 text-xs text-muted-foreground">
                  <span>{r.tamano}</span>
                  <span>·</span>
                  <span className="flex items-center gap-1">
                    <Clock className="h-3 w-3" /> Última: {formatDate(r.ultima)}
                  </span>
                </div>
                <div className="mt-4 grid grid-cols-3 gap-2 border-t border-border pt-4">
                  <Button variant="outline" size="sm" onClick={() => { setExportTarget(r); setExportFmt("Excel"); }}>
                    <FileSpreadsheet className="h-3.5 w-3.5" /> Excel
                  </Button>
                  <Button variant="outline" size="sm" onClick={() => { setExportTarget(r); setExportFmt("CSV"); }}>
                    <FileDown className="h-3.5 w-3.5" /> CSV
                  </Button>
                  <Button variant="outline" size="sm" onClick={() => { setExportTarget(r); setExportFmt("PDF"); }}>
                    <FileText className="h-3.5 w-3.5" /> PDF
                  </Button>
                </div>
              </div>
            ))}
          </div>
        </TabsContent>

        {/* PROGRAMACIÓN */}
        <TabsContent value="schedule">
          <SectionCard
            title="Reportes programados"
            description="Envíos automáticos por email según frecuencia"
            action={
              <Button variant="outline" size="sm" onClick={() => setNuevoOpen(true)}>
                <Plus className="h-3.5 w-3.5" /> Nuevo
              </Button>
            }
          >
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Reporte</TableHead>
                  <TableHead>Frecuencia</TableHead>
                  <TableHead>Formato</TableHead>
                  <TableHead>Destinatarios</TableHead>
                  <TableHead>Próximo envío</TableHead>
                  <TableHead className="text-right">Estado</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {programados.map((p) => (
                  <TableRow key={p.id}>
                    <TableCell className="font-medium">Reporte de {p.reporte}</TableCell>
                    <TableCell>
                      <Badge variant={freqVariant[p.frecuencia] as never}>{p.frecuencia}</Badge>
                    </TableCell>
                    <TableCell>{p.formato}</TableCell>
                    <TableCell>
                      <div className="flex items-center gap-1 text-sm text-muted-foreground">
                        <Mail className="h-3.5 w-3.5" />
                        {p.destinatarios.length === 1 ? p.destinatarios[0] : `${p.destinatarios[0]} +${p.destinatarios.length - 1}`}
                      </div>
                    </TableCell>
                    <TableCell className="text-muted-foreground">{formatDate(p.proxima)}</TableCell>
                    <TableCell className="text-right">
                      <div className="flex items-center justify-end gap-2">
                        <span className="text-xs text-muted-foreground">{p.activo ? "Activo" : "Pausado"}</span>
                        <Switch checked={p.activo} onCheckedChange={() => toggleProgramado(p.id)} />
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </SectionCard>
        </TabsContent>
      </Tabs>

      <ExportDialog
        report={exportTarget}
        formato={exportFmt}
        onClose={() => setExportTarget(null)}
      />
      <NuevoProgramadoDialog
        open={nuevoOpen}
        onClose={() => setNuevoOpen(false)}
        onSave={(p) => {
          setProgramados((prev) => [{ ...p, id: `s${prev.length + 1}` }, ...prev]);
          setNuevoOpen(false);
        }}
      />
    </div>
  );
}

function ExportDialog({ report, formato, onClose }: { report: ReportDef | null; formato: string; onClose: () => void }) {
  const [progress, setProgress] = React.useState(0);
  const [done, setDone] = React.useState(false);
  const open = !!report;

  React.useEffect(() => {
    if (!open) return;
    setProgress(0);
    setDone(false);
    const t = setInterval(() => {
      setProgress((p) => {
        if (p >= 100) {
          clearInterval(t);
          setDone(true);
          return 100;
        }
        return p + 8;
      });
    }, 110);
    return () => clearInterval(t);
  }, [open, report]);

  const ext = formato === "Excel" ? "xlsx" : formato.toLowerCase();

  return (
    <Dialog open={open} onClose={onClose}>
      <DialogHeader>
        <DialogTitle>Exportar reporte de {report?.nombre}</DialogTitle>
      </DialogHeader>
      <DialogBody>
        {done ? (
          <div className="flex flex-col items-center gap-3 py-4 text-center">
            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-emerald-500/12">
              <CheckCircle2 className="h-6 w-6 text-emerald-500" />
            </div>
            <div>
              <p className="font-medium">¡Listo!</p>
              <p className="text-sm text-muted-foreground">
                reporte-{report?.id}.{ext} · {report?.tamano} · generado correctamente
              </p>
            </div>
          </div>
        ) : (
          <div className="space-y-3 py-2">
            <p className="text-sm text-muted-foreground">
              Generando reporte en formato <span className="font-medium text-foreground">{formato}</span>… consolidando datos.
            </p>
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
          <Download className="h-4 w-4" /> Descargar {formato}
        </Button>
      </DialogFooter>
    </Dialog>
  );
}

function NuevoProgramadoDialog({
  open,
  onClose,
  onSave,
}: {
  open: boolean;
  onClose: () => void;
  onSave: (p: Omit<Programado, "id">) => void;
}) {
  const [reporte, setReporte] = React.useState("Leads");
  const [frecuencia, setFrecuencia] = React.useState<Programado["frecuencia"]>("Semanal");
  const [formato, setFormato] = React.useState("PDF");
  const [emails, setEmails] = React.useState("");
  const [activo, setActivo] = React.useState(true);

  return (
    <Dialog open={open} onClose={onClose} size="md">
      <DialogHeader>
        <DialogTitle>Programar nuevo reporte</DialogTitle>
      </DialogHeader>
      <DialogBody className="space-y-4">
        <div className="space-y-1.5">
          <Label>Reporte</Label>
          <Select value={reporte} onChange={(e) => setReporte(e.target.value)}>
            {REPORTES.map((r) => (
              <option key={r.id} value={r.nombre}>
                Reporte de {r.nombre}
              </option>
            ))}
          </Select>
        </div>
        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <Label>Frecuencia</Label>
            <Select value={frecuencia} onChange={(e) => setFrecuencia(e.target.value as Programado["frecuencia"])}>
              <option value="Diario">Diario</option>
              <option value="Semanal">Semanal</option>
              <option value="Mensual">Mensual</option>
            </Select>
          </div>
          <div className="space-y-1.5">
            <Label>Formato</Label>
            <Select value={formato} onChange={(e) => setFormato(e.target.value)}>
              <option value="PDF">PDF</option>
              <option value="Excel">Excel</option>
              <option value="CSV">CSV</option>
            </Select>
          </div>
        </div>
        <div className="space-y-1.5">
          <Label>Destinatarios (emails separados por coma)</Label>
          <Input
            value={emails}
            onChange={(e) => setEmails(e.target.value)}
            placeholder="direccion@bestway.com, ventas@bestway.com"
          />
        </div>
        <div className="flex items-center justify-between rounded-lg border border-border p-3">
          <div>
            <p className="text-sm font-medium">Activar inmediatamente</p>
            <p className="text-xs text-muted-foreground">El reporte se enviará según la frecuencia elegida</p>
          </div>
          <Switch checked={activo} onCheckedChange={setActivo} />
        </div>
      </DialogBody>
      <DialogFooter>
        <Button variant="outline" size="sm" onClick={onClose}>
          Cancelar
        </Button>
        <Button
          variant="gradient"
          size="sm"
          onClick={() =>
            onSave({
              reporte,
              frecuencia,
              formato,
              destinatarios: emails.split(",").map((e) => e.trim()).filter(Boolean).length
                ? emails.split(",").map((e) => e.trim()).filter(Boolean)
                : ["direccion@bestway.com"],
              proxima: "2026-06-23",
              activo,
            })
          }
        >
          <CalendarClock className="h-4 w-4" /> Programar
        </Button>
      </DialogFooter>
    </Dialog>
  );
}
