// /minigame/workbenchMinigame.js
import VaseDatabase from "./VaseDatabase.js";
import audioManager from "../utils/audio.js";

class WorkbenchMinigame {
  constructor(canvas, ctx, mouse, onComplete) {
    this.canvas = canvas;
    this.ctx = ctx;
    this.mouseRef = mouse;
    this.onComplete = onComplete;

    this.isActive = false;
    this.vase = null;
    this.isPainting = false;
    
    // Estado do Jogo
    this.gameState = "PLAYING"; // PLAYING, RESULT_SCREEN

    // --- Paleta de Cores (Estilo Tinta/Pigmento) ---
   this.colorMap = {
  K: "#1a1a1a", // Preto Carvão
  R: "#b71c1c", // Vermelho Ocre
  B: "#0d47a1", // Azul Cobalto
  W: "#f5f5f5", // Branco Gesso
  Y: "#fbc02d", // Amarelo Açafrão
  // --- NOVAS CORES PARA OS VASOS ---
  C: "#4a9c8c", // Ciano/Jade (Para a Ânfora)
  M: "#a16b4c", // Marrom/Terracota (Para o Vaso Tribal)
};
    
    // Cores do Tema (UI/Overlay)
    this.theme = {
        woodDark: "#5d4037",
        paper: "#fcfbe3",
        ink: "#2c2c2c",
        success: "#AAEC33",
        fail: "#b71c1c",
        overlay: "rgba(0,0,0,0.85)"
    };

    this.paletteKeys = Object.keys(this.colorMap);
    this.selectedColorKey = this.paletteKeys[0];
    this.eraserKey = "ERASE";
    this.defaultClayColor = "#8d6e63"; // Marrom Argila Base

    // --- Configuração da Grade e Layout ---
    this.gridWidth = 32;
    this.gridHeight = 32;
    
    this.pixelSize = 10; 
    this.offsetX = 0;
    this.offsetY = 0;

    // --- Grids de Dados ---
    this.playerPaintingGrid = [];
    this.vaseMaskGrid = [];
    this.targetMaskGrid = [];

    // --- UI ---
    this.paletteButtonRadius = 25; 
    
    // Variáveis de Resultado
    this.finalResult = null;
    this.continueBtn = {
        x: 0, y: 0, w: 200, h: 60
    };
  }

  start(vaseId) {
    console.log(`Iniciando Bancada Rústica para: ${vaseId}`);
    
    if (!vaseId || !VaseDatabase[vaseId]) {
      console.error(`ERRO: Vaso ${vaseId} não encontrado no VaseDatabase.`);
      this.stop();
      return;
    }

    this.isActive = true;
    this.isPainting = false;
    this.gameState = "PLAYING";
    this.finalResult = null;
    this.vase = VaseDatabase[vaseId];

    this.calculateLayout();

    this.playerPaintingGrid = this.createGrid(null);
    this.vaseMaskGrid = this.createGrid(0);
    this.targetMaskGrid = this.createGrid("0");

    this.loadVaseMask();
    this.loadTargetMask();

    // Configura botão continuar
    this.continueBtn.x = this.canvas.width / 2 - this.continueBtn.w / 2;
    this.continueBtn.y = this.canvas.height / 2 + 100;
  }

  stop() {
    this.isActive = false;
    this.isPainting = false;
    this.vase = null;
  }

  // ... (calculateLayout, createGrid, loadVaseMask, loadTargetMask MANTIDOS IGUAIS AO ORIGINAL) ...
  calculateLayout() { /* Código original */ const marginX = 100; const marginTop = 80; const marginBottom = 150; const availableWidth = this.canvas.width - marginX * 2; const availableHeight = this.canvas.height - marginTop - marginBottom; const sizeX = availableWidth / this.gridWidth; const sizeY = availableHeight / this.gridHeight; this.pixelSize = Math.floor(Math.min(sizeX, sizeY)); if (this.pixelSize < 1) this.pixelSize = 1; const gridPixelWidth = this.gridWidth * this.pixelSize; const gridPixelHeight = this.gridHeight * this.pixelSize; this.offsetX = (this.canvas.width - gridPixelWidth) / 2; this.offsetY = marginTop + (availableHeight - gridPixelHeight) / 2; }
  createGrid(defaultValue) { return Array.from({ length: this.gridHeight }, () => Array(this.gridWidth).fill(defaultValue) ); }
  loadVaseMask() { if (!this.vase || !this.vase.pixelMask) return; const mask = this.vase.pixelMask; for (let y = 0; y < mask.length; y++) { if (y >= this.gridHeight) continue; for (let x = 0; x < mask[y].length; x++) { if (x >= this.gridWidth) continue; if (mask[y][x] == 1) { this.vaseMaskGrid[y][x] = 1; } } } }
  loadTargetMask() { if (!this.vase || !this.vase.targetPaintMask) { console.warn("Aviso: 'targetPaintMask' não encontrado para este vaso. Usando máscara vazia."); return; } const mask = this.vase.targetPaintMask; for (let y = 0; y < mask.length; y++) { if (y >= this.gridHeight) continue; for (let x = 0; x < mask[y].length; x++) { if (x >= this.gridWidth) continue; if (mask[y][x] !== "0" && mask[y][x] !== 0) { this.targetMaskGrid[y][x] = mask[y][x]; } } } }

