/**
 * Plano de paradas do EV Route Charger, adaptado de planStops (js/geo.js),
 * getPlanningRange (js/car.js) e chargingMinutes (js/utils.js) do repositório
 * taylorhdrescher/ev-route-charger, sem o mapa: aqui a rota é só a distância.
 *
 * Regra: sai com a bateria atual, para quando sobrar só a reserva (chegadaPct),
 * recarrega até saidaPct e repete. Nenhum trecho passa do alcance.
 */

const limitar = (v, min, max) => Math.min(max, Math.max(min, Number(v) || 0));

export function planejarParadas({
  distanciaKm,
  autonomiaKm,
  bateriaPct = 100,
  chegadaPct = 10,
  saidaPct = 80,
  capacidadeKwh = 50,
  potenciaKw = 50,
  maxParadas = 12,
}) {
  const total = Math.max(0, Number(distanciaKm) || 0);
  const autonomia = Math.max(0, Number(autonomiaKm) || 0);
  const bateria = limitar(bateriaPct, 0, 100);
  const chegada = limitar(chegadaPct, 0, 100);
  const saida = limitar(saidaPct, 0, 100);
  const vazio = { paradas: [], alcanceUtilKm: 0, entreParadasKm: 0, recargaMin: 0, energiaKwh: 0, chegadaPct: null, maiorTrechoKm: total, possivel: false };
  if (!total || !autonomia) return vazio;

  const alcanceUtilKm = Math.round((autonomia * Math.max(0, bateria - chegada)) / 100);
  const entreParadasKm = autonomia * ((saida - chegada) / 100);
  const energiaPorParada = (Math.max(1, Number(capacidadeKwh) || 50) * Math.max(0, saida - chegada)) / 100;
  const minPorParada = Math.round((energiaPorParada / (Number(potenciaKw) > 0 ? Number(potenciaKw) : 22)) * 60);

  const paradas = [];
  if (total > alcanceUtilKm && entreParadasKm > 0) {
    let km = Math.max(1, alcanceUtilKm);
    while (km < total - 1 && paradas.length < maxParadas) {
      paradas.push({ n: paradas.length + 1, km, recargaMin: minPorParada });
      km += entreParadasKm;
    }
  }

  const marcos = [0, ...paradas.map((p) => p.km), total];
  const trechos = marcos.slice(1).map((k, i) => k - marcos[i]);
  const ultimoKm = paradas.length ? paradas.at(-1).km : 0;
  const pctNoInicioDoUltimo = paradas.length ? saida : bateria;
  const chegadaFinal = pctNoInicioDoUltimo - ((total - ultimoKm) / autonomia) * 100;
  const cobreTudo = paradas.length < maxParadas || ultimoKm + entreParadasKm >= total - 1;

  return {
    paradas,
    alcanceUtilKm,
    entreParadasKm,
    recargaMin: paradas.length * minPorParada,
    energiaKwh: paradas.length * energiaPorParada,
    chegadaPct: Math.round(chegadaFinal),
    maiorTrechoKm: Math.max(...trechos),
    possivel: cobreTudo && chegadaFinal >= 0 && (paradas.length === 0 || entreParadasKm > 0),
  };
}

/**
 * Pontos do gráfico da bateria: [km, %]. A recarga é um salto vertical
 * no mesmo km, da reserva até o nível de saída.
 */
export function curvaBateria(plano, { distanciaKm, autonomiaKm, bateriaPct = 100, saidaPct = 80 }) {
  const autonomia = Number(autonomiaKm) || 0;
  const total = Number(distanciaKm) || 0;
  if (!autonomia || !total) return [];
  const pontos = [[0, bateriaPct]];
  let pct = bateriaPct;
  let km = 0;
  for (const p of plano.paradas) {
    pct -= ((p.km - km) / autonomia) * 100;
    pontos.push([p.km, pct], [p.km, saidaPct]);
    pct = saidaPct;
    km = p.km;
  }
  pontos.push([total, pct - ((total - km) / autonomia) * 100]);
  return pontos;
}
