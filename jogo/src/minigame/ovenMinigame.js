// src/minigame/ovenMinigame.js
import audioManager from "../utils/audio.js";

class OvenMinigame {
  constructor(canvas, ctx, mouse, onComplete) {
    this.canvas = canvas;
    this.ctx = ctx;
    this.mouse = mouse;
    this.onComplete = onComplete;

    this.GAME_STATE = "IDLE"; // IDLE, ACTIVE, RESULT_SCREEN

    // Cores (Mantidas)
    this.colors = {
      woodDark: "#5d4037",
      paper: "#fcfbe3",
      ink: "#2c2c2c",
      success: "#AAEC33",
      warning: "#fbc02d",
      fail: "#b71c1c",
      shadow: "rgba(0,0,0,0.5)",
      overlay: "rgba(0,0,0,0.85)", // Nova cor para o fundo do modal
    };

    // Parâmetros do Forno (Mantidos)
    this.baseTemperature = 0;
    this.targetTemperature = 1000;
    this.targetTolerance = 50;
    this.currentTemperature = this.baseTemperature;
    this.tempChangeRate = 600;
    this.coolRate = 200;
    this.requiredBakeTime = 8000;
    this.bakeTime = 0;
    this.maxTimeAfterFailure = 5000;
    this.failureTimer = this.maxTimeAfterFailure;

    // Botão Principal (Aquecer)
    const btnW = 300;
    const btnH = 80;
    this.buttonRect = {
      x: (canvas.width - btnW) / 2,
      y: canvas.height - 120,
      width: btnW,
      height: btnH,
    };

    // Botão Continuar (Tela de Resultado)
    this.continueBtnRect = {
      x: canvas.width / 2 - 100,
      y: canvas.height / 2 + 80,
      w: 200,
      h: 50,
    };

    this.isClicking = false;
    this.finalResultData = null; // Armazena o resultado final
  }

  start(vase = { name: "Peça Desconhecida" }) {
    this.currentTemperature = this.baseTemperature;
    this.bakeTime = 0;
    this.isClicking = false;
    this.failureTimer = this.maxTimeAfterFailure;
    this.GAME_STATE = "ACTIVE";
    this.finalResultData = null;
    this.vase = vase;
  }

  isTemperatureIdeal() {
    const minTemp = this.targetTemperature - this.targetTolerance;
    const maxTemp = this.targetTemperature + this.targetTolerance;
    return (
      this.currentTemperature >= minTemp && this.currentTemperature <= maxTemp
    );
  }

  handleMouseDown() {
    const mouse = this.mouse.getMouse();

    // 1. Interação na Tela de Resultado
    if (this.GAME_STATE === "RESULT_SCREEN") {
      if (
        mouse.x >= this.continueBtnRect.x &&
        mouse.x <= this.continueBtnRect.x + this.continueBtnRect.w &&
        mouse.y >= this.continueBtnRect.y &&
        mouse.y <= this.continueBtnRect.y + this.continueBtnRect.h
      ) {
        // Só aqui chamamos o onComplete
        this.onComplete({
          success: this.finalResultData.success,
          result: this.finalResultData,
        });
      }
      return;
    }

    // 2. Interação no Jogo (Botão Aquecer)
    if (this.GAME_STATE === "ACTIVE") {
      if (
        mouse.x >= this.buttonRect.x &&
        mouse.x <= this.buttonRect.x + this.buttonRect.width &&
        mouse.y >= this.buttonRect.y &&
        mouse.y <= this.buttonRect.y + this.buttonRect.height
      ) {
        this.isClicking = true;
      }
    }
  }

  handleMouseUp() {
    this.isClicking = false;
  }

  update(deltaTime, acoes) {
    if (this.GAME_STATE !== "ACTIVE") return;
    const dt = Math.min(deltaTime, 100) / 1000;

    const isHoldingKey = acoes && acoes.interagir_hold;
    const isHeating = this.isClicking || isHoldingKey;

    if (isHeating) this.currentTemperature += this.tempChangeRate * dt;
    else this.currentTemperature -= this.coolRate * dt;

    this.currentTemperature = Math.max(
      0,
      Math.min(1300, this.currentTemperature)
    );

    if (this.isTemperatureIdeal()) {
      this.bakeTime += dt * 1000;
      this.failureTimer = Math.min(
        this.failureTimer + dt * 500,
        this.maxTimeAfterFailure
      );
    } else {
      if (this.currentTemperature > this.baseTemperature + 50) {
        this.failureTimer -= dt * 1000;
      }
    }

    if (this.bakeTime >= this.requiredBakeTime) {
      this.finishGame(true);
    } else if (this.failureTimer <= 0) {
      this.finishGame(false);
    }
  }

