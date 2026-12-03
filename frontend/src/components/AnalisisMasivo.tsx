import { Upload, BarChart3, Download } from "lucide-react";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from "recharts";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { type ResultadoLote } from "@/types";

interface Props {
  lote: ResultadoLote | null;
  onSubirCSV: (e: React.ChangeEvent<HTMLInputElement>) => void;
  onExportarCSV: () => void;
}

export function AnalisisMasivo({ lote, onSubirCSV, onExportarCSV }: Props) {
  const datosGrafico = lote
    ? [
        { name: "Positivo", cantidad: lote.resumen_conteo.Positivo || 0, color: "#10b981" },
        { name: "Neutro", cantidad: lote.resumen_conteo.Neutro || 0, color: "#64748b" },
        { name: "Negativo", cantidad: lote.resumen_conteo.Negativo || 0, color: "#ef4444" },
      ]
    : [];

  return (
    <Card className="bg-[#0a1628] border-[#1e3a5f] text-slate-50">
      <CardHeader className="flex flex-row items-center justify-between pb-3">
        <CardTitle className="flex items-center gap-2 text-lg font-semibold text-amber-400">
          <BarChart3 className="w-5 h-5 text-emerald-400" />
          Análisis Masivo (CSV)
        </CardTitle>
        {lote && (
          <Button
            variant="outline"
            size="sm"
            onClick={onExportarCSV}
            className="bg-[#050d1a] border-[#1e3a5f] text-slate-100 hover:bg-[#112440] cursor-pointer"
          >
            <Download className="w-3.5 h-3.5 mr-1.5" />
            Exportar
          </Button>
        )}
      </CardHeader>

      <CardContent className="space-y-4">
        <label className="flex flex-col items-center justify-center p-6 border border-dashed border-[#1e3a5f] rounded-xl bg-[#050d1a] hover:border-amber-400 transition-colors cursor-pointer">
          <Upload className="w-6 h-6 text-slate-400 mb-2" />
          <span className="text-sm text-slate-300">Subir archivo .CSV con columna "comentario"</span>
          <input type="file" accept=".csv" onChange={onSubirCSV} className="hidden" />
        </label>

        {lote && (
          <div className="space-y-4">
            <div className="grid grid-cols-3 gap-3">
              <div className="p-3 rounded-xl bg-[#050d1a] border border-[#1e3a5f] text-center">
                <div className="text-xl font-bold text-emerald-400">{lote.resumen_porcentaje.Positivo}%</div>
                <div className="text-xs text-slate-400">Positivo ({lote.resumen_conteo.Positivo})</div>
              </div>
              <div className="p-3 rounded-xl bg-[#050d1a] border border-[#1e3a5f] text-center">
                <div className="text-xl font-bold text-slate-300">{lote.resumen_porcentaje.Neutro}%</div>
                <div className="text-xs text-slate-400">Neutro ({lote.resumen_conteo.Neutro})</div>
              </div>
              <div className="p-3 rounded-xl bg-[#050d1a] border border-[#1e3a5f] text-center">
                <div className="text-xl font-bold text-red-400">{lote.resumen_porcentaje.Negativo}%</div>
                <div className="text-xs text-slate-400">Negativo ({lote.resumen_conteo.Negativo})</div>
              </div>
            </div>

            <div className="h-44 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={datosGrafico}>
                  <XAxis dataKey="name" stroke="#94a3b8" fontSize={12} />
                  <YAxis stroke="#94a3b8" allowDecimals={false} fontSize={12} />
                  <Tooltip
                    cursor={{ fill: "rgba(30, 58, 95, 0.35)" }}
                    contentStyle={{
                        backgroundColor: "#050d1a",
                        borderColor: "#1e3a5f",
                        borderRadius: "8px",
                    }}
                    labelStyle={{ color: "#fbbf24", fontWeight: "bold" }}
                    itemStyle={{ color: "#f8fafc" }}
                  />
                  <Bar dataKey="cantidad" radius={[6, 6, 0, 0]}>
                    {datosGrafico.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>

            {lote.resumen_aspectos && (
              <div className="pt-3 border-t border-[#1e3a5f] space-y-2">
                <span className="text-xs text-slate-400 block">Menciones por Aspecto:</span>
                {Object.entries(lote.resumen_aspectos).map(([asp, count]) => {
                  const pct = Math.round((count / lote.total_analizados) * 100);
                  return (
                    <div key={asp} className="space-y-1 text-xs">
                      <div className="flex justify-between text-slate-300">
                        <span>{asp}</span>
                        <span>{count} ({pct}%)</span>
                      </div>
                      <div className="w-full h-1.5 bg-[#112440] rounded-full overflow-hidden">
                        <div className="h-full bg-linear-to-r from-[#0055a4] to-amber-400" style={{ width: `${pct}%` }} />
                      </div>
                    </div>
                  );
                })}
              </div>
            )}

            {lote.top_palabras && lote.top_palabras.length > 0 && (
              <div className="pt-3 border-t border-[#1e3a5f]">
                <span className="text-xs text-slate-400 block mb-2">Términos más frecuentes:</span>
                <div className="flex flex-wrap gap-1.5">
                  {lote.top_palabras.map((tp) => (
                    <span key={tp.palabra} className="px-2.5 py-1 rounded-md bg-[#050d1a] border border-[#1e3a5f] text-xs text-slate-200">
                      {tp.palabra} <strong className="text-amber-400">({tp.frecuencia})</strong>
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </CardContent>
    </Card>
  );
}