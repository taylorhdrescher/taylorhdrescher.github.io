// Botões que copiam um texto (o e-mail do contato).
export function ligarCopiar() {
  for (const botao of document.querySelectorAll("[data-copiar]")) {
    const rotulo = botao.textContent;
    botao.addEventListener("click", async () => {
      try {
        await navigator.clipboard.writeText(botao.dataset.copiar);
        botao.textContent = "Copiado";
      } catch {
        botao.textContent = "Não deu para copiar";
      }
      setTimeout(() => { botao.textContent = rotulo; }, 1800);
    });
  }
}
