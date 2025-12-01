// spritesheet.js
class SpriteSheet {
  constructor({
    imageSrc,
    frameWidth,
    frameHeight,
    frameCount,
    frameRate = 10,
    loop = true,
    scale = 1,
    framesPerRow = null,
  }) {
    this.image = new Image();
    this.image.src = imageSrc;

    this.frameWidth = frameWidth;
    this.frameHeight = frameHeight;
    this.frameCount = frameCount;
    this.framesPerRow = framesPerRow;

    this.frameRate = frameRate;
    this.loop = loop;
    this.scale = scale;

    this.currentFrame = 0;
    this.elapsedTime = 0;
    this.finished = false;
  }

  update(deltaTime) {
    if (this.finished) return;

    this.elapsedTime += deltaTime;
    const frameDuration = 1000 / this.frameRate;

    while (this.elapsedTime >= frameDuration) {
      this.elapsedTime -= frameDuration;
      this.currentFrame++;

      if (this.currentFrame >= this.frameCount) {
        if (this.loop) {
          this.currentFrame = 0;
        } else {
          this.currentFrame = this.frameCount - 1;
          this.finished = true;
        }
      }
    }
  }

  draw(ctx, x, y, row = 0, flip = false) {
    const frameIndex = this.currentFrame;
    const framesPerRow =
      this.framesPerRow || Math.floor(this.image.width / this.frameWidth);

    // 1. Calcula a posição exata no SpriteSheet
    let sx = Math.floor((frameIndex % framesPerRow) * this.frameWidth);
    let sy = Math.floor(row * this.frameHeight);

    // 2. Calcula o tamanho de destino arredondado (para evitar sub-pixels na tela)
    const dw = Math.floor(this.frameWidth * this.scale);
    const dh = Math.floor(this.frameHeight * this.scale);

    // --- CORREÇÃO DO BUG DO PIXEL ---
    // Adicionamos um pequeno "offset" (fudge factor).
    // Ao invés de cortar de 0 a 48, cortamos de 0.1 a 47.8.
    // Isso garante que o navegador nunca tente ler o pixel da linha de cima ou de baixo
    // por causa de arredondamento de float.
    const fudge = 0.2; 

    ctx.save();
    if (flip) {
      ctx.translate(x + dw, y);
      ctx.scale(-1, 1);
      ctx.drawImage(
        this.image,
        sx + fudge,           // Começa um pouquinho depois da borda
        sy + fudge,           // Começa um pouquinho abaixo da borda
        this.frameWidth - (fudge * 2),  // Reduz a largura levemente
        this.frameHeight - (fudge * 2), // Reduz a altura levemente
        0,
        0,
        dw,
        dh
      );
    } else {
      ctx.drawImage(
        this.image,
        sx + fudge,
        sy + fudge,
        this.frameWidth - (fudge * 2),
        this.frameHeight - (fudge * 2),
        x,
        y,
        dw,
        dh
      );
    }
    ctx.restore();
  }

  reset() {
    this.currentFrame = 0;
    this.elapsedTime = 0;
    this.finished = false;
  }
}

export default SpriteSheet;