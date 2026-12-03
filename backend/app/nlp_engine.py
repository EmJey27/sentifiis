import re
from collections import Counter
import nltk
from nltk.corpus import stopwords
from nltk.stem import SnowballStemmer
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.naive_bayes import MultinomialNB
from sklearn.pipeline import Pipeline

for recurso in ["stopwords", "punkt", "punkt_tab"]:
    try:
        nltk.data.find(f"corpora/{recurso}" if recurso == "stopwords" else f"tokenizers/{recurso}")
    except LookupError:
        nltk.download(recurso, quiet=True)

STOPWORDS_ES = set(stopwords.words("spanish")) - {"no", "ni", "sin", "pero", "muy", "poco", "nada"}
STEMMER_ES = SnowballStemmer("spanish")

ABREVIATURAS = {
    "profe": "profesor",
    "prof": "profesor",
    "doc": "docente",
    "xq": "porque",
    "pq": "porque",
    "tmb": "tambien",
    "tb": "tambien",
    "q": "que",
    "k": "que",
    "d": "de",
    "pa": "para",
    "info": "informacion",
    "lab": "laboratorio",
    "exa": "examen",
    "eval": "evaluacion",
    "diapos": "diapositivas",
    "diapo": "diapositiva",
    "pc": "practica calificada",
    "ep": "examen parcial",
    "ef": "examen final",
}

JERGA_OFENSIVA = {
    "ptm", "pta", "csm", "ctm", "mrd", "mierda", "carajo", "joder",
    "webada", "huevada", "basura", "porqueria", "porquería", "pendejo",
    "asqueroso", "horrible", "maldita", "maldito", "estafa"
}

def censurar_texto(texto: str) -> str:
    def reemplazar(match):
        palabra = match.group(0)
        p_lower = palabra.lower()
        if p_lower in JERGA_OFENSIVA or any(p_lower.startswith(j[:3]) and len(j) > 3 for j in JERGA_OFENSIVA if len(p_lower) >= 4):
            visibles = 1 if len(palabra) <= 3 else 3
            return palabra[:visibles] + "*" * (len(palabra) - visibles)
        return palabra

    return re.sub(r"\b\w+\b", reemplazar, texto)

ASPECTOS_KEYWORDS = {
    "Metodología": ["profesor", "docente", "explica", "metodologia", "metodología", "enseña", "clase", "dinamica", "dinámica", "dudas", "tarde", "cancela", "horario"],
    "Evaluaciones": ["examen", "exámenes", "practica", "práctica", "nota", "evaluacion", "evaluación", "calificacion", "dificil", "difícil", "pesado", "pesados", "justo", "proyecto"],
    "Material / Contenido": ["diapositiva", "diapositivas", "material", "silabo", "sílabo", "tema", "temas", "contenido", "teoria", "teoría", "laboratorio", "aula", "recurso"]
}

def normalizar_abreviaturas(texto: str) -> str:
    palabras = texto.lower().split()
    normalizadas = [ABREVIATURAS.get(p, p) for p in palabras]
    return " ".join(normalizadas)

def detectar_aspectos(texto: str) -> list[str]:
    texto_norm = normalizar_abreviaturas(texto)
    encontrados = [
        aspecto for aspecto, palabras in ASPECTOS_KEYWORDS.items()
        if any(p in texto_norm for p in palabras)
    ]
    return encontrados if encontrados else ["General"]

def detectar_fenomenos(texto: str) -> list[str]:
    texto_lower = texto.lower()
    fenomenos = []
    if re.search(r"\b(no|nunca|tampoco|jamas|jamás|sin|ni|nada)\b", texto_lower):
        fenomenos.append("Negación")
    if re.search(r"\b(pero|aunque|sin embargo|no obstante|a pesar)\b", texto_lower):
        fenomenos.append("Contraste adversativo")
    palabras = re.findall(r"\b\w+\b", texto_lower)
    if any(p in ABREVIATURAS for p in palabras):
        fenomenos.append("Abreviaturas")
    if any(p in JERGA_OFENSIVA for p in palabras):
        fenomenos.append("Lenguaje ofensivo / jerga")
    return fenomenos

def preprocesar_texto(texto: str) -> str:
    texto = normalizar_abreviaturas(texto)
    texto = re.sub(r"[^a-záéíóúñü\s]", " ", texto)
    tokens = nltk.word_tokenize(texto, language="spanish")
    tokens_limpios = [
        STEMMER_ES.stem(t) for t in tokens if t not in STOPWORDS_ES and (len(t) > 2 or t in {"no", "ni"})
    ]
    return " ".join(tokens_limpios)

DATASET_INICIAL = [
    ("El profesor explica muy bien los temas y sus diapositivas son claras", "Positivo"),
    ("Excelente curso, aprendí bastante programación y el laboratorio fue práctico", "Positivo"),
    ("Buena metodología de enseñanza, siempre responde dudas en clase", "Positivo"),
    ("Me gustó mucho la dinámica del curso y los proyectos aplicados", "Positivo"),
    ("El docente domina el tema y las evaluaciones fueron justas", "Positivo"),
    ("El examen estuvo demasiado difícil y no vino lo que enseñó en clase", "Negativo"),
    ("Pésima metodología, solo lee las diapositivas y no explica nada", "Negativo"),
    ("El profesor llega tarde, cancela clases y no sube el material a tiempo", "Negativo"),
    ("Muy aburrido el curso, demasiada teoría sin nada de práctica", "Negativo"),
    ("No se entiende nada, las evaluaciones son muy pesadas y sin retroalimentación", "Negativo"),
    ("Qué webada de curso, ptm el profe no explica nada y el examen es una basura", "Negativo"),
    ("El curso cumple con el sílabo normal, ni tan bueno ni tan malo", "Neutro"),
    ("Las clases son regulares, hay cosas que mejorar pero se puede aprobar", "Neutro"),
    ("El material está disponible en el aula virtual, es un curso estándar", "Neutro"),
    ("A veces explica bien y otras veces va muy rápido, depende del tema", "Neutro"),
    ("El horario es un poco pesado pero el contenido es el esperado", "Neutro"),
]