  // --- Input ---

  getGridCoords(screenX, screenY) {
    const x = Math.floor((screenX - this.offsetX) / this.pixelSize);
    const y = Math.floor((screenY - this.offsetY) / this.pixelSize);
    if (x >= 0 && x < this.gridWidth && y >= 0 && y < this.gridHeight) {
      return { x, y };
    }
    return null;
  }

  getScreenCoords(event) {
    const rect = this.canvas.getBoundingClientRect();
    const scaleX = this.canvas.width / rect.width;
    const scaleY = this.canvas.height / rect.height;
    return {
      x: (event.clientX - rect.left) * scaleX,
      y: (event.clientY - rect.top) * scaleY,
    };
  }

  paint(gridX, gridY) {
    if (this.vaseMaskGrid[gridY] && this.vaseMaskGrid[gridY][gridX] === 1) {
      if (this.selectedColorKey === this.eraserKey) {
        this.playerPaintingGrid[gridY][gridX] = null;
      } else {
        this.playerPaintingGrid[gridY][gridX] = this.selectedColorKey;
      }
    }
  }

  paintAt(screenX, screenY) {
    const gridCoords = this.getGridCoords(screenX, screenY);
    if (gridCoords) {
      this.paint(gridCoords.x, gridCoords.y);
    }
  }

  handleMouseDown(event) {
    if (!this.isActive) return;
    const coords = this.getScreenCoords(event);

    // 1. Lógica do Overlay de Resultado
    if (this.gameState === "RESULT_SCREEN") {
        if (coords.x >= this.continueBtn.x &&
            coords.x <= this.continueBtn.x + this.continueBtn.w &&
            coords.y >= this.continueBtn.y &&
            coords.y <= this.continueBtn.y + this.continueBtn.h) {
            
            // Finaliza e envia dados
            this.stop();
            this.onComplete({ success: true, result: this.finalResult });
        }
        return;
    }

    // 2. Jogo Normal
    if (this.checkUIClick(coords.x, coords.y)) {
      return;
    }

    this.isPainting = true;
    this.paintAt(coords.x, coords.y);
  }

  handleMouseUp(event) {
    this.isPainting = false;
  }

  update(deltaTime, acoes) {
    if (!this.isActive || this.gameState !== "PLAYING") return;

    if (acoes && acoes.concluir) {
        this.finishPainting();
        return;
    }

    if (this.isPainting) {
      const mouse = this.mouseRef.getMouse();
      if (mouse) {
        this.paintAt(mouse.x, mouse.y);
      }
    }
  }

  checkUIClick(mx, my) {
    // Botão Finalizar
    const btnW = 180; const btnH = 50;
    const btnX = this.canvas.width - btnW - 30;
    const btnY = this.canvas.height - btnH - 30;

    if (mx >= btnX && mx <= btnX + btnW && my >= btnY && my <= btnY + btnH) {
      this.finishPainting();
      return true;
    }

    // Paleta de Cores
    const totalW = (this.paletteKeys.length + 1) * (this.paletteButtonRadius * 2 + 15);
    let pX = (this.canvas.width - totalW) / 2;
    const pY = this.canvas.height - 80;

    for (let i = 0; i < this.paletteKeys.length; i++) {
        const key = this.paletteKeys[i];
        const btnCenterX = pX + this.paletteButtonRadius;
        const btnCenterY = pY;
        const dist = Math.hypot(mx - btnCenterX, my - btnCenterY);
        
        if (dist <= this.paletteButtonRadius) {
            this.selectedColorKey = key;
            return true;
        }
        pX += this.paletteButtonRadius * 2 + 15;
    }

    // Borracha
    const eraserCenterX = pX + this.paletteButtonRadius;
    const eraserCenterY = pY;
    const distEraser = Math.hypot(mx - eraserCenterX, my - eraserCenterY);
    if (distEraser <= this.paletteButtonRadius) {
        this.selectedColorKey = this.eraserKey;
        return true;
    }
    return false;
  }

