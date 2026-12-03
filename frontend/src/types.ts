export interface EmocionesDetectadas {
  primaria: string;
  secundaria: string | null;
  familia: string;
}

export interface ResultadoIndividual {
  texto_original: string;
  texto_procesado: string;
  sentimiento: "Positivo" | "Negativo" | "Neutro";
  aspectos: string[];
  fenomenos: string[];
  emociones?: EmocionesDetectadas;
  confianza: number;
  detalle_probabilidades: Record<string, number>;
}

export interface ResultadoLote {
  total_analizados: number;
  resumen_conteo: Record<string, number>;
  resumen_porcentaje: Record<string, number>;
  resumen_aspectos: Record<string, number>;
  top_palabras: { palabra: string; frecuencia: number }[];
  resultados: ResultadoIndividual[];
}