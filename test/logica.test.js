// Testes das regras que rodam nas demonstrações da página.
// Os valores de referência vêm dos repositórios originais.
import { test, describe } from "node:test";
import assert from "node:assert/strict";
import { centavosDoTexto, dividirIgual, calcularSaldos, sugerirTransferencias, acertarGrupo } from "../js/logica/racha.js";
import { crc16, brCode, lerCampos, crcConfere, limpar } from "../js/logica/pix.js";
import { planejarParadas, curvaBateria } from "../js/logica/rota.js";

describe("Racha", () => {
  test("lê valores no formato brasileiro", () => {
    assert.equal(centavosDoTexto("12"), 1200);
    assert.equal(centavosDoTexto("12,5"), 1250);
    assert.equal(centavosDoTexto("12.50"), 1250);
    assert.equal(centavosDoTexto("1.234,56"), 123456);
    assert.equal(centavosDoTexto("R$ 7,05"), 705);
    for (const ruim of ["", "abc", "12,345", "-5", "1,2,3"]) assert.equal(centavosDoTexto(ruim), null, ruim);
  });

  test("divide R$ 10,00 por 3 sem perder centavo", () => {
    const partes = dividirIgual(1000, ["a", "b", "c"]);
    assert.deepEqual(partes.map((p) => p.centavos), [334, 333, 333]);
    assert.equal(partes.reduce((s, p) => s + p.centavos, 0), 1000);
  });

  test("recusa valor inválido e grupo vazio", () => {
    assert.throws(() => dividirIgual(0, ["a"]));
    assert.throws(() => dividirIgual(10.5, ["a"]));
    assert.throws(() => dividirIgual(100, []));
  });

  test("saldos sempre somam zero", () => {
    const pessoas = ["Ana", "Bruno", "Carla"];
    const saldos = calcularSaldos(pessoas, [
      { pagou: "Ana", centavos: 1000, partes: dividirIgual(1000, pessoas) },
      { pagou: "Bruno", centavos: 701, partes: dividirIgual(701, pessoas) },
    ]);
    assert.equal([...saldos.values()].reduce((a, b) => a + b, 0), 0);
  });

  test("acerto zera todas as dívidas com no máximo N − 1 transferências", () => {
    // Gera grupos variados de forma determinística e confere a regra em todos.
    let semente = 7;
    const aleatorio = () => (semente = (semente * 1103515245 + 12345) % 2 ** 31) / 2 ** 31;
    for (let rodada = 0; rodada < 300; rodada++) {
      const n = 2 + Math.floor(aleatorio() * 7);
      const pagamentos = Array.from({ length: n }, (_, i) => ({ pessoa: `P${i}`, centavos: Math.floor(aleatorio() * 50000) }));
      const { saldos, transferencias } = acertarGrupo(pagamentos);
      assert.ok(transferencias.length <= n - 1, `rodada ${rodada}: ${transferencias.length} transferências para ${n} pessoas`);
      const depois = new Map(saldos);
      for (const t of transferencias) {
        assert.ok(t.centavos > 0);
        depois.set(t.de, depois.get(t.de) + t.centavos);
        depois.set(t.para, depois.get(t.para) - t.centavos);
      }
      for (const [p, c] of depois) assert.equal(c, 0, `rodada ${rodada}: ${p} ficou com ${c}`);
    }
  });

  test("exemplo da página: Ana pagou o mercado, Bruno o gás", () => {
    const r = acertarGrupo([
      { pessoa: "Ana", centavos: 24000 },
      { pessoa: "Bruno", centavos: 6000 },
      { pessoa: "Carla", centavos: 0 },
    ]);
    assert.equal(r.total, 30000);
    assert.deepEqual(r.transferencias, [
      { de: "Carla", para: "Ana", centavos: 10000 },
      { de: "Bruno", para: "Ana", centavos: 4000 },
    ]);
  });

  test("ninguém pagou nada: nada a acertar", () => {
    assert.deepEqual(acertarGrupo([{ pessoa: "A", centavos: 0 }, { pessoa: "B", centavos: 0 }]).transferencias, []);
  });
});

