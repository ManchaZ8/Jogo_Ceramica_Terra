// src/minigame/clayPrepMinigame.js
import audioManager from "../utils/audio.js";

class ClayPrepMinigame {
  constructor(canvas, ctx, mouse, onComplete) {
    this.canvas = canvas;
    this.ctx = ctx;
    this.mouse = mouse;
    this.onComplete = onComplete; 

    // Estado do Jogo
    this.state = "PLAYING"; // PLAYING, RESULT_SCREEN

    this.progress = 0; 
    this.requiredProgress = 100;
    this.taskCompleteTime = 0;

    this.colors = {
      woodDark: "#5d4037", 
      woodLight: "#8d6e63",
      paper: "#fcfbe3",
      ink: "#2c2c2c",
      clay: "#9d7c6d", 
      success: "#AAEC33", 
      fail: "#b71c1c",
      shadow: "rgba(0,0,0,0.5)",
      overlay: "rgba(0,0,0,0.85)" // Fundo do modal
    };

    this.clayCenter = { x: canvas.width / 2, y: canvas.height / 2 };
    this.clayRadius = 150;
    this.currentShapeOffset = 0; 

    this.progressPerClick = 10; 
    this.cooldownTime = 250; 
    this.lastClickTime = 0; 
    this.totalClicks = 0; 
    this.successfulClicks = 0; 
    this.requiredSuccesses = 10; 

    // Variáveis de Resultado
    this.finalResult = null;
    this.continueBtn = {
        x: 0, y: 0, w: 200, h: 60
    };
  }

  start() {
    this.state = "PLAYING";
    this.progress = 0;
    this.totalClicks = 0;
    this.successfulClicks = 0;
    this.currentShapeOffset = 0;
    this.lastClickTime = 0;
    this.finalResult = null;

    // Centraliza botão continuar
    this.continueBtn.x = this.canvas.width / 2 - this.continueBtn.w / 2;
    this.continueBtn.y = this.canvas.height / 2 + 80;
  }

  update(deltaTime) {
    if (this.state !== "PLAYING") return;

    if (this.currentShapeOffset > 0) {
      this.currentShapeOffset = Math.max(0, this.currentShapeOffset - 0.5 * deltaTime * 0.05); 
    }

    if (this.progress >= this.requiredProgress) {
      this.finishGame();
    }
  }

  handleMouseDown() {
    const mouse = this.mouse.getMouse();

    // 1. Lógica da Tela de Resultado
    if (this.state === "RESULT_SCREEN") {
        if (mouse.x >= this.continueBtn.x &&
            mouse.x <= this.continueBtn.x + this.continueBtn.w &&
            mouse.y >= this.continueBtn.y &&
            mouse.y <= this.continueBtn.y + this.continueBtn.h) {
            
            // Finaliza e envia dados
            this.onComplete({ success: this.finalResult.quality !== "Ruim", result: this.finalResult });
        }
        return;
    }

    // 2. Lógica do Jogo (Amassar Barro)
    const now = performance.now();

    if (now - this.lastClickTime < this.cooldownTime) {
      return;
    }

    const dist = Math.hypot(
      mouse.x - this.clayCenter.x,
      mouse.y - this.clayCenter.y
    );

    if (dist < this.clayRadius) {
      this.progress += this.progressPerClick;
      this.successfulClicks++; 
      this.totalClicks++; 
      this.lastClickTime = now;
      this.currentShapeOffset = 10; 
    } else {
      this.totalClicks++;
    }
  }

  calculateQuality() {
    const { successfulClicks, totalClicks } = this;
    const score = totalClicks > 0 ? successfulClicks / totalClicks : 0;

    let quality = "Ruim";
    if (score >= 0.9) quality = "Alta"; 
    else if (score >= 0.7) quality = "Média"; 
    else quality = "Baixa";

    return { score, quality, successfulClicks, totalClicks };
  }

  finishGame() {
    this.state = "RESULT_SCREEN";
    this.taskCompleteTime = performance.now();
    this.finalResult = this.calculateQuality();
    // som centralizado no game controller
    // Não chama onComplete aqui ainda
  }

  draw() {
    this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
    
    this.drawInstructions();
    this.drawClayMass();
    
    // Só desenha a barra se estiver jogando (opcional, fica mais limpo no result screen)
    if (this.state === "PLAYING") {
        this.drawProgressBar();
    }

    // Overlay de Resultado
    if (this.state === "RESULT_SCREEN") {
        this.drawResultOverlay();
    }
  }

