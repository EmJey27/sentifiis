import { useState, useEffect } from "react";
import { Activity, Sparkles } from "lucide-react";
import { PruebaIndividual } from "@/components/PruebaIndividual";
import { AnalisisMasivo } from "@/components/AnalisisMasivo";
import { TablaResultados } from "@/components/TablaResultados";
import { type ResultadoIndividual, type ResultadoLote } from "@/types";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:8000";

export default function App() {
  const [comentario, setComentario] = useState("");
  const [resultado, setResultado] = useState<ResultadoIndividual | null>(null);
  const [lote, setLote] = useState<ResultadoLote | null>(null);
  const [filtro, setFiltro] = useState<string>("Todos");
  const [cargando, setCargando] = useState(false);
  const [error, setError] = useState("");
  const [apiActiva, setApiActiva] = useState<boolean | null>(null);

  useEffect(() => {
    fetch(`${API_URL}/salud`)
      .then((res) => setApiActiva(res.ok))
      .catch(() => setApiActiva(false));
  }, []);

  const analizarTexto = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!comentario.trim()) return;
    setCargando(true);
    setError("");
    try {
      const res = await fetch(`${API_URL}/analizar`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ texto: comentario }),
      });
      if (!res.ok) throw new Error("Error al conectar con el servidor de PLN");
      setResultado(await res.json());
    } catch (err: any) {
      setError(err.message);
    } finally {
      setCargando(false);
    }
  };

  const subirCSV = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const archivo = e.target.files?.[0];
    if (!archivo) return;
    setCargando(true);
    setError("");
    const formData = new FormData();
    formData.append("file", archivo);

    try {
      const res = await fetch(`${API_URL}/analizar-csv`, {
        method: "POST",
        body: formData,
      });
      if (!res.ok) throw new Error("Error al procesar el archivo CSV");
      setLote(await res.json());
      setFiltro("Todos");
    } catch (err: any) {
      setError(err.message);
    } finally {
      setCargando(false);
    }
  };

  const exportarCSV = () => {
    if (!lote) return;
    const filas = [
      ["Comentario", "Sentimiento", "Emocion Primaria", "Emocion Secundaria", "Aspectos", "Fenomenos", "Confianza (%)", "Tokens"],
      ...lote.resultados.map((r) => [
        `"${r.texto_original.replace(/"/g, '""')}"`,
        r.sentimiento,
        r.emociones?.primaria || "Neutralidad",
        r.emociones?.secundaria || "",
        `"${r.aspectos.join(" | ")}"`,
        `"${r.fenomenos.join(" | ")}"`,
        r.confianza,
        `"${r.texto_procesado}"`,
      ]),
    ];
    const blob = new Blob([filas.map((f) => f.join(",")).join("\n")], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "resultados_sentifiis.csv";
    a.click();
  };

  return (
    <div className="min-h-screen bg-[#040b16] text-slate-50 px-6 py-8 notranslate">
      <div className="max-w-7xl mx-auto">
        <header className="flex flex-wrap items-center justify-between gap-4 pb-5 mb-8 border-b border-[#1e3a5f]">
          <div>
            <div className="flex items-center gap-2">
              <Sparkles className="w-6 h-6 text-amber-400" />
              <h1 className="text-2xl font-bold tracking-tight text-white">SENTIFIIS</h1>
            </div>
            <p className="text-sm text-slate-400 mt-1">Análisis de Sentimientos y Opinión</p>
          </div>

          <div className="flex flex-col items-end gap-1.5">
            <div
              className={`flex items-center gap-2 px-3 py-1.5 rounded-full bg-[#0a1628] border border-[#1e3a5f] text-xs font-medium ${
                apiActiva ? "text-emerald-400" : "text-red-400"
              }`}
            >
              <Activity className="w-3.5 h-3.5" />
              <span>{apiActiva ? "API FastAPI Conectada" : "API Desconectada"}</span>
            </div>
            <span className="text-xs text-slate-400">By JeyJey 👾</span>
          </div>
        </header>

        {error && (
          <div className="mb-6 p-3.5 rounded-lg bg-red-950/50 border border-red-900 text-red-200 text-sm">
            {error}
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <PruebaIndividual
            comentario={comentario}
            setComentario={setComentario}
            resultado={resultado}
            cargando={cargando}
            onAnalizar={analizarTexto}
            onLimpiar={() => {
              setComentario("");
              setResultado(null);
            }}
          />
          <AnalisisMasivo
            lote={lote}
            onSubirCSV={subirCSV}
            onExportarCSV={exportarCSV}
          />
        </div>

        {lote && <TablaResultados lote={lote} filtro={filtro} setFiltro={setFiltro} />}
      </div>
    </div>
  );
}