// src/minigame/clayRefinementMinigame.js
import audioManager from "../utils/audio.js";

class ClayRefinementMinigame {
  constructor(canvas, ctx, mouse, onComplete) {
    this.canvas = canvas;
    this.ctx = ctx;
    this.mouseRef = mouse;
    this.onComplete = onComplete;

    this.isActive = false;
    // Adicionado o estado RESULT_SCREEN
    this.state = "IDLE"; // IDLE, MIXING, WAITING, COMPLETE, RESULT_SCREEN

    this.colors = {
      woodDark: "#5d4037", 
      woodLight: "#8d6e63",
      paper: "#fcfbe3",
      ink: "#2c2c2c",
      clay: "#d2b48c", 
      water: "#4fc3f7",
      success: "#AAEC33", 
      fail: "#b71c1c",
      shadow: "rgba(0,0,0,0.5)",
      overlay: "rgba(0,0,0,0.85)" // Nova cor para o fundo do modal
    };

    this.targetClay = 600; 
    this.targetWater = 400; 
    this.recipeTotal = this.targetClay + this.targetWater; 
    this.targetTolerance = 50; 

    this.currentClay = 0;
    this.currentWater = 0;
    this.maxCapacity = 1000; 

    const btnW = 140;
    const btnH = 45;
    this.uiButtons = {
      addClay: { label: "+50g Argila", w: btnW, h: btnH, x: 0, y: 0, amount: 50, unit: 'g' },
      addWater: { label: "+50ml Água", w: btnW, h: btnH, x: 0, y: 0, amount: 50, unit: 'ml' },
      mix: { label: "Misturar", w: btnW, h: btnH, x: 0, y: 0 },
      finish: { label: "Finalizar Lote", w: btnW * 1.5, h: btnH, x: 0, y: 0 },
    };

    // Variáveis para a tela de resultado
    this.finalResult = null;
    this.continueBtn = {
        x: 0, y: 0, w: 200, h: 60
    };
  }

  start() {
    this.isActive = true;
    this.state = "IDLE";
    this.currentClay = 0;
    this.currentWater = 0;
    this.finalResult = null;

    // Configuração dos botões existentes...
    const gap = 40;
    const totalWidth = 2 * this.uiButtons.addClay.w + this.uiButtons.mix.w + 2 * gap;
    let currentX = (this.canvas.width - totalWidth) / 2;
    const btnY = this.canvas.height - 120;

    this.uiButtons.addClay.x = currentX;
    this.uiButtons.addClay.y = btnY;
    currentX += this.uiButtons.addClay.w + gap;

    this.uiButtons.addWater.x = currentX;
    this.uiButtons.addWater.y = btnY;
    currentX += this.uiButtons.addWater.w + gap;

    this.uiButtons.mix.x = currentX;
    this.uiButtons.mix.y = btnY;

    this.uiButtons.finish.x = this.canvas.width / 2 - this.uiButtons.finish.w / 2;
    this.uiButtons.finish.y = btnY + this.uiButtons.finish.h + 20;

    // Configura posição do botão Continuar (Overlay)
    this.continueBtn.x = this.canvas.width / 2 - this.continueBtn.w / 2;
    this.continueBtn.y = this.canvas.height / 2 + 100;
  }

  // ... (stop, addClay, addWater, getProportions, getScreenCoords, checkButton MANTIDOS) ...
  stop() { this.isActive = false; this.state = "IDLE"; }
  addClay(amount) { if (this.state !== "IDLE") return; this.currentClay = Math.min(this.maxCapacity, this.currentClay + amount); }
  addWater(amount) { if (this.state !== "IDLE") return; this.currentWater = Math.min(this.maxCapacity, this.currentWater + amount); }
  getProportions() { /* Código original */ const total = this.currentClay + this.currentWater; if (total === 0) return { clay: 0, water: 0, total: 0 }; return { clay: (this.currentClay / total) * 100, water: (this.currentWater / total) * 100, total: total, }; }
  getScreenCoords(event) { /* Código original */ const rect = this.canvas.getBoundingClientRect(); const scaleX = this.canvas.width / rect.width; const scaleY = this.canvas.height / rect.height; return { x: (event.clientX - rect.left) * scaleX, y: (event.clientY - rect.top) * scaleY, }; }
  checkButton(coords, button) { return ( coords.x >= button.x && coords.x <= button.x + button.w && coords.y >= button.y && coords.y <= button.y + button.h ); }

