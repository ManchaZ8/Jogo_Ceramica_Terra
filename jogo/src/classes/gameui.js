// src/classes/gameui.js

class GameUI {
  constructor(canvas, ctx, inventory, mousePosition) {
    this.canvas = canvas;
    this.ctx = ctx;
    this.inventory = inventory;
    this.mousePosition = mousePosition;

    // --- PALETA DE CORES (Baseada no PDF) ---
    this.colors = {
      slate: "#355070",
      terraDark: "#781F25",
      terraLight: "#b56577",
      beige: "#e2cab2",
      clay: "#d2b48c",
      offWhite: "#f4f1ea",
      shadow: "rgba(0, 0, 0, 0.4)",
    };

    this.currentQuest = {
      id: "refiner_1",
      text: "Vá para a Máquina de Refino de Argila (Interaja - E)",
      completed: false,
      showCheck: false,
      opacity: 1.0,
    };

    this.UI_PADDING = 20;
    this.INV_SIZE = 100; // Levemente menor para ser mais discreto
    this.showingSummary = false;
    this.summaryData = null;
    this.summaryDeliveryCount = 0;
    this.nextTargetQuestId = null;

    // --- CARREGAMENTO DE ÍCONES ---
    // Certifique-se de que as imagens estão na pasta correta do seu projeto (ex: assets/)
    this.icons = {
      refined: new Image(),
      milled: new Image(),
      prepped: new Image()
    };
    
    // Ajuste o caminho conforme a estrutura da sua pasta
    this.icons.refined.src = "src/assets/img/argila/argila2.png"; 
    this.icons.milled.src = "src/assets/img/argila/argila3.png";
    this.icons.prepped.src = "src/assets/img/argila/argila4.png";
  }

  // ... (Mantenha os métodos updateQuest, startFadeOut, startFadeIn, getMinimapTargetId iguais) ...
  // Copie a lógica de updateQuest, startFadeOut, startFadeIn e getMinimapTargetId do seu arquivo original aqui.

  updateQuest(newQuest, completed) {
    // (Mantenha seu código original aqui, ele está funcional)
    if (this.currentQuest.completed && completed) return;
    if (completed && this.currentQuest.completed === false) {
      this.currentQuest.completed = true;
      this.currentQuest.showCheck = true;
      this.nextTargetQuestId = newQuest.id;
      setTimeout(() => {
        this.startFadeOut(newQuest);
      }, 1000);
    } else if (completed === false) {
      if (this.currentQuest.id === newQuest.id) {
        this.currentQuest.completed = false;
        this.currentQuest.showCheck = false;
        this.nextTargetQuestId = newQuest.id;
        return;
      }
      this.nextTargetQuestId = newQuest.id;
      this.startFadeOut(newQuest);
    }
  }

  startFadeOut(newQuest) {
    const fadeInterval = setInterval(() => {
      this.currentQuest.opacity -= 0.05;
      if (this.currentQuest.opacity <= 0) {
        clearInterval(fadeInterval);
        this.currentQuest = {
          ...newQuest,
          completed: false,
          opacity: 0,
          showCheck: false,
        };
        this.nextTargetQuestId = null;
        this.startFadeIn();
      }
    }, 50);
  }

  startFadeIn() {
    const fadeInInterval = setInterval(() => {
      this.currentQuest.opacity += 0.05;
      if (this.currentQuest.opacity >= 1.0) {
        clearInterval(fadeInInterval);
        this.currentQuest.opacity = 1.0;
      }
    }, 50);
  }

  getMinimapTargetId() {
    if (this.nextTargetQuestId) return this.nextTargetQuestId;
    return this.currentQuest ? this.currentQuest.id : null;
  }

