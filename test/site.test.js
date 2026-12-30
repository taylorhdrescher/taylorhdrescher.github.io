// Confere o que costuma quebrar num site estático sem ninguém perceber:
// arquivo que sumiu, imagem sem descrição, link externo inseguro e número desatualizado.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, existsSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

const raiz = join(dirname(fileURLToPath(import.meta.url)), "..");
const html = readFileSync(join(raiz, "index.html"), "utf8");
const css = readFileSync(join(raiz, "css", "fontes.css"), "utf8");

const atributos = (nome) =>
  [...html.matchAll(new RegExp(`\\b${nome}="([^"]+)"`, "g"))].map((m) => m[1]);
const ehLocal = (url) => !/^(https?:|mailto:|tel:|#|data:)/.test(url);

test("todo arquivo local citado na página existe", () => {
  const locais = [...atributos("src"), ...atributos("href")].filter(ehLocal);
  assert.ok(locais.length > 10, "a página deveria citar imagens, CSS e JS");
  for (const caminho of locais) {
    assert.ok(existsSync(join(raiz, caminho)), `arquivo não encontrado: ${caminho}`);
  }
});

test("as fontes citadas no CSS existem", () => {
  const fontes = [...css.matchAll(/url\('\.\.\/(fonts\/[^']+)'\)/g)].map((m) => m[1]);
  assert.ok(fontes.length >= 1, "o CSS deveria declarar a fonte do site");
  for (const f of fontes) assert.ok(existsSync(join(raiz, f)), `fonte não encontrada: ${f}`);
});

test("toda imagem tem descrição, largura e altura", () => {
  const imagens = html.match(/<img\b[^>]*>/g) ?? [];
  assert.ok(imagens.length >= 6);
  for (const tag of imagens) {
    // Só duas imagens podem começar sem descrição: a do visor (recebe a do print aberto)
    // e a prévia decorativa do índice, escondida dos leitores de tela.
    const decorativa = /data-visor-img|aria-hidden="true"/.test(tag);
    if (!decorativa) assert.match(tag, /\balt="[^"]{10,}"/, `imagem sem descrição útil: ${tag}`);
    assert.match(tag, /\bwidth="\d+"/, `imagem sem largura (a página pula ao carregar): ${tag}`);
    assert.match(tag, /\bheight="\d+"/, `imagem sem altura: ${tag}`);
  }
});

test("links externos usam https", () => {
  const externos = atributos("href").filter((u) => /^https?:/.test(u));
  for (const u of externos) assert.ok(u.startsWith("https://"), `link sem https: ${u}`);
});

test("cada âncora do menu leva a uma seção que existe", () => {
  const ids = new Set(atributos("id"));
  for (const alvo of atributos("href").filter((u) => u.startsWith("#") && u.length > 1)) {
    assert.ok(ids.has(alvo.slice(1)), `âncora sem destino: ${alvo}`);
  }
});

test("o total de testes no topo bate com a soma dos projetos", () => {
  const porProjeto = [...html.matchAll(/class="caso-testes"><b>(\d+)<\/b> testes/g)].map((m) => Number(m[1]));
  const casos = (html.match(/<article class="caso"/g) ?? []).length;
  assert.equal(porProjeto.length, casos, "cada projeto deve dizer quantos testes tem");
  const total = porProjeto.reduce((a, b) => a + b, 0);
  const topo = html.match(/<dt>Testes automatizados<\/dt><dd>(\d+)<\/dd>/);
  assert.ok(topo, "número de testes do topo não encontrado");
  assert.equal(Number(topo[1]), total);
});

test("o número de sistemas no topo bate com os projetos listados", () => {
  const casos = (html.match(/<article class="caso"/g) ?? []).length;
  const topo = html.match(/<dt>Sistemas completos<\/dt><dd>(\d+)<\/dd>/);
  assert.equal(Number(topo[1]), casos);
});

test("todo projeto tem filtro de tecnologia válido e link para o código", () => {
  const filtros = new Set(atributos("data-filtro"));
  const artigos = html.split('<article class="caso"').slice(1);
  for (const a of artigos) {
    const stack = a.match(/data-stack="([^"]+)"/)[1].split(" ");
    for (const s of stack) assert.ok(filtros.has(s), `filtro inexistente: ${s}`);
    assert.match(a, /href="https:\/\/github\.com\/taylorhdrescher\/[^"]+"/);
  }
});

test("o índice no topo lista cada projeto com o mesmo número de testes", () => {
  const indice = [...html.matchAll(/href="#([^"]+)"[^>]*><span class="i-nome">[^<]+<\/span><span class="i-setor">[^<]+<\/span><span class="i-num">(\d+)<\/span>/g)];
  const casos = [...html.matchAll(/<article class="caso" data-stack="[^"]+" id="([^"]+)">[\s\S]*?class="caso-testes"><b>(\d+)<\/b>/g)];
  assert.equal(indice.length, casos.length, "o índice deve listar todos os projetos");
  assert.deepEqual(indice.map((m) => [m[1], m[2]]), casos.map((m) => [m[1], m[2]]));
});

test("prévias do índice e imagens do visor apontam para arquivos que existem", () => {
  const caminhos = [...atributos("data-previa"), ...atributos("data-ampliar")];
  assert.ok(caminhos.length >= 12);
  for (const c of caminhos) assert.ok(existsSync(join(raiz, c)), `arquivo não encontrado: ${c}`);
});

test("o número em cada botão do filtro bate com os projetos daquela tecnologia", () => {
  const stacks = [...html.matchAll(/<article class="caso" data-stack="([^"]+)"/g)].map((m) => m[1].split(" "));
  const botoes = [...html.matchAll(/data-filtro="([a-z]+)">[^<]*<span class="conta">(\d+)<\/span>/g)];
  assert.equal(botoes.length, 5);
  for (const [, filtro, numero] of botoes) {
    const esperado = filtro === "todos" ? stacks.length : stacks.filter((s) => s.includes(filtro)).length;
    assert.equal(Number(numero), esperado, `filtro ${filtro}`);
  }
});

test("a página não tem marcadores de preencher visíveis", () => {
  const semComentarios = html.replace(/<!--[\s\S]*?-->/g, "");
  assert.doesNotMatch(semComentarios, /\b(PREENCHER|TODO|FIXME)\b/);
  assert.doesNotMatch(semComentarios, /lorem ipsum/i);
});