  // ... (drawRusticPanel, drawInstructions, drawClayMass, drawProgressBar MANTIDOS IGUAIS AO ORIGINAL) ...
  drawRusticPanel(x, y, w, h, title) { /* Código Original */ this.ctx.save(); this.ctx.shadowColor = this.colors.shadow; this.ctx.shadowBlur = 10; this.ctx.shadowOffsetY = 5; this.ctx.fillStyle = this.colors.paper; this.ctx.beginPath(); this.ctx.roundRect(x, y, w, h, 10); this.ctx.fill(); this.ctx.shadowBlur = 0; this.ctx.shadowOffsetY = 0; this.ctx.shadowColor = "transparent"; this.ctx.strokeStyle = this.colors.ink; this.ctx.lineWidth = 3; this.ctx.stroke(); if (title) { this.ctx.shadowColor = "rgba(0, 0, 0, 0.25)"; this.ctx.shadowBlur = 4; this.ctx.shadowOffsetY = 3; this.ctx.fillStyle = this.colors.ink; this.ctx.font = "bold 20px Montserrat"; this.ctx.textAlign = "center"; this.ctx.fillText(title, x + w / 2, y + 25); this.ctx.beginPath(); this.ctx.moveTo(x + 10, y + 35); this.ctx.lineTo(x + w - 10, y + 35); this.ctx.lineWidth = 1; this.ctx.stroke(); } this.ctx.restore(); }
  drawInstructions() { /* Código Original */ const noteWidth = 480; const noteHeight = 320; const startX = this.canvas.width - noteWidth - 40; const startY = 40; this.drawRusticPanel(startX, startY, noteWidth, noteHeight, "Mesa de Amassar (Ficha Técnica)"); this.ctx.save(); this.ctx.translate(startX, startY); const inkColor = this.colors.ink; const marginLeft = 30; let currentY = 60; this.ctx.fillStyle = inkColor; this.ctx.textAlign = "left"; this.ctx.font = "bold 16px 'Montserrat', sans-serif"; this.ctx.fillText("Função:", marginLeft, currentY); currentY += 20; this.ctx.font = "14px 'Courier New', monospace"; this.ctx.fillText("Etapa crucial de 'wedging': homogeneizar a", marginLeft, currentY); currentY += 18; this.ctx.fillText("massa e remover todas as bolhas de ar.", marginLeft, currentY); currentY += 40; this.ctx.font = "bold 16px 'Montserrat', sans-serif"; this.ctx.fillText("Instruções:", marginLeft, currentY); currentY += 20; this.ctx.font = "14px 'Courier New', monospace"; this.ctx.fillText("1. Clique rápida e precisamente no", marginLeft, currentY); currentY += 18; this.ctx.fillText("   bloco de barro (círculo central).", marginLeft, currentY); currentY += 22; this.ctx.fillText(`2. Necessários ${this.requiredSuccesses} cliques certos para 100%.`, marginLeft, currentY); currentY += 22; this.ctx.fillText("3. Erros reduzem a sua Qualidade!", marginLeft, currentY); this.ctx.restore(); }
  drawClayMass() { /* Código Original */ this.ctx.save(); const x = this.clayCenter.x; const y = this.clayCenter.y; const radius = this.clayRadius - this.currentShapeOffset; this.ctx.shadowColor = this.colors.shadow; this.ctx.shadowBlur = 20; this.ctx.shadowOffsetY = 15; this.ctx.fillStyle = this.colors.clay; this.ctx.beginPath(); const segments = 20; for (let i = 0; i < segments; i++) { const angle = (i / segments) * Math.PI * 2; const r = radius + Math.sin(angle * 5 + performance.now() * 0.001) * (5 + this.currentShapeOffset * 0.5); const currentX = x + r * Math.cos(angle); const currentY = y + r * Math.sin(angle); if (i === 0) { this.ctx.moveTo(currentX, currentY); } else { this.ctx.lineTo(currentX, currentY); } } this.ctx.closePath(); this.ctx.fill(); this.ctx.shadowBlur = 0; this.ctx.strokeStyle = this.colors.ink; this.ctx.lineWidth = 4; this.ctx.stroke(); this.ctx.restore(); }
  drawProgressBar() { /* Código Original */ const barWidth = 400; const barHeight = 25; const barX = this.canvas.width / 2 - barWidth / 2; const barY = this.canvas.height - 60; const fillWidth = (this.progress / this.requiredProgress) * barWidth; this.ctx.save(); this.ctx.fillStyle = this.colors.woodLight; this.ctx.fillRect(barX, barY, barWidth, barHeight); this.ctx.fillStyle = this.colors.success; this.ctx.fillRect(barX, barY, fillWidth, barHeight); this.ctx.strokeStyle = this.colors.ink; this.ctx.lineWidth = 3; this.ctx.strokeRect(barX, barY, barWidth, barHeight); this.ctx.fillStyle = this.colors.ink; this.ctx.font = "bold 16px Montserrat"; this.ctx.textAlign = "center"; this.ctx.textBaseline = "middle"; this.ctx.fillText(`Progresso: ${this.progress.toFixed(0)}%`, barX + barWidth / 2, barY + barHeight / 2); this.ctx.restore(); }

  // --- NOVA FUNÇÃO: DRAW RESULT OVERLAY ---
  drawResultOverlay() {
      // 1. Overlay Escuro
      this.ctx.fillStyle = this.colors.overlay;
      this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);

      const cx = this.canvas.width / 2;
      const cy = this.canvas.height / 2;
      const w = 450;
      const h = 300;

      // 2. Caixa
      this.drawRusticPanel(cx - w/2, cy - h/2, w, h);

      // 3. Título
      const title = "BARRO PREPARADO";
      const qualityColor = this.finalResult.quality === "Alta" ? this.colors.success : 
                           (this.finalResult.quality === "Média" ? "#fbc02d" : this.colors.fail);

      this.ctx.textAlign = "center";
      this.ctx.font = "bold 30px Montserrat";
      this.ctx.fillStyle = "#333";
      this.ctx.fillText(title, cx + 2, cy - h/2 + 62);
      this.ctx.fillStyle = this.colors.ink;
      this.ctx.fillText(title, cx, cy - h/2 + 60);

      // 4. Detalhes
      this.ctx.fillStyle = "#555";
      this.ctx.font = "18px Montserrat";
      this.ctx.fillText(`Cliques Precisos: ${this.finalResult.successfulClicks} de ${this.finalResult.totalClicks}`, cx, cy - 10);
      
      this.ctx.font = "bold 36px Montserrat";
      this.ctx.fillStyle = qualityColor;
      this.ctx.fillText(`Qualidade: ${this.finalResult.quality.toUpperCase()}`, cx, cy + 40);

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

export default ClayPrepMinigame;