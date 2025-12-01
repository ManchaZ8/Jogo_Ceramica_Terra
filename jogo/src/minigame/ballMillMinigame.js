// src/minigame/ballMillMinigame.js
import audioManager from "../utils/audio.js";

class BallMillMinigame {
  constructor(canvas, ctx, mouse, onComplete) {
    this.canvas = canvas;
    this.ctx = ctx;
    this.mouse = mouse;
    this.onComplete = onComplete;

    this.GAME_STATE = "IDLE"; // IDLE, ACTIVE, RESULT_SCREEN

    // --- Cores do Tema ---
    this.colors = {
      woodDark: "#5d4037",
      woodLight: "#8d6e63",
      paper: "#fcfbe3",
      ink: "#2c2c2c",
      metalDark: "#37474f",
      metalLight: "#78909c",
      gaugeBg: "#263238",
      success: "#AAEC33",
      warning: "#fbc02d",
      fail: "#b71c1c",
      shadow: "rgba(0,0,0,0.5)",
      overlay: "rgba(0,0,0,0.85)", // Fundo do modal
    };

    // Parâmetros de Velocidade (RPM)
    this.currentRPM = 0;
    this.maxRPM = 200;
    this.acceleration = 80;
    this.friction = 50;

    // Zona Alvo
    this.targetRPM = 120;
    this.targetTolerance = 25;

    // Progresso
    this.requiredGrindTime = 8000; // 8 segundos
    this.grindProgress = 0;

    // Falha
    this.maxFailureTime = 3000;
    this.failureTimer = this.maxFailureTime;

    // UI e Animação
    this.drumRotation = 0;
    this.shakeIntensity = 0;

    // Variáveis de Resultado
    this.finalResult = null;
    this.continueBtn = {
      x: 0,
      y: 0,
      w: 200,
      h: 60,
    };
  }

  start() {
    this.currentRPM = 0;
    this.grindProgress = 0;
    this.failureTimer = this.maxFailureTime;
    this.GAME_STATE = "ACTIVE";
    this.drumRotation = 0;
    this.finalResult = null;

    // Centraliza o botão de continuar
    this.continueBtn.x = this.canvas.width / 2 - this.continueBtn.w / 2;
    this.continueBtn.y = this.canvas.height / 2 + 100;
  }

  // --- INPUT HANDLING ---
  handleMouseDown() {
    // Esse minigame usa 'update' com teclas para jogar,
    // mas precisamos do mouse para clicar no botão "Continuar".

    if (this.GAME_STATE === "RESULT_SCREEN") {
      const mouse = this.mouse.getMouse();

      if (
        mouse.x >= this.continueBtn.x &&
        mouse.x <= this.continueBtn.x + this.continueBtn.w &&
        mouse.y >= this.continueBtn.y &&
        mouse.y <= this.continueBtn.y + this.continueBtn.h
      ) {
        // Só aqui finalizamos o processo
        this.onComplete({
          success: this.finalResult.success,
          result: this.finalResult,
        });
      }
    }
  }

  update(deltaTime, acoes) {
    const dt = Math.min(deltaTime, 100) / 1000;

    if (this.GAME_STATE !== "ACTIVE") return;

    // 1. Atualizar Física (RPM)
    if (acoes.interagir_hold) {
      this.currentRPM += this.acceleration * dt;
    } else {
      this.currentRPM -= this.friction * dt;
    }
    this.currentRPM = Math.max(0, Math.min(this.currentRPM, this.maxRPM));

    // 2. Atualizar Rotação Visual
    this.drumRotation += (this.currentRPM / 20) * dt;

    // 3. Lógica do Jogo
    const minTarget = this.targetRPM - this.targetTolerance;
    const maxTarget = this.targetRPM + this.targetTolerance;

    const isInZone =
      this.currentRPM >= minTarget && this.currentRPM <= maxTarget;

    if (isInZone) {
      this.grindProgress += Math.min(deltaTime, 100);
      this.failureTimer = Math.min(
        this.failureTimer + dt * 500,
        this.maxFailureTime
      );
      this.shakeIntensity = 0;
    } else {
      if (this.currentRPM > 10) {
        this.failureTimer -= Math.min(deltaTime, 100);
        if (this.currentRPM > maxTarget) this.shakeIntensity = 5;
        else this.shakeIntensity = 0;
      }
    }

    // 4. Checar Vitória / Derrota
    if (this.grindProgress >= this.requiredGrindTime) {
      this.finishGame(true);
    } else if (this.failureTimer <= 0) {
      this.finishGame(false);
    }
  }

  calculateQuality() {
    const score = this.failureTimer / this.maxFailureTime;
    let quality = "Baixa";
    let message = "Instabilidade severa.";

    if (score >= 0.8) {
      quality = "Alta";
      message = "Moagem uniforme e estável.";
    } else if (score >= 0.5) {
      quality = "Média";
      message = "Granulometria irregular.";
    }

    return { score, quality, message };
  }

