# Asistente FAQ UNETI — Aplicación Web con IA

**Evaluación 1: Creando una aplicación web con IA**
- **Universidad:** UNETI · Trayecto 4 · Sección `6AB-7AB-2026-2`
- **Unidad Curricular:** Inteligencia Artificial (`IA_Base-6AB-7AB-2026-2`)
- **Docente:** Profa. Ivannie Blanco
- **Integrantes:** Frederick Durán · Eliezer González

---

## Objetivo del Proyecto
Desarrollar y desplegar una aplicación web funcional que integre procesamiento de lenguaje natural mediante una API de Inteligencia Artificial preentrenada, manteniendo una interfaz limpia, estado de carga en tiempo real y manejo robusto de errores.

## Arquitectura y Tecnologías
- **Frontend:** HTML5 semántico, CSS3 (diseño responsivo, sin dependencias) y JavaScript moderno (`Fetch API` + `AbortController` para control de *timeouts*).
- **Backend Proxy (Serverless):** Cloudflare Pages Functions (`functions/api/chat.js`) para proteger la clave de API sin exponerla en el navegador.
- **Proveedor de IA:** Google Gemini API (`gemini-3.5-flash-lite`).
- **Hosting y Pruebas:** Cloudflare Pages / túneles `cloudflared`.

## Estructura del Repositorio
```text
asistente-ia-uneti/
├── index.html              # Interfaz de usuario (entrada, sugerencias y área de respuesta)
├── styles.css              # Estilos limpios y responsivos
├── app.js                  # Lógica Fetch API, estados de carga y manejo de errores
├── functions/api/chat.js   # Función serverless proxy hacia Gemini API
├── .dev.vars.example       # Plantilla de variables de entorno locales
└── README.md               # Documentación del proyecto
```

## Ejecución Local
1. Copia `.dev.vars.example` a `.dev.vars` y coloca tu `GEMINI_API_KEY`.
2. Inicia el servidor local con Wrangler:
   ```bash
   npx wrangler pages dev .
   ```
3. *(Opcional)* Expón tu entorno local con dominio temporal usando `cloudflared`:
   ```bash
   cloudflared tunnel --url http://localhost:8788
   ```
