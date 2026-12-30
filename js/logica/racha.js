/**
 * Regras de dinheiro do Racha, adaptadas de src/lib/money.ts do repositório
 * taylorhdrescher/racha. Funções puras, valores sempre em CENTAVOS inteiros.
 */

/** Aceita "12", "12,5", "12,50", "12.50", "1.234,56" e "R$ 12,50". Devolve null se inválido. */
export function centavosDoTexto(entrada) {
  const s = String(entrada ?? "").replace(/R\$/i, "").replace(/\s/g, "");
  if (s.length === 0) return null;

  let normalizado;
  if (/^\d{1,3}(\.\d{3})+(,\d{1,2})?$/.test(s)) normalizado = s.replace(/\./g, "").replace(",", ".");
  else if (/^\d+(,\d{1,2})?$/.test(s)) normalizado = s.replace(",", ".");
  else if (/^\d+(\.\d{1,2})?$/.test(s)) normalizado = s;
  else return null;

  const [reais, centavos = ""] = normalizado.split(".");
  const total = Number(reais) * 100 + Number(centavos.padEnd(2, "0"));
  return Number.isSafeInteger(total) ? total : null;
}

const brl = new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" });
/** 1250 -> "R$ 12,50" */
export const formatarCentavos = (centavos) => brl.format(centavos / 100);

/**
 * Divide igualmente sem perder centavo: os centavos que sobram vão, um para
 * cada, para as primeiras pessoas. R$ 10,00 / 3 = 334 + 333 + 333.
 */
export function dividirIgual(totalCentavos, pessoas) {
  if (!Number.isInteger(totalCentavos) || totalCentavos <= 0) {
    throw new Error("O valor precisa ser um inteiro positivo de centavos.");
  }
  const unicas = [...new Set(pessoas)];
  if (unicas.length === 0) throw new Error("É preciso pelo menos uma pessoa para dividir.");
  const base = Math.floor(totalCentavos / unicas.length);
  const resto = totalCentavos % unicas.length;
  return unicas.map((pessoa, i) => ({ pessoa, centavos: base + (i < resto ? 1 : 0) }));
}

/**
 * Saldo de cada pessoa: positivo = tem a receber; negativo = deve.
 * despesas: [{ pagou, centavos, partes: [{ pessoa, centavos }] }]. A soma é sempre zero.
 */
export function calcularSaldos(pessoas, despesas) {
  const saldos = new Map(pessoas.map((p) => [p, 0]));
  const somar = (p, c) => saldos.set(p, (saldos.get(p) ?? 0) + c);
  for (const d of despesas) {
    somar(d.pagou, d.centavos);
    for (const parte of d.partes) somar(parte.pessoa, -parte.centavos);
  }
  return saldos;
}

/**
 * Guloso: quem mais deve paga para quem mais tem a receber, até zerar.
 * Com N pessoas, no máximo N - 1 transferências. Empate desempata pelo nome,
 * para o resultado ser sempre o mesmo.
 */
export function sugerirTransferencias(saldos) {
  const ordem = (a, b) => b.centavos - a.centavos || a.pessoa.localeCompare(b.pessoa);
  const credores = [...saldos].filter(([, c]) => c > 0).map(([pessoa, centavos]) => ({ pessoa, centavos })).sort(ordem);
  const devedores = [...saldos].filter(([, c]) => c < 0).map(([pessoa, c]) => ({ pessoa, centavos: -c })).sort(ordem);

  const transferencias = [];
  let i = 0;
  let j = 0;
  while (i < credores.length && j < devedores.length) {
    const credor = credores[i];
    const devedor = devedores[j];
    const valor = Math.min(credor.centavos, devedor.centavos);
    transferencias.push({ de: devedor.pessoa, para: credor.pessoa, centavos: valor });
    credor.centavos -= valor;
    devedor.centavos -= valor;
    if (credor.centavos === 0) i++;
    if (devedor.centavos === 0) j++;
  }
  return transferencias;
}

/**
 * Atalho da demonstração: cada pessoa informa quanto pagou, e tudo é
 * dividido igualmente entre todos. Devolve o total, os saldos e o acerto.
 */
export function acertarGrupo(pagamentos) {
  const pessoas = pagamentos.map((p) => p.pessoa);
  const despesas = pagamentos
    .filter((p) => p.centavos > 0)
    .map((p) => ({ pagou: p.pessoa, centavos: p.centavos, partes: dividirIgual(p.centavos, pessoas) }));
  const saldos = calcularSaldos(pessoas, despesas);
  const total = despesas.reduce((s, d) => s + d.centavos, 0);
  return { total, saldos, transferencias: sugerirTransferencias(saldos) };
}