  // --- HELPER: Retângulo Arredondado ---
  drawPanel(x, y, w, h, color, borderColor = null) {
    const r = 10; // Raio
    this.ctx.beginPath();
    this.ctx.moveTo(x + r, y);
    this.ctx.lineTo(x + w - r, y);
    this.ctx.quadraticCurveTo(x + w, y, x + w, y + r);
    this.ctx.lineTo(x + w, y + h - r);
    this.ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    this.ctx.lineTo(x + r, y + h);
    this.ctx.quadraticCurveTo(x, y + h, x, y + h - r);
    this.ctx.lineTo(x, y + r);
    this.ctx.quadraticCurveTo(x, y, x + r, y);
    this.ctx.closePath();

    // Sombra
    this.ctx.save();
    this.ctx.shadowColor = this.colors.shadow;
    this.ctx.shadowBlur = 10;
    this.ctx.shadowOffsetY = 4;
    this.ctx.fillStyle = color;
    this.ctx.fill();
    this.ctx.restore();

    if (borderColor) {
      this.ctx.strokeStyle = borderColor;
      this.ctx.lineWidth = 3;
      this.ctx.stroke();
    }
  }

  drawVaseLayout(productionData) {
    // Posição do Inventário
    const invX = this.canvas.width - this.UI_PADDING - this.INV_SIZE;
    const invY = this.canvas.height - this.UI_PADDING - this.INV_SIZE;
    const invW = this.INV_SIZE;
    const invH = this.INV_SIZE;
    const offset = 5;

    // 1. Fundo da Moldura
    this.drawPanel(
      invX,
      invY,
      invW,
      invH,
      this.colors.slate,
      this.colors.beige
    );

    // 2. Slot Interno Recessivo
    const slotX = invX + offset;
    const slotY = invY + offset;
    const slotW = invW - 2 * offset;
    const slotH = invH - 2 * offset;
    this.drawPanel(
      slotX,
      slotY,
      slotW,
      slotH,
      this.colors.terraDark,
      this.colors.terraLight
    );

    // --- RÓTULO ---
    const labelW = 90;
    const labelH = 22;
    const labelX = invX + (invW - labelW) / 2;
    const labelY = invY - 15;

    this.ctx.fillStyle = this.colors.slate;
    this.ctx.beginPath();
    this.ctx.roundRect(labelX, labelY, labelW, labelH, 4);
    this.ctx.fill();
    this.ctx.strokeStyle = this.colors.beige;
    this.ctx.lineWidth = 1;
    this.ctx.stroke();

    this.ctx.fillStyle = this.colors.offWhite;
    this.ctx.font = "bold 10px Montserrat, Arial";
    this.ctx.textAlign = "center";
    this.ctx.textBaseline = "middle";
    this.ctx.fillText("PRODUÇÃO", labelX + labelW / 2, labelY + labelH / 2);

    // --- ITEM NO SLOT (VASO) ---
    if (this.inventory.length > 0) {
      const vase = this.inventory[this.inventory.length - 1];
      if (vase.pixelMask) {
        this.drawVaseInSlot(vase, slotX, slotY, slotW, slotH);
      }
    } else {
      // Se não tem item, desenha ícone sutil dependendo do estágio inicial
      if (productionData) {
        this.ctx.fillStyle = "rgba(255, 255, 255, 0.2)";
        this.ctx.font = "italic 10px Arial";
        let statusText = "Vazio";
        if (productionData.clay) statusText = "Argila Refinada";
        if (productionData.mill) statusText = "Pó Moído";
        if (productionData.prep) statusText = "Massa Pronta";

        this.ctx.fillText(statusText, slotX + slotW / 2, slotY + slotH / 2);
      }
    }
// --- ITEM NO SLOT (VASO OU ARGILA) ---
    if (this.inventory.length > 0) {
      const item = this.inventory[this.inventory.length - 1];
      
      // Verifica se é um item baseado em imagem ou pixel art
      if (item.imageKey && this.icons[item.imageKey]) {
          this.drawImageInSlot(this.icons[item.imageKey], slotX, slotY, slotW, slotH);
      } 
      else if (item.pixelMask) {
        this.drawVaseInSlot(item, slotX, slotY, slotW, slotH);
      }
    } else {
      // ... (Mantenha o código "Vazio" ou status de texto como fallback) ...
    }

    // --- BARRA DE PROGRESSO VISUAL ---
    this.drawProductionSteps(invX, invY + invH + 5, invW, productionData);
  }