  drawRoundedRect(x, y, w, h, r) {
    if (w < 2 * r) r = w / 2;
    if (h < 2 * r) r = h / 2;
    this.ctx.beginPath();
    this.ctx.moveTo(x + r, y);
    this.ctx.arcTo(x + w, y, x + w, y + h, r);
    this.ctx.arcTo(x + w, y + h, x, y + h, r);
    this.ctx.arcTo(x, y + h, x, y, r);
    this.ctx.arcTo(x, y, x + w, y, r);
    this.ctx.closePath();
  }

  draw() {
    // 1. Fundo da Mesa
    const gradTable = this.ctx.createLinearGradient(0, 0, 0, this.canvas.height);
    gradTable.addColorStop(0, "#4e342e"); 
    gradTable.addColorStop(1, "#3e2723"); 
    this.ctx.fillStyle = gradTable;
    this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);

    this.ctx.fillStyle = "rgba(0,0,0,0.1)";
    for(let i=0; i<this.canvas.height; i+=4) {
        if (i % 8 === 0) this.ctx.fillRect(0, i, this.canvas.width, 2);
    }

    // 2. Papel de Trabalho
    const padX = this.offsetX - 20;
    const padY = this.offsetY - 20;
    const padW = (this.gridWidth * this.pixelSize) + 40;
    const padH = (this.gridHeight * this.pixelSize) + 40;

    this.ctx.save();
    this.ctx.shadowColor = "black";
    this.ctx.shadowBlur = 20;
    this.ctx.shadowOffsetY = 10;
    this.ctx.fillStyle = "#d7ccc8"; 
    this.drawRoundedRect(padX, padY, padW, padH, 10);
    this.ctx.fill();
    this.ctx.restore();

    // 3. O VASO
    this.drawVase();

    // 4. UI
    // Só desenha a UI de pintura se não estiver no resultado
    if (this.gameState === "PLAYING") {
        this.drawRusticUI();
    }

    // 5. Referência
    this.drawReferenceCard();

