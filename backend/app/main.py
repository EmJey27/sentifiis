from fastapi import FastAPI, UploadFile, File, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
import pandas as pd
import io

from app.nlp_engine import analizar_comentario, analizar_lote

app = FastAPI(
    title="API Análisis de Sentimientos FIIS - UNAC",
    description="Motor de PLN con TF-IDF y Naive Bayes para evaluar percepciones estudiantiles",
    version="1.0.0"
)

# Permitir conexión desde React (Vite)
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "https://sentifiis.vercel.app",
        "http://localhost:5173", 
        "http://127.0.0.1:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

class ComentarioInput(BaseModel):
    texto: str

class LoteInput(BaseModel):
    comentarios: list[str]

@app.get("/salud")
def verificar_salud():
    return {"estado": "activo", "modelo": "TF-IDF + Naive Bayes"}

@app.post("/analizar")
def analizar_uno(data: ComentarioInput):
    if not data.texto.strip():
        raise HTTPException(status_code=400, detail="El comentario no puede estar vacío.")
    return analizar_comentario(data.texto)

@app.post("/analizar-lote")
def analizar_varios(data: LoteInput):
    if not data.comentarios:
        raise HTTPException(status_code=400, detail="La lista de comentarios está vacía.")
    return analizar_lote(data.comentarios)

@app.post("/analizar-csv")
async def analizar_archivo_csv(file: UploadFile = File(...)):
    if not file.filename.endswith(".csv"):
        raise HTTPException(status_code=400, detail="Solo se permiten archivos .csv")
    
    contenido = await file.read()
    df = pd.read_csv(io.BytesIO(contenido))
    
    # Busca una columna llamada 'comentario' o toma la primera columna de texto
    columna = "comentario" if "comentario" in df.columns else df.columns[0]
    comentarios = df[columna].dropna().astype(str).tolist()
    
    return analizar_lote(comentarios)