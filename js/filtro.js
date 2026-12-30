// Filtro dos projetos por tecnologia, com aviso para leitores de tela.
export function ligarFiltro() {
  const botoes = [...document.querySelectorAll("[data-filtro]")];
  const casos = [...document.querySelectorAll(".caso")];
  const aviso = document.querySelector("[data-filtro-aviso]");
  for (const botao of botoes) {
    botao.addEventListener("click", () => {
      const filtro = botao.dataset.filtro;
      for (const b of botoes) b.setAttribute("aria-pressed", String(b === botao));
      let visiveis = 0;
      for (const caso of casos) {
        const mostra = filtro === "todos" || caso.dataset.stack.split(" ").includes(filtro);
        caso.hidden = !mostra;
        if (mostra) { visiveis += 1; caso.classList.add("visivel"); }
      }
      if (aviso) {
        const nome = botao.firstChild.textContent.trim();
        aviso.textContent = filtro === "todos" ? `Mostrando os ${visiveis} projetos.` : `Mostrando ${visiveis} ${visiveis === 1 ? "projeto" : "projetos"} com ${nome}.`;
      }
    });
  }
}
