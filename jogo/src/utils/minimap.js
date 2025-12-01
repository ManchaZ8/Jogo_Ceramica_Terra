// src/utils/minimap.js

class Minimap {
  constructor(canvas, background, player, gameUI) {
    this.canvas = canvas;
    this.ctx = canvas.getContext("2d");
    this.background = background;
    this.player = player;
    this.gameUI = gameUI;

    // --- SISTEMA DE ESCALA ---
    // 1.0 = Tamanho original
    // 1.5 = 50% maior
    // 2.0 = Dobro do tamanho
    this.scale = 1.4; // <--- AJUSTE ESTE VALOR PARA O TAMANHO DESEJADO

    this.frameImage = new Image();
    this.frameImage.src = "./src/assets/img/display/layout_mapa.png";

    // --- DIMENSÕES BASE (Para escala 1.0) ---
    // Usando os valores ajustados da nossa conversa anterior
    this.frameConfig = {
      baseTotalWidth: 256,   
      baseTotalHeight: 270,  
      
      baseMarginLeft: 70, 
      baseMarginTop: 85,
      basePaperWidth: 110,   
      basePaperHeight: 110   
    };

    this.padding = -10; // Distância da borda da tela

    this.colors = {
      wall: "#586e75",
      nature: "#2e8b57",
      player: "#00ff00", 
      target: "#f24849", 
      shadow: "rgba(0,0,0,0.5)",
    };

    this.mapWidth = this.background.mapa[0].length * this.background.tileSize;
    this.mapHeight = this.background.mapa.length * this.background.tileSize;

    this.machineLocations = {};
    this.scanForMachines();

    this.questToMachine = {
      refiner_1: "clay_refiner",
      ball_mill_1: "ball_mill",
      clay_prep_1: "clay_table",
      pottery_start: "pottery_wheel",
      oven_1: "oven",
      cooling_1: "cooling_station",
      workbench_1: "workbench",
      delivery_1: "delivery_point",
    };

    this.blinkTimer = 0;

    // O canvas estático (cache) não precisa mudar com a escala da tela,
    // ele deve ter a resolução "nativa" do papel para manter a qualidade.
    this.staticMapCanvas = document.createElement("canvas");
    this.staticMapCanvas.width = this.frameConfig.basePaperWidth;
    this.staticMapCanvas.height = this.frameConfig.basePaperHeight;
    this.generateStaticMap();
  }

// No arquivo: src/utils/minimap.js

  scanForMachines() {
    // CORREÇÃO: Varre as duas camadas (Decoracao e Solo)
    const camadas = [
        this.background.decoracaoMapa, 
        this.background.camadaSoloMapa
    ];
    const tileSize = this.background.tileSize;

    camadas.forEach(map => {
        if (!map) return;
        for (let y = 0; y < map.length; y++) {
            for (let x = 0; x < map[y].length; x++) {
                const item = map[y][x];
                if (item && item.interactable) {
                    this.machineLocations[item.interactable] = {
                        x: x * tileSize + tileSize / 2,
                        y: y * tileSize + tileSize / 2,
                    };
                }
            }
        }
    });
  }
  generateStaticMap() {
    const ctx = this.staticMapCanvas.getContext("2d");
    const mapCols = this.background.mapa[0].length;
    const mapRows = this.background.mapa.length;
    const pixelW = this.staticMapCanvas.width / mapCols;
    const pixelH = this.staticMapCanvas.height / mapRows;

    ctx.clearRect(0, 0, this.staticMapCanvas.width, this.staticMapCanvas.height);

    const wallsMap = this.background.camadaSoloMapa;
    ctx.fillStyle = this.colors.wall;
    for (let y = 0; y < mapRows; y++) {
      for (let x = 0; x < mapCols; x++) {
        if (wallsMap[y][x]) {
          ctx.fillRect(x * pixelW, y * pixelH, pixelW + 0.5, pixelH + 0.5);
        }
      }
    }

    const decoMap = this.background.decoracaoMapa;
    ctx.fillStyle = this.colors.nature;
    for (let y = 0; y < mapRows; y++) {
      for (let x = 0; x < mapCols; x++) {
        if (decoMap[y][x]) {
          if (decoMap[y][x].interactable) {
            ctx.fillStyle = "#8b4513";
            ctx.fillRect(x * pixelW, y * pixelH, pixelW + 1, pixelH + 1);
            ctx.fillStyle = this.colors.nature;
          } else {
            ctx.fillRect(x * pixelW, y * pixelH, pixelW + 0.5, pixelH + 0.5);
          }
        }
      }
    }
  }

