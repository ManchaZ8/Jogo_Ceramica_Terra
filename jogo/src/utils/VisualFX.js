// src/utils/VisualFX.js

class VisualFX {
  constructor(canvas, ctx) {
    this.canvas = canvas;
    this.ctx = ctx;

    // Paleta baseada no PDF "Identidade Visual" [cite: 454, 641, 643]
    this.colors = {
      slateOverlay: "rgba(53, 80, 112, 0.15)", // #355070 com transparência (Frio/Profissional)
      terraOverlay: "rgba(181, 101, 119, 0.08)", // #b56577 (Quente/Artesanal)
      warmLight: "rgba(226, 202, 178, 0.1)"     // #e2cab2 (Luz suave)
    };

    // Gera uma textura de ruído estático uma única vez para performance
    this.noiseCanvas = document.createElement('canvas');
    this.noiseCanvas.width = 200;
    this.noiseCanvas.height = 200;
    this.generateNoise();
  }

  generateNoise() {
    const ctx = this.noiseCanvas.getContext('2d');
    const w = this.noiseCanvas.width;
    const h = this.noiseCanvas.height;
    const idata = ctx.createImageData(w, h);
    const buffer32 = new Uint32Array(idata.data.buffer);
    
    for (let i = 0; i < buffer32.length; i++) {
      if (Math.random() < 0.1) { // 10% de ruído
        // Ruído branco sutil
        buffer32[i] = 0x10ffffff; // Alfa muito baixo
      }
    }
    ctx.putImageData(idata, 0, 0);
  }

  draw(gameState) {
    // Salva o contexto para não estragar a renderização da UI depois
    this.ctx.save();

    // Reset de transformações (O filtro é fixo na tela, como se fosse a lente da câmera)
    this.ctx.setTransform(1, 0, 0, 1, 0, 0);

    const w = this.canvas.width;
    const h = this.canvas.height;

    // 1. FILTRO DE ATMOSFERA (Color Grading)
    // Mistura o Slate (Vortex) com o Terra (Cerâmica) para "unificar" a arte
    this.ctx.globalCompositeOperation = 'overlay'; 
    
    // Camada Fria (Sombra profissional)
    this.ctx.fillStyle = this.colors.slateOverlay;
    this.ctx.fillRect(0, 0, w, h);

    // Camada Quente (Aconchego)
    this.ctx.fillStyle = this.colors.terraOverlay;
    this.ctx.fillRect(0, 0, w, h);

    // 2. VINHETA (Foco no centro) 
    // Escurece as bordas para dar profundidade e foco na ação
    this.ctx.globalCompositeOperation = 'source-over'; // Volta ao normal
    const gradient = this.ctx.createRadialGradient(w/2, h/2, h/3, w/2, h/2, h);
    
    // Centro transparente -> Bordas escuras (slate muito escuro)
    gradient.addColorStop(0, "rgba(0,0,0,0)"); 
    gradient.addColorStop(1, "rgba(10, 20, 40, 0.5)"); 

    this.ctx.fillStyle = gradient;
    this.ctx.fillRect(0, 0, w, h);

    // 3. TEXTURA TÁTIL (Opcional - "Look" de papel/artesanal)
    // O PDF menciona "Aconchego Artesanal" e texturas táteis 
    this.ctx.globalCompositeOperation = 'overlay';
    this.ctx.globalAlpha = 0.3;
    
    // Desenha o padrão de ruído repetido
    const ptrn = this.ctx.createPattern(this.noiseCanvas, 'repeat');
    this.ctx.fillStyle = ptrn;
    this.ctx.fillRect(0, 0, w, h);

    // Restaura tudo para não afetar a UI
    this.ctx.restore();
  }
}

export default VisualFX;