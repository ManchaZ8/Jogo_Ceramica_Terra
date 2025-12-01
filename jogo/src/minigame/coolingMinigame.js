// src/minigame/coolingMinigame.js
import audioManager from "../utils/audio.js";

class CoolingMinigame {
  constructor(canvas, ctx, mouse, onComplete) {
    this.canvas = canvas;
    this.ctx = ctx;
    this.mouse = mouse;
    this.onComplete = onComplete;

    this.GAME_STATE = "IDLE"; 

    this.colors = {
      woodDark: "#5d4037", 
      paper: "#fcfbe3",
      ink: "#2c2c2c",
      success: "#AAEC33", 
      fail: "#b71c1c",
      shadow: "rgba(0,0,0,0.5)"
    };

    this.initialTemperature = 900; 
    this.targetTemperature = 200;  
    this.currentTemperature = this.initialTemperature;

    this.naturalCoolingRate = 150; 
    this.brakedCoolingRate = 30;   

    this.thermalShock = 0;   
    this.maxShock = 100;     
    
    this.shockIncreaseRate = 25; 
    this.shockRecoveryRate = 40; 

    this.resultMessage = "";
    this.isBraking = false;
  }

  start() {
    this.currentTemperature = this.initialTemperature;
    this.thermalShock = 0;
    this.GAME_STATE = "ACTIVE";
    this.resultMessage = "";
    this.isBraking = false;
  }

  update(deltaTime, acoes) {
    if (this.GAME_STATE !== "ACTIVE") return;
    const dt = deltaTime / 1000; 

    this.isBraking = acoes.interagir_hold;

    if (this.isBraking) {
      this.currentTemperature -= this.brakedCoolingRate * dt;
      this.thermalShock -= this.shockRecoveryRate * dt;
    } else {
      this.currentTemperature -= this.naturalCoolingRate * dt;
      this.thermalShock += this.shockIncreaseRate * dt;
    }

    this.thermalShock = Math.max(0, this.thermalShock);
    
    if (this.currentTemperature <= this.targetTemperature) {
      this.currentTemperature = this.targetTemperature;
      this.finishGame(true); 
      return;
    }

    if (this.thermalShock >= this.maxShock) {
      this.thermalShock = this.maxShock;
      this.finishGame(false); 
    }
  }

  draw() {
    const grad = this.ctx.createRadialGradient(
      this.canvas.width / 2, this.canvas.height / 2, 50,
      this.canvas.width / 2, this.canvas.height / 2, 600
    );
    grad.addColorStop(0, "#1a2a3a"); 
    grad.addColorStop(1, "#000000"); 
    this.ctx.fillStyle = grad;
    this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);

    const cx = this.canvas.width / 2;
    const cy = this.canvas.height / 2;

    this.drawInstructions();

    this.ctx.textAlign = "center";
    this.ctx.font = "bold 80px 'Roboto Mono', monospace";
    const remainingTemp = this.currentTemperature - this.targetTemperature;
    this.ctx.fillStyle = remainingTemp < 100 ? "#AAEC33" : "#4fc3f7"; 
    this.ctx.fillText(`${Math.floor(this.currentTemperature)}°C`, cx, cy - 80);

    this.ctx.font = "20px Montserrat";
    this.ctx.fillStyle = "#aaa";
    this.ctx.fillText(`Meta: ${this.targetTemperature}°C`, cx, cy - 10);

    this.drawShockBar(cx, cy + 50);

    this.ctx.font = "18px Montserrat";
    if (this.isBraking) {
        this.ctx.fillStyle = "#AAEC33";
        this.ctx.fillText("Estabilizando... (Descida lenta)", cx, cy + 150);
    } else {
        this.ctx.fillStyle = "#ff6666";
        this.ctx.fillText("Resfriando Rápido! (Risco de choque)", cx, cy + 150);
    }

