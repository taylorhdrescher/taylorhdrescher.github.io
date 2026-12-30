// Ponto de entrada. Tudo aqui é melhoria: sem JavaScript a página continua completa
// (as demonstrações ficam escondidas, porque precisam dele para funcionar).
import { ligarNavegacao } from "./navegacao.js";
import { ligarFiltro } from "./filtro.js";
import { ligarVisor } from "./visor.js";
import { ligarPreviaDoIndice } from "./previa.js";
import { ligarRevelar } from "./revelar.js";
import { ligarCopiar } from "./copiar.js";
import { ligarRacha } from "./demos/racha.js";
import { ligarPix } from "./demos/pix.js";
import { ligarRota } from "./demos/rota.js";

document.documentElement.classList.add("js");

// Uma parte com erro não pode derrubar as outras.
for (const ligar of [ligarNavegacao, ligarFiltro, ligarVisor, ligarPreviaDoIndice, ligarRevelar, ligarCopiar, ligarRacha, ligarPix, ligarRota]) {
  try {
    ligar();
  } catch (erro) {
    console.error(`Falha em ${ligar.name}:`, erro);
  }
}
