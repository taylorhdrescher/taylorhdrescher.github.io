// No índice, passar o mouse numa linha mostra o print do projeto ao lado do cursor.
// Só em telas com mouse: no toque a linha já leva direto ao projeto.
export function ligarPreviaDoIndice() {
  const previa = document.querySelector(".previa-indice");
  if (!previa || !window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;
  const linhas = document.querySelectorAll(".indice a[data-previa]");
  const mover = (e) => {
    const largura = previa.offsetWidth || 320;
    const x = Math.min(e.clientX + 24, window.innerWidth - largura - 16);
    previa.style.transform = `translate(${x}px, ${e.clientY - 90}px)`;
  };
  for (const linha of linhas) {
    linha.addEventListener("pointerenter", (e) => {
      previa.src = linha.dataset.previa;
      previa.hidden = false;
      mover(e);
    });
    linha.addEventListener("pointermove", mover);
    linha.addEventListener("pointerleave", () => { previa.hidden = true; });
  }
}