textos_entrenamiento = [preprocesar_texto(t) for t, _ in DATASET_INICIAL]
etiquetas_entrenamiento = [e for _, e in DATASET_INICIAL]

modelo_pln = Pipeline([
    ("tfidf", TfidfVectorizer(ngram_range=(1, 2))),
    ("clf", MultinomialNB(alpha=0.5))
])
modelo_pln.fit(textos_entrenamiento, etiquetas_entrenamiento)

def analizar_comentario(texto: str) -> dict:
    texto_procesado = preprocesar_texto(texto)
    prediccion = modelo_pln.predict([texto_procesado])[0]
    probabilidades = modelo_pln.predict_proba([texto_procesado])[0]
    clases = modelo_pln.classes_
    confianza = {clase: round(float(prob) * 100, 2) for clase, prob in zip(clases, probabilidades)}
    fenomenos = detectar_fenomenos(texto)

    if "Negación" in fenomenos and "Contraste adversativo" not in fenomenos:
        pos = confianza.get("Positivo", 0)
        neg = confianza.get("Negativo", 0)
        if pos > neg and (pos - neg) < 15:
            confianza["Negativo"] = round(neg + 12, 2)
            confianza["Positivo"] = round(pos - 12, 2)
            prediccion = max(confianza, key=confianza.get)
    
    return {
        "texto_original": texto,
        "texto_procesado": texto_procesado,
        "sentimiento": prediccion,
        "aspectos": detectar_aspectos(texto),
        "fenomenos": fenomenos,
        "emociones": detectar_emociones(texto),
        "confianza": max(confianza.values()),
        "detalle_probabilidades": confianza
    }

def analizar_lote(comentarios: list[str]) -> dict:
    resultados = [analizar_comentario(c) for c in comentarios if c.strip()]
    total = len(resultados)
    conteo = {"Positivo": 0, "Negativo": 0, "Neutro": 0}
    aspectos_conteo = Counter()
    todos_tokens = []
    
    for r in resultados:
        conteo[r["sentimiento"]] += 1
        for asp in r["aspectos"]:
            aspectos_conteo[asp] += 1
        todos_tokens.extend(r["texto_procesado"].split())
        
    porcentajes = {
        k: round((v / total) * 100, 2) if total > 0 else 0
        for k, v in conteo.items()
    }
    
    top_palabras = [{"palabra": p, "frecuencia": f} for p, f in Counter(todos_tokens).most_common(6)]
    
    return {
        "total_analizados": total,
        "resumen_conteo": conteo,
        "resumen_porcentaje": porcentajes,
        "resumen_aspectos": dict(aspectos_conteo),
        "top_palabras": top_palabras,
        "resultados": resultados
    }

EMOCIONES_LEXICO = {
    "Entusiasmo / Motivación": ("Positiva", ["entusiasmo", "ilusión", "ilusion", "motivación", "motivacion", "emoción", "emocion", "disfrute", "euforia", "orgullo", "alivio", "gratitud", "confianza", "admiración", "admiracion"]),
    "Curiosidad / Asombro": ("Reflexiva", ["curiosidad", "asombro", "vértigo", "vertigo", "interesante", "despertado", "conectar", "descubrir", "profundizar", "nostalgia"]),
    "Frustración / Impotencia": ("Negativa", ["frustración", "frustracion", "impotencia", "desánimo", "desanimo", "aburrimiento", "impaciencia", "tirar la toalla", "desconcierto", "hostigoso", "basura", "webada"]),
    "Presión / Ansiedad": ("Negativa", ["presión", "presion", "ansiedad", "miedo", "estrés", "estres", "agotado", "cansancio", "inseguridad", "duda", "timidez", "pesado", "difícil", "dificil"]),
    "Satisfacción / Calma": ("Positiva", ["satisfacción", "satisfaccion", "serena", "calma", "excelente", "buena", "claras", "útil", "util", "aprobado", "gustó", "gusto"])
}

def detectar_emociones(texto: str) -> dict:
    texto_lower = texto.lower()
    conteo_emociones = []
    for emocion, (familia, palabras) in EMOCIONES_LEXICO.items():
        hits = sum(1 for p in palabras if p in texto_lower)
        if hits > 0:
            conteo_emociones.append((hits, emocion, familia))
    
    conteo_emociones.sort(reverse=True, key=lambda x: x[0])
    
    if not conteo_emociones:
        return {"primaria": "Neutralidad", "secundaria": None, "familia": "Neutra"}
    
    primaria = conteo_emociones[0][1]
    familia = conteo_emociones[0][2]
    secundaria = conteo_emociones[1][1] if len(conteo_emociones) > 1 else None
    
    return {
        "primaria": primaria,
        "secundaria": secundaria,
        "familia": familia
    }