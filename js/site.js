// Comportamentos da página. Tudo aqui é melhoria: sem JavaScript o site continua completo.
// O tema claro ou escuro segue o sistema, só com CSS.
{
  const raiz = document.documentElement;
  raiz.classList.add("js");

  // Filtro por tecnologia.
  const botoes = [...document.querySelectorAll("[data-filtro]")];
  const casos = [...document.querySelectorAll(".caso")];
  const aviso = document.querySelector(".sem-resultado");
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
      if (aviso) aviso.hidden = visiveis > 0;
    });
  }

  // Entrada suave dos blocos que ainda estão abaixo da tela.
  const alvos = document.querySelectorAll(".caso, .principios li, .competencias > div");
  if ("IntersectionObserver" in window) {
    const observador = new IntersectionObserver((entradas) => {
      for (const e of entradas) {
        if (e.isIntersecting) { e.target.classList.add("visivel"); observador.unobserve(e.target); }
      }
    }, { rootMargin: "0px 0px -8% 0px" });
    for (const el of alvos) {
      if (el.getBoundingClientRect().top < window.innerHeight) continue;
      el.classList.add("revelar");
      observador.observe(el);
    }
    // Rede de segurança: nada fica invisível se o navegador não avisar a entrada na tela.
    window.addEventListener("load", () => setTimeout(() => {
      for (const el of document.querySelectorAll(".revelar:not(.visivel)")) {
        if (el.getBoundingClientRect().top < window.innerHeight * 1.5) el.classList.add("visivel");
      }
    }, 1500));
  }
}
