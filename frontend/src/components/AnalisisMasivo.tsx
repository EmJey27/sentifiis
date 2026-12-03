import { useState } from "react";
import { Upload, BarChart3, PieChart as PieIcon, Download } from "lucide-react";
import { BarChart, Bar, PieChart, Pie, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from "recharts";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { type ResultadoLote } from "@/types";

interface Props {
  lote: ResultadoLote | null;
  onSubirCSV: (e: React.ChangeEvent<HTMLInputElement>) => void;
  onExportarCSV: () => void;
}

export function AnalisisMasivo({ lote, onSubirCSV, onExportarCSV }: Props) {
  const [tipoGrafico, setTipoGrafico] = useState<"barras" | "pastel">("barras");

  const datosGrafico = lote
    ? [
        { name: "Positivo", cantidad: lote.resumen_conteo.Positivo || 0, color: "#10b981" },
        { name: "Neutro", cantidad: lote.resumen_conteo.Neutro || 0, color: "#64748b" },
        { name: "Negativo", cantidad: lote.resumen_conteo.Negativo || 0, color: "#ef4444" },
      ]
    : [];

  return (
    <Card className="bg-neutral-950 border-neutral-800 text-neutral-50">
      <CardHeader className="flex flex-row items-center justify-between pb-3">
        <CardTitle className="flex items-center gap-2 text-lg font-semibold text-white">
          <BarChart3 className="w-5 h-5 text-neutral-400" />
          Análisis Masivo (CSV)
        </CardTitle>
        {lote && (
          <Button
            variant="outline"
            size="sm"
            onClick={onExportarCSV}
            className="bg-black border-neutral-800 text-neutral-200 hover:bg-neutral-900 cursor-pointer"
          >
            <Download className="w-3.5 h-3.5 mr-1.5" />
            Exportar
          </Button>
        )}
      </CardHeader>

      <CardContent className="space-y-4">
        <label className="flex flex-col items-center justify-center p-6 border border-dashed border-neutral-800 rounded-xl bg-black hover:border-neutral-500 transition-colors cursor-pointer">
          <Upload className="w-6 h-6 text-neutral-400 mb-2" />
          <span className="text-sm text-neutral-300">Subir archivo .CSV con columna "comentario"</span>
          <input type="file" accept=".csv" onChange={onSubirCSV} className="hidden" />
        </label>

        {lote && (
          <div className="space-y-4">
            <div className="grid grid-cols-3 gap-3">
              <div className="p-3 rounded-xl bg-black border border-neutral-800 text-center">
                <div className="text-xl font-bold text-emerald-400">{lote.resumen_porcentaje.Positivo}%</div>
                <div className="text-xs text-neutral-400">Positivo ({lote.resumen_conteo.Positivo})</div>
              </div>
              <div className="p-3 rounded-xl bg-black border border-neutral-800 text-center">
                <div className="text-xl font-bold text-neutral-300">{lote.resumen_porcentaje.Neutro}%</div>
                <div className="text-xs text-neutral-400">Neutro ({lote.resumen_conteo.Neutro})</div>
              </div>
              <div className="p-3 rounded-xl bg-black border border-neutral-800 text-center">
                <div className="text-xl font-bold text-red-400">{lote.resumen_porcentaje.Negativo}%</div>
                <div className="text-xs text-neutral-400">Negativo ({lote.resumen_conteo.Negativo})</div>
              </div>
            </div>

            {/* Selector Barras / Pastel */}
            <div className="flex items-center justify-between pt-1">
              <span className="text-xs text-neutral-400">Distribución de Sentimientos</span>
              <div className="flex bg-black border border-neutral-800 rounded-lg p-0.5">
                <button
                  onClick={() => setTipoGrafico("barras")}
                  className={`flex items-center gap-1 px-2.5 py-1 text-xs rounded-md transition cursor-pointer ${
                    tipoGrafico === "barras"
                      ? "bg-white text-black font-semibold"
                      : "text-neutral-400 hover:text-white"
                  }`}
                >
                  <BarChart3 className="w-3.5 h-3.5" />
                  Barras
                </button>
                <button
                  onClick={() => setTipoGrafico("pastel")}
                  className={`flex items-center gap-1 px-2.5 py-1 text-xs rounded-md transition cursor-pointer ${
                    tipoGrafico === "pastel"
                      ? "bg-white text-black font-semibold"
                      : "text-neutral-400 hover:text-white"
                  }`}
                >
                  <PieIcon className="w-3.5 h-3.5" />
                  Pastel
                </button>
              </div>
            </div>

            {/* Gráfico dinámico */}
            <div className="h-44 w-full">
              <ResponsiveContainer width="100%" height="100%">
                {tipoGrafico === "barras" ? (
                  <BarChart data={datosGrafico}>
                    <XAxis dataKey="name" stroke="#737373" fontSize={12} />
                    <YAxis stroke="#737373" allowDecimals={false} fontSize={12} />
                    <Tooltip
                      cursor={{ fill: "rgba(255, 255, 255, 0.05)" }}
                      contentStyle={{
                        backgroundColor: "#0a0a0a",
                        borderColor: "#262626",
                        borderRadius: "8px",
                      }}
                      labelStyle={{ color: "#ffffff", fontWeight: "bold" }}
                      itemStyle={{ color: "#e5e5e5" }}
                    />
                    <Bar dataKey="cantidad" radius={[6, 6, 0, 0]}>
                      {datosGrafico.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Bar>
                  </BarChart>
                ) : (
                  <PieChart>
                    <Pie
                      data={datosGrafico}
                      dataKey="cantidad"
                      nameKey="name"
                      cx="50%"
                      cy="50%"
                      innerRadius={42}
                      outerRadius={72}
                      paddingAngle={3}
                      stroke="none"
                    >
                      {datosGrafico.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip
                      contentStyle={{
                        backgroundColor: "#0a0a0a",
                        borderColor: "#262626",
                        borderRadius: "8px",
                      }}
                      itemStyle={{ color: "#e5e5e5" }}
                    />
                  </PieChart>
                )}
              </ResponsiveContainer>
            </div>

            {lote.resumen_aspectos && (
              <div className="pt-3 border-t border-neutral-800 space-y-2">
                <span className="text-xs text-neutral-400 block">Menciones por Aspecto:</span>
                {Object.entries(lote.resumen_aspectos).map(([asp, count]) => {
                  const pct = Math.round((count / lote.total_analizados) * 100);
                  return (
                    <div key={asp} className="space-y-1 text-xs">
                      <div className="flex justify-between text-neutral-300">
                        <span>{asp}</span>
                        <span>{count} ({pct}%)</span>
                      </div>
                      <div className="w-full h-1.5 bg-neutral-900 rounded-full overflow-hidden">
                        <div className="h-full bg-white" style={{ width: `${pct}%` }} />
                      </div>
                    </div>
                  );
                })}
              </div>
            )}

            {lote.top_palabras && lote.top_palabras.length > 0 && (
              <div className="pt-3 border-t border-neutral-800">
                <span className="text-xs text-neutral-400 block mb-2">Términos más frecuentes:</span>
                <div className="flex flex-wrap gap-1.5">
                  {lote.top_palabras.map((tp) => (
                    <span key={tp.palabra} className="px-2.5 py-1 rounded-md bg-black border border-neutral-800 text-xs text-neutral-200">
                      {tp.palabra} <strong className="text-white">({tp.frecuencia})</strong>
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