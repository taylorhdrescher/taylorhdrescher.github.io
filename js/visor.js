// Visor de imagens: clique num print para ver grande; setas passam, Esc fecha.
export function ligarVisor() {
  const visor = document.querySelector(".visor");
  if (!visor || typeof visor.showModal !== "function") return;
  const img = visor.querySelector("[data-visor-img]");
  const legenda = visor.querySelector("[data-visor-legenda]");
  const posicao = visor.querySelector("[data-visor-posicao]");
  let lista = [];
  let atual = 0;
  let origem = null;

  const mostrar = (i) => {
    atual = (i + lista.length) % lista.length;
    const alvo = lista[atual].querySelector("img");
    img.src = lista[atual].dataset.ampliar;
    img.width = alvo.naturalWidth || Number(alvo.getAttribute("width"));
    img.height = alvo.naturalHeight || Number(alvo.getAttribute("height"));
    img.alt = alvo.alt;
    legenda.textContent = alvo.alt;
    posicao.textContent = `${atual + 1} de ${lista.length}`;
  };

  document.addEventListener("click", (e) => {
    const botao = e.target.closest("[data-ampliar]");
    if (!botao) return;
    // Só as imagens dos projetos visíveis entram na sequência.
    lista = [...document.querySelectorAll("[data-ampliar]")].filter((b) => !b.closest("[hidden]"));
    origem = botao;
    mostrar(lista.indexOf(botao));
    visor.showModal();
  });

  visor.addEventListener("click", (e) => {
    const acao = e.target.closest("[data-visor]")?.dataset.visor;
    if (acao === "anterior") mostrar(atual - 1);
    else if (acao === "proxima") mostrar(atual + 1);
    else if (acao === "fechar" || e.target === visor) visor.close();
  });
  visor.addEventListener("keydown", (e) => {
    if (e.key === "ArrowLeft") { e.preventDefault(); mostrar(atual - 1); }
    if (e.key === "ArrowRight") { e.preventDefault(); mostrar(atual + 1); }
  });
  // Ao fechar, o foco volta para o print que abriu o visor.
  visor.addEventListener("close", () => origem?.focus());
}
