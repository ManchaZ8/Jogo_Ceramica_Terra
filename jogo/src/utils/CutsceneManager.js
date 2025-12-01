import CutsceneData from "./CutsceneData.js";

class CutsceneManager {
  constructor(canvas, ctx, onCompleteCallback) {
    this.canvas = canvas;
    this.ctx = ctx;
    this.onCompleteCallback = onCompleteCallback; 

    // Não carregamos fixo aqui mais, vamos carregar no start
    this.scenes = []; 
    this.currentSceneIndex = 0;
    this.currentScene = null;
    this.images = []; 

    this.isActive = false;
    this.panelX = 0;
    this.targetPanelX = 0;
    this.panelWidth = this.canvas.width;
    this.animationSpeed = 3.0;

    this.textRevealTimer = 0;
    this.maxTextRevealTime = 500;
    this.revealedText = "";
    this.fullText = "";

    this.alpha = 0;
    this.globalAlpha = 1.0;
    this.fadingOut = false;
    this.fadeSpeed = 0.001;
  }

  // Modificado para carregar as imagens da cena específica recebida
  loadImages(scenesToLoad) {
    this.images = []; // Limpa imagens anteriores
    scenesToLoad.forEach((scene, index) => {
      const img = new Image();
      img.src = scene.image;
      img.onload = () => {
        // console.log(`Imagem ${index} carregada`);
      };
      this.images.push(img);
    });
  }

  // AGORA ACEITA ARGUMENTOS: cenas e qual callback chamar no final
  start(scenesData = CutsceneData.scenes, customCallback = null) {
    this.scenes = scenesData;
    this.loadImages(this.scenes); // Carrega as imagens dessa cutscene
    
    // Se passar um callback novo (ex: fim de jogo), atualiza. Se não, usa o padrão.
    if (customCallback) {
        this.onCompleteCallback = customCallback;
    }

    this.isActive = true;
    this.globalAlpha = 1.0; // Reseta opacidade
    this.fadingOut = false;
    this.currentSceneIndex = 0;
    this.loadScene(this.currentSceneIndex);
  }

  loadScene(index) {
    if (index >= this.scenes.length) {
      this.end();
      return;
    }
    this.currentSceneIndex = index;
    this.currentScene = this.scenes[index];
    this.panelX = this.canvas.width;
    this.targetPanelX = 0;
    this.textRevealTimer = 0;
    this.fullText = this.currentScene.text;
    this.revealedText = "";
    this.alpha = 0;
  }

  update(deltaTime) {
    if (!this.isActive || !this.currentScene) return;

    if (this.alpha < 1 && !this.fadingOut) {
      this.alpha += deltaTime * this.fadeSpeed;
      if (this.alpha > 1) this.alpha = 1;
    }

    if (this.fadingOut) {
      this.globalAlpha -= deltaTime * this.fadeSpeed * 1; 
      if (this.globalAlpha <= 0) {
        this.globalAlpha = 0;
        this.end();
      }
      return; 
    }

    if (this.panelX > this.targetPanelX) {
      this.panelX -= this.animationSpeed * deltaTime;
      if (this.panelX < this.targetPanelX) {
        this.panelX = this.targetPanelX;
      }
    }

    if (this.panelX === this.targetPanelX && this.textRevealTimer < this.fullText.length) {
      this.textRevealTimer += deltaTime * 0.02; 
      const charsToShow = Math.min(Math.floor(this.textRevealTimer), this.fullText.length);
      this.revealedText = this.fullText.substring(0, charsToShow);
    }
  }

  draw() {
    if (!this.isActive || !this.currentScene) return;

    const ctx = this.ctx;
    ctx.save();
    ctx.globalAlpha = this.globalAlpha;

    ctx.fillStyle = "black";
    ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);

    // --- CORREÇÃO DA IMAGEM ESTICADA ---
    if (this.images[this.currentSceneIndex] && this.images[this.currentSceneIndex].complete) {
        const img = this.images[this.currentSceneIndex];
        
        // 1. Calcular a proporção para "Cobrir" (Cover) a tela
        const scale = Math.max(
            this.canvas.width / img.width, 
            this.canvas.height / img.height
        );
        
        // 2. Calcular dimensões centralizadas
        const x = (this.canvas.width / 2) - (img.width / 2) * scale;
        const y = (this.canvas.height / 2) - (img.height / 2) * scale;
        
        // 3. Aplica o Alpha da transição
        ctx.globalAlpha = this.alpha * this.globalAlpha; 

        // 4. Desenha respeitando o Slide (this.panelX)
        // Adicionamos this.panelX ao 'x' para manter o efeito de deslizamento
        ctx.drawImage(
            img, 
            x + this.panelX, 
            y, 
            img.width * scale, 
            img.height * scale
        );
        
        ctx.globalAlpha = this.globalAlpha; // Restaura
    }
    // -----------------------------------

    ctx.fillStyle = "white";
    ctx.font = "30px 'Press Start 2P', cursive";
    ctx.textAlign = "center";
    ctx.textBaseline = "bottom";
    this.wrapText(
      ctx,
      this.revealedText,
      this.canvas.width / 2,
      this.canvas.height - 50,
      this.canvas.width - 100,
      35
    );

    if (this.panelX === this.targetPanelX && this.revealedText === this.fullText) {
      ctx.font = "20px Arial";
      ctx.fillStyle = "yellow";
      ctx.textAlign = "right";
      if (!this.fadingOut && Math.floor(Date.now() / 500) % 2 === 0) {
        ctx.fillText("Pressione 'E' para Continuar", this.canvas.width - 30, this.canvas.height - 20);
      }
    }

    ctx.restore();
  }

  nextScene() {
    if (this.revealedText !== this.fullText) {
      this.revealedText = this.fullText;
      this.textRevealTimer = this.fullText.length;
      return;
    }
    if (this.currentSceneIndex === this.scenes.length - 1) {
      this.fadingOut = true;
      return;
    }
    this.currentSceneIndex++;
    this.loadScene(this.currentSceneIndex);
  }

  end() {
    this.isActive = false;
    this.onCompleteCallback(); 
  }

  wrapText(ctx, text, x, y, maxWidth, lineHeight) {
    const words = text.split(" ");
    let line = "";
    const lines = [];
    for (let n = 0; n < words.length; n++) {
      const testLine = line + words[n] + " ";
      const metrics = ctx.measureText(testLine);
      const testWidth = metrics.width;
      if (testWidth > maxWidth && n > 0) {
        lines.push(line);
        line = words[n] + " ";
      } else {
        line = testLine;
      }
    }
    lines.push(line);
    const startY = y - (lines.length - 1) * lineHeight;
    lines.forEach((l, i) => {
      ctx.fillText(l, x, startY + i * lineHeight);
    });
  }
}

export default CutsceneManager;