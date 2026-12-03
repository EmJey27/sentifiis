import { useState } from "react";
import { Filter, CheckCircle2, AlertCircle, MinusCircle, X, HeartPulse, Maximize2 } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { type ResultadoLote, type ResultadoIndividual } from "@/types";

interface Props {
  lote: ResultadoLote;
  filtro: string;
  setFiltro: (val: string) => void;
}

export function TablaResultados({ lote, filtro, setFiltro }: Props) {
  const [seleccionado, setSeleccionado] = useState<ResultadoIndividual | null>(null);

  const resultadosFiltrados = lote.resultados.filter((r) =>
    filtro === "Todos" ? true : r.sentimiento === filtro
  );

  const getSentimentBadge = (sentimiento: string) => {
    if (sentimiento === "Positivo")
      return { className: "bg-emerald-500/15 text-emerald-400 border-emerald-500/30", icon: <CheckCircle2 className="w-3.5 h-3.5" /> };
    if (sentimiento === "Negativo")
      return { className: "bg-red-500/15 text-red-400 border-red-500/30", icon: <AlertCircle className="w-3.5 h-3.5" /> };
    return { className: "bg-slate-500/20 text-slate-300 border-slate-500/30", icon: <MinusCircle className="w-3.5 h-3.5" /> };
  };

  const getEmotionColor = (familia?: string) => {
    if (familia === "Positiva") return "bg-emerald-500/10 text-emerald-300 border-emerald-500/30";
    if (familia === "Negativa") return "bg-rose-500/10 text-rose-300 border-rose-500/30";
    if (familia === "Reflexiva") return "bg-amber-400/10 text-amber-300 border-amber-400/30";
    return "bg-slate-700/30 text-slate-300 border-slate-600/40";
  };

  return (
    <>
      <Card className="bg-[#0a1628] border-[#1e3a5f] text-slate-50 mt-6">
        <CardHeader className="flex flex-row flex-wrap items-center justify-between gap-4 pb-3">
          <CardTitle className="text-base font-semibold text-amber-400">
            Detalle de Comentarios ({lote.total_analizados} analizados)
          </CardTitle>
          <div className="flex items-center gap-1.5">
            <Filter className="w-4 h-4 text-slate-400 mr-1" />
            {["Todos", "Positivo", "Neutro", "Negativo"].map((cat) => (
              <button
                key={cat}
                onClick={() => setFiltro(cat)}
                className={`px-3 py-1 rounded-md text-xs font-medium border transition-colors cursor-pointer ${
                  filtro === cat
                    ? "bg-[#0055a4] border-[#0066cc] text-white"
                    : "bg-[#050d1a] border-[#1e3a5f] text-slate-300 hover:border-amber-400/60"
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </CardHeader>

        <CardContent>
          <div className="rounded-lg border border-[#1e3a5f] overflow-hidden">
            <Table>
              <TableHeader className="bg-[#050d1a]">
                <TableRow className="border-[#1e3a5f] hover:bg-[#050d1a]">
                  <TableHead className="text-slate-400">Comentario</TableHead>
                  <TableHead className="text-slate-400">Sentimiento</TableHead>
                  <TableHead className="text-slate-400">Emociones</TableHead>
                  <TableHead className="text-slate-400 text-center">Aspectos</TableHead>
                  <TableHead className="text-slate-400">Fenómenos</TableHead>
                  <TableHead className="text-slate-400 text-right">Confianza</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {resultadosFiltrados.map((item, idx) => (
                  <TableRow
                    key={idx}
                    onClick={() => setSeleccionado(item)}
                    className="border-[#1e3a5f] hover:bg-[#112440] cursor-pointer transition-colors"
                  >
                    <TableCell className="max-w-85 whitespace-normal align-top">
                      <div className="flex items-start gap-2">
                        <p className="line-clamp-2 text-slate-200 text-sm leading-snug">
                          {item.texto_original}
                        </p>
                        <Maximize2 className="w-3.5 h-3.5 text-amber-400/70 shrink-0 mt-1" />
                      </div>
                    </TableCell>
                    <TableCell className="align-top whitespace-nowrap">
                      <Badge variant="outline" className={`gap-1 ${getSentimentBadge(item.sentimiento).className}`}>
                        {getSentimentBadge(item.sentimiento).icon}
                        {item.sentimiento}
                      </Badge>
                    </TableCell>
                    <TableCell className="align-top">
                      {item.emociones ? (
                        <div className="flex flex-col gap-1">
                          <Badge variant="outline" className={`text-[11px] w-fit ${getEmotionColor(item.emociones.familia)}`}>
                            {item.emociones.primaria}
                          </Badge>
                          {item.emociones.secundaria && (
                            <span className="text-[11px] text-slate-400 pl-1">
                              + {item.emociones.secundaria}
                            </span>
                          )}
                        </div>
                      ) : (
                        <span className="text-slate-600">—</span>
                      )}
                    </TableCell>
                    <TableCell className="min-w-35 whitespace-normal align-top text-center text-slate-300 text-xs">
                      {item.aspectos.join(", ")}
                    </TableCell>
                    <TableCell className="align-top">
                      <div className="flex flex-wrap gap-1 min-w-30">
                        {item.fenomenos.length > 0 ? (
                          item.fenomenos.map((f) => (
                            <Badge key={f} variant="outline" className="bg-amber-500/10 text-amber-300 border-amber-500/30 text-[11px] whitespace-nowrap">
                              {f}
                            </Badge>
                          ))
                        ) : (
                          <span className="text-slate-600">—</span>
                        )}
                      </div>
                    </TableCell>
                    <TableCell className="align-top text-right font-semibold text-slate-100 whitespace-nowrap">
                      {item.confianza}%
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>

      {/* VENTANA FLOTANTE (MODAL) */}
      {seleccionado && (
        <div
          className="fixed inset-0 z-50 bg-black/75 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={() => setSeleccionado(null)}
        >
          <div
            className="bg-[#0a1628] border border-[#1e3a5f] rounded-xl max-w-2xl w-full p-6 shadow-2xl space-y-4 text-slate-100"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-[#1e3a5f] pb-3">
              <div className="flex items-center gap-2">
                <Badge variant="outline" className={`gap-1 ${getSentimentBadge(seleccionado.sentimiento).className}`}>
                  {getSentimentBadge(seleccionado.sentimiento).icon}
                  {seleccionado.sentimiento}
                </Badge>
                <span className="text-xs text-slate-400">
                  Confianza: <strong className="text-amber-400">{seleccionado.confianza}%</strong>
                </span>
              </div>
              <button
                onClick={() => setSeleccionado(null)}
                className="p-1 rounded-md text-slate-400 hover:text-white hover:bg-[#1e3a5f] cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="max-h-[45vh] overflow-y-auto pr-2 text-sm text-slate-200 leading-relaxed bg-[#050d1a] p-4 rounded-lg border border-[#1e3a5f]">
              {seleccionado.texto_original}
            </div>

            {seleccionado.emociones && (
              <div className="flex flex-wrap items-center gap-2 pt-1">
                <HeartPulse className="w-4 h-4 text-amber-400" />
                <span className="text-xs text-slate-400">Emociones:</span>
                <Badge variant="outline" className={getEmotionColor(seleccionado.emociones.familia)}>
                  Primaria: {seleccionado.emociones.primaria}
                </Badge>
                {seleccionado.emociones.secundaria && (
                  <Badge variant="outline" className="bg-slate-800 text-slate-300 border-slate-700">
                    Secundaria: {seleccionado.emociones.secundaria}
                  </Badge>
                )}
                <span className="text-xs text-slate-400 ml-auto">
                  Familia: <strong className="text-slate-200">{seleccionado.emociones.familia}</strong>
                </span>
              </div>
            )}

            <div className="flex flex-wrap gap-2 text-xs text-slate-400 pt-2 border-t border-[#1e3a5f]">
              <span><strong className="text-slate-300">Aspectos:</strong> {seleccionado.aspectos.join(", ")}</span>
              {seleccionado.fenomenos.length > 0 && (
                <span>· <strong className="text-amber-400">Fenómenos:</strong> {seleccionado.fenomenos.join(", ")}</span>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
}