  handleMouseDown(event) {
    if (!this.isActive || this.state === "WAITING") return;
    const coords = this.getScreenCoords(event);

    // 1. Lógica do Overlay de Resultado
    if (this.state === "RESULT_SCREEN") {
        if (coords.x >= this.continueBtn.x &&
            coords.x <= this.continueBtn.x + this.continueBtn.w &&
            coords.y >= this.continueBtn.y &&
            coords.y <= this.continueBtn.y + this.continueBtn.h) {
            
            // Só aqui finaliza o minigame real
            this.stop();
            this.onComplete({ success: this.finalResult.success, result: this.finalResult });
        }
        return;
    }

    // 2. Lógica Normal do Jogo
    const btns = this.uiButtons;

    if (this.checkButton(coords, btns.addClay) && this.state === "IDLE") {
        if (this.currentClay < this.maxCapacity) this.addClay(btns.addClay.amount);
        return;
    }

    if (this.checkButton(coords, btns.addWater) && this.state === "IDLE") {
        if (this.currentWater < this.maxCapacity) this.addWater(btns.addWater.amount);
        return;
    }

    if (this.checkButton(coords, btns.mix) && this.state === "IDLE") {
      const proportions = this.getProportions();
      if (proportions.total < 500) return;
      this.state = "MIXING";
      return;
    }

    // Botão "Finalizar Lote" agora leva para o RESULT_SCREEN
    if (this.checkButton(coords, btns.finish) && this.state === "COMPLETE") {
      this.finishMinigame();
      return;
    }
  }

  update(deltaTime, acoes) {
    if (!this.isActive) return;

    if (this.state === "MIXING") {
      this.state = "WAITING"; 
      setTimeout(() => {
          this.state = "COMPLETE";
      }, 500);
    }
  }

  calculateResult() {
    const totalRaw = this.currentClay + this.currentWater;
    const clayError = Math.abs(this.currentClay - this.targetClay);
    const waterError = Math.abs(this.currentWater - this.targetWater);
    const totalError = clayError + waterError; 

    let success = false;
    let quality = "Baixa";
    let score = 0;
    let message = "Proporção incorreta.";

    if (totalRaw < 500) { 
        quality = "Insuficiente";
        message = "Pouca massa para processar.";
    } else if (totalRaw > 1500) { 
        quality = "Excesso";
        message = "Massa transbordando.";
    } else if (totalError <= this.targetTolerance) {
      success = true;
      score = Math.max(0.1, 1 - totalError / this.targetTolerance);

      if (score >= 0.95) {
          quality = "Alta";
          message = "Mistura perfeita!";
      } else if (score >= 0.75) {
          quality = "Média";
          message = "Mistura aceitável.";
      } else {
          quality = "Baixa";
          message = "Proporção quase errada.";
      }
    } else {
        // Falha por proporção errada
        if (this.currentClay > this.currentWater * 2) message = "Muito seca/dura.";
        else if (this.currentWater > this.currentClay) message = "Muito líquida/lama.";
    }

    return {
      success: success,
      quality: quality,
      score: score,
      message: message,
      clay: this.currentClay,
      water: this.currentWater,
    };
  }

  finishMinigame() {
    // Muda o fluxo: Calcula resultado -> Mostra Overlay
    const result = this.calculateResult();
    this.finalResult = result;
    // som centralizado no game controller
    this.state = "RESULT_SCREEN";
  }

  draw() {
    this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);

    this.drawInstructions();
    this.drawMeters();
    this.drawMixState();
    
    // Só desenha os botões se não estiver no overlay
    if (this.state !== "RESULT_SCREEN") {
        this.drawButtons();
    }

