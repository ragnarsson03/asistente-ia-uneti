export async function onRequestPost(context) {
  const { request, env } = context;

  let body;
  try {
    body = await request.json();
  } catch {
    return json({ error: "JSON inválido en la petición." }, 400);
  }

  const prompt = (body?.prompt || "").trim();
  const file = body?.file || null;
  if (!prompt && !file) {
    return json({ error: "La consulta no puede estar vacía." }, 400);
  }

  const apiKey = env.GEMINI_API_KEY;
  if (!apiKey) {
    return json(
      {
        reply:
          "[Modo Mockup] Configura GEMINI_API_KEY en Cloudflare para activar respuestas reales.",
        model: "mockup-local",
      },
      200
    );
  }

  const parts = [];
  if (file?.data && file?.mimeType) {
    parts.push({ inlineData: { mimeType: file.mimeType, data: file.data } });
  }
  parts.push({ text: prompt || "Analiza brevemente el archivo adjunto." });

  const model = "gemini-3.5-flash-lite";
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey}`;

  try {
    const res = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        system_instruction: {
          parts: [
            {
              text: "Eres el asistente académico de la UNETI. Responde en español de forma MUY breve, clara y directa (máximo 4 líneas o 3 puntos cortos). No uses formato Markdown ni asteriscos.",
            },
          ],
        },
        contents: [{ role: "user", parts }],
      }),
    });

    const data = await res.json();
    if (!res.ok) {
      return json({ error: data?.error?.message || "Error al consultar Gemini API." }, res.status);
    }

    const reply = data?.candidates?.[0]?.content?.parts?.[0]?.text?.trim();
    if (!reply) {
      return json({ error: "Respuesta vacía de la API de IA." }, 502);
    }

    return json({ reply, model }, 200);
  } catch {
    return json({ error: "Fallo de red al conectar con el proveedor de IA." }, 502);
  }
}

function json(payload, status = 200) {
  return new Response(JSON.stringify(payload), {
    status,
    headers: { "Content-Type": "application/json; charset=utf-8" },
  });
}
