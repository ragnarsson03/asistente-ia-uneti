const STORAGE_KEY = "uneti_faq_chat_v1";
const form = document.getElementById("chat-form");
const input = document.getElementById("prompt-input");
const submitBtn = document.getElementById("submit-btn");
const statusText = document.getElementById("status-text");
const messagesEl = document.getElementById("messages");
const emptyState = document.getElementById("empty-state");
const errorBox = document.getElementById("error-box");
const clearBtn = document.getElementById("clear-btn");
const fileInput = document.getElementById("file-input");
const filePreview = document.getElementById("file-preview");
const fileNameEl = document.getElementById("file-name");
const removeFileBtn = document.getElementById("remove-file");

let history = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
let pendingFile = null; // { name, mimeType, data }

renderHistory();

document.querySelectorAll(".chip").forEach((chip) => {
  chip.addEventListener("click", () => {
    input.value = chip.dataset.q;
    input.focus();
  });
});

clearBtn.addEventListener("click", () => {
  history = [];
  localStorage.removeItem(STORAGE_KEY);
  renderHistory();
});

fileInput.addEventListener("change", () => {
  const file = fileInput.files[0];
  if (!file) return;
  if (file.size > 4 * 1024 * 1024) {
    showError("El archivo supera el límite de 4 MB.");
    fileInput.value = "";
    return;
  }
  const reader = new FileReader();
  reader.onload = () => {
    const base64 = reader.result.split(",")[1];
    pendingFile = {
      name: file.name,
      mimeType: file.type || "text/plain",
      data: base64,
    };
    fileNameEl.textContent = `📎 ${file.name}`;
    filePreview.classList.remove("hidden");
    hideError();
  };
  reader.readAsDataURL(file);
});

removeFileBtn.addEventListener("click", clearAttachment);

form.addEventListener("submit", async (e) => {
  e.preventDefault();
  const prompt = input.value.trim();
  if (!prompt && !pendingFile) return;

  const userMsg = {
    role: "user",
    text: prompt || "(Archivo adjunto)",
    attachment: pendingFile ? pendingFile.name : null,
  };
  addMessage(userMsg);

  const payload = { prompt: prompt || "Analiza este archivo de forma breve.", file: pendingFile };
  input.value = "";
  clearAttachment();
  setLoading(true);
  hideError();

  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), 25000);

  try {
    const res = await fetch("/api/chat", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
      signal: controller.signal,
    });

    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(data.error || `Error del servidor (${res.status})`);
    if (!data.reply) throw new Error("La API devolvió una respuesta vacía.");

    addMessage({ role: "bot", text: data.reply, model: data.model || "IA" });
  } catch (err) {
    const msg =
      err.name === "AbortError"
        ? "Tiempo de espera agotado (25s). Intenta de nuevo."
        : err.message || "Error de conexión con la API.";
    showError(msg);
  } finally {
    clearTimeout(timeoutId);
    setLoading(false);
  }
});

function addMessage(msg) {
  history.push(msg);
  localStorage.setItem(STORAGE_KEY, JSON.stringify(history));
  renderHistory();
}

function renderHistory() {
  messagesEl.querySelectorAll(".msg").forEach((el) => el.remove());
  emptyState.classList.toggle("hidden", history.length > 0);

  history.forEach((m) => {
    const div = document.createElement("div");
    div.className = `msg ${m.role}`;
    div.textContent = m.text;
    if (m.attachment || m.model) {
      const meta = document.createElement("div");
      meta.className = "msg-meta";
      meta.textContent = m.attachment ? `📎 ${m.attachment}` : m.model;
      div.appendChild(meta);
    }
    messagesEl.appendChild(div);
  });
  messagesEl.scrollTop = messagesEl.scrollHeight;
}

function clearAttachment() {
  pendingFile = null;
  fileInput.value = "";
  filePreview.classList.add("hidden");
}

function setLoading(isLoading) {
  submitBtn.disabled = isLoading;
  submitBtn.textContent = isLoading ? "..." : "Enviar";
  statusText.textContent = isLoading ? "Consultando IA..." : "";
}

function showError(message) {
  errorBox.textContent = message;
  errorBox.classList.remove("hidden");
}

function hideError() {
  errorBox.classList.add("hidden");
  errorBox.textContent = "";
}
