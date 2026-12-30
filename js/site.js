// Comportamentos da página. Tudo aqui é melhoria: sem JavaScript o site continua completo.
(() => {
  "use strict";
  const raiz = document.documentElement;
  raiz.classList.add("js");

  // Tema: segue o sistema até a pessoa escolher; a escolha fica salva no navegador.
  const botaoTema = document.querySelector(".tema");
  const sistemaEscuro = window.matchMedia("(prefers-color-scheme: dark)");
  const temaAtual = () => raiz.dataset.tema || (sistemaEscuro.matches ? "escuro" : "claro");
  botaoTema?.addEventListener("click", () => {
    const novo = temaAtual() === "escuro" ? "claro" : "escuro";
    raiz.dataset.tema = novo;
    try { localStorage.setItem("tema", novo); } catch (e) { /* modo privado: não salva */ }
  });

  // Borda do topo só depois de rolar.
  const topo = document.querySelector(".topo");
  const marcarTopo = () => topo?.classList.toggle("rolou", window.scrollY > 8);
  marcarTopo();
  window.addEventListener("scroll", marcarTopo, { passive: true });

  // Filtro por tecnologia.
  const botoes = [...document.querySelectorAll("[data-filtro]")];
  const casos = [...document.querySelectorAll(".caso")];
  const aviso = document.querySelector(".sem-resultado");
  botoes.forEach((botao) => botao.addEventListener("click", () => {
    const filtro = botao.dataset.filtro;
    botoes.forEach((b) => b.setAttribute("aria-pressed", String(b === botao)));
    let visiveis = 0;
    casos.forEach((caso) => {
      const mostra = filtro === "todos" || caso.dataset.stack.split(" ").includes(filtro);
      caso.hidden = !mostra;
      if (mostra) { visiveis += 1; caso.classList.add("visivel"); }
    });
    if (aviso) aviso.hidden = visiveis > 0;
  }));

  // Entrada suave dos blocos ao aparecerem na tela.
  const alvos = document.querySelectorAll(".caso, .principios li, .competencias > div");
  if ("IntersectionObserver" in window) {
    const observador = new IntersectionObserver((entradas) => {
      entradas.forEach((e) => {
        if (e.isIntersecting) { e.target.classList.add("visivel"); observador.unobserve(e.target); }
      });
    }, { rootMargin: "0px 0px -8% 0px" });
    alvos.forEach((el) => {
      // Só anima o que ainda está abaixo da tela; o resto já aparece pronto.
      if (el.getBoundingClientRect().top < window.innerHeight) return;
      el.classList.add("revelar");
      observador.observe(el);
    });
    // Rede de segurança: nada fica invisível se o navegador não avisar a entrada na tela.
    window.addEventListener("load", () => setTimeout(() => {
      document.querySelectorAll(".revelar:not(.visivel)").forEach((el) => {
        if (el.getBoundingClientRect().top < window.innerHeight * 1.5) el.classList.add("visivel");
      });
    }, 1500));
  }
})();