    this.ctx.fillStyle = "white";
    this.ctx.font = "16px Arial";
    this.ctx.fillText("Segure [E] para aliviar a tensão térmica.", cx, this.canvas.height - 60);
  }

  // --- CORREÇÃO DO TEXTO DUPLICADO ---
  drawRusticPanel(x, y, w, h, title = null) {
    this.ctx.save();
    this.ctx.shadowColor = this.colors.shadow;
    this.ctx.shadowBlur = 10;
    this.ctx.shadowOffsetY = 5;
    this.ctx.fillStyle = this.colors.paper;
    this.ctx.beginPath();
    this.ctx.roundRect(x, y, w, h, 10);
    this.ctx.fill();
    
    // Borda nítida
    this.ctx.shadowBlur = 0;
    this.ctx.strokeStyle = this.colors.ink;
    this.ctx.lineWidth = 3;
    this.ctx.stroke();

    if (title) {
        // CORREÇÃO: Sombra suave
        this.ctx.shadowColor = "rgba(0, 0, 0, 0.25)"; 
        this.ctx.shadowBlur = 4; 
        this.ctx.shadowOffsetY = 3;

        this.ctx.fillStyle = this.colors.ink;
        this.ctx.font = "bold 20px Montserrat";
        this.ctx.textAlign = "center";
        this.ctx.fillText(title, x + w / 2, y + 25);
        
        // Linha nítida
        this.ctx.shadowBlur = 0;
        this.ctx.beginPath();
        this.ctx.moveTo(x + 10, y + 35);
        this.ctx.lineTo(x + w - 10, y + 35);
        this.ctx.lineWidth = 1;
        this.ctx.stroke();
    }
    this.ctx.restore();
  }

  drawInstructions() {
    const w = 340; 
    const h = 280; 
    const x = 20; 
    const y = 20;

    this.drawRusticPanel(x, y, w, h, "Estação de Resfriamento");

    this.ctx.save();
    this.ctx.translate(x + 20, y + 60);
    this.ctx.textAlign = "left";
    this.ctx.fillStyle = this.colors.ink;
    
    this.ctx.font = "bold 16px Montserrat";
    this.ctx.fillText("Função:", 0, 0);
    this.ctx.font = "14px 'Courier New', monospace";
    this.ctx.fillText("Recozimento: redução controlada", 0, 20);
    this.ctx.fillText("de temperatura para aliviar", 0, 38);
    this.ctx.fillText("tensões internas.", 0, 56);

    const gap = 90;
    this.ctx.font = "bold 16px Montserrat";
    this.ctx.fillText("Controles:", 0, gap);
    
    this.ctx.font = "14px Montserrat";
    this.ctx.fillText("1. Segure [E] para 'frear' a queda.", 0, gap + 25);
    this.ctx.fillText("2. Evite encher a barra de Choque.", 0, gap + 45);
    this.ctx.fillText("3. Resfrie até a meta.", 0, gap + 65);
    
    this.ctx.fillStyle = this.colors.fail;
    this.ctx.font = "italic 13px Montserrat";
    this.ctx.fillText("Cuidado: A peça pode trincar!", 0, gap + 100);

    this.ctx.restore();
  }

  drawShockBar(cx, y) {
    const w = 400;
    const h = 40;
    const x = cx - w / 2;

    this.ctx.fillStyle = "white";
    this.ctx.font = "bold 16px Arial";
    this.ctx.textAlign = "center";
    this.ctx.fillText("NÍVEL DE CHOQUE TÉRMICO", cx, y - 10);

    this.ctx.fillStyle = "#222";
    this.ctx.beginPath();
    this.ctx.roundRect(x, y, w, h, 10);
    this.ctx.fill();
    this.ctx.strokeStyle = "#555";
    this.ctx.lineWidth = 2;
    this.ctx.stroke();

    const pct = Math.min(this.thermalShock / this.maxShock, 1);
    let barColor = "#AAEC33"; 
    if (pct > 0.5) barColor = "#ffcc00"; 
    if (pct > 0.8) barColor = "#ff3333"; 

    if (pct > 0) {
        this.ctx.fillStyle = barColor;
        this.ctx.beginPath();
        const drawW = Math.max(12, w * pct); 
        this.ctx.roundRect(x + 2, y + 2, drawW - 4, h - 4, 8);
        this.ctx.fill();
    }

    if (pct > 0.8) {
        this.ctx.strokeStyle = "red";
        this.ctx.lineWidth = 4;
        const shake = (Math.random() - 0.5) * 4;
        this.ctx.strokeRect(x - 2 + shake, y - 2 + shake, w + 4, h + 4);
        
        this.ctx.fillStyle = "red";
        this.ctx.font = "bold 14px Arial";
        this.ctx.fillText("PERIGO DE QUEBRA!", cx, y + h + 20);
    }
  }

  calculateQuality() {
    const safetyMargin = 1 - (this.thermalShock / this.maxShock); 
    let quality = "Ruim";
    if (safetyMargin >= 0.8) quality = "Alta";    
    else if (safetyMargin >= 0.5) quality = "Média"; 
    return { score: safetyMargin, quality };
  }

  finishGame(success) {
    this.GAME_STATE = success ? "COMPLETE" : "ERROR";
    // som centralizado no game controller

    if (success) {
      const result = this.calculateQuality();
      this.resultMessage = `Resfriado com Sucesso! Qualidade: ${result.quality}`;
      setTimeout(() => this.onComplete({ success: true, result: result }), 2000);
    } else {
      this.resultMessage = "O Vaso rachou devido ao Choque Térmico!";
      setTimeout(() => this.onComplete({ success: false, result: null }), 2000);
    }
  }
}

export default CoolingMinigame;