// src/classes/potteryMinigame.js
import audioManager from "../utils/audio.js";

class PotteryMinigame {
  constructor(canvas, ctx, mouse, onComplete) {
    this.canvas = canvas;
    this.ctx = ctx;
    this.mouse = mouse;
    this.onComplete = onComplete;
    
    // Estado do Jogo
    this.gameState = "PLAYING"; // PLAYING, RESULT_SCREEN

    this.isAutoCompleting = false;
    this.autoCompleteTimer = null;

    this.colors = {
      woodDark: "#5d4037", 
      woodLight: "#8d6e63",
      paper: "#fcfbe3",
      ink: "#2c2c2c",
      success: "#AAEC33", 
      fail: "#b71c1c",
      shadow: "rgba(0,0,0,0.5)",
      overlay: "rgba(0,0,0,0.85)" // Fundo do modal
    };
    
    this.gridWidth = 32;
    this.gridHeight = 32;

    this.pixelSize = Math.floor((this.canvas.height - 160) / this.gridHeight);
    this.offsetX = (this.canvas.width - this.gridWidth * this.pixelSize) / 2;
    this.offsetY = ((this.canvas.height - this.gridHeight * this.pixelSize) / 2) + 20;

    this.playerDrawing = [];
    this.task = null;
    this.isMouseDown = false;
    
    this.mask = [];
    this.maskStartX = 0;
    this.maskStartY = 0;
    
    this.clayUsed = 0;
    this.maxClay = 0;
    
    // Variáveis de Resultado
    this.finalResult = null;
    this.continueBtn = {
        x: 0, y: 0, w: 200, h: 60
    };

    this.resetGrid();
  }

  resetGrid() {
    this.playerDrawing = Array.from({ length: this.gridHeight }, () =>
      Array.from({ length: this.gridWidth }, () => 0)
    );
  }

  calculateMaskLayout(pixelMask) {
    this.mask = pixelMask;
    const maskWidth = pixelMask[0].length;
    const maskHeight = pixelMask.length;
    this.maskStartX = Math.floor((this.gridWidth - maskWidth) / 2);
    this.maskStartY = Math.floor((this.gridHeight - maskHeight) / 2);
  }

  start(recipe) {
    if (!recipe || !recipe.pixelMask) {
      console.error("ERRO: Receita inválida.");
      this.task = null;
      return;
    }
    this.task = recipe;
    this.gameState = "PLAYING";
    this.finalResult = null;
    this.resetGrid();
    this.calculateMaskLayout(recipe.pixelMask);

    let totalRequired = 0;
    recipe.pixelMask.forEach((row) => {
      for (const char of row) if (char === "1") totalRequired++;
    });

    this.maxClay = Math.floor(totalRequired * 1.5);
    this.clayUsed = 0;
    this.isAutoCompleting = false;

    // Configura botão continuar
    this.continueBtn.x = this.canvas.width / 2 - this.continueBtn.w / 2;
    this.continueBtn.y = this.canvas.height / 2 + 80;
  }

  update(deltaTime, acoes) {
    if (this.gameState !== "PLAYING") return;

    if (acoes && acoes.concluir) {
      this.finishGame();
      return;
    }

    const mouse = this.mouse.getMouse();
    const gridX = Math.floor((mouse.x - this.offsetX) / this.pixelSize);
    const gridY = Math.floor((mouse.y - this.offsetY) / this.pixelSize);

    if (this.isMouseDown) {
      if (gridX >= 0 && gridX < this.gridWidth && gridY >= 0 && gridY < this.gridHeight) {
        if (this.playerDrawing[gridY][gridX] === 0) {
          if (this.clayUsed < this.maxClay) {
            this.playerDrawing[gridY][gridX] = 1;
            this.clayUsed++; 
          }
        }
      }
    }
  }

  draw() {
    // 1. Desenha o jogo base
    this.ctx.fillStyle = "#2a1a11";
    this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);

    this.ctx.save();
    this.ctx.translate(this.offsetX, this.offsetY);
    this.ctx.strokeStyle = "#553311";
    this.ctx.lineWidth = 4;
    this.ctx.strokeRect(-5, -5, this.gridWidth * this.pixelSize + 10, this.gridHeight * this.pixelSize + 10);
    this.ctx.fillStyle = "#1a1a1a";
    this.ctx.fillRect(0, 0, this.gridWidth * this.pixelSize, this.gridHeight * this.pixelSize);

