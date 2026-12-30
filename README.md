# taylorhdrescher.github.io

[![CI](https://github.com/taylorhdrescher/taylorhdrescher.github.io/actions/workflows/ci.yml/badge.svg)](https://github.com/taylorhdrescher/taylorhdrescher.github.io/actions/workflows/ci.yml)

Meu portfólio e currículo: **[taylorhdrescher.github.io](https://taylorhdrescher.github.io)**.

Cada projeto aparece como um caso: a dor que ele resolve, o que faz, uma decisão técnica que vale
explicar e os números (testes, CI). Os seis projetos de hoje são Pátio, Fechamento, Navalha, Racha,
EV Route Charger e Controle Financeiro.

## Como é feito

HTML, CSS e JavaScript, **sem framework e sem etapa de build**: o que está no repositório é o que o
GitHub Pages serve.

- **Funciona sem JavaScript.** O JS só acrescenta o filtro por tecnologia, a troca de tema e a
  animação de entrada. Quem prefere menos movimento (`prefers-reduced-motion`) não vê animação.
- **Leve.** Prints em WebP (cerca de 360 KB no total, carregados só quando aparecem na tela) e fontes
  servidas pelo próprio site, só com os caracteres latinos.
- **Acessível.** Link para pular ao conteúdo, foco visível, descrição em toda imagem, tema claro e
  escuro que segue o sistema e pode ser trocado.
- **Sem pular na tela.** Toda imagem declara largura e altura.

```
index.html          a página inteira
css/site.css        cores, tipografia e layout (claro e escuro)
css/fontes.css      @font-face das fontes locais
js/site.js          tema, filtro e animação
img/                prints dos projetos e ícone
fonts/              Bricolage Grotesque, Inter e IBM Plex Mono (licença OFL)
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
3. Atualize "Sistemas completos" e "Testes automatizados" no topo; o teste avisa se esquecer.
