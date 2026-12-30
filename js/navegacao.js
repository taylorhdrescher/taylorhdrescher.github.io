// Barra de leitura no topo e destaque da seção em que a pessoa está.
export function ligarNavegacao() {
  const barra = document.querySelector(".progresso span");
  const links = [...document.querySelectorAll(".topo nav a")];
  const secoes = links.map((a) => document.querySelector(a.getAttribute("href"))).filter(Boolean);

  let agendado = false;
  const atualizar = () => {
    agendado = false;
    const max = document.documentElement.scrollHeight - window.innerHeight;
    if (barra) barra.style.transform = `scaleX(${max > 0 ? Math.min(1, window.scrollY / max) : 0})`;

    // A seção ativa é a última cujo topo já passou da metade de cima da tela.
    const linha = window.innerHeight * 0.35;
    let ativa = null;
    for (const s of secoes) if (s.getBoundingClientRect().top <= linha) ativa = s;
    for (const a of links) {
      if (ativa && a.getAttribute("href") === `#${ativa.id}`) a.setAttribute("aria-current", "true");
      else a.removeAttribute("aria-current");
    }
  };
  const pedir = () => { if (!agendado) { agendado = true; requestAnimationFrame(atualizar); } };
  window.addEventListener("scroll", pedir, { passive: true });
  window.addEventListener("resize", pedir);
  atualizar();
}