    for (let y = 0; y < this.gridHeight; y++) {
      for (let x = 0; x < this.gridWidth; x++) {
        const maskX = x - this.maskStartX;
        const maskY = y - this.maskStartY;
        let isGuide = false;
        if (maskY >= 0 && maskY < this.mask.length && maskX >= 0 && maskX < this.mask[0].length) {
            if (this.mask[maskY][maskX] === "1") isGuide = true;
        }

        const isClay = this.playerDrawing[y][x] === 1;
        const px = x * this.pixelSize;
        const py = y * this.pixelSize;

        if (isGuide && !isClay) {
          this.ctx.fillStyle = "rgba(255, 255, 255, 0.15)";
          this.ctx.fillRect(px + 1, py + 1, this.pixelSize - 2, this.pixelSize - 2);
        }

        if (isClay) {
          this.ctx.fillStyle = "#d2b48c"; 
          this.ctx.fillRect(px, py, this.pixelSize, this.pixelSize);
          this.ctx.fillStyle = "rgba(255,255,255,0.3)";
          this.ctx.fillRect(px, py, this.pixelSize, 2); 
          this.ctx.fillRect(px, py, 2, this.pixelSize); 
          this.ctx.fillStyle = "rgba(0,0,0,0.2)";
          this.ctx.fillRect(px + this.pixelSize - 2, py, 2, this.pixelSize); 
          this.ctx.fillRect(px, py + this.pixelSize - 2, this.pixelSize, 2); 
        }
      }
    }
    this.ctx.restore();

    this.drawInstructions();