  drawImageInSlot(img, x, y, w, h) {
    if (!img.complete) return; // Só desenha se carregou

    // Mantém a proporção da imagem
    const scale = Math.min((w * 0.8) / img.width, (h * 0.8) / img.height);
    const drawW = img.width * scale;
    const drawH = img.height * scale;
    const drawX = x + (w - drawW) / 2;
    const drawY = y + (h - drawH) / 2;

    this.ctx.drawImage(img, drawX, drawY, drawW, drawH);
  }

drawVaseInSlot(vase, slotX, slotY, slotW, slotH) {
    const pixelMask = vase.pixelMask;
    const maskHeight = pixelMask.length;
    const maskWidth = pixelMask[0].length;
    const maxDim = Math.max(maskWidth, maskHeight);
    
    const pixelSize = Math.floor((slotW * 0.7) / maxDim); 
    const drawWidth = maskWidth * pixelSize;
    const drawHeight = maskHeight * pixelSize;
    const startX = slotX + (slotW - drawWidth) / 2;
    const startY = slotY + (slotH - drawHeight) / 2;

    for (let y = 0; y < maskHeight; y++) {
      for (let x = 0; x < maskWidth; x++) {
        if (pixelMask[y][x] === "1" || pixelMask[y][x] === 1) {
            // Muda a cor baseada no estado do item
            if (vase.type === "vaso-pintado") this.ctx.fillStyle = "#FFD700"; // Dourado/Pintado
            else if (vase.type === "vaso-resfriado") this.ctx.fillStyle = "#d2b48c"; // Normal
            else if (vase.type === "vaso-queimado") this.ctx.fillStyle = "#b7410e"; // Laranja Queimado (Terracota)
            else this.ctx.fillStyle = "#8d6e63"; // Barro cru
            
            this.ctx.fillRect(startX + x * pixelSize, startY + y * pixelSize, pixelSize, pixelSize);
        }
      }
    }
  }

