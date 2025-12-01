// src/classes/DialogueSystem.js
import TutorialScripts from "../utils/TutorialScripts.js";
import audioManager from "../utils/audio.js";

class DialogueSystem {
  constructor(canvas, ctx) {
    this.canvas = canvas;
    this.ctx = ctx;
    this.isActive = false;
    this.currentDialogueQueue = [];
    this.currentLine = null;

    // --- CARREGAMENTO DAS IMAGENS ---
    this.portrait = new Image();
    // Certifique-se que este path está correto para a imagem do personagem
    this.portrait.src = "src/assets/img/player/Player_perfil.png"; 

    this.dialogueBoxImage = new Image();
    // AJUSTE O CAMINHO SE NECESSÁRIO (image_0.png)
    this.dialogueBoxImage.src = "src/assets/img/display/balao.png"; 

    this.portraitFrameImage = new Image();
    // AJUSTE O CAMINHO SE NECESSÁRIO (image_1.png)
    this.portraitFrameImage.src = "src/assets/img/display/moldura_perfil.png"; 
    
    // Cores (Ainda úteis para o texto)
    this.colors = {
        slate: "#355070", // Não usado mais no fundo, mas talvez para texto
        beige: "#e2cab2",
        terra: "#f24849",
        white: "#ffffff",
        darkText: "#2a1a11" // Nova cor escura para contraste no papiro
    };
  }

  start(scriptId) {
    if (TutorialScripts[scriptId]) {
      this.currentDialogueQueue = [...TutorialScripts[scriptId]];
      this.next();
      this.isActive = true;
      try {
        // Para o som de passos imediatamente ao iniciar um diálogo
        audioManager.stop('passo');
      } catch (e) {
        console.warn('Falha ao parar som de passo ao iniciar diálogo:', e);
      }
    }
  }

  next() {
    if (this.currentDialogueQueue.length > 0) {
      this.currentLine = this.currentDialogueQueue.shift();
    } else {
      this.end();
    }
  }

  end() {
    this.isActive = false;
    this.currentLine = null;
  }
  
  // A função drawRoundedRect foi removida pois não é mais necessária.

  draw() {
    if (!this.isActive || !this.currentLine || !this.ctx) return;
    
    // Verificação de segurança: só desenha se as imagens de UI estiverem carregadas
    if (!this.dialogueBoxImage.complete || !this.portraitFrameImage.complete) return;

    const ctx = this.ctx;
    // Ajustei ligeiramente a largura e altura para as proporções da nova imagem
    const bw = this.canvas.width * 0.7; 
    const bh = 300; 
    const bx = (this.canvas.width - bw) / 2;
    const by = this.canvas.height - bh - 30; // Margem inferior

    ctx.save();

    // --- 1. Sombra Geral (Opcional, para dar destaque ao conjunto) ---
    ctx.shadowColor = "rgba(0,0,0,0.4)";
    ctx.shadowBlur = 15;
    ctx.shadowOffsetY = 8;

    // --- 2. Desenhar a Caixa de Diálogo (image_0.png) ---
    // Desenha a imagem esticada para ocupar a área definida por bx, by, bw, bh
    ctx.drawImage(this.dialogueBoxImage, bx, by, bw, bh);
    
    ctx.restore(); // Remove a sombra para os elementos internos

    // --- 3. Retrato e Moldura (image_1.png) ---
    const portraitSize = 250; // Tamanho total da moldura quadrada
    const pX = bx + 55; // Posição X relativa à caixa principal
    const pY = by + 15; // Saindo um pouco para cima da caixa (Pop-out)

    // A. Desenha a Moldura Quadrada
    ctx.drawImage(this.portraitFrameImage, pX, pY, portraitSize, portraitSize);

    // B. Desenha o Personagem DENTRO da moldura
    if (this.portrait.complete && this.portrait.naturalWidth > 0) {
      // Margem interna para o retrato não ficar em cima da borda de madeira
      const internalMargin = 50; 
      const portraitInnerSize = portraitSize ;
      
      ctx.drawImage(
          this.portrait, 
          pX +5, 
          pY -10, 
          portraitInnerSize, 
          portraitInnerSize
      );
    }

    // --- Configurações de Texto ---
    // Padding para o texto não ficar em cima das bordas de madeira da caixa principal
    const textPaddingLeft = portraitSize + 60; 
    const textPaddingTop = 60;
    const textStartX = bx + textPaddingLeft;
    const textStartY = by + textPaddingTop;
    const textMaxWidth = bw - textPaddingLeft - 50; // Largura útil para texto

    // --- 4. Nome do Falante ---
    ctx.font = "bold 22px 'Montserrat', sans-serif";
    ctx.textAlign = "left";
    
    // Sombra suave para o texto do nome destacar do fundo de papiro
    ctx.save();
    ctx.shadowColor = "rgba(0,0,0,0.3)";
    ctx.shadowBlur = 0;
    ctx.shadowOffsetX = 2;
    ctx.shadowOffsetY = 2;
    ctx.fillStyle = this.colors.darkText; 
    ctx.fillText(this.currentLine.speaker.toUpperCase(), textStartX, textStartY);
    ctx.restore();


    // --- 5. Texto do Diálogo ---
    // Mudei a cor para escuro para dar contraste no papiro claro
    ctx.fillStyle = this.colors.darkText; 
    ctx.font = "20px 'Lato', sans-serif"; 
    ctx.textAlign = "left";
    
    // Wrapper de texto (ajustado a posição Y para baixo do nome)
    this.wrapText(ctx, this.currentLine.text, textStartX, textStartY + 35, textMaxWidth, 28);

    // --- 6. Indicador de Continuar ---
    if (Math.floor(Date.now() / 500) % 2 === 0) {
      ctx.fillStyle = this.colors.terra;
      ctx.font = "bold 16px Arial";
      ctx.textAlign = "right";
      // Ajustado para ficar no canto inferior direito da área do papiro
      ctx.fillText("Pressione 'E' ▼", bx + bw - 40, by + bh - 35);
    }
  }

  wrapText(ctx, text, x, y, maxWidth, lineHeight) {
    const words = text.split(" ");
    let line = "";
    for (let n = 0; n < words.length; n++) {
      const testLine = line + words[n] + " ";
      const metrics = ctx.measureText(testLine);
      if (metrics.width > maxWidth && n > 0) {
        ctx.fillText(line, x, y);
        line = words[n] + " ";
        y += lineHeight;
      } else {
        line = testLine;
      }
    }
    ctx.fillText(line, x, y);
  }
}

export default DialogueSystem;