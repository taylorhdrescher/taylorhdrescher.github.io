// Demonstração do Racha: quanto cada um pagou -> quem paga quem.
import { acertarGrupo, centavosDoTexto, formatarCentavos } from "../logica/racha.js";

const MAX_PESSOAS = 8;

export function ligarRacha() {
  const raiz = document.querySelector('[data-demo="racha"]');
  if (!raiz) return;
  const lista = raiz.querySelector("[data-racha-lista]");
  const resultado = raiz.querySelector("[data-racha-resultado]");
  const mais = raiz.querySelector("[data-racha-mais]");

  let proximoId = 0;
  const pessoas = [
    { nome: "Ana", pagou: "240,00" },
    { nome: "Bruno", pagou: "60,00" },
    { nome: "Carla", pagou: "" },
  ].map((p) => ({ ...p, id: `p${proximoId++}` }));

  const nomeDe = (p, i) => p.nome.trim() || `Pessoa ${i + 1}`;

  function desenharLinhas() {
    lista.replaceChildren(...pessoas.map((p, i) => {
      const linha = document.createElement("div");
      linha.className = "racha-linha";

      const nome = document.createElement("input");
      nome.id = `racha-nome-${p.id}`;
      nome.value = p.nome;
      nome.maxLength = 20;
      nome.autocomplete = "off";
      nome.setAttribute("aria-label", `Nome da pessoa ${i + 1}`);
      nome.addEventListener("input", () => { p.nome = nome.value; calcular(); });

      const valor = document.createElement("input");
      valor.id = `racha-valor-${p.id}`;
      valor.value = p.pagou;
      valor.inputMode = "decimal";
      valor.placeholder = "0,00";
      valor.autocomplete = "off";
      valor.setAttribute("aria-label", `Quanto ${nomeDe(p, i)} pagou, em reais`);
      valor.addEventListener("input", () => { p.pagou = valor.value; calcular(); });

      const remover = document.createElement("button");
      remover.type = "button";
      remover.className = "racha-remover";
      remover.textContent = "×";
      remover.title = "Remover";
      remover.disabled = pessoas.length <= 2;
      remover.setAttribute("aria-label", `Remover ${nomeDe(p, i)}`);
      remover.addEventListener("click", () => {
        pessoas.splice(pessoas.indexOf(p), 1);
        desenharLinhas();
        calcular();
        lista.querySelector("input")?.focus();
      });

      const prefixo = document.createElement("span");
      prefixo.className = "racha-moeda";
      prefixo.textContent = "R$";
      prefixo.setAttribute("aria-hidden", "true");

      linha.append(nome, prefixo, valor, remover);
      return linha;
    }));
    mais.disabled = pessoas.length >= MAX_PESSOAS;
  }

  function calcular() {
    const invalidos = [];
    const pagamentos = pessoas.map((p, i) => {
      const campo = document.getElementById(`racha-valor-${p.id}`);
      const vazio = p.pagou.trim() === "";
      const centavos = vazio ? 0 : centavosDoTexto(p.pagou);
      campo?.setAttribute("aria-invalid", String(centavos === null));
      if (centavos === null) invalidos.push(nomeDe(p, i));
      return { pessoa: p.id, centavos: centavos ?? 0 };
    });
    const nomes = new Map(pessoas.map((p, i) => [p.id, nomeDe(p, i)]));
    const { total, transferencias } = acertarGrupo(pagamentos);

    const partes = [];
    const resumo = document.createElement("p");
    resumo.className = "demo-resumo";
    resumo.textContent = total > 0
      ? `Total de ${formatarCentavos(total)} entre ${pessoas.length} pessoas: ${total % pessoas.length ? "cerca de " : ""}${formatarCentavos(Math.floor(total / pessoas.length))} para cada um.`
      : "Digite quanto alguém pagou para ver o acerto.";
    partes.push(resumo);

    if (invalidos.length) {
      const erro = document.createElement("p");
      erro.className = "demo-erro";
      erro.textContent = `Valor que não deu para ler: ${invalidos.join(", ")}. Use algo como 12,50.`;
      partes.push(erro);
    }

    if (total > 0) {
      const ul = document.createElement("ul");
      ul.className = "racha-acerto";
      for (const t of transferencias) {
        const li = document.createElement("li");
        const quem = document.createElement("span");
        quem.textContent = `${nomes.get(t.de)} paga para ${nomes.get(t.para)}`;
        const quanto = document.createElement("b");
        quanto.textContent = formatarCentavos(t.centavos);
        li.append(quem, quanto);
        ul.append(li);
      }
      if (!transferencias.length) {
        const li = document.createElement("li");
        li.textContent = "Todo mundo pagou a mesma coisa: ninguém deve nada.";
        ul.append(li);
      }
      partes.push(ul);

      const regra = document.createElement("p");
      regra.className = "demo-nota";
      regra.textContent = `${transferencias.length} ${transferencias.length === 1 ? "transferência" : "transferências"} para ${pessoas.length} pessoas. A regra garante no máximo ${pessoas.length - 1}.`;
      partes.push(regra);
    }
    resultado.replaceChildren(...partes);
  }

  mais.addEventListener("click", () => {
    if (pessoas.length >= MAX_PESSOAS) return;
    const nova = { id: `p${proximoId++}`, nome: "", pagou: "" };
    pessoas.push(nova);
    desenharLinhas();
    calcular();
    document.getElementById(`racha-nome-${nova.id}`)?.focus();
  });

  desenharLinhas();
  calcular();
}
