// handlers/inputhandler.js

import Teclado, {
  MOVER_ESQUERDA,
  MOVER_DIREITA,
  MOVER_CIMA,
  MOVER_BAIXO,
  E,
  ESC,
  ENTER, // <-- 1. Certifique-se de importar o ENTER
  TECLA_P
} from "../handlers/teclado.js";

class InputHandler {
  constructor() {
    this.teclado = new Teclado(document);
    this.acoes = {
      mover: "",
      interagir: false,
      interagir_hold: false,
      sair: false,
      concluir: false, // <-- 2. Adicione esta propriedade inicial
      debug_skip: false, // <--- Nova ação
    };
  }

  update() {
    this.acoes.mover = {
      esquerda: this.teclado.pressionada(MOVER_ESQUERDA),
      direita: this.teclado.pressionada(MOVER_DIREITA),
      cima: this.teclado.pressionada(MOVER_CIMA),
      baixo: this.teclado.pressionada(MOVER_BAIXO),
    };
    
    this.acoes.interagir = this.teclado.apertou(E);
    this.acoes.interagir_hold = this.teclado.pressionada(E);
    this.acoes.sair = this.teclado.apertou(ESC);
    
    // 3. Adicione a detecção da tecla ENTER
    this.acoes.concluir = this.teclado.apertou(ENTER); 
    this.acoes.debug_skip = this.teclado.apertou(TECLA_P);
  }

  getAcoes() {
    return this.acoes;
  }
}

export default InputHandler;