  // NOVA FUNÇÃO: Desenha as 7 etapas abaixo do inventário
  drawProductionSteps(x, y, w, data) {
      if (!data) data = {}; // Previne erro se for null

      const steps = 7;
      const gap = 3;
      const stepWidth = (w - (gap * (steps - 1))) / steps;
      const stepHeight = 6;

      // Define quais etapas estão completas
      const stagesDone = [
          !!data.clay,   // 1. Refino
          !!data.mill,   // 2. Moagem
          !!data.prep,   // 3. Preparo
          !!data.model,  // 4. Modelagem
          !!data.kiln,   // 5. Queima
          !!data.cool,   // 6. Resfriamento
          !!data.paint   // 7. Pintura
      ];

      for (let i = 0; i < steps; i++) {
          const sx = x + (i * (stepWidth + gap));
          
          this.ctx.beginPath();
          // Borda
          this.ctx.strokeStyle = "rgba(0,0,0,0.5)";
          this.ctx.lineWidth = 1;
          this.ctx.strokeRect(sx, y, stepWidth, stepHeight);

          // Preenchimento
          if (stagesDone[i]) {
              this.ctx.fillStyle = "#AAEC33"; // Verde (Completo)
              this.ctx.fillRect(sx, y, stepWidth, stepHeight);
          } else {
              this.ctx.fillStyle = "rgba(0,0,0,0.2)"; // Cinza (Vazio)
              this.ctx.fillRect(sx, y, stepWidth, stepHeight);
          }
      }
      
      // Texto "Progresso" pequeno embaixo (opcional)
      /*
      this.ctx.fillStyle = "white";
      this.ctx.font = "8px Arial";
      this.ctx.textAlign = "center";
      this.ctx.fillText(`${stagesDone.filter(Boolean).length}/7`, x + w/2, y + 15);
      */
  }
  drawQuestUI() {
    const quest = this.currentQuest;
    // Posição inicial na tela
    const startX = this.UI_PADDING;
    const startY = this.UI_PADDING;

    // --- Configurações do Bloco de Notas ---
    const paperColor = "#fffdf0"; // Cor de papel creme/envelhecido
    const lineColor = "rgba(100, 149, 237, 0.4)"; // Azul claro para as linhas
    const holeColor = "#333"; // Cor dos furos da espiral
    const inkColor = "#2c2c2c"; // Cor do texto (parecendo caneta/lápis escuro)

    // Fonte estilo "rascunho" ou máquina de escrever
    const fontStyle = "bold 15px 'Courier New', monospace";
    this.ctx.font = fontStyle;

    // --- Cálculos de Dimensão ---
    const textMetrics = this.ctx.measureText(quest.text);
    const textWidth = textMetrics.width;

    const marginLeft = 40; // Margem esquerda para os furos
    const marginRight = 20; // Margem direita
    const lineHeight = 25; // Altura de cada linha do caderno

    // Largura dinâmica baseada no texto + margens do papel
    const noteWidth = Math.max(380, marginLeft + textWidth + marginRight);
    // Altura fixa para 3 linhas de caderno (suficiente para 1 tarefa)
    const noteHeight = lineHeight * 3;

    this.ctx.save();
    this.ctx.globalAlpha = quest.opacity;

    // --- 1. Desenhar a Folha de Papel ---
    // Sombra leve para dar profundidade
    this.ctx.shadowColor = "rgba(0,0,0,0.3)";
    this.ctx.shadowBlur = 6;
    this.ctx.shadowOffsetY = 4;

    this.ctx.fillStyle = paperColor;
    // Borda sutil cor de lápis
    this.ctx.strokeStyle = "#8e8e8e";
    this.ctx.lineWidth = 1;

    this.ctx.beginPath();
    // Retângulo simples, sem cantos muito arredondados
    this.ctx.rect(startX, startY, noteWidth, noteHeight);
    this.ctx.fill();
    this.ctx.shadowBlur = 0; // Remove sombra para os próximos elementos
    this.ctx.stroke();

    // --- 2. Desenhar as Linhas Pautadas ---
    this.ctx.strokeStyle = lineColor;
    this.ctx.lineWidth = 1;
    this.ctx.beginPath();

    // Desenha 2 linhas horizontais (a primeira é a margem superior)
    for (let i = 1; i < 3; i++) {
      const lineY = startY + i * lineHeight;
      // A linha começa depois da margem dos furos
      this.ctx.moveTo(startX + marginLeft - 5, lineY);
      this.ctx.lineTo(startX + noteWidth - 5, lineY);
    }
    this.ctx.stroke();

    // --- 3. Desenhar os Furos da Espiral (Esquerda) ---
    this.ctx.fillStyle = holeColor;
    const holeRadius = 5;
    const holeSpacing = 22;
    // Desenha 3 furos alinhados verticalmente
    for (let i = 0; i < 3; i++) {
      const holeY = startY + 20 + i * holeSpacing;
      this.ctx.beginPath();
      this.ctx.arc(startX + 15, holeY, holeRadius, 0, Math.PI * 2);
      this.ctx.fill();
    }

    // --- 4. Desenhar o Texto da Missão ---
    this.ctx.fillStyle = inkColor;
    this.ctx.font = fontStyle;
    this.ctx.textAlign = "left";
    // 'alphabetic' ajuda a alinhar a base do texto com a linha do caderno
    this.ctx.textBaseline = "alphabetic";

    // Posiciona o texto na segunda linha pautada
    // (startY + 2*lineHeight) é a linha, -6 pixels sobe um pouco para ficar apoiado nela
    this.ctx.fillText(
      quest.text,
      startX + marginLeft,
      startY + 2 * lineHeight - 6
    );

    // --- 5. Checkmark (Visto) ---
    if (quest.showCheck) {
      // Usa a cor avermelhada (terraDark) para parecer uma correção de caneta vermelha
      this.ctx.fillStyle = this.colors.terraDark;
      // Fonte mais solta para parecer um rabisco
      this.ctx.font = "bold 26px 'Comic Sans MS', cursive, sans-serif";
      // Desenha o 'V' no canto direito
      this.ctx.fillText("✓", startX + noteWidth - 35, startY + 2 * lineHeight);
    }

    this.ctx.restore();
  }

