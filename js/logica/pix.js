/**
 * BR Code do Pix (o "copia e cola"), adaptado de api/app/pix.py do repositório
 * taylorhdrescher/fechamento. Segue o padrão EMV QRCPS-MPM do Banco Central:
 * campos "ID + tamanho com 2 dígitos + valor", terminando com um CRC16.
 */

function campo(id, valor) {
  if (valor.length > 99) throw new Error(`Campo ${id} passa de 99 caracteres.`);
  return `${id}${String(valor.length).padStart(2, "0")}${valor}`;
}

/** CRC16-CCITT (polinômio 0x1021, valor inicial 0xFFFF), em hexadecimal maiúsculo. */
export function crc16(texto) {
  let crc = 0xffff;
  for (const byte of new TextEncoder().encode(texto)) {
    crc ^= byte << 8;
    for (let i = 0; i < 8; i++) {
      crc = crc & 0x8000 ? (crc << 1) ^ 0x1021 : crc << 1;
      crc &= 0xffff;
    }
  }
  return crc.toString(16).toUpperCase().padStart(4, "0");
}

/** O BR Code aceita só ASCII simples: tira acentos, símbolos e corta no limite. */
export function limpar(texto, tamanho) {
  const semAcento = String(texto).normalize("NFKD").replace(/[^\x00-\x7F]/g, "");
  const limpo = semAcento.replace(/[^A-Za-z0-9 .-]/g, "").trim();
  return (limpo || "NA").slice(0, tamanho).toUpperCase();
}

/** 1050 -> "10.50", sem passar por número quebrado. */
const valorTexto = (centavos) => `${Math.floor(centavos / 100)}.${String(centavos % 100).padStart(2, "0")}`;

export function brCode({ chave, nome, cidade, centavos, txid }) {
  if (!Number.isInteger(centavos) || centavos <= 0) throw new Error("Valor do Pix deve ser maior que zero.");
  const conta = campo("00", "br.gov.bcb.pix") + campo("01", String(chave).trim());
  const corpo =
    campo("00", "01") +
    campo("26", conta) +
    campo("52", "0000") +
    campo("53", "986") +
    campo("54", valorTexto(centavos)) +
    campo("58", "BR") +
    campo("59", limpar(nome, 25)) +
    campo("60", limpar(cidade, 15)) +
    campo("62", campo("05", txid)) +
    "6304";
  return corpo + crc16(corpo);
}

/** Separa o código nos campos de primeiro nível, para mostrar cada parte. */
export function lerCampos(codigo) {
  const campos = [];
  let i = 0;
  while (i + 4 <= codigo.length) {
    const id = codigo.slice(i, i + 2);
    const tamanho = Number(codigo.slice(i + 2, i + 4));
    if (!Number.isInteger(tamanho)) throw new Error("Código malformado.");
    const valor = codigo.slice(i + 4, i + 4 + tamanho);
    if (valor.length !== tamanho) throw new Error("Código malformado.");
    campos.push({ id, tamanho, valor, bruto: codigo.slice(i, i + 4 + tamanho) });
    i += 4 + tamanho;
  }
  if (i !== codigo.length) throw new Error("Código malformado.");
  return campos;
}

/** Confere o CRC como o app do banco faz antes de aceitar o código. */
export function crcConfere(codigo) {
  if (codigo.length < 8 || codigo.slice(-8, -4) !== "6304") return false;
  return crc16(codigo.slice(0, -4)) === codigo.slice(-4);
}
