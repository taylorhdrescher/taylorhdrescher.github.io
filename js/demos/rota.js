// Demonstração do EV Route Charger: plano de paradas e gráfico da bateria.
import { planejarParadas, curvaBateria } from "../logica/rota.js";

const KWH = 60;
const RESERVA = 10;
const SAIDA = 80;
const km = new Intl.NumberFormat("pt-BR", { maximumFractionDigits: 0 });
const duracao = (min) => (min >= 60 ? `${Math.floor(min / 60)} h ${String(min % 60).padStart(2, "0")} min` : `${min} min`);

export function ligarRota() {
  const raiz = document.querySelector('[data-demo="rota"]');
  if (!raiz) return;
  const ent = {
    km: document.getElementById("rota-km"),
    autonomia: document.getElementById("rota-autonomia"),
    bateria: document.getElementById("rota-bateria"),
    potencia: document.getElementById("rota-potencia"),
  };
  const grafico = raiz.querySelector("[data-rota-grafico]");
  const resultado = raiz.querySelector("[data-rota-resultado]");
  let atual = null;

  function calcular() {
    const entrada = {
      distanciaKm: Number(ent.km.value),
      autonomiaKm: Number(ent.autonomia.value),
      bateriaPct: Number(ent.bateria.value),
      chegadaPct: RESERVA,
      saidaPct: SAIDA,
      capacidadeKwh: KWH,
      potenciaKw: Number(ent.potencia.value),
    };
    raiz.querySelector('[data-rota-saida="km"]').textContent = `${km.format(entrada.distanciaKm)} km`;
    raiz.querySelector('[data-rota-saida="autonomia"]').textContent = `${km.format(entrada.autonomiaKm)} km`;
    raiz.querySelector('[data-rota-saida="bateria"]').textContent = `${entrada.bateriaPct}%`;

    const plano = planejarParadas(entrada);
    atual = { entrada, plano, curva: curvaBateria(plano, entrada) };
    desenhar();

    const n = plano.paradas.length;
    const resumo = document.createElement("p");
    resumo.className = "demo-resumo";
    resumo.textContent = n === 0
      ? `Sem paradas: chega com ${plano.chegadaPct}% de bateria.`
      : `${n} ${n === 1 ? "parada" : "paradas"}, ${duracao(plano.recargaMin)} de recarga no total, chegada com ${plano.chegadaPct}%.`;
    const ul = document.createElement("ul");
    ul.className = "rota-paradas";
    for (const p of plano.paradas) {
      const li = document.createElement("li");
      li.textContent = `Parada ${p.n}: km ${km.format(p.km)}, ${duracao(p.recargaMin)}`;
      ul.append(li);
    }
    const partes = [resumo, ul];
    if (!plano.possivel) {
      const aviso = document.createElement("p");
      aviso.className = "demo-erro";
      aviso.textContent = "Viagem longa demais para o limite de 12 paradas da demonstração.";
      partes.push(aviso);
    }
    resultado.replaceChildren(...partes);
  }

  // O gráfico é desenhado na largura real do espaço, e redesenhado se ela mudar.
  function desenhar() {
    if (!atual) return;
    const { entrada, plano, curva } = atual;
    const L = Math.max(260, grafico.clientWidth);
    const A = 190;
    const m = { e: 34, d: 12, t: 14, b: 26 };
    const x = (k) => m.e + (k / entrada.distanciaKm) * (L - m.e - m.d);
    const y = (p) => m.t + (1 - Math.max(0, p) / 100) * (A - m.t - m.b);
    const linha = curva.map(([k, p], i) => `${i ? "L" : "M"}${x(k).toFixed(1)},${y(p).toFixed(1)}`).join("");
    const area = `${linha}L${x(entrada.distanciaKm).toFixed(1)},${y(0)}L${x(0)},${y(0)}Z`;
    const marcas = plano.paradas.map((p) =>
      `<line class="g-parada" x1="${x(p.km).toFixed(1)}" x2="${x(p.km).toFixed(1)}" y1="${y(RESERVA)}" y2="${y(SAIDA)}"/>` +
      `<circle class="g-ponto" cx="${x(p.km).toFixed(1)}" cy="${y(RESERVA)}" r="4"/>`).join("");
    const rotulosKm = [0, entrada.distanciaKm / 2, entrada.distanciaKm].map((k, i) =>
      `<text class="g-rotulo" x="${x(k).toFixed(1)}" y="${A - 6}" text-anchor="${["start", "middle", "end"][i]}">${km.format(k)} km</text>`).join("");
    grafico.innerHTML = `
      <svg viewBox="0 0 ${L} ${A}" width="${L}" height="${A}" role="img" aria-label="Bateria ao longo da viagem: ${plano.paradas.length} recargas, chegada com ${plano.chegadaPct}%">
        <line class="g-grade" x1="${m.e}" x2="${L - m.d}" y1="${y(100)}" y2="${y(100)}"/>
        <line class="g-grade" x1="${m.e}" x2="${L - m.d}" y1="${y(SAIDA)}" y2="${y(SAIDA)}"/>
        <line class="g-reserva" x1="${m.e}" x2="${L - m.d}" y1="${y(RESERVA)}" y2="${y(RESERVA)}"/>
        <line class="g-eixo" x1="${m.e}" x2="${L - m.d}" y1="${y(0)}" y2="${y(0)}"/>
        <text class="g-rotulo" x="${m.e - 6}" y="${y(100) + 4}" text-anchor="end">100%</text>
        <text class="g-rotulo" x="${m.e - 6}" y="${y(SAIDA) + 4}" text-anchor="end">80%</text>
        <text class="g-rotulo g-rotulo-reserva" x="${m.e - 6}" y="${y(RESERVA) + 4}" text-anchor="end">10%</text>
        <path class="g-area" d="${area}"/>
        <path class="g-linha" d="${linha}"/>
        ${marcas}
        ${rotulosKm}
      </svg>`;
  }

  for (const c of Object.values(ent)) c.addEventListener("input", calcular);
  const observador = new ResizeObserver(desenhar);
  observador.observe(grafico);
  calcular();
}
