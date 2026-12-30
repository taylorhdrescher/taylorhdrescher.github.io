// Entrada suave dos blocos que ainda estão abaixo da tela.
export function ligarRevelar() {
  if (!("IntersectionObserver" in window)) return;
  const alvos = document.querySelectorAll(".caso, .passo, .ferramentas > div, .trajetoria li");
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
