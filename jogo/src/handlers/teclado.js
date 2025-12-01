export let MOVER_ESQUERDA = 65;
export let MOVER_DIREITA = 68;
export let MOVER_CIMA = 87;
export let MOVER_BAIXO = 83;
export let TECLA_SHIFT = 16;
export let E = 69;
export let ESC = 27; // <-- ADICIONADO: Tecla ESC
export let ENTER = 13; // <-- ADICIONE ESTA LINHA
export let TECLA_P = 80; // <--- ADICIONE ESTA LINHA (Código da tecla P)

function Teclado(elemento) {
  this.elemento = elemento;
  //Array de teclas pressionadas
  this.pressionadas = [];
  //Array de teclas disparadas
  this.disparadas = [];
  //Funções de disparo
  this.funcoesDisparo = [];
  // NOVO: Array para rastrear teclas pressionadas uma única vez
  this.apertadas = []; // <-- ADICIONADO
  
  //Registrando o estado das teclas no array
  let teclado = this;

  elemento.addEventListener("keydown", function (evento) {
    let tecla = evento.keyCode;

    // NOVO: Registra o primeiro keydown como um 'aperto'
    if (!teclado.pressionadas[tecla]) {
      teclado.apertadas[tecla] = true; // Marca como apertada neste ciclo
    }

    teclado.pressionadas[tecla] = true;
    
    //Disparar somente se for o primeiro keydown da tecla
    if (teclado.funcoesDisparo[tecla] && !teclado.disparadas[tecla]) {
      teclado.disparadas[tecla] = true;
      teclado.funcoesDisparo[tecla]();
    }
  });

  elemento.addEventListener("keyup", function (evento) {
    let tecla = evento.keyCode;
    teclado.pressionadas[tecla] = false;
    teclado.disparadas[tecla] = false;
    // 'apertadas' é limpo em Teclado.prototype.apertou
  });
}

Teclado.prototype.pressionada = function (tecla) {
  return this.pressionadas[tecla] || false;
};

// NOVO MÉTODO: Checa se a tecla foi apertada UMA VEZ neste ciclo de keydown
Teclado.prototype.apertou = function (tecla) { // <-- ADICIONADO
  if (this.apertadas[tecla]) {
    this.apertadas[tecla] = false; // Limpa o flag APÓS a leitura
    return true;
  }
  return false;
};

Teclado.prototype.disparar = function (tecla, funcao) {
  this.funcoesDisparo[tecla] = funcao;
};

export default Teclado;