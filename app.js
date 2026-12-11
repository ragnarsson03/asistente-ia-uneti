const form = document.getElementById("chat-form");
const input = document.getElementById("prompt-input");
const submitBtn = document.getElementById("submit-btn");
const statusText = document.getElementById("status-text");
const responseBox = document.getElementById("response-box");
const responseContent = document.getElementById("response-content");
const modelTag = document.getElementById("model-tag");
const errorBox = document.getElementById("error-box");

document.querySelectorAll(".chip").forEach((chip) => {
  chip.addEventListener("click", () => {
    input.value = chip.dataset.q;
    input.focus();
  });
});

form.addEventListener("submit", async (e) => {
  e.preventDefault();
  const prompt = input.value.trim();
  if (!prompt) return;

  setLoading(true);
  hideError();

  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), 20000);

  try {
    const res = await fetch("/api/chat", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ prompt }),
      signal: controller.signal,
    });

    const data = await res.json().catch(() => ({}));

    if (!res.ok) {
      throw new Error(data.error || `Error del servidor (${res.status})`);
    }

    if (!data.reply) {
      throw new Error("La API devolvió una respuesta vacía.");
    }

    responseContent.textContent = data.reply;
    modelTag.textContent = data.model || "IA";
    responseBox.classList.remove("hidden");
  } catch (err) {
    const msg =
      err.name === "AbortError"
        ? "Tiempo de espera agotado (20s). Intenta de nuevo."
        : err.message || "Error de conexión con la API.";
    showError(msg);
  } finally {
    clearTimeout(timeoutId);
    setLoading(false);
  }
});

function setLoading(isLoading) {
  submitBtn.disabled = isLoading;
  submitBtn.textContent = isLoading ? "Consultando..." : "Consultar IA";
  statusText.textContent = isLoading ? "Procesando respuesta con IA..." : "";
}

function showError(message) {
  errorBox.textContent = message;
  errorBox.classList.remove("hidden");
}

function hideError() {
  errorBox.classList.add("hidden");
  errorBox.textContent = "";
}
