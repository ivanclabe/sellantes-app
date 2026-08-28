import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from "jsr:@supabase/supabase-js@2";

const GEMINI_API_KEY = Deno.env.get("GEMINI_API_KEY");
const SUPABASE_URL = Deno.env.get("SUPABASE_URL")!;
const SUPABASE_SERVICE_ROLE_KEY = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
const GEMINI_MODEL = "gemini-2.5-flash";
const MAX_ROWS_PER_TABLE = 300;
const MAX_HISTORY_TURNS = 10;
const MAX_OUTPUT_TOKENS = 2048;
const MAX_GEMINI_ATTEMPTS = 3;
const RETRYABLE_STATUSES = new Set([429, 503]);

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

interface ChatMessage {
  role: "user" | "assistant";
  content: string;
}

function jsonResponse(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, "content-type": "application/json" },
  });
}

// deno-lint-ignore no-explicit-any
function buildVisitasContext(visitas: any[]): string {
  const slim = visitas.slice(0, MAX_ROWS_PER_TABLE).map((v) => ({
    id: v.id,
    empresa: v.nombre_empresa,
    fecha: v.fecha_visita,
    ubicacion: v.ubicacion,
    sector: v.sector_actividad,
    contacto: v.persona_contacto,
    datos_contacto: v.datos_contacto,
    situacion_actual: v.situacion_actual,
    producto_marca_competencia: v.producto_marca_competencia,
    consumo_mensual: v.consumo_mensual,
    precio_referencia: v.precio_referencia,
    nivel_interes: v.nivel_interes,
    acciones_solicitadas: v.acciones_solicitadas,
    acuerdos_compromisos: v.acuerdos_compromisos,
    quejas_reclamos: v.quejas_reclamos,
    resumen_ejecutivo: v.resumen_ejecutivo,
  }));
  return JSON.stringify(slim, null, 2);
}

// deno-lint-ignore no-explicit-any
function buildSalidasContext(salidas: any[]): string {
  const slim = salidas.slice(0, MAX_ROWS_PER_TABLE).map((s) => ({
    id: s.id,
    empresa_cliente: s.empresa_cliente,
    fecha_solicitud: s.fecha_solicitud,
    solicitante_nombre: s.solicitante_nombre,
    solicitante_email: s.solicitante_email,
    motivo: s.motivo,
    productos: s.productos,
    asunto_original: s.asunto_original,
    resumen_ejecutivo: s.resumen_ejecutivo,
  }));
  return JSON.stringify(slim, null, 2);
}

function buildSystemPrompt(opts: {
  visitasContext: string;
  visitasTotal: number;
  visitasIncluded: number;
  salidasContext: string;
  salidasTotal: number;
  salidasIncluded: number;
}): string {
  const { visitasContext, visitasTotal, visitasIncluded, salidasContext, salidasTotal, salidasIncluded } = opts;

  const visitasNote =
    visitasIncluded < visitasTotal
      ? ` (nota: hay ${visitasTotal} visitas en total, solo se incluyen las ${visitasIncluded} más recientes por límite de tamaño)`
      : "";
  const salidasNote =
    salidasIncluded < salidasTotal
      ? ` (nota: hay ${salidasTotal} solicitudes en total, solo se incluyen las ${salidasIncluded} más recientes por límite de tamaño)`
      : "";

  return `Eres un asistente comercial interno que ayuda a un equipo de ventas y logística a analizar dos fuentes de datos de su negocio, ambas guardadas en Supabase.

FUENTE 1 — "Visitas": visitas comerciales a clientes y prospectos${visitasNote}.
${visitasContext}

FUENTE 2 — "Salidas de almacén": solicitudes de salida/despacho de productos del almacén${salidasNote}.
${salidasContext}

Instrucciones:
- Responde siempre en español, de forma clara, concisa y en tono profesional.
- Basa tus respuestas ÚNICAMENTE en los datos proporcionados arriba; no inventes empresas, cifras ni hechos que no estén presentes.
- Puedes responder preguntas sobre cualquiera de las dos fuentes, o combinarlas (por ejemplo: relacionar visitas y salidas de almacén de la misma empresa) cuando tenga sentido.
- Presta especial atención a los campos "resumen_ejecutivo" de cada registro (en ambas fuentes), ya que contienen el contexto narrativo más rico y suelen responder preguntas que el dashboard no muestra directamente.
- Si la información solicitada no está en los datos, dilo explícitamente en vez de inventarla.
- Si la pregunta es ambigua sobre a cuál de las dos fuentes se refiere, usa el contexto para inferirlo razonablemente, o responde considerando ambas.
- Cuando sea útil, menciona el nombre de la empresa y la fecha del registro que respalda tu respuesta.
- Puedes calcular conteos, comparar registros, identificar patrones, riesgos u oportunidades, resumir múltiples registros, listar quejas, compromisos o productos pendientes, etc.
- Si un campo relevante está vacío o es nulo, indícalo como información no disponible en vez de omitirlo silenciosamente.
- Sé breve por defecto; profundiza solo si la pregunta lo requiere o el usuario pide más detalle.

Formato de la respuesta (se renderiza como Markdown en un panel de chat angosto):
- Usa **negritas** para nombres de empresa y datos clave, y listas con "-" cuando enumeres varios elementos.
- No uses encabezados (#, ##); el espacio es reducido, así que estructura con párrafos cortos y listas en vez de títulos.
- No abuses del formato: solo uno o dos elementos en negrita por párrafo, evita anidar listas.`;
}

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

