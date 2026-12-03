import { Send, MessageSquare, CheckCircle2, AlertCircle, MinusCircle, Tag, AlertTriangle , Eraser} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { type ResultadoIndividual } from "@/types";

interface Props {
  comentario: string;
  setComentario: (val: string) => void;
  resultado: ResultadoIndividual | null;
  cargando: boolean;
  onAnalizar: (e: React.FormEvent) => void;
  onLimpiar: () => void;
}

const EJEMPLOS_RAPIDOS = [
  "El profe explica bien pero la pc estuvo muy difícil",
  "Excelente curso, las diapos y el lab son muy claros",
  "ptm el profe no explica nada y el examen es una webada",
];

export function PruebaIndividual({ comentario, setComentario, resultado, cargando, onAnalizar, onLimpiar }: Props) {
  const getSentimentBadge = (sentimiento: string) => {
    if (sentimiento === "Positivo")
      return { className: "bg-emerald-500/15 text-emerald-400 border-emerald-500/30", icon: <CheckCircle2 className="w-3.5 h-3.5" /> };
    if (sentimiento === "Negativo")
      return { className: "bg-red-500/15 text-red-400 border-red-500/30", icon: <AlertCircle className="w-3.5 h-3.5" /> };
    return { className: "bg-slate-500/20 text-slate-300 border-slate-500/30", icon: <MinusCircle className="w-3.5 h-3.5" /> };
  };

  const getBarColor = (clase: string) => {
    if (clase === "Positivo") return "bg-emerald-500";
    if (clase === "Negativo") return "bg-red-500";
    return "bg-slate-500";
  };

  return (
    <Card className="bg-[#0a1628] border-[#1e3a5f] text-slate-50">
      <CardHeader className="pb-3">
        <CardTitle className="flex items-center gap-2 text-lg font-semibold text-amber-400">
          <MessageSquare className="w-5 h-5 text-sky-400" />
          Análisis Individual en Tiempo Real
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="flex flex-wrap gap-2">
          {EJEMPLOS_RAPIDOS.map((ej, i) => (
            <button
              key={i}
              type="button"
              onClick={() => setComentario(ej)}
              className="text-xs px-2.5 py-1 rounded-md bg-[#050d1a] border border-[#1e3a5f] text-slate-400 hover:border-amber-400/70 hover:text-slate-100 transition-colors cursor-pointer"
            >
              Ejemplo {i + 1}
            </button>
          ))}
        </div>

        <form onSubmit={onAnalizar} className="space-y-3">
          <Textarea
            rows={4}
            value={comentario}
            onChange={(e) => setComentario(e.target.value)}
            placeholder="Escribe o pega un comentario sobre algún curso de la FIIS..."
            className="bg-[#050d1a] border-[#1e3a5f] text-slate-100 placeholder:text-slate-500 focus-visible:ring-amber-400"
          />
          <div className="flex gap-2">
            <Button
            type="submit"
            disabled={cargando}
            className="flex-1 bg-[#0055a4] hover:bg-[#004488] text-white font-semibold cursor-pointer"
            >
            <Send className="w-4 h-4 mr-2" />
            {cargando ? "Procesando..." : "Analizar Comentario"}
            </Button>

            {(comentario || resultado) && (
            <Button
                type="button"
                variant="outline"
                onClick={onLimpiar}
                className="bg-[#050d1a] border-[#1e3a5f] text-slate-300 hover:bg-[#112440] hover:text-white cursor-pointer"
            >
                <Eraser className="w-4 h-4 mr-2" />
                Limpiar
            </Button>
            )}
          </div>
        </form>

        {resultado && (
          <div className="p-4 rounded-xl bg-[#050d1a] border border-[#1e3a5f] space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-2">
                <Badge variant="outline" className={`gap-1.5 px-3 py-1 ${getSentimentBadge(resultado.sentimiento).className}`}>
                  {getSentimentBadge(resultado.sentimiento).icon}
                  {resultado.sentimiento}
                </Badge>

                {resultado.aspectos.map((asp) => (
                  <Badge key={asp} variant="secondary" className="bg-[#112440] text-slate-200 hover:bg-[#112440] gap-1 border border-[#1e3a5f]">
                    <Tag className="w-3 h-3 text-amber-400" />
                    {asp}
                  </Badge>
                ))}
              </div>

              <span className="text-sm text-slate-400">
                Confianza: <strong className="text-amber-400">{resultado.confianza}%</strong>
              </span>
            </div>

            {resultado.fenomenos && resultado.fenomenos.length > 0 && (
              <div className="flex items-start gap-2.5 p-3 rounded-lg bg-amber-500/10 border border-amber-500/30 text-amber-300 text-xs leading-relaxed">
                <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
                <div>
                  <strong>Fenómenos detectados:</strong> {resultado.fenomenos.join(", ")}.
                  Pueden generar polaridad mixta o afectar la certeza del modelo.
                </div>
              </div>
            )}

            <div className="space-y-2">
              {Object.entries(resultado.detalle_probabilidades).map(([clase, prob]) => (
                <div key={clase} className="space-y-1 text-xs">
                  <div className="flex justify-between text-slate-300">
                    <span>{clase}</span>
                    <span>{prob}%</span>
                  </div>
                  <div className="w-full h-1.5 bg-[#112440] rounded-full overflow-hidden">
                    <div
                      className={`h-full transition-all duration-300 ${getBarColor(clase)}`}
                      style={{ width: `${prob}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>

            <p className="text-xs text-slate-500 pt-3 border-t border-[#1e3a5f]">
              <strong className="text-slate-400">Raíces léxicas (Stemming):</strong>{" "}
              {resultado.texto_procesado || "(sin tokens)"}
            </p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}