  draw() {
    // --- CÁLCULOS COM A ESCALA APLICADA ---
    // Multiplicamos as dimensões base pelo this.scale
    const frameW = this.frameConfig.baseTotalWidth * this.scale;
    const frameH = this.frameConfig.baseTotalHeight * this.scale;
    
    // Margens escaladas
    const marginLeft = this.frameConfig.baseMarginLeft * this.scale;
    const marginTop = this.frameConfig.baseMarginTop * this.scale;
    const paperFinalW = this.frameConfig.basePaperWidth * this.scale;
    const paperFinalH = this.frameConfig.basePaperHeight * this.scale;

    // Posicionamento na tela (Padding também pode escalar se quiser, ou ser fixo)
    const paddingTela = this.padding; 
    const frameX = this.canvas.width - frameW - paddingTela;
    const frameY = paddingTela;

    this.ctx.save();
    // Garante pixel art nítida ao escalar
    this.ctx.imageSmoothingEnabled = false; 

    // 1. Desenhar a MOLDURA Escalada
    if (this.frameImage.complete) {
        this.ctx.drawImage(this.frameImage, frameX, frameY, frameW, frameH);
    } else {
        this.ctx.fillStyle = "#3e2723"; 
        this.ctx.fillRect(frameX, frameY, frameW, frameH);
    }

    // 2. Definir a área do Papel (já com valores escalados)
    const paperX = frameX + marginLeft;
    const paperY = frameY + marginTop;

    // 3. Centralizar Mapa no Papel
    const mapCols = this.background.mapa[0].length;
    const mapRows = this.background.mapa.length;
    
    if (mapRows === 0 || mapCols === 0) { this.ctx.restore(); return; }

    const aspectRatioMap = mapCols / mapRows;
    const aspectRatioPaper = paperFinalW / paperFinalH;

    let drawW, drawH;

    if (aspectRatioMap > aspectRatioPaper) {
      drawW = paperFinalW;
      drawH = paperFinalW / aspectRatioMap;
    } else {
      drawH = paperFinalH;
      drawW = paperFinalH * aspectRatioMap;
    }

    const offsetX = paperX + (paperFinalW - drawW) / 2;
    const offsetY = paperY + (paperFinalH - drawH) / 2;

    // 4. Desenhar o Mapa (drawImage faz o scale automaticamente ao definirmos largura/altura)
    this.ctx.drawImage(
      this.staticMapCanvas,
      offsetX,
      offsetY,
      drawW,
      drawH
    );

    // 5. Pontos (Player e Objetivos)
    const scaleX = drawW / this.mapWidth;
    const scaleY = drawH / this.mapHeight;

    const pX = offsetX + this.player.position.x * scaleX;
    const pY = offsetY + this.player.position.y * scaleY;

    // Tamanho do ponto do player ajustado pela escala
    const playerDotSize = 3 * this.scale; 

    this.ctx.fillStyle = this.colors.player; 
    this.ctx.beginPath();
    this.ctx.arc(pX, pY, playerDotSize, 0, Math.PI * 2);
    this.ctx.fill();

    // Passamos o tamanho do ponto para o objetivo também
    this.drawObjective(offsetX, offsetY, scaleX, scaleY, this.scale);

    this.ctx.restore();
  }

 // No arquivo: src/utils/minimap.js

  drawObjective(offsetX, offsetY, scaleX, scaleY, uiScale) {
    // CORREÇÃO: Acessamos diretamente o ID da quest atual no GameUI
    // Se não houver quest ou o objeto gameUI não existir, retorna.
    if (!this.gameUI || !this.gameUI.currentQuest) return;
    
    const currentQuestId = this.gameUI.currentQuest.id;
    
    // Mapeia o ID da Quest (ex: 'ball_mill_1') para o ID da Máquina (ex: 'ball_mill')
    const targetMachineId = this.questToMachine[currentQuestId];
    
    // Se não houver mapeamento para esta quest, não desenha nada
    if (!targetMachineId) return;

    const targetPos = this.machineLocations[targetMachineId];

    if (targetPos) {
      this.blinkTimer++;

      // Efeito de piscar (Blink)
      if (Math.floor(this.blinkTimer / 20) % 2 === 0) {
        const tX = offsetX + targetPos.x * scaleX;
        const tY = offsetY + targetPos.y * scaleY;

        // Tamanho do ponto do objetivo escalado
        const targetDotSize = 4 * uiScale;

        this.ctx.fillStyle = this.colors.target; // Vermelho definido no constructor
        this.ctx.beginPath();
        this.ctx.arc(tX, tY, targetDotSize, 0, Math.PI * 2);
        this.ctx.fill();
        
        this.ctx.strokeStyle = "white"; 
        this.ctx.lineWidth = 1 * uiScale;
        this.ctx.stroke();
      }
    }
  }
}

export default Minimap;