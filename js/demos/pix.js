// Demonstração do Fechamento: gera um BR Code e explica cada campo.
import { brCode, lerCampos, crcConfere } from "../logica/pix.js";
import { centavosDoTexto } from "../logica/racha.js";

const SIGNIFICADO = {
  "00": "Versão do formato",
  "26": "Conta Pix: o domínio br.gov.bcb.pix e a chave",
  "52": "Categoria do comerciante (0000 = não informada)",
  "53": "Moeda: 986 é o código do real",
  "54": "Valor",
  "58": "País",
  "59": "Nome de quem recebe, sem acentos",
  "60": "Cidade, sem acentos",
  "62": "Identificador da cobrança (txid)",
  "63": "CRC16: o banco recalcula e recusa o código se não bater",
};

export function ligarPix() {
  const raiz = document.querySelector('[data-demo="pix"]');
  if (!raiz) return;
  const campos = ["valor", "nome", "cidade", "chave"].map((n) => document.getElementById(`pix-${n}`));
  const saida = raiz.querySelector("[data-pix-codigo]");
  const legenda = raiz.querySelector("[data-pix-legenda]");
  const selo = raiz.querySelector("[data-pix-crc]");
  const copiar = raiz.querySelector("[data-pix-copiar]");
  const adulterar = raiz.querySelector("[data-pix-adulterar]");
  let codigo = "";

  const explicar = (parte) => {
    for (const s of saida.querySelectorAll(".ativo")) s.classList.remove("ativo");
    parte.classList.add("ativo");
    legenda.textContent = `Campo ${parte.dataset.id}, ${parte.dataset.tamanho} caracteres. ${SIGNIFICADO[parte.dataset.id] ?? ""}: ${parte.dataset.valor}`;
  };

  function gerar() {
    const [valor, nome, cidade, chave] = campos.map((c) => c.value);
    const centavos = centavosDoTexto(valor);
    campos[0].setAttribute("aria-invalid", String(!centavos));
    try {
      if (!centavos) throw new Error("Digite um valor maior que zero, como 180,00.");
      if (!chave.trim()) throw new Error("Digite uma chave Pix.");
      codigo = brCode({ chave, nome, cidade, centavos, txid: "PORTFOLIO1" });
    } catch (erro) {
      codigo = "";
      saida.replaceChildren();
      legenda.textContent = erro.message;
      selo.textContent = "";
      copiar.disabled = true;
      adulterar.disabled = true;
      return;
    }
    copiar.disabled = false;
    adulterar.disabled = false;
    desenhar();
  }

  function desenhar() {
    let exibido = codigo;
    if (adulterar.getAttribute("aria-pressed") === "true") {
      // Troca o primeiro dígito do valor e mantém o CRC antigo, como faria um golpe.
      const valor = lerCampos(codigo).find((c) => c.id === "54");
      const inicio = codigo.indexOf(valor.bruto) + 4;
      const novo = valor.valor[0] === "9" ? "1" : String(Number(valor.valor[0]) + 1);
      exibido = codigo.slice(0, inicio) + novo + codigo.slice(inicio + 1);
    }
    const partes = lerCampos(exibido).map((c, i) => {
      const s = document.createElement("span");
      s.className = `pix-parte tom${i % 2}${c.id === "63" ? " crc" : ""}`;
      s.tabIndex = 0;
      s.textContent = c.bruto;
      s.dataset.id = c.id;
      s.dataset.tamanho = String(c.tamanho);
      s.dataset.valor = c.valor;
      s.addEventListener("pointerenter", () => explicar(s));
      s.addEventListener("focus", () => explicar(s));
      s.addEventListener("click", () => explicar(s));
      return s;
    });
    saida.replaceChildren(...partes);
    const ok = crcConfere(exibido);
    selo.textContent = ok ? "CRC confere: o banco aceita o código" : "CRC não confere: o banco recusaria este código";
    selo.classList.toggle("falhou", !ok);
    legenda.textContent = "Toque numa parte do código.";
  }

  for (const c of campos) c.addEventListener("input", gerar);
  adulterar.addEventListener("click", () => {
    adulterar.setAttribute("aria-pressed", String(adulterar.getAttribute("aria-pressed") !== "true"));
    if (codigo) desenhar();
  });
  copiar.addEventListener("click", async () => {
    try {
      await navigator.clipboard.writeText(codigo);
      copiar.textContent = "Copiado";
    } catch {
      copiar.textContent = "Não deu para copiar";
    }
    setTimeout(() => { copiar.textContent = "Copiar código"; }, 1800);
  });
  gerar();
}
