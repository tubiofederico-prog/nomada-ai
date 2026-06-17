"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft, UserPlus, Sparkles } from "lucide-react";
import { PageHeader, SectionCard } from "@/components/shared/page-header";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { CHANNELS, vendedores, destinos } from "@/lib/data";

export default function NuevoLeadPage() {
  const router = useRouter();

  const onSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    router.push("/leads");
  };

  return (
    <div>
      <PageHeader title="Nuevo lead" description="Cargá manualmente un prospecto en el CRM">
        <Button variant="outline" size="sm" onClick={() => router.back()}>
          <ArrowLeft className="h-4 w-4" /> Volver
        </Button>
      </PageHeader>

      <form onSubmit={onSubmit} className="mx-auto max-w-3xl">
        <SectionCard
          title="Datos del lead"
          description="Completá la información del prospecto. Los campos marcados con * son obligatorios."
        >
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
            <Field label="Nombre completo *">
              <Input required placeholder="Ej. Sofía González" />
            </Field>
            <Field label="Teléfono *">
              <Input required placeholder="+54 9 11 5555-5555" />
            </Field>
            <Field label="Email">
              <Input type="email" placeholder="sofia@email.com" />
            </Field>
            <Field label="Ciudad">
              <Input placeholder="Buenos Aires" />
            </Field>
            <Field label="Destino de interés">
              <Select defaultValue="">
                <option value="" disabled>Seleccionar destino…</option>
                {destinos.map((d) => (
                  <option key={d.id} value={d.nombre}>{d.emoji} {d.nombre} — {d.pais}</option>
                ))}
              </Select>
            </Field>
            <Field label="Presupuesto estimado (USD)">
              <Input type="number" placeholder="3500" />
            </Field>
            <Field label="Canal de origen">
              <Select defaultValue="WhatsApp">
                {CHANNELS.map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </Select>
            </Field>
            <Field label="Vendedor asignado">
              <Select defaultValue="">
                <option value="">Sin asignar</option>
                {vendedores.map((v) => (
                  <option key={v.id} value={v.id}>{v.nombre} — {v.rol}</option>
                ))}
              </Select>
            </Field>
            <Field label="Cantidad de viajeros">
              <Input type="number" min={1} defaultValue={2} />
            </Field>
            <Field label="Fecha estimada de viaje">
              <Input type="date" />
            </Field>
            <div className="sm:col-span-2">
              <Field label="Notas">
                <Textarea rows={3} placeholder="Detalles adicionales sobre la consulta del lead…" />
              </Field>
            </div>
          </div>

          <div className="mt-5 flex items-center gap-2 rounded-lg border border-violet-500/20 bg-violet-500/5 p-3 text-sm text-muted-foreground">
            <Sparkles className="h-4 w-4 shrink-0 text-violet-500" />
            Nora IA calculará automáticamente el score y la probabilidad de conversión al guardar el lead.
          </div>
        </SectionCard>

        <div className="mt-4 flex justify-end gap-2">
          <Button type="button" variant="outline" onClick={() => router.back()}>
            Cancelar
          </Button>
          <Button type="submit" variant="gradient">
            <UserPlus className="h-4 w-4" /> Crear lead
          </Button>
        </div>
      </form>
    </div>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="space-y-1.5">
      <Label>{label}</Label>
      {children}
    </div>
  );
}