    // 2. Se estiver no estado de resultado, desenha o overlay
    if (this.gameState === "RESULT_SCREEN") {
        this.drawResultOverlay();
    }
  }

  // ... (drawRusticPanel, drawInstructions, drawFinishButton MANTIDOS) ...
  drawRusticPanel(x, y, w, h, title) { /* Código Original */ this.ctx.save(); this.ctx.shadowColor = this.colors.shadow; this.ctx.shadowBlur = 10; this.ctx.shadowOffsetY = 5; this.ctx.fillStyle = this.colors.paper; this.ctx.beginPath(); this.ctx.roundRect(x, y, w, h, 10); this.ctx.fill(); this.ctx.shadowBlur = 0; this.ctx.strokeStyle = this.colors.ink; this.ctx.lineWidth = 3; this.ctx.stroke(); if (title) { this.ctx.shadowColor = "rgba(0, 0, 0, 0.25)"; this.ctx.shadowBlur = 4; this.ctx.shadowOffsetY = 3; this.ctx.fillStyle = this.colors.ink; this.ctx.font = "bold 20px Montserrat"; this.ctx.textAlign = "center"; this.ctx.fillText(title, x + w / 2, y + 25); this.ctx.shadowBlur = 0; this.ctx.beginPath(); this.ctx.moveTo(x + 10, y + 35); this.ctx.lineTo(x + w - 10, y + 35); this.ctx.lineWidth = 1; this.ctx.stroke(); } this.ctx.restore(); }
  drawInstructions() { /* Código Original com chamada ao drawFinishButton */ const w = 320; const h = 280; const x = 20; const y = 20; this.drawRusticPanel(x, y, w, h, "Torno de Oleiro (Ficha)"); this.ctx.save(); this.ctx.translate(x + 20, y + 60); this.ctx.textAlign = "left"; this.ctx.fillStyle = this.colors.ink; this.ctx.font = "bold 16px Montserrat"; this.ctx.fillText("Função:", 0, 0); this.ctx.font = "14px 'Courier New', monospace"; this.ctx.fillText("Modelagem por rotação para dar", 0, 20); this.ctx.fillText("simetria axial e forma à massa.", 0, 38); const gap = 70; this.ctx.font = "bold 16px Montserrat"; this.ctx.fillText("Instruções:", 0, gap); this.ctx.font = "14px Montserrat"; this.ctx.fillText("1. Clique/Arraste para adicionar.", 0, gap + 25); this.ctx.fillText("2. Preencha o gabarito (fantasma).", 0, gap + 45); this.ctx.fillText("3. Pressione [ENTER] ao fim.", 0, gap + 65); this.ctx.fillStyle = this.colors.fail; this.ctx.font = "italic 13px Montserrat"; this.ctx.fillText("Atenção: Erros são permanentes!", 0, gap + 100); this.ctx.restore(); this.drawFinishButton(); }
  drawFinishButton() { /* Código Original */ const btnW = 200; const btnH = 50; const btnX = this.canvas.width - btnW - 30; const btnY = this.canvas.height - btnH - 30; this.ctx.fillStyle = this.colors.success; this.ctx.beginPath(); this.ctx.roundRect(btnX, btnY, btnW, btnH, 10); this.ctx.fill(); this.ctx.fillStyle = "#355070"; this.ctx.font = "bold 20px Montserrat"; this.ctx.textAlign = "center"; this.ctx.fillText("CONCLUIR", btnX + btnW / 2, btnY + 32); }

  handleMouseDown() {
    const mouse = this.mouse.getMouse();

    // 1. Overlay de Resultado
    if (this.gameState === "RESULT_SCREEN") {
        if (mouse.x >= this.continueBtn.x &&
            mouse.x <= this.continueBtn.x + this.continueBtn.w &&
            mouse.y >= this.continueBtn.y &&
            mouse.y <= this.continueBtn.y + this.continueBtn.h) {
            
            // Só aqui finaliza o jogo
            this.onComplete({
                success: true,
                details: this.finalResult,
                taskId: this.task ? this.task.id : "unknown",
                taskName: this.task ? this.task.name : "unknown",
            });
            this.task = null;
        }
        return;
    }

    // 2. Jogo Normal
    if (this.isAutoCompleting) return;
    
    // Botão Concluir (Canto Inferior Direito)
    const btnW = 200; const btnH = 50;
    const btnX = this.canvas.width - btnW - 30;
    const btnY = this.canvas.height - btnH - 30;
    if (mouse.x >= btnX && mouse.x <= btnX + btnW && mouse.y >= btnY && mouse.y <= btnY + btnH) {
      this.finishGame(); 
      return;
    }

    this.isMouseDown = true;
    this.update(0, null);
  }

  handleMouseUp() {
    this.isMouseDown = false;
  }

  calculatePerfection() {
    const recipe = this.task;
    if (!recipe) return { score: 0, quality: "Baixa", details: {} };
    
    const mask = recipe.pixelMask;
    let totalRequired = 0; 
    let hits = 0;          
    let overshoots = 0;    

    for (let y = 0; y < mask.length; y++) {
      for (let x = 0; x < mask[y].length; x++) {
        const isRequired = mask[y][x] === "1";
        const gridX = this.maskStartX + x;
        const gridY = this.maskStartY + y;
        const hasClay = gridY >= 0 && gridY < this.gridHeight && gridX >= 0 && gridX < this.gridWidth && this.playerDrawing[gridY][gridX] === 1;

        if (isRequired) {
          totalRequired++;
          if (hasClay) hits++;
        } else {
          if (hasClay) overshoots++;
        }
      }
    }

    const baseScore = totalRequired > 0 ? hits / totalRequired : 0;
    const penalty = totalRequired > 0 ? (overshoots * 0.5) / totalRequired : 0;
    const finalScore = Math.max(0, baseScore - penalty);

    let quality = "Baixa";
    if (finalScore >= 0.95) quality = "Alta"; 
    else if (finalScore >= 0.70) quality = "Média"; 

    return { score: finalScore, quality: quality, details: { hits, overshoots, totalRequired } };
  }

  finishGame() {
    if (!this.task) return;
    const result = this.calculatePerfection();
    this.finalResult = result;
    this.gameState = "RESULT_SCREEN"; // Muda o estado para mostrar o overlay
    // som centralizado no game controller
  }

  // --- NOVA FUNÇÃO: DRAW RESULT OVERLAY ---
  drawResultOverlay() {
      // 1. Fundo Escuro
      this.ctx.fillStyle = this.colors.overlay;
      this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);

      const cx = this.canvas.width / 2;
      const cy = this.canvas.height / 2;
      const w = 450;
      const h = 300;

      // 2. Caixa
      this.drawRusticPanel(cx - w/2, cy - h/2, w, h);

      // 3. Título
      const title = "MODELAGEM CONCLUÍDA";
      const qualityColor = this.finalResult.quality === "Alta" ? this.colors.success : 
                           (this.finalResult.quality === "Média" ? "#fbc02d" : this.colors.fail);

      this.ctx.textAlign = "center";
      this.ctx.font = "bold 28px Montserrat";
      this.ctx.fillStyle = "#333";
      this.ctx.fillText(title, cx + 2, cy - h/2 + 62);
      this.ctx.fillStyle = this.colors.ink;
      this.ctx.fillText(title, cx, cy - h/2 + 60);

      // 4. Detalhes
      const scorePct = Math.round(this.finalResult.score * 100);
      this.ctx.fillStyle = "#555";
      this.ctx.font = "18px Montserrat";
      this.ctx.fillText(`Precisão da Forma: ${scorePct}%`, cx, cy - 10);
      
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

export default PotteryMinigame;