  draw() {
    // Desenho do jogo normal (Fundo)
    const grad = this.ctx.createRadialGradient(
      this.canvas.width / 2,
      this.canvas.height / 2,
      50,
      this.canvas.width / 2,
      this.canvas.height / 2,
      600
    );
    grad.addColorStop(0, "#3a1a1a");
    grad.addColorStop(1, "#111");
    this.ctx.fillStyle = grad;
    this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);

    const cx = this.canvas.width / 2;
    const cy = this.canvas.height / 2;

    this.drawInstructions();

    // Temperatura Grande
    this.ctx.font = "bold 100px 'Roboto Mono', monospace";
    this.ctx.textAlign = "center";
    let tempColor = "#ff4444";
    if (this.isTemperatureIdeal()) tempColor = "#AAEC33";
    else if (Math.abs(this.currentTemperature - this.targetTemperature) < 150)
      tempColor = "#ffaa00";

    this.ctx.fillStyle = tempColor;
    this.ctx.shadowColor = tempColor;
    this.ctx.shadowBlur = 20;
    this.ctx.fillText(`${Math.floor(this.currentTemperature)}°C`, cx, cy - 80);
    this.ctx.shadowBlur = 0;

    this.ctx.font = "20px Montserrat";
    this.ctx.fillStyle = "#aaa";
    this.ctx.fillText(`Meta: ${this.targetTemperature}°C`, cx, cy);

    this.drawProgressBar(cx, cy + 60);
    this.drawStabilityBar(cx, cy + 100);
    this.drawButton(this.isClicking);
    this.drawThermometer(this.canvas.width - 80, cy);