    // Desenha o overlay por cima de tudo
    if (this.state === "RESULT_SCREEN") {
        this.drawResultOverlay();
    }
  }

  // ... (drawRusticPanel, drawInstructions, drawMeters, drawMeter MANTIDOS) ...
  drawRusticPanel(x, y, w, h, title) { /* Código original */ this.ctx.save(); this.ctx.shadowColor = this.colors.shadow; this.ctx.shadowBlur = 10; this.ctx.shadowOffsetY = 5; this.ctx.fillStyle = this.colors.paper; this.ctx.beginPath(); this.ctx.roundRect(x, y, w, h, 10); this.ctx.fill(); this.ctx.shadowBlur = 0; this.ctx.shadowOffsetY = 0; this.ctx.shadowColor = "transparent"; this.ctx.strokeStyle = this.colors.ink; this.ctx.lineWidth = 3; this.ctx.stroke(); if (title) { this.ctx.shadowColor = "rgba(0, 0, 0, 0.25)"; this.ctx.shadowBlur = 4; this.ctx.shadowOffsetY = 3; this.ctx.fillStyle = this.colors.ink; this.ctx.font = "bold 20px Montserrat"; this.ctx.textAlign = "center"; this.ctx.fillText(title, x + w / 2, y + 25); this.ctx.beginPath(); this.ctx.moveTo(x + 10, y + 35); this.ctx.lineTo(x + w - 10, y + 35); this.ctx.lineWidth = 1; this.ctx.stroke(); } this.ctx.restore(); }
  drawInstructions() { /* Código original */ const noteWidth = 400; const noteHeight = 250; const startX = this.canvas.width - noteWidth - 40; const startY = 40; const lineHeight = 30; this.drawRusticPanel(startX, startY, noteWidth, noteHeight, "Máquina de Refino (Ficha Técnica)"); this.ctx.save(); this.ctx.translate(startX, startY); const inkColor = this.colors.ink; const marginLeft = 30; let currentY = 55; this.ctx.fillStyle = inkColor; this.ctx.font = "16px 'Montserrat', sans-serif"; this.ctx.textAlign = "left"; this.ctx.fillText("Função:", marginLeft, currentY); this.ctx.font = "14px 'Courier New', monospace"; currentY += 15; this.ctx.fillText("Prepara a argila bruta, removendo impurezas", marginLeft, currentY); currentY += 15; this.ctx.fillText("e atingindo a proporção ideal de água.", marginLeft, currentY); currentY += lineHeight; this.ctx.font = "16px 'Montserrat', sans-serif"; this.ctx.fillText("Receita Ideal:", marginLeft, currentY); currentY += 15; this.ctx.font = "bold 18px 'Courier New', monospace"; this.ctx.fillStyle = "#781F25"; currentY += 10; this.ctx.fillText(`ARGILA: ${this.targetClay}g`, marginLeft, currentY); currentY += lineHeight; this.ctx.fillText(`ÁGUA: ${this.targetWater}ml`, marginLeft, currentY); this.ctx.restore(); }
  drawMeters() { /* Código original */ const meterW = 60; const meterH = 150; const centerX = this.canvas.width / 2; const topY = 80; const gap = 150; const meterClayX = centerX - meterW - gap; const meterWaterX = centerX + gap; this.ctx.save(); this.ctx.textAlign = "center"; this.ctx.font = "bold 18px Montserrat"; this.ctx.fillStyle = this.colors.ink; this.ctx.fillText("Argila (g)", meterClayX + meterW / 2, topY - 10); this.drawMeter(meterClayX, topY, meterW, meterH, this.currentClay, this.maxCapacity, this.colors.clay, 'g'); this.ctx.fillStyle = this.colors.ink; this.ctx.fillText("Água (ml)", meterWaterX + meterW / 2, topY - 10); this.drawMeter(meterWaterX, topY, meterW, meterH, this.currentWater, this.maxCapacity, this.colors.water, 'ml'); this.ctx.restore(); }
  drawMeter(x, y, w, h, currentValue, maxValue, fillColor, unit) { /* Código original */ const fillHeight = (currentValue / maxValue) * h; this.ctx.strokeStyle = "#424242"; this.ctx.lineWidth = 5; this.ctx.strokeRect(x, y, w, h); this.ctx.fillStyle = "#e0e0e0"; this.ctx.fillRect(x, y, w, h); let finalColor = fillColor; if (currentValue > maxValue) { finalColor = this.colors.fail; } this.ctx.fillStyle = finalColor; this.ctx.fillRect(x, y + h - fillHeight, w, fillHeight); this.ctx.fillStyle = this.colors.ink; this.ctx.font = "14px Montserrat"; this.ctx.fillText(`${currentValue}${unit}`, x + w / 2, y + h + 20); if (unit === 'g' && this.targetClay <= maxValue) { const targetFillHeight = (this.targetClay / maxValue) * h; this.ctx.strokeStyle = "#781F25"; this.ctx.lineWidth = 2; this.ctx.beginPath(); this.ctx.moveTo(x, y + h - targetFillHeight); this.ctx.lineTo(x + w, y + h - targetFillHeight); this.ctx.stroke(); } if (unit === 'ml' && this.targetWater <= maxValue) { const targetFillHeight = (this.targetWater / maxValue) * h; this.ctx.strokeStyle = "#355070"; this.ctx.lineWidth = 2; this.ctx.beginPath(); this.ctx.moveTo(x, y + h - targetFillHeight); this.ctx.lineTo(x + w, y + h - targetFillHeight); this.ctx.stroke(); } }
  drawButtons() { /* Código original */ this.ctx.save(); this.ctx.font = "bold 16px Montserrat"; this.ctx.textAlign = "center"; this.ctx.textBaseline = "middle"; for (const key in this.uiButtons) { const button = this.uiButtons[key]; let color = this.colors.woodLight; if (key === "mix" && this.state === "IDLE") { color = (this.currentClay + this.currentWater) >= 500 ? this.colors.success : this.colors.woodLight; } if (key === "finish" && this.state === "COMPLETE") { color = this.colors.success; } if ((key === "addClay" && this.currentClay >= this.maxCapacity) || (key === "addWater" && this.currentWater >= this.maxCapacity)) { color = this.colors.fail; } this.ctx.fillStyle = color; this.ctx.fillRect(button.x, button.y, button.w, button.h); this.ctx.strokeStyle = this.colors.ink; this.ctx.lineWidth = 3; this.ctx.strokeRect(button.x, button.y, button.w, button.h); this.ctx.fillStyle = this.colors.ink; this.ctx.fillText(button.label, button.x + button.w / 2, button.y + button.h / 2); } this.ctx.restore(); }
  drawMixState() { /* Código original */ const proportions = this.getProportions(); const clayPct = proportions.clay.toFixed(1); const waterPct = proportions.water.toFixed(1); const result = this.calculateResult(); const w = 400; const h = 180; const x = this.canvas.width / 2 - w/2; const y = this.canvas.height / 2 + 50; this.drawRusticPanel(x, y, w, h, "Resultado da Mistura"); this.ctx.save(); this.ctx.translate(x + w/2, y); this.ctx.textAlign = "center"; this.ctx.fillStyle = this.colors.ink; this.ctx.font = "18px 'Courier New', monospace"; this.ctx.fillText(`Argila na Mistura: ${clayPct}%`, 0, 50); this.ctx.fillText(`Água na Mistura: ${waterPct}%`, 0, 75); this.ctx.font = "bold 22px Montserrat"; if (this.state === "COMPLETE") { this.ctx.fillStyle = result.success ? this.colors.success : this.colors.fail; this.ctx.fillText(`LOTE FINAL: ${result.quality.toUpperCase()}`, 0, 120); this.ctx.font = "16px Montserrat"; this.ctx.fillStyle = this.colors.ink; this.ctx.fillText(`Total: ${proportions.total.toFixed(0)} unidades (Meta: ${this.recipeTotal})`, 0, 145); } else if (this.state === "WAITING") { this.ctx.fillStyle = "#fbc02d"; this.ctx.fillText("PROCESSANDO... (Aguarde)", 0, 120); } else { this.ctx.fillStyle = this.colors.ink; this.ctx.fillText("Aguardando mistura...", 0, 120); } this.ctx.restore(); }

  // --- NOVA FUNÇÃO: DRAW RESULT OVERLAY ---
  drawResultOverlay() {
      // 1. Fundo Escuro
      this.ctx.fillStyle = this.colors.overlay;
      this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);

      const cx = this.canvas.width / 2;
      const cy = this.canvas.height / 2;
      const w = 500;
      const h = 350;

      // 2. Caixa
      this.drawRusticPanel(cx - w/2, cy - h/2, w, h);

      // 3. Título
      const title = this.finalResult.success ? "LOTE APROVADO" : "LOTE REJEITADO";
      const titleColor = this.finalResult.success ? this.colors.success : this.colors.fail;

      this.ctx.textAlign = "center";
      this.ctx.font = "bold 30px Montserrat";
      this.ctx.fillStyle = "#333";
      this.ctx.fillText(title, cx + 2, cy - h/2 + 62); // Sombra
      this.ctx.fillStyle = titleColor;
      this.ctx.fillText(title, cx, cy - h/2 + 60);

      // 4. Detalhes
      this.ctx.fillStyle = this.colors.ink;
      
      this.ctx.font = "16px 'Courier New', monospace";
      this.ctx.fillText(`Final: ${this.finalResult.clay}g Argila / ${this.finalResult.water}ml Água`, cx, cy - 30);
      this.ctx.fillText(`Meta : ${this.targetClay}g Argila / ${this.targetWater}ml Água`, cx, cy - 10);

      this.ctx.font = "italic 18px Montserrat";
      this.ctx.fillStyle = "#555";
      this.ctx.fillText(`"${this.finalResult.message}"`, cx, cy + 30);

      this.ctx.font = "bold 26px Montserrat";
      this.ctx.fillStyle = this.finalResult.quality === "Alta" ? this.colors.success : 
                           (this.finalResult.quality === "Média" ? "#fbc02d" : this.colors.fail);
      this.ctx.fillText(`Qualidade: ${this.finalResult.quality.toUpperCase()}`, cx, cy + 65);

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

export default ClayRefinementMinigame;