    // 6. Overlay de Resultado
    if (this.gameState === "RESULT_SCREEN") {
        this.drawResultOverlay();
    }
  }

  // ... (drawVase, drawRusticUI, drawReferenceCard, calculateScore MANTIDOS IGUAIS AO ORIGINAL) ...
  drawVase() { /* Código Original */ for (let y = 0; y < this.gridHeight; y++) { for (let x = 0; x < this.gridWidth; x++) { if (this.vaseMaskGrid[y][x] === 0) continue; const colorKey = this.playerPaintingGrid[y][x]; let baseColor = this.defaultClayColor; if (colorKey && this.colorMap[colorKey]) { baseColor = this.colorMap[colorKey]; } const px = this.offsetX + x * this.pixelSize; const py = this.offsetY + y * this.pixelSize; const size = this.pixelSize; this.ctx.fillStyle = baseColor; this.ctx.fillRect(px, py, size, size); this.ctx.fillStyle = "rgba(255,255,255,0.15)"; this.ctx.fillRect(px, py, size, size/3); this.ctx.fillRect(px, py, size/3, size); this.ctx.fillStyle = "rgba(0,0,0,0.2)"; this.ctx.fillRect(px, py + size - size/3, size, size/3); this.ctx.fillRect(px + size - size/3, py, size/3, size); if (!colorKey) { this.ctx.fillStyle = "rgba(0,0,0,0.05)"; this.ctx.fillRect(px + size/4, py + size/4, size/2, size/2); } } } }
  drawRusticUI() { /* Código Original */ const totalW = (this.paletteKeys.length + 1) * (this.paletteButtonRadius * 2 + 15); let startX = (this.canvas.width - totalW) / 2; const centerY = this.canvas.height - 80; this.ctx.save(); this.ctx.shadowColor = "rgba(0,0,0,0.4)"; this.ctx.shadowBlur = 10; this.ctx.shadowOffsetY = 5; this.ctx.fillStyle = "#3e2723"; this.drawRoundedRect(startX - 20, centerY - 40, totalW + 40, 80, 40); this.ctx.fill(); this.ctx.restore(); this.paletteKeys.forEach(key => { const color = this.colorMap[key]; const cx = startX + this.paletteButtonRadius; if (this.selectedColorKey === key) { this.ctx.strokeStyle = "#fff"; this.ctx.lineWidth = 3; this.ctx.beginPath(); this.ctx.arc(cx, centerY, this.paletteButtonRadius + 4, 0, Math.PI*2); this.ctx.stroke(); } this.ctx.fillStyle = color; this.ctx.beginPath(); this.ctx.arc(cx, centerY, this.paletteButtonRadius, 0, Math.PI*2); this.ctx.fill(); this.ctx.fillStyle = "rgba(255,255,255,0.4)"; this.ctx.beginPath(); this.ctx.arc(cx - 5, centerY - 5, 6, 0, Math.PI*2); this.ctx.fill(); startX += this.paletteButtonRadius * 2 + 15; }); const eraserCX = startX + this.paletteButtonRadius; if (this.selectedColorKey === this.eraserKey) { this.ctx.strokeStyle = "#fff"; this.ctx.lineWidth = 3; this.ctx.beginPath(); this.ctx.arc(eraserCX, centerY, this.paletteButtonRadius + 4, 0, Math.PI*2); this.ctx.stroke(); } this.ctx.fillStyle = "#e0c097"; this.ctx.beginPath(); this.ctx.arc(eraserCX, centerY, this.paletteButtonRadius, 0, Math.PI*2); this.ctx.fill(); this.ctx.fillStyle = "rgba(0,0,0,0.2)"; this.ctx.beginPath(); this.ctx.arc(eraserCX - 5, centerY + 5, 3, 0, Math.PI*2); this.ctx.arc(eraserCX + 6, centerY - 2, 4, 0, Math.PI*2); this.ctx.fill(); const btnW = 180; const btnH = 50; const btnX = this.canvas.width - btnW - 30; const btnY = this.canvas.height - btnH - 30; this.ctx.fillStyle = "#AAEC33"; this.drawRoundedRect(btnX, btnY, btnW, btnH, 10); this.ctx.fill(); this.ctx.strokeStyle = "#7cb324"; this.ctx.lineWidth = 4; this.ctx.strokeRect(btnX, btnY, btnW, btnH); this.ctx.fillStyle = "#1a1a1a"; this.ctx.font = "bold 20px Montserrat, Arial"; this.ctx.textAlign = "center"; this.ctx.textBaseline = "middle"; this.ctx.fillText("CONCLUIR", btnX + btnW/2, btnY + btnH/2); }
  drawReferenceCard() { /* Código Original */ const cardW = 120; const cardH = 160; const cardX = 30; const cardY = 30; this.ctx.save(); this.ctx.shadowColor = "rgba(0,0,0,0.5)"; this.ctx.shadowBlur = 10; this.ctx.shadowOffsetY = 5; this.ctx.fillStyle = "#fff"; this.ctx.translate(cardX + cardW/2, cardY + cardH/2); this.ctx.rotate(0.05); this.ctx.translate(-(cardX + cardW/2), -(cardY + cardH/2)); this.ctx.fillRect(cardX, cardY, cardW, cardH); this.ctx.restore(); this.ctx.save(); this.ctx.translate(cardX + cardW/2, cardY + cardH/2); this.ctx.rotate(0.05); this.ctx.translate(-(cardX + cardW/2), -(cardY + cardH/2)); const previewMargin = 10; const previewW = cardW - previewMargin*2; const previewH = cardW - previewMargin*2; this.ctx.fillStyle = "#eee"; this.ctx.fillRect(cardX + previewMargin, cardY + previewMargin, previewW, previewH); const scale = previewW / this.gridWidth; for(let y=0; y<this.gridHeight; y++) { for(let x=0; x<this.gridWidth; x++) { if(this.vaseMaskGrid[y] && this.vaseMaskGrid[y][x] === 1) { const targetKey = (this.targetMaskGrid[y]) ? this.targetMaskGrid[y][x] : null; this.ctx.fillStyle = (targetKey !== '0' && targetKey && this.colorMap[targetKey]) ? this.colorMap[targetKey] : "#d7ccc8"; this.ctx.fillRect( cardX + previewMargin + x*scale, cardY + previewMargin + y*scale, scale, scale ); } } } this.ctx.fillStyle = "#333"; this.ctx.font = "bold 14px Arial"; this.ctx.textAlign = "center"; this.ctx.fillText("Modelo", cardX + cardW/2, cardY + cardH - 15); this.ctx.restore(); }
  calculateScore() { /* Código Original */ let totalVasePixels = 0; let correctPixels = 0; for (let y = 0; y < this.gridHeight; y++) { for (let x = 0; x < this.gridWidth; x++) { if (this.vaseMaskGrid[y][x] === 1) { totalVasePixels++; const playerColor = this.playerPaintingGrid[y][x]; const targetColorKey = this.targetMaskGrid[y] ? this.targetMaskGrid[y][x] : '0'; const targetColor = (targetColorKey === "0" || targetColorKey === null) ? null : targetColorKey; if (playerColor === targetColor) { correctPixels++; } } } } const score = totalVasePixels > 0 ? correctPixels / totalVasePixels : 0; let quality = "Baixa"; if (score >= 0.95) quality = "Alta"; else if (score >= 0.75) quality = "Média"; return { score, quality, totalVasePixels, correctPixels }; }

  finishPainting() {
    if (!this.isActive) return;
    const result = this.calculateScore();
    this.finalResult = result;
    this.gameState = "RESULT_SCREEN"; // Ativa o overlay
    // som centralizado no game controller
  }

  // --- NOVA FUNÇÃO: DRAW RESULT OVERLAY ---
  drawResultOverlay() {
      // 1. Overlay Escuro
      this.ctx.fillStyle = this.theme.overlay;
      this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);

      const cx = this.canvas.width / 2;
      const cy = this.canvas.height / 2;
      const w = 450;
      const h = 300;

      // 2. Caixa
      this.ctx.save();
      this.ctx.shadowColor = "rgba(0,0,0,0.5)";
      this.ctx.shadowBlur = 10;
      this.ctx.shadowOffsetY = 5;
      this.ctx.fillStyle = this.theme.paper;
      this.ctx.beginPath();
      this.drawRoundedRect(cx - w/2, cy - h/2, w, h, 10);
      this.ctx.fill();
      
      this.ctx.strokeStyle = this.theme.ink;
      this.ctx.lineWidth = 3;
      this.ctx.stroke();
      this.ctx.restore();

      // 3. Título
      const title = "PINTURA FINALIZADA";
      const qualityColor = this.finalResult.quality === "Alta" ? this.theme.success : 
                           (this.finalResult.quality === "Média" ? "#fbc02d" : this.theme.fail);

      this.ctx.textAlign = "center";
      this.ctx.font = "bold 30px Montserrat";
      this.ctx.fillStyle = "#333";
      this.ctx.fillText(title, cx + 2, cy - h/2 + 62);
      this.ctx.fillStyle = this.theme.ink;
      this.ctx.fillText(title, cx, cy - h/2 + 60);

      // Linha
      this.ctx.beginPath();
      this.ctx.moveTo(cx - 150, cy - h/2 + 75);
      this.ctx.lineTo(cx + 150, cy - h/2 + 75);
      this.ctx.strokeStyle = "rgba(0,0,0,0.2)";
      this.ctx.stroke();

      // 4. Detalhes
      const scorePct = Math.round(this.finalResult.score * 100);
      this.ctx.fillStyle = "#555";
      this.ctx.font = "18px Montserrat";
      this.ctx.fillText(`Precisão da Pintura: ${scorePct}%`, cx, cy - 10);
      
      this.ctx.font = "bold 36px Montserrat";
      this.ctx.fillStyle = qualityColor;
      this.ctx.fillText(`Qualidade: ${this.finalResult.quality.toUpperCase()}`, cx, cy + 40);

      // 5. Botão Continuar
      const btn = this.continueBtn;
      this.ctx.fillStyle = this.theme.woodDark;
      this.ctx.beginPath();
      this.drawRoundedRect(btn.x, btn.y, btn.w, btn.h, 10);
      this.ctx.fill();
      this.ctx.strokeStyle = "white";
      this.ctx.lineWidth = 2;
      this.ctx.stroke();

      this.ctx.fillStyle = "white";
      this.ctx.font = "bold 20px Montserrat";
      this.ctx.fillText("CONTINUAR", cx, btn.y + 36);
  }
}

export default WorkbenchMinigame;