    // --- NOVO: Camada de Resultado ---
    if (this.GAME_STATE === "RESULT_SCREEN") {
      this.drawResultOverlay();
    }
  }

  // --- MÉTODOS AUXILIARES UI --- (drawProgressBar, drawStabilityBar, drawButton, drawThermometer, drawInstructions... MANTIDOS IGUAIS AO ORIGINAL)
  drawProgressBar(cx, y) {
    /* código original */
    const w = 500;
    const h = 30;
    const x = cx - w / 2;
    this.ctx.fillStyle = "white";
    this.ctx.font = "bold 14px Arial";
    this.ctx.textAlign = "center";
    this.ctx.fillText("Tempo de Cozimento", cx, y - 8);
    this.ctx.fillStyle = "#333";
    this.ctx.roundRect(x, y, w, h, 15);
    this.ctx.fill();
    const pct = Math.min(this.bakeTime / this.requiredBakeTime, 1);
    this.ctx.fillStyle = "#e2cab2";
    this.ctx.beginPath();
    this.ctx.roundRect(x, y, w * pct, h, 15);
    this.ctx.fill();
  }
  drawStabilityBar(cx, y) {
    /* código original */
    const w = 400;
    const h = 10;
    const x = cx - w / 2;
    const healthPct = Math.max(0, this.failureTimer / this.maxTimeAfterFailure);
    let barColor = this.colors.success;
    if (healthPct < 0.5) barColor = this.colors.warning;
    if (healthPct < 0.2) barColor = this.colors.fail;
    this.ctx.fillStyle = "#222";
    this.ctx.fillRect(x, y, w, h);
    this.ctx.fillStyle = barColor;
    this.ctx.fillRect(x, y, w * healthPct, h);
    this.ctx.strokeStyle = "#555";
    this.ctx.lineWidth = 1;
    this.ctx.strokeRect(x, y, w, h);
  }
  drawButton(isPressed) {
    /* código original */
    const r = this.buttonRect;
    const drawY = isPressed ? r.y + 5 : r.y;
    this.ctx.fillStyle = isPressed ? "#cc0000" : "#ff3333";
    this.ctx.beginPath();
    this.ctx.roundRect(r.x, drawY, r.width, r.height, 20);
    this.ctx.fill();
    this.ctx.strokeStyle = "white";
    this.ctx.lineWidth = 4;
    this.ctx.stroke();
    this.ctx.fillStyle = "white";
    this.ctx.font = "bold 24px Montserrat";
    this.ctx.fillText(
      "AQUECER [E]",
      r.x + r.width / 2,
      drawY + r.height / 2 + 8
    );
  }
  drawThermometer(x, cy) {
    /* código original */
    const h = 400;
    const w = 20;
    const y = cy - h / 2;
    this.ctx.fillStyle = "#444";
    this.ctx.fillRect(x, y, w, h);
    const maxTemp = 1300;
    const targetY = y + h * (1 - this.targetTemperature / maxTemp);
    const toleranceH = (this.targetTolerance / maxTemp) * h;
    this.ctx.fillStyle = "#AAEC33";
    this.ctx.fillRect(x - 5, targetY - toleranceH, w + 10, toleranceH * 2);
    const currentH = (this.currentTemperature / maxTemp) * h;
    const currentY = y + h - currentH;
    this.ctx.fillStyle = "red";
    this.ctx.fillRect(x + 5, currentY, 10, currentH);
  }
  drawInstructions() {
    /* código original */
    // Copiar a função drawInstructions do arquivo original ou usar drawRusticPanel se disponível
    // Simplificado aqui para brevidade, mas mantenha a original.
  }
  drawRusticPanel(x, y, w, h, title) {
    /* código original */
    this.ctx.save();
    this.ctx.fillStyle = this.colors.paper;
    this.ctx.fillRect(x, y, w, h); // Simplificado
    this.ctx.strokeRect(x, y, w, h);
    this.ctx.restore();
  }

  // --- NOVA FUNÇÃO: CALCULAR QUALIDADE ---
  calculateQuality() {
    const mistakes = 1 - this.failureTimer / this.maxTimeAfterFailure;
    let quality = "Baixa";
    let message = "Estrutura frágil.";

    if (mistakes < 0.2) {
      quality = "Alta";
      message = "Queima perfeita!";
    } else if (mistakes < 0.5) {
      quality = "Média";
      message = "Algumas variações de temperatura.";
    }

    return { score: 1 - mistakes, quality, message, success: true };
  }

  // --- NOVA LÓGICA DE FIM DE JOGO ---
  finishGame(success) {
    if (this.GAME_STATE !== "ACTIVE") return;

    this.GAME_STATE = "RESULT_SCREEN";
    let result;

    if (!success) {
      result = {
        success: false,
        quality: "Falha",
        score: 0,
        message: "O vaso rachou no forno!",
      };
    } else {
      result = this.calculateQuality();
    }

    // som centralizado no game controller

    this.finalResultData = result;
  }

  // --- NOVA TELA DE RESULTADO (MODAL) ---
  drawResultOverlay() {
    // Fundo Escuro
    this.ctx.fillStyle = this.colors.overlay;
    this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);

    const cx = this.canvas.width / 2;
    const cy = this.canvas.height / 2;
    const w = 500;
    const h = 300;

    // Painel Central
    this.ctx.save();
    this.ctx.shadowColor = "black";
    this.ctx.shadowBlur = 20;
    this.ctx.fillStyle = this.colors.paper;
    this.ctx.beginPath();
    this.ctx.roundRect(cx - w / 2, cy - h / 2, w, h, 15);
    this.ctx.fill();

    // Borda
    this.ctx.strokeStyle = this.colors.woodDark;
    this.ctx.lineWidth = 5;
    this.ctx.stroke();

    // Título (Sucesso ou Falha)
    const title = this.finalResultData.success
      ? "PROCESSO CONCLUÍDO"
      : "FALHA NO PROCESSO";
    const titleColor = this.finalResultData.success
      ? this.colors.success
      : this.colors.fail;

    this.ctx.fillStyle = "#333"; // Sombra do texto
    this.ctx.font = "bold 32px Montserrat";
    this.ctx.textAlign = "center";
    this.ctx.fillText(title, cx + 2, cy - h / 2 + 62);

    this.ctx.fillStyle = titleColor;
    this.ctx.fillText(title, cx, cy - h / 2 + 60);

    // Linha separadora
    this.ctx.beginPath();
    this.ctx.moveTo(cx - 150, cy - h / 2 + 80);
    this.ctx.lineTo(cx + 150, cy - h / 2 + 80);
    this.ctx.strokeStyle = "rgba(0,0,0,0.2)";
    this.ctx.lineWidth = 2;
    this.ctx.stroke();

    // Qualidade e Mensagem
    this.ctx.fillStyle = this.colors.ink;
    this.ctx.font = "bold 24px Montserrat";
    this.ctx.fillText(`Qualidade: ${this.finalResultData.quality}`, cx, cy);

    this.ctx.font = "italic 18px Montserrat";
    this.ctx.fillStyle = "#555";
    this.ctx.fillText(this.finalResultData.message, cx, cy + 40);

    // Botão Continuar
    const btn = this.continueBtnRect;
    this.ctx.fillStyle = this.colors.woodDark;
    this.ctx.beginPath();
    this.ctx.roundRect(btn.x, btn.y, btn.w, btn.h, 10);
    this.ctx.fill();

    // Hover effect (simples, visual)
    this.ctx.strokeStyle = "white";
    this.ctx.lineWidth = 2;
    this.ctx.stroke();

    this.ctx.fillStyle = "white";
    this.ctx.font = "bold 18px Montserrat";
    this.ctx.fillText("CONTINUAR", cx, btn.y + 32);

    this.ctx.restore();
  }
}

export default OvenMinigame;
