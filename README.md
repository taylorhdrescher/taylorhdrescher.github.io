# taylorhdrescher.github.io

[![CI](https://github.com/taylorhdrescher/taylorhdrescher.github.io/actions/workflows/ci.yml/badge.svg)](https://github.com/taylorhdrescher/taylorhdrescher.github.io/actions/workflows/ci.yml)

Meu portfólio e currículo: **[taylorhdrescher.github.io](https://taylorhdrescher.github.io)**.

Cada projeto aparece como um caso: a dor que ele resolve, o que faz, uma decisão técnica que vale
explicar e os números (testes, CI). Os seis projetos de hoje são Pátio, Fechamento, Navalha, Racha,
EV Route Charger e Controle Financeiro.

## Como é feito

Visual editorial claro: fundo creme, títulos grandes em fonte fina com a segunda frase em cinza,
rótulos em fonte monoespaçada e linhas finas separando os projetos, que são numerados de 01 a 06.
A ordem da página é: abertura, sobre mim, projetos, como trabalho, currículo e contato.


HTML, CSS e JavaScript, **sem framework e sem etapa de build**: o que está no repositório é o que o
GitHub Pages serve.

- **Dá para testar as regras na página.** Em três projetos, um bloco "Teste a regra aqui" roda a
  regra de verdade do sistema: o acerto do Racha, o Pix copia e cola do Fechamento (com cada campo
  explicado e a prova de que o CRC recusa um dígito trocado) e o plano de recarga do EV Route Charger,
  com o gráfico da bateria. O código dessas regras foi adaptado dos repositórios originais.
- **Código de verdade em "Como trabalho".** Cada passo mostra, ao lado, um trecho tirado dos
  arquivos deste repositório (a divisão em centavos, o CRC16 do Pix e um teste). Um teste confere
  que o trecho na página continua igual ao arquivo.
- **Navegação.** Menu fixo que marca a seção atual, prints que abrem grandes (setas passam, Esc
  fecha, o foco volta para onde estava) e filtro por tecnologia com a contagem em cada botão.
- **Funciona sem JavaScript.** Sem ele, a página continua completa; só as demonstrações somem. Quem prefere menos movimento (`prefers-reduced-motion`) não vê animação.
- **Leve.** Prints em WebP (cerca de 300 KB no total, carregados só quando aparecem na tela) e duas fontes
  (Plus Jakarta Sans e JetBrains Mono) servidas pelo próprio site.
- **Acessível.** Link para pular ao conteúdo, foco visível, descrição em toda imagem, tema claro e
  escuro que segue o sistema.
- **Sem pular na tela.** Toda imagem declara largura e altura.

```
index.html          a página inteira
css/site.css        cores, tipografia e layout (claro e escuro)
css/fontes.css      @font-face das fontes locais
js/site.js          ponto de entrada: liga cada parte e isola falhas
js/logica/          regras puras, sem tela: racha.js, pix.js, rota.js
js/demos/           a tela de cada demonstração
js/*.js             navegação, filtro, visor, passos de código, copiar e-mail e animação
img/                prints dos projetos e ícone
fonts/              Plus Jakarta Sans e JetBrains Mono, só com os caracteres latinos (licença OFL)
test/site.test.js   testes do conteúdo
```

## Testes

```bash
npm install
npm run verificar   # valida o HTML e roda os testes
npm run dev         # abre em http://localhost:8080
```

As regras das demonstrações têm testes próprios (`test/logica.test.js`). O Pix é comparado,
caractere por caractere, com a saída do back-end em Python do Fechamento; o acerto do Racha é
conferido em 300 grupos gerados ao acaso (sempre zera as dívidas, com no máximo N − 1 transferências);
e o plano de rota nunca deixa um trecho passar do alcance.

Os testes da página conferem o que costuma quebrar num site estático sem ninguém notar: arquivo citado que não
existe, imagem sem descrição ou sem tamanho, link sem `https`, âncora do menu sem destino, projeto
sem link para o código e **o total de testes do topo, que precisa bater com a soma dos projetos**.
O CI roda tudo a cada push.

## Adicionar um projeto

1. Copie um bloco `<article class="caso">` em `index.html` e troque os textos.
2. Coloque o print em `img/` (WebP, até 1280 px de largura) com `width`, `height` e `alt`.
3. Renumere os `caso-num` e atualize "sistemas completos" e "testes automatizados" no topo. Os testes avisam se algum número ficar diferente.
