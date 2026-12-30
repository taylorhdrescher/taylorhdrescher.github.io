// "Como trabalho": cada passo mostra o trecho de código dele ao lado.
// Sem JavaScript, todos os passos e trechos aparecem um embaixo do outro.
export function ligarPassos() {
  const botoes = [...document.querySelectorAll("[data-passo]")];
  const codigos = [...document.querySelectorAll("[data-codigo]")];
  if (botoes.length === 0) return;
  const mostrar = (n) => {
    for (const b of botoes) b.setAttribute("aria-pressed", String(b.dataset.passo === n));
    for (const c of codigos) c.hidden = c.dataset.codigo !== n;
  };
  for (const b of botoes) b.addEventListener("click", () => mostrar(b.dataset.passo));
  mostrar(botoes[0].dataset.passo);
}