  finishGame(success) {
    // Prepara o resultado mas não fecha o jogo ainda
    const result = this.calculateQuality();

    if (!success) {
      result.success = false;
      result.quality = "Falha";
      result.message = "Motor Queimado/Travado!";
      result.score = 0;
    } else {
      result.success = true;
    }

    // som centralizado no game controller

    this.finalResult = result;
    this.GAME_STATE = "RESULT_SCREEN";
  }

  // --- DRAWING ---

  draw() {
    this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);

    // Fundo
    this.ctx.fillStyle = "rgba(20, 10, 5, 0.9)";
    this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);

    this.drawInstructions();
    this.drawMachine();
    this.drawControlPanel();

    // Novo Overlay
    if (this.GAME_STATE === "RESULT_SCREEN") {
      this.drawResultOverlay();
    }
  }

  // ... (drawRusticPanel, drawInstructions, drawMachine, drawControlPanel MANTIDOS IGUAIS AO ORIGINAL) ...
  drawRusticPanel(x, y, w, h, title) {
    /* Código Original */ this.ctx.save();
    this.ctx.shadowColor = this.colors.shadow;
    this.ctx.shadowBlur = 15;
    this.ctx.shadowOffsetY = 8;
    this.ctx.fillStyle = this.colors.paper;
    this.ctx.beginPath();
    this.ctx.roundRect(x, y, w, h, 10);
    this.ctx.fill();
    this.ctx.shadowBlur = 0;
    this.ctx.shadowOffsetY = 0;
    this.ctx.shadowColor = "transparent";
    this.ctx.strokeStyle = this.colors.ink;
    this.ctx.lineWidth = 3;
    this.ctx.stroke();
    if (title) {
      this.ctx.shadowColor = "rgba(0, 0, 0, 0.25)";
      this.ctx.shadowBlur = 4;
      this.ctx.shadowOffsetY = 3;
      this.ctx.fillStyle = this.colors.ink;
      this.ctx.font = "bold 18px Montserrat";
      this.ctx.textAlign = "center";
      this.ctx.fillText(title, x + w / 2, y + 30);
      this.ctx.beginPath();
      this.ctx.moveTo(x + 20, y + 40);
      this.ctx.lineTo(x + w - 20, y + 40);
      this.ctx.lineWidth = 1;
      this.ctx.stroke();
    }
    this.ctx.restore();
  }
  drawInstructions() {
    /* Código Original */ const w = 360;
    const h = 300;
    const x = this.canvas.width - w - 20;
    const y = 20;
    this.drawRusticPanel(x, y, w, h, "Moinho de Bolas (Ficha)");
    this.ctx.save();
    this.ctx.translate(x + 20, y + 60);
    this.ctx.textAlign = "left";
    this.ctx.fillStyle = this.colors.ink;
    this.ctx.font = "bold 16px Montserrat";
    this.ctx.fillText("Função:", 0, 0);
    this.ctx.font = "14px 'Courier New', monospace";
    this.ctx.fillText("Moer a argila refinada por", 0, 20);
    this.ctx.fillText("impacto, reduzindo-a a um", 0, 38);
    this.ctx.fillText("pó fino e uniforme.", 0, 56);
    const gap = 90;
    this.ctx.font = "bold 16px Montserrat";
    this.ctx.fillText("Controles:", 0, gap);
    this.ctx.font = "14px Montserrat";
    this.ctx.fillText("1. Segure [E] para acelerar.", 0, gap + 25);
    this.ctx.fillText("2. Solte para desacelerar.", 0, gap + 45);
    this.ctx.fillText("3. Mantenha na ZONA VERDE.", 0, gap + 65);
    this.ctx.fillStyle = this.colors.fail;
    this.ctx.font = "italic 13px Montserrat";
    this.ctx.fillText("Cuidado: Motor instável!", 0, gap + 95);
    this.ctx.restore();
  }
  drawMachine() {
    /* Código Original */ const cx = this.canvas.width / 2;
    const cy = this.canvas.height / 2 - 50;
    let shakeX = 0;
    let shakeY = 0;
    if (this.shakeIntensity > 0) {
      shakeX = (Math.random() - 0.5) * this.shakeIntensity;
      shakeY = (Math.random() - 0.5) * this.shakeIntensity;
    }
    this.ctx.save();
    this.ctx.translate(cx + shakeX, cy + shakeY);
    this.ctx.fillStyle = this.colors.woodDark;
    this.ctx.fillRect(-120, 60, 20, 100);
    this.ctx.fillRect(100, 60, 20, 100);
    this.ctx.fillStyle = this.colors.woodLight;
    this.ctx.fillRect(-140, 140, 280, 20);
    this.ctx.rotate(this.drumRotation);
    const drumRadius = 90;
    const grad = this.ctx.createRadialGradient(0, -40, 10, 0, 0, drumRadius);
    grad.addColorStop(0, "#90a4ae");
    grad.addColorStop(0.5, "#546e7a");
    grad.addColorStop(1, "#263238");
    this.ctx.beginPath();
    this.ctx.arc(0, 0, drumRadius, 0, Math.PI * 2);
    this.ctx.fillStyle = grad;
    this.ctx.fill();
    this.ctx.strokeStyle = "#cfd8dc";
    this.ctx.lineWidth = 4;
    this.ctx.stroke();
    this.ctx.fillStyle = "#cfd8dc";
    for (let i = 0; i < 6; i++) {
      const angle = (i / 6) * Math.PI * 2;
      const bx = Math.cos(angle) * (drumRadius - 15);
      const by = Math.sin(angle) * (drumRadius - 15);
      this.ctx.beginPath();
      this.ctx.arc(bx, by, 6, 0, Math.PI * 2);
      this.ctx.fill();
      this.ctx.strokeStyle = "#37474f";
      this.ctx.lineWidth = 1;
      this.ctx.stroke();
    }
    this.ctx.fillStyle = "rgba(0,0,0,0.3)";
    this.ctx.beginPath();
    this.ctx.arc(0, 0, 30, 0, Math.PI * 2);
    this.ctx.fill();
    this.ctx.fillStyle = "#bcaaa4";
    this.ctx.beginPath();
    this.ctx.arc(
      0,
      0,
      25,
      0 + Math.sin(performance.now() / 200),
      Math.PI + Math.sin(performance.now() / 200)
    );
    this.ctx.fill();
    this.ctx.restore();
  }
  drawControlPanel() {
    /* Código Original */ const cx = this.canvas.width / 2;
    const startY = this.canvas.height - 210;
    const panelW = 500;
    const panelH = 180;
    this.drawRusticPanel(
      cx - panelW / 2,
      startY,
      panelW,
      panelH,
      "Painel de Controle"
    );
    const gaugeX = cx - 200;
    const gaugeY = startY + 60;
    const gaugeW = 400;
    const gaugeH = 20;
    this.ctx.fillStyle = this.colors.gaugeBg;
    this.ctx.fillRect(gaugeX, gaugeY, gaugeW, gaugeH);
    this.ctx.strokeStyle = "#555";
    this.ctx.lineWidth = 2;
    this.ctx.strokeRect(gaugeX, gaugeY, gaugeW, gaugeH);
    const minPct = (this.targetRPM - this.targetTolerance) / this.maxRPM;
    const rangePct = (this.targetTolerance * 2) / this.maxRPM;
    this.ctx.fillStyle = this.colors.success;
    this.ctx.fillRect(
      gaugeX + minPct * gaugeW,
      gaugeY + 2,
      rangePct * gaugeW,
      gaugeH - 4
    );
    this.ctx.strokeStyle = "#fff";
    this.ctx.lineWidth = 2;
    this.ctx.beginPath();
    const zoneStartX = gaugeX + minPct * gaugeW;
    this.ctx.moveTo(zoneStartX, gaugeY - 5);
    this.ctx.lineTo(zoneStartX, gaugeY + gaugeH + 5);
    const zoneEndX = zoneStartX + rangePct * gaugeW;
    this.ctx.moveTo(zoneEndX, gaugeY - 5);
    this.ctx.lineTo(zoneEndX, gaugeY + gaugeH + 5);
    this.ctx.stroke();
    this.ctx.fillStyle = "white";
    this.ctx.font = "10px Arial";
    for (let i = 0; i <= 5; i++) {
      const tickX = gaugeX + (i / 5) * gaugeW;
      this.ctx.fillRect(tickX, gaugeY + gaugeH, 2, 8);
      this.ctx.fillText(
        ((i * this.maxRPM) / 5).toString(),
        tickX - 5,
        gaugeY + gaugeH + 20
      );
    }
    const currentPct = Math.min(this.currentRPM / this.maxRPM, 1);
    const ptrX = gaugeX + currentPct * gaugeW;
    this.ctx.fillStyle =
      this.currentRPM > this.targetRPM + this.targetTolerance
        ? this.colors.fail
        : "#fff";
    this.ctx.beginPath();
    this.ctx.moveTo(ptrX, gaugeY - 5);
    this.ctx.lineTo(ptrX - 8, gaugeY - 15);
    this.ctx.lineTo(ptrX + 8, gaugeY - 15);
    this.ctx.fill();
    this.ctx.fillStyle = this.colors.ink;
    this.ctx.font = "bold 20px 'Courier New', monospace";
    this.ctx.textAlign = "right";
    this.ctx.fillText(
      `${Math.floor(this.currentRPM)} RPM`,
      cx + 200,
      startY + 50
    );
    const progY = startY + 110;
    const progW = 300;
    const progH = 12;
    const progX = cx - progW / 2;
    this.ctx.fillStyle = "#ccc";
    this.ctx.fillRect(progX, progY, progW, progH);
    const progressPct = Math.min(
      this.grindProgress / this.requiredGrindTime,
      1
    );
    this.ctx.fillStyle = "#2196f3";
    this.ctx.fillRect(progX, progY, progW * progressPct, progH);
    this.ctx.strokeStyle = this.colors.ink;
    this.ctx.lineWidth = 2;
    this.ctx.strokeRect(progX, progY, progW, progH);
    this.ctx.fillStyle = this.colors.ink;
    this.ctx.font = "10px Montserrat";
    this.ctx.textAlign = "center";
    this.ctx.fillText("Progresso da Moagem", cx, progY - 5);
    const stabY = startY + 145;
    const stabW = 300;
    const stabH = 8;
    const stabX = cx - stabW / 2;
    this.ctx.fillStyle = "#37474f";
    this.ctx.fillRect(stabX, stabY, stabW, stabH);
    const healthPct = Math.max(0, this.failureTimer / this.maxFailureTime);
    let stabColor = this.colors.success;
    if (healthPct < 0.5) stabColor = this.colors.warning;
    if (healthPct < 0.2) stabColor = this.colors.fail;
    this.ctx.fillStyle = stabColor;
    this.ctx.fillRect(stabX, stabY, stabW * healthPct, stabH);
    this.ctx.strokeStyle = "#2c2c2c";
    this.ctx.lineWidth = 1;
    this.ctx.strokeRect(stabX, stabY, stabW, stabH);
    this.ctx.fillStyle = this.colors.ink;
    this.ctx.font = "bold 11px Montserrat";
    if (healthPct < 0.3) {
      this.ctx.fillStyle = this.colors.fail;
      this.ctx.fillText("ALERTA: ESTABILIDADE CRÍTICA!", cx, stabY + 20);
    } else {
      this.ctx.fillText("Integridade do Motor", cx, stabY + 20);
    }
  }

  // --- NOVA TELA DE RESULTADO (MODAL) ---
  drawResultOverlay() {
    // 1. Overlay Escuro
    this.ctx.fillStyle = this.colors.overlay;
    this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);

    const cx = this.canvas.width / 2;
    const cy = this.canvas.height / 2;
    const w = 500;
    const h = 300;

    // 2. Caixa
    this.drawRusticPanel(cx - w / 2, cy - h / 2, w, h);

    // 3. Título (Sucesso ou Falha)
    const title = this.finalResult.success
      ? "PROCESSO CONCLUÍDO"
      : "FALHA MECÂNICA";
    const titleColor = this.finalResult.success
      ? this.colors.success
      : this.colors.fail;

    this.ctx.textAlign = "center";
    this.ctx.font = "bold 32px Montserrat";
    this.ctx.fillStyle = "#333";
    this.ctx.fillText(title, cx + 2, cy - h / 2 + 62); // Sombra texto
    this.ctx.fillStyle = titleColor;
    this.ctx.fillText(title, cx, cy - h / 2 + 60);

    // 4. Detalhes
    this.ctx.fillStyle = this.colors.ink;

    const healthPct = Math.round(this.finalResult.score * 100);
    this.ctx.font = "18px Montserrat";
    this.ctx.fillText(`Integridade Final: ${healthPct}%`, cx, cy - 10);

    this.ctx.font = "italic 18px Montserrat";
    this.ctx.fillStyle = "#555";
    this.ctx.fillText(`"${this.finalResult.message}"`, cx, cy + 30);

    this.ctx.font = "bold 26px Montserrat";
    this.ctx.fillStyle =
      this.finalResult.quality === "Alta"
        ? this.colors.success
        : this.finalResult.quality === "Média"
        ? "#fbc02d"
        : this.colors.fail;

    // Só mostra qualidade se não falhou catastroficamente
    if (this.finalResult.success) {
      this.ctx.fillText(
        `Qualidade: ${this.finalResult.quality.toUpperCase()}`,
        cx,
        cy + 65
      );
    }

    // 5. Botão Continuar
    const btn = this.continueBtn;
    this.ctx.fillStyle = this.colors.woodDark;
    this.ctx.beginPath();
    this.ctx.roundRect(btn.x, btn.y, btn.w, btn.h, 10);
    this.ctx.fill();
    this.ctx.strokeStyle = "white";
    this.ctx.lineWidth = 2;
    this.ctx.stroke();

    this.ctx.fillStyle = "white";
    this.ctx.font = "bold 20px Montserrat";
    this.ctx.fillText("CONTINUAR", cx, btn.y + 36);
  }
}

export default BallMillMinigame;