  drawSummary() {
    if (!this.summaryData) return;

    const data = this.summaryData;
    const boxWidth = 500; // Mais largo
    const boxHeight = 450; // Mais alto
    const x = (this.canvas.width - boxWidth) / 2;
    const y = (this.canvas.height - boxHeight) / 2;

    // Fundo Papel/Relatório (Beige claro)
    this.drawPanel(
      x,
      y,
      boxWidth,
      boxHeight,
      this.colors.offWhite,
      this.colors.terraDark
    );

    // Cabeçalho "Relatório de Produção"
    this.ctx.fillStyle = this.colors.slate;
    this.ctx.fillRect(x, y, boxWidth, 60); // Tarja superior azul

    this.ctx.fillStyle = this.colors.beige;
    this.ctx.font = "bold 26px 'Cormorant Garamond', serif"; // Fonte Título PDF
    this.ctx.textAlign = "center";
    this.ctx.fillText(
      `Entrega #${this.summaryDeliveryCount} Finalizada`,
      x + boxWidth / 2,
      y + 40
    );

    let lineY = y + 100;
    const lineHeight = 35;

    // Helper para desenhar linhas do relatório
    const drawStat = (label, qualityObj) => {
      const quality = qualityObj ? qualityObj.quality : "N/A";

      // Fundo zebrado para linhas
      this.ctx.fillStyle = "rgba(0,0,0,0.03)";
      this.ctx.fillRect(x + 20, lineY - 20, boxWidth - 40, 25);

      this.ctx.fillStyle = "#444"; // Texto cinza escuro
      this.ctx.font = "16px Montserrat, Arial";
      this.ctx.textAlign = "left";
      this.ctx.fillText(label, x + 40, lineY);

      let color = "#444";
      if (quality === "Perfeito") color = "#228B22"; // Forest Green
      if (quality === "Bom") color = "#DAA520"; // Goldenrod
      if (quality === "Ruim" || quality === "Baixo")
        color = this.colors.terraDark;

      this.ctx.fillStyle = color;
      this.ctx.font = "bold 16px Arial";
      this.ctx.textAlign = "right";
      this.ctx.fillText(quality.toUpperCase(), x + boxWidth - 40, lineY);

      lineY += lineHeight;
    };

    drawStat("1. Refino da Argila", data.clay);
    drawStat("2. Moagem", data.mill);
    drawStat("3. Preparação", data.prep);
    drawStat("4. Modelagem", data.model);
    drawStat("5. Queima", data.kiln);
    drawStat("6. Resfriamento", data.cool);
    drawStat("7. Pintura Final", data.paint);

    // Botão de Continuar
    const btnY = y + boxHeight - 60;
    this.drawPanel(x + 150, btnY, 200, 40, this.colors.slate);
    this.ctx.fillStyle = "white";
    this.ctx.font = "bold 16px Arial";
    this.ctx.textAlign = "center";
    this.ctx.fillText("Pressione 'E'", x + boxWidth / 2, btnY + 25);
  }

  showSummary(productionData, deliveryCount) {
    this.showingSummary = true;
    this.summaryData = productionData;
    this.summaryDeliveryCount = deliveryCount;
    this.mousePosition.activateMenuCursor();
  }

  hideSummary() {
    this.showingSummary = false;
    this.summaryData = null;
    this.mousePosition.deactivateMenuCursor();
  }

draw(productionData) {
    if (this.showingSummary) {
      this.drawSummary();
      return;
    }
    // Passa os dados de produção para o layout
    this.drawVaseLayout(productionData); 
    this.drawQuestUI();
  }
}

export default GameUI;
