import SpriteSheet from "../spritesheet/spritesheet.js";
import audioManager from "../utils/audio.js";

class Player {
  constructor(game, background, gameRules) {
    this.game = game;
    this.background = background;
    this.gameRules = gameRules;

    this.velocidade = 4;
    // Ajuste da hitbox física (pode manter 20 ou ajustar se achar pequeno)
    this.width = 20;
    this.height = 20;

    const mapWidthInTiles = background.mapa[0].length;
    const mapHeightInTiles = background.mapa.length;
    const centerTileX = Math.floor(mapWidthInTiles / 2 +4);
    const centerTileY = Math.floor(mapHeightInTiles / 2 + 12);

    this.position = {
      x:
        centerTileX * background.tileSize +
        background.tileSize / 2 -
        this.width / 2,
      y:
        centerTileY * background.tileSize +
        background.tileSize / 2 -
        this.height / 2,
    };

    // --- CORREÇÃO 1: Dimensões exatas 48x48 ---
    this.sprite = new SpriteSheet({
      imageSrc: "src/assets/img/player/spritesheet_player.png",
      frameWidth: 48, // 480 / 10 = 48
      frameHeight: 48, // 144 / 3 = 48
      frameCount: 10,
      framesPerRow: 10,
      frameRate: 8,
      loop: true,
      scale: 1.2,
    });

    this.spriteRow = 0; // Começa na linha 0 (Idle)
    this.isDashing = false;
    this.canDash = true;
    this.dashDuration = 200;
    this.dashCooldown = 2000;
    this.dashSpeed = 50;
    this.dashDirection = { x: 0, y: 0 };
    this.dashTimeRemaining = 0;

    this.interactPressedLastFrame = false;
    // passos
    this.isPlayingSteps = false;
  }

  draw(ctx) {
    if (!this.sprite) return;

    const spriteWidth = this.sprite.frameWidth * this.sprite.scale;
    const spriteHeight = this.sprite.frameHeight * this.sprite.scale;

    // --- CORREÇÃO 2: Math.floor para evitar cortes/borrões (Sub-pixel rendering) ---
    // Centraliza o sprite em relação à hitbox física (this.position)
    const drawX = Math.floor(
      this.position.x + this.width / 2 - spriteWidth / 2
    );
    const drawY = Math.floor(
      this.position.y + this.height / 2 - spriteHeight / 2
    );

    this.sprite.draw(ctx, drawX, drawY, this.spriteRow);
  }

  checkCollisionWithBackground(newX, newY) {
    return this.gameRules.collisionBackground(this, newX, newY);
  }

  checkCollision(rect1, rect2) {
    return (
      rect1.x < rect2.x + rect2.width &&
      rect1.x + rect1.width > rect2.x &&
      rect1.y < rect2.y + rect2.height &&
      rect1.y + rect1.height > rect2.y
    );
  }

  collidesWith(otherObject) {
    return this.checkCollision(this.getBounds(), otherObject.getBounds());
  }

  mover(acoes) {
    if (this.isDead) return;

    // Lógica de Movimento Física (Mantida igual)
    const newPosition = this.gameRules.moverPlayer(this, acoes);
    if (!this.checkCollisionWithBackground(newPosition.x, newPosition.y)) {
      this.position = newPosition;
    } else {
      if (!this.checkCollisionWithBackground(newPosition.x, this.position.y)) {
        this.position.x = newPosition.x;
      }
      if (!this.checkCollisionWithBackground(this.position.x, newPosition.y)) {
        this.position.y = newPosition.y;
      }
    }

    const isMoving =
      acoes.direita || acoes.esquerda || acoes.cima || acoes.baixo;

    // --- CORREÇÃO 3: Lógica de Animação ---
    if (isMoving) {
      // Inicia som de passos em loop se ainda não estiver tocando
      if (!this.isPlayingSteps) {
        try {
          if (audioManager.sounds && audioManager.sounds['passo']) {
            audioManager.sounds['passo'].volume = 0.3; // volume baixo para passos
            audioManager.sounds['passo'].playbackRate = 2; // aumentar velocidade do som de passo
          }
          audioManager.play('passo', true);
          this.isPlayingSteps = true;
        } catch (e) {
          console.warn('Não foi possível tocar som de passo:', e);
        }
      }
      this.sprite.frameRate = 8; // Velocidade normal correndo

      if (acoes.direita) {
        this.spriteRow = 1; // Linha do meio
      } else if (acoes.esquerda) {
        this.spriteRow = 2; // Linha de baixo
      } else if (acoes.cima || acoes.baixo) {
        // Se estiver movendo apenas verticalmente, mantém a última direção horizontal
        // ou força uma (ex: direita) se estiver no modo Idle (0)
        if (this.spriteRow === 0) {
          this.spriteRow = 1; // Padrão para direita ao subir/descer
        }
      }
    } else {
      // Para o som de passos quando o player para
      if (this.isPlayingSteps) {
        try {
          audioManager.stop('passo');
        } catch (e) {
          console.warn('Não foi possível parar som de passo:', e);
        }
        this.isPlayingSteps = false;
      }
      // --- AQUI ESTAVA O PROBLEMA ---
      // Anteriormente você zerava o frameRate. Agora mantemos ele rodando.

      this.spriteRow = 0; // Linha 0: Idle (Personagem parado)

      // Opcional: Pode diminuir a velocidade se quiser que ele "respire" mais devagar
      this.sprite.frameRate = 6;

      // NÃO coloque this.sprite.frameIndex = 0 aqui, senão ele reseta todo frame
    }
  }

  getBounds() {
    return {
      x: this.position.x,
      y: this.position.y,
      width: this.width,
      height: this.height,
    };
  }
}

export default Player;
