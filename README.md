# taylorhdrescher.github.io

[![CI](https://github.com/taylorhdrescher/taylorhdrescher.github.io/actions/workflows/ci.yml/badge.svg)](https://github.com/taylorhdrescher/taylorhdrescher.github.io/actions/workflows/ci.yml)

Meu portfólio e currículo: **[taylorhdrescher.github.io](https://taylorhdrescher.github.io)**.

Cada projeto aparece como um caso: a dor que ele resolve, o que faz, uma decisão técnica que vale
explicar e os números (testes, CI). Os seis projetos de hoje são Pátio, Fechamento, Navalha, Racha,
EV Route Charger e Controle Financeiro.

## Como é feito

Visual suíço: branco, preto e um vermelho de sinalização, uma só família tipográfica (Archivo) e o
número de testes de cada projeto em destaque na coluna da esquerda.


HTML, CSS e JavaScript, **sem framework e sem etapa de build**: o que está no repositório é o que o
GitHub Pages serve.

- **Funciona sem JavaScript.** O JS só acrescenta o filtro por tecnologia e a animação de entrada. Quem prefere menos movimento (`prefers-reduced-motion`) não vê animação.
- **Leve.** Prints em WebP (cerca de 300 KB no total, carregados só quando aparecem na tela) e uma única
  fonte variável servida pelo próprio site.
- **Acessível.** Link para pular ao conteúdo, foco visível, descrição em toda imagem, tema claro e
  escuro que segue o sistema.
- **Sem pular na tela.** Toda imagem declara largura e altura.

```
index.html          a página inteira
css/site.css        cores, tipografia e layout (claro e escuro)
css/fontes.css      @font-face das fontes locais
js/site.js          filtro e animação
img/                prints dos projetos e ícone
fonts/              Archivo, uma fonte variável só com os caracteres latinos (licença OFL)
test/site.test.js   testes do conteúdo
```

## Testes

```bash
npm install
npm run verificar   # valida o HTML e roda os testes
npm run dev         # abre em http://localhost:8080
```

Os testes conferem o que costuma quebrar num site estático sem ninguém notar: arquivo citado que não
existe, imagem sem descrição ou sem tamanho, link sem `https`, âncora do menu sem destino, projeto
sem link para o código e **o total de testes do topo, que precisa bater com a soma dos projetos**.
O CI roda tudo a cada push.

## Adicionar um projeto

1. Copie um bloco `<article class="caso">` em `index.html` e troque os textos.
2. Coloque o print em `img/` (WebP, até 1280 px de largura) com `width`, `height` e `alt`.
3. Acrescente a linha do projeto no índice (`<ol class="indice">`) e atualize "Sistemas completos" e
   "Testes automatizados" no topo. Os testes avisam se algum número ficar diferente.