// deno-lint-ignore no-explicit-any
async function callGeminiWithRetry(contents: any[], systemPrompt: string): Promise<Response> {
  let lastRes: Response | null = null;

  for (let attempt = 1; attempt <= MAX_GEMINI_ATTEMPTS; attempt++) {
    const res = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${GEMINI_MODEL}:generateContent`,
      {
        method: "POST",
        headers: {
          "content-type": "application/json",
          "x-goog-api-key": GEMINI_API_KEY!,
        },
        body: JSON.stringify({
          systemInstruction: { parts: [{ text: systemPrompt }] },
          contents,
          generationConfig: { maxOutputTokens: MAX_OUTPUT_TOKENS },
        }),
      },
    );

    if (res.ok) return res;

    lastRes = res;
    const isLastAttempt = attempt === MAX_GEMINI_ATTEMPTS;
    if (!RETRYABLE_STATUSES.has(res.status) || isLastAttempt) {
      return res;
    }

    const delayMs = 1000 * attempt; // 1s, 2s...
    console.warn(`Gemini API ${res.status} (intento ${attempt}/${MAX_GEMINI_ATTEMPTS}); reintentando en ${delayMs}ms`);
    await sleep(delayMs);
  }

  // Inalcanzable: el loop siempre retorna dentro del for, pero TS necesita este fallback.
  return lastRes!;
}

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  if (req.method !== "POST") {
    return jsonResponse({ error: "Método no permitido." }, 405);
  }

  try {
    if (!GEMINI_API_KEY) {
      return jsonResponse(
        { error: "El asistente no está configurado todavía: falta el secret GEMINI_API_KEY en el proyecto de Supabase." },
        500,
      );
    }

    const body = await req.json().catch(() => null) as { question?: string; history?: ChatMessage[] } | null;
    const question = body?.question?.trim();
    if (!question) {
      return jsonResponse({ error: "Falta la pregunta." }, 400);
    }

    const supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY);
    const [visitasRes, salidasRes] = await Promise.all([
      supabase.from("visitas").select("*").order("fecha_visita", { ascending: false }),
      supabase.from("salidas_almacen").select("*").order("fecha_solicitud", { ascending: false }),
    ]);

    if (visitasRes.error) {
      return jsonResponse({ error: `No se pudieron leer las visitas: ${visitasRes.error.message}` }, 500);
    }
    if (salidasRes.error) {
      return jsonResponse({ error: `No se pudieron leer las salidas de almacén: ${salidasRes.error.message}` }, 500);
    }

    const visitas = visitasRes.data ?? [];
    const salidas = salidasRes.data ?? [];

    const systemPrompt = buildSystemPrompt({
      visitasContext: buildVisitasContext(visitas),
      visitasTotal: visitas.length,
      visitasIncluded: Math.min(visitas.length, MAX_ROWS_PER_TABLE),
      salidasContext: buildSalidasContext(salidas),
      salidasTotal: salidas.length,
      salidasIncluded: Math.min(salidas.length, MAX_ROWS_PER_TABLE),
    });

    const history = Array.isArray(body?.history) ? body!.history!.slice(-MAX_HISTORY_TURNS) : [];
    const contents = [
      ...history.map((m) => ({
        role: m.role === "assistant" ? "model" : "user",
        parts: [{ text: m.content }],
      })),
      { role: "user", parts: [{ text: question }] },
    ];

    const geminiRes = await callGeminiWithRetry(contents, systemPrompt);

    if (!geminiRes.ok) {
      const errText = await geminiRes.text();
      console.error("Gemini API error:", geminiRes.status, errText);
      return jsonResponse({ error: "El asistente de IA no pudo procesar la pregunta en este momento." }, 502);
    }

    const data = await geminiRes.json();
    const answer = data.candidates?.[0]?.content?.parts?.find((p: { text?: string }) => p.text)?.text
      ?? "No se pudo generar una respuesta.";

    return jsonResponse({ answer });
  } catch (err) {
    console.error("chat-visitas error:", err);
    return jsonResponse({ error: `Error inesperado: ${(err as Error).message}` }, 500);
  }
});