describe("Pix", () => {
  test("CRC16 bate com o valor de referência do CCITT-FALSE", () => {
    assert.equal(crc16("123456789"), "29B1");
  });

  test("gera exatamente o mesmo código que o back-end em Python", () => {
    // Saída de br_code() de fechamento/api/app/pix.py com os mesmos dados.
    assert.equal(
      brCode({ chave: "contato@exemplo.com.br", nome: "Dra. Ana Lúcia Simões", cidade: "São Paulo", centavos: 18000, txid: "SESSAO2026" }),
      "00020126440014br.gov.bcb.pix0122contato@exemplo.com.br5204000053039865406180.005802BR5921DRA. ANA LUCIA SIMOES6009SAO PAULO62140510SESSAO20266304FBC3",
    );
    assert.equal(
      brCode({ chave: "+5511999998888", nome: "Fisioterapia Ação & Saúde", cidade: "Ribeirão Preto", centavos: 5, txid: "TX1" }),
      "00020126360014br.gov.bcb.pix0114+551199999888852040000530398654040.055802BR5924FISIOTERAPIA ACAO  SAUDE6014RIBEIRAO PRETO62070503TX16304EF11",
    );
  });

  test("limpa acentos e corta no tamanho do campo", () => {
    assert.equal(limpar("São Paulo", 15), "SAO PAULO");
    assert.equal(limpar("Ribeirão Preto do Sul Grande", 15), "RIBEIRAO PRETO ");
    assert.equal(limpar("!!!", 10), "NA");
  });

  test("os campos lidos remontam o código, e o CRC confere", () => {
    const codigo = brCode({ chave: "a@b.co", nome: "Teste", cidade: "Recife", centavos: 12345, txid: "ABC" });
    const campos = lerCampos(codigo);
    assert.equal(campos.map((c) => c.bruto).join(""), codigo);
    assert.equal(campos.find((c) => c.id === "54").valor, "123.45");
    assert.equal(campos.at(-1).id, "63");
    assert.ok(crcConfere(codigo));
  });

  test("um caractere trocado faz o CRC recusar o código", () => {
    const codigo = brCode({ chave: "a@b.co", nome: "Teste", cidade: "Recife", centavos: 10000, txid: "ABC" });
    const adulterado = codigo.replace("100.00", "900.00");
    assert.notEqual(adulterado, codigo);
    assert.equal(crcConfere(adulterado), false);
  });

  test("recusa valor zero ou quebrado", () => {
    const base = { chave: "a@b.co", nome: "X", cidade: "Y", txid: "T" };
    assert.throws(() => brCode({ ...base, centavos: 0 }));
    assert.throws(() => brCode({ ...base, centavos: 10.5 }));
  });
});

describe("Rota", () => {
  const carro = { autonomiaKm: 400, bateriaPct: 100, chegadaPct: 10, saidaPct: 80, capacidadeKwh: 60, potenciaKw: 60 };

  test("viagem curta: sem paradas, chega com a carga certa", () => {
    const p = planejarParadas({ ...carro, distanciaKm: 200 });
    assert.equal(p.paradas.length, 0);
    assert.equal(p.chegadaPct, 50);
    assert.ok(p.possivel);
  });

  test("primeira parada no limite do alcance útil, as outras a cada trecho de recarga", () => {
    const p = planejarParadas({ ...carro, distanciaKm: 1000 });
    assert.equal(p.alcanceUtilKm, 360); // 400 km × (100% − 10%)
    assert.equal(p.entreParadasKm, 280); // 400 km × (80% − 10%)
    assert.deepEqual(p.paradas.map((s) => s.km), [360, 640, 920]);
    assert.equal(p.chegadaPct, 60); // sai do km 920 com 80% e roda 80 km
    assert.equal(p.recargaMin, 3 * 42); // 42 kWh a 60 kW = 42 min por parada
  });

  test("nenhum trecho passa do alcance com a bateria cheia", () => {
    for (let km = 50; km <= 3000; km += 37) {
      const p = planejarParadas({ ...carro, distanciaKm: km });
      if (!p.possivel) continue;
      assert.ok(p.maiorTrechoKm <= carro.autonomiaKm * 0.9 + 1e-9, `${km} km: trecho de ${p.maiorTrechoKm}`);
      assert.ok(p.chegadaPct >= carro.chegadaPct - 1, `${km} km: chega com ${p.chegadaPct}%`);
    }
  });

  test("saindo com pouca bateria, a primeira parada vem logo", () => {
    const p = planejarParadas({ ...carro, bateriaPct: 12, distanciaKm: 300 });
    assert.equal(p.paradas[0].km, 8);
  });

  test("a curva da bateria desce até a reserva e sobe na recarga", () => {
    const entrada = { ...carro, distanciaKm: 1000 };
    const curva = curvaBateria(planejarParadas(entrada), entrada);
    assert.deepEqual(curva[0], [0, 100]);
    assert.deepEqual(curva[1], [360, 10]);
    assert.deepEqual(curva[2], [360, 80]);
    assert.equal(curva.at(-1)[0], 1000);
  });

  test("entrada sem sentido não quebra", () => {
    assert.equal(planejarParadas({ distanciaKm: 0, autonomiaKm: 300 }).paradas.length, 0);
    assert.equal(planejarParadas({ distanciaKm: 500, autonomiaKm: "abc" }).possivel, false);
  });
});
