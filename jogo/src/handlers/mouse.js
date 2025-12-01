// SRC/HANDLER/mouse.js

class Mouse {
  constructor() {
    this.mouse = { x: 0, y: 0 };
    this.rawMouse = { x: 0, y: 0 }; // Posição exata sem delay
    
    // Posição suavizada para o anel externo (efeito visual)
    this.visualX = 0;
    this.visualY = 0;

    this.isDown = false;
    this.canvas = null;
    
    // Cores do Tema (Rústico)
    this.colors = {
      primary: "#5d4037",    // Marrom Escuro (WoodDark)
      secondary: "#fcfbe3",  // Papel (Paper)
      accent: "#AAEC33",     // Verde Sucesso (Para interações)
      outline: "#2c2c2c"     // Tinta (Ink)
    };

    // Binds
    this.updatePosition = this.updatePosition.bind(this);
    this.handleMouseDown = this.handleMouseDown.bind(this);
    this.handleMouseUp = this.handleMouseUp.bind(this);
  }

  init(canvas) {
    this.canvas = canvas;
    
    // Inicializa posições no centro para evitar "pulo" inicial
    const rect = this.canvas.getBoundingClientRect();
    this.mouse.x = this.canvas.width / 2;
    this.mouse.y = this.canvas.height / 2;
    this.visualX = this.mouse.x;
    this.visualY = this.mouse.y;

    // Listeners
    // Usamos 'window' para mouseup para não "perder" o clique se sair da tela
    this.canvas.addEventListener("mousemove", this.updatePosition);
    this.canvas.addEventListener("mousedown", this.handleMouseDown);
    window.addEventListener("mouseup", this.handleMouseUp);
    
    // Desativa o menu de contexto (clique direito) para não atrapalhar
    this.canvas.addEventListener("contextmenu", (e) => e.preventDefault());

    // Começa com o cursor padrão do jogo
    this.activateGameCursor();
  }

  updatePosition(event) {
    if (!this.canvas) return;

    const rect = this.canvas.getBoundingClientRect();
    const scaleX = this.canvas.width / rect.width;
    const scaleY = this.canvas.height / rect.height;

    // Atualiza a posição lógica (usada para colisão/gameplay) instantaneamente
    this.mouse.x = (event.clientX - rect.left) * scaleX;
    this.mouse.y = (event.clientY - rect.top) * scaleY;
  }

  handleMouseDown() {
    this.isDown = true;
  }

  handleMouseUp() {
    this.isDown = false;
  }

  /**
   * Retorna as coordenadas lógicas para o jogo.
   */
  getMouse() {
    return this.mouse;
  }

  /**
   * Esconde o ponteiro do Windows e prepara para desenhar o nosso.
   */
  activateGameCursor() {
    if (this.canvas) {
      this.canvas.style.cursor = "none";
    }
  }

  /**
   * Mostra o ponteiro do Windows (ex: menus de pausa, ou erros).
   */
  activateMenuCursor() {
    if (this.canvas) {
      this.canvas.style.cursor = "default";
    }
  }
  
  deactivateMenuCursor() {
    this.activateGameCursor();
  }

  /**
   * Desenha o cursor customizado.
   * Deve ser chamado no loop de renderização principal (Game.draw ou GameUI.draw).
   * @param {CanvasRenderingContext2D} ctx 
   */
  draw(ctx) {
    // Se o cursor do sistema estiver visível, não desenhamos o customizado
    if (this.canvas.style.cursor !== "none") return;

    // 1. Suavização (Lerp) para o anel externo
    // O valor 0.2 define a velocidade (quanto maior, mais rápido segue)
    this.visualX += (this.mouse.x - this.visualX) * 0.25;
    this.visualY += (this.mouse.y - this.visualY) * 0.25;

    ctx.save();
    
    // --- Camada 1: Ponto Central (Preciso) ---
    ctx.shadowBlur = 0;
    ctx.fillStyle = this.colors.primary;
    ctx.beginPath();
    ctx.arc(this.mouse.x, this.mouse.y, 3, 0, Math.PI * 2);
    ctx.fill();

    // --- Camada 2: Anel Externo (Estilo "Artesão") ---
    const baseRadius = 12;
    // Se estiver clicando, o anel diminui um pouco
    const radius = this.isDown ? baseRadius * 0.8 : baseRadius;
    
    ctx.strokeStyle = this.colors.secondary;
    ctx.lineWidth = 2;
    
    // Sombra suave para destacar do fundo
    ctx.shadowColor = "rgba(0,0,0,0.3)";
    ctx.shadowBlur = 4;

    ctx.beginPath();
    ctx.arc(this.visualX, this.visualY, radius, 0, Math.PI * 2);
    ctx.stroke();

    // --- Camada 3: Indicador de Ação (Opcional) ---
    // Se estiver clicando, preenche levemente
    if (this.isDown) {
        ctx.fillStyle = "rgba(255, 255, 255, 0.3)";
        ctx.fill();
    }

    ctx.restore();
  }
}

export default Mouse;