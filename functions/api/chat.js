export async function onRequestPost(context) {
  const { request, env } = context;

  let body;
  try {
    body = await request.json();
  } catch {
    return json({ error: "JSON inválido en la petición." }, 400);
  }

  const prompt = (body?.prompt || "").trim();
  if (!prompt) {
    return json({ error: "La consulta no puede estar vacía." }, 400);
  }

  const apiKey = env.GEMINI_API_KEY;
  if (!apiKey) {
    return json(
      {
        reply:
          "[Modo Mockup] No se detectó GEMINI_API_KEY en Cloudflare. Configúrala en Variables de Entorno (.dev.vars en local) para activar respuestas reales.",
        model: "mockup-local",
      },
      200
    );
  }

  const model = "gemini-2.5-flash";
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey}`;

  try {
    const res = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        system_instruction: {
          parts: [
            {
              text: "Eres un asistente académico claro y conciso de la UNETI (Universidad Nacional Experimental de las Telecomunicaciones e Informática). Responde en español de forma directa.",
            },
          ],
        },
        contents: [{ role: "user", parts: [{ text: prompt }] }],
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
