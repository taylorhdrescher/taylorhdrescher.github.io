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
    // Só a imagem do visor pode começar sem descrição: ela recebe a do print aberto.
    const decorativa = /data-visor-img/.test(tag);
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
  const topo = html.match(/<dt>testes automatizados<\/dt><dd>(\d+)<\/dd>/);
  assert.ok(topo, "número de testes do topo não encontrado");
  assert.equal(Number(topo[1]), total);
});

test("o número de sistemas no topo bate com os projetos listados", () => {
  const casos = (html.match(/<article class="caso"/g) ?? []).length;
  const topo = html.match(/<dt>sistemas completos<\/dt><dd>(\d+)<\/dd>/);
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

test("os projetos são numerados em ordem", () => {
  const numeros = [...html.matchAll(/<p class="caso-num">(\d+)<\/p>/g)].map((m) => Number(m[1]));
  const casos = (html.match(/<article class="caso"/g) ?? []).length;
  assert.deepEqual(numeros, Array.from({ length: casos }, (_, i) => i + 1));
});

test("os apps no ar do topo batem com os links de app dos projetos", () => {
  const topo = html.match(/<dt>com app no ar<\/dt><dd>(\d+)<\/dd>/);
  const apps = (html.match(/>Abrir o app </g) ?? []).length;
  assert.equal(Number(topo[1]), apps);
});

test("cada passo de Como trabalho tem um trecho de código, e o trecho existe no repositório", () => {
  const passos = atributos("data-passo");
  const codigos = [...html.matchAll(/<span>([\w./]+)<\/span><\/figcaption>\s*<pre><code>([\s\S]*?)<\/code><\/pre>/g)];
  assert.ok(passos.length >= 3);
  assert.equal(codigos.length, passos.length);
  const desfazer = (t) => t.replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&#x27;/g, "'").replace(/&amp;/g, "&");
  for (const [, arquivo, trecho] of codigos) {
    const fonte = readFileSync(join(raiz, arquivo), "utf8");
    assert.ok(fonte.includes(desfazer(trecho)), `o trecho mostrado não está mais igual em ${arquivo}`);
  }
});

test("as imagens do visor apontam para arquivos que existem", () => {
  const caminhos = atributos("data-ampliar");
  assert.ok(caminhos.length >= 6);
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
