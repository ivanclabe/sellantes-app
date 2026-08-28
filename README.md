# Sellantes App

Dashboard comercial con tres secciones — **Visitas**, **Salidas de almacén** y **Reportes** —, con datos en vivo desde Supabase, generación de reportes de caracterización por empresa y un asistente de IA flotante para hacer preguntas en lenguaje natural sobre los datos.

> ¿Configurando esto en un ambiente nuevo (sin Supabase ni `.env` todavía), o necesitas cambiar la app a otra cuenta de Supabase? Ve a [SETUP.md](SETUP.md) — guía paso a paso desde cero.

## Requisitos

- Node.js 20+
- npm

## 1. Instalar dependencias

```bash
npm install
```

## 2. Configurar variables de entorno

Copia el archivo de ejemplo y complétalo con los datos de tu proyecto de Supabase (Project Settings → API):

```bash
cp .env.example .env
```

```
VITE_SUPABASE_URL=https://<tu-proyecto>.supabase.co
VITE_SUPABASE_ANON_KEY=<tu-clave-anon-o-publishable>
```

> El `.env` está en `.gitignore` y nunca se sube al repositorio.

## 3. Correr en desarrollo

```bash
npm run dev
```

Abre la URL que muestra la terminal (por defecto [http://localhost:5173](http://localhost:5173)).

## Otros comandos

| Comando           | Qué hace                                      |
| ------------------ | ---------------------------------------------- |
| `npm run dev`       | Levanta el servidor de desarrollo con HMR      |
| `npm run build`     | Chequea tipos (`tsc -b`) y genera el build de producción en `dist/` |
| `npm run preview`   | Sirve el build de producción localmente        |
| `npm run lint`      | Corre `oxlint` sobre el código                 |

## Asistente de IA (botón flotante)

El botón de chat flotante llama a una Supabase Edge Function (`supabase/functions/chat-visitas`) que consulta las tablas `visitas` y `salidas_almacen`, y usa la API de Gemini (Google) para responder preguntas sobre cualquiera de las dos fuentes (o ambas combinadas), con énfasis en los campos `resumen_ejecutivo`. Tiene dos formas de acceso: el botón flotante (esquina inferior derecha, siempre visible) y el botón "Asistente Sellantes" en el header, que abre directamente el modo asistente de pantalla completa.

Esa función ya está desplegada en el proyecto de Supabase. Para que el asistente funcione (responda en vez de mostrar un error de configuración), necesitas agregar tu propia API key de Gemini como secret del proyecto:

1. Obtén una key en [Google AI Studio](https://aistudio.google.com/apikey). Si vas a tener volumen de uso, habilita billing en el proyecto de Google Cloud asociado (tier gratuito tiene límites de requests/minuto bastante bajos).
2. En el [dashboard de Supabase](https://supabase.com/dashboard) de tu proyecto: **Edge Functions → Secrets**.
3. Agrega el secret `GEMINI_API_KEY` con el valor de tu key.

No hace falta redeploy: la función lee el secret en cada request. Si necesitas modificar y volver a desplegar la función, puedes hacerlo con el MCP de Supabase o con la [Supabase CLI](https://supabase.com/docs/guides/local-development/cli/getting-started):

```bash
supabase functions deploy chat-visitas --project-ref <tu-project-ref>
```

## Reportes por empresa

La pestaña **Reportes** permite navegar por las empresas con visitas registradas, consultar su información y generar un reporte de caracterización individual:

1. Selecciona una empresa (lista con buscador, o navegación anterior/siguiente).
2. Revisa su información de contacto y el historial de visitas.
3. Pulsa **Generar reporte** — se completa una copia de la plantilla en memoria (el archivo de la plantilla nunca se modifica).
4. Pulsa **Descargar reporte** para guardar el `.docx` resultante.

El reporte se genera a partir de la plantilla `public/templates/FormatoRegistroCaracterizacion.docx` (accesible en runtime en `/templates/...`), completada con [docxtemplater](https://docxtemplater.com/) para preservar el formato y los estilos originales. Solo se completan los campos con dato real disponible (identificación, contacto, consumos); las secciones que requieren información no capturada por el dashboard (ej. estados financieros, estructura societaria) se dejan tal cual en la plantilla, sin inventar contenido. Al final se agrega la sección **VISITAS COMERCIALES** con el historial cronológico completo de esa empresa (vacía si no tiene visitas).

Para modificar la plantilla: edítala en Word/Google Docs conservando los tags `{razon_social}`, `{nit}`, `{direccion}`, `{telefono}`, `{forma_pago}`, `{contacto_nombre}`, `{contacto_cargo}`, `{contacto_telefono}`, `{contacto_email}`, `{consumos}` y el bloque `{#visitas}...{fecha}...{resumen}...{/visitas}`, y vuelve a guardarla en la misma ruta.

## Estructura del proyecto

```
src/
  components/     Componentes de UI (KPIs, filtros, gráficos, tabla/tarjetas, detalle, chat)
  hooks/          Hooks de datos y estado (useVisitas, useSalidas, useChat, useTheme)
  lib/            Cliente de Supabase, tipos, formateo, agregación y generación de reportes (report.ts)
  views/          Vistas de cada sección del dashboard (VisitasView, SalidasView, ReportesView)
public/
  templates/      Plantilla .docx del reporte de caracterización
supabase/
  functions/
    chat-visitas/ Edge Function del asistente de IA (consulta ambas tablas)
```

## Fuente de datos

Toda la información se lee en vivo desde las tablas `visitas` y `salidas_almacen` de Supabase (sin datos mock). Ambas tablas tienen una política de RLS de solo lectura (`SELECT`) habilitada para el rol `anon`.
