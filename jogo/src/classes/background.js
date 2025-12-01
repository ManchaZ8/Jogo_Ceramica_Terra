import audioManager from "../utils/audio.js";

class Background {
  constructor(canvas, ctx) {
    this.canvas = canvas;
    this.ctx = ctx;
    this.tileSize = 32;
    // 🔹 Mapas (camadas)
    this.mapa = this.createMap();
    this.decoracaoMapa = this.criarMatriz(null);
    this.camadaSoloMapa = this.criarMatriz(null);
    //
    this.preencherElementosFixos();
    // 🔹 Sprites do terreno
    this.imagemGrama = new Image();
    this.imagemGrama.src = "src/assets/img/tiles/piso.png";
    //


    this.wallTypes = {
      1: "top",
      2: "bottom",
      3: "left",
      4: "right",
      5: "top-left",
      6: "top-right",
      7: "bottom-left",
      8: "bottom-right",
    };

    // relativo a um tile de 64x64.
    this.wallColliderShapes = {
      top: [{ x: 0, y: 0, width: 64, height: 32 }], // Metade de baixo
      bottom: [{ x: 0, y: 32, width: 64, height: 32 }], // Metade de cima
      left: [{ x: 0, y: 0, width: 32, height: 64 }], // Metade da direita
      right: [{ x: 32, y: 0, width: 32, height: 64 }], // Metade da esquerda
      // Canto Superior Esquerdo (top-left)
      "top-left": [
        { x: 0, y: 32, width: 32, height: 32 }, // Barra horizontal de baixo
        { x: 0, y: 0, width: 32, height: 32 }, // Retângulo do meio
        { x: 32, y: 0, width: 32, height: 32 }, // Barra vertical da direita
      ],
      // Canto Superior Direito (top-right) - espelhado do top-left
      "top-right": [
        { x: 32, y: 0, width: 32, height: 32 }, // Barra horizontal de baixo
        { x: 32, y: 32, width: 32, height: 32 }, // Retângulo do meio
        { x: 0, y: 0, width: 32, height: 32 }, // Barra vertical da esquerda
      ],
      // Canto Inferior Esquerdo (bottom-left) - espelhado do top-left
      "bottom-left": [
        { x: 0, y: 0, width: 32, height: 32 }, // Barra horizontal de cima
        { x: 0, y: 32, width: 32, height: 32 }, // Retângulo do meio
        { x: 32, y: 32, width: 32, height: 32 }, // Barra vertical da direita
      ],
      // Canto Inferior Direito (bottom-right) - espelhado do top-left
      "bottom-right": [
        { x: 32, y: 0, width: 32, height: 32 }, // Barra horizontal de cima
        { x: 32, y: 32, width: 32, height: 32 }, // Retângulo do meio
        { x: 0, y: 32, width: 32, height: 32 }, // Barra vertical da esquerda
      ],
    };

    // ... (o resto do construtor continua igual) ...
    this.decoracoesSprites = {
      1: new Image(),
      2: new Image(),
      3: new Image(),
      20: new Image(),
    };
    // camaras de decoração <-- elementos por cima
    this.decoracoesSprites[1].src = "src/assets/img/tiles/arvore.png";
    this.decoracoesSprites[2].src =
      "src/assets/img/tiles/cemiterio/estatua.png";
    this.decoracoesSprites[3].src = "src/assets/img/tiles/cemiterio/pilar.png";
    this.decoracoesSprites[20].src = "src/assets/img/tiles/parede/parede_inferior/parede_i.png";
    //
    this.colisoresDecoracaoPorTipoPx = {
      1: { offsetX: 120, offsetY: 400, width: 250, height: 100 },
      2: { offsetX: 20, offsetY: 50, width: 270, height: 280 },
      3: { offsetX: 0, offsetY: 10, width: 70, height: 180 },
      20: { offsetX: 0, offsetY: 32, width: 32, height: 32 },
    };
    //
    this.decoracoesSpritesDimensoes = {
      1: { baseWidth: 500, baseHeight: 500 },
      2: { baseWidth: 312, baseHeight: 327 },
      3: { baseWidth: 72, baseHeight: 189 },
      20: { baseWidth: 32, baseHeight: 64 },
    };
    // 🔹 Sprites de solo
    this.decoracoesSoloSprites = {
      1: new Image(), //arvore
      2: new Image(),
      3: new Image(),
      10: new Image(),
      11: new Image(),
      12: new Image(),
      13: new Image(),
      14: new Image(),
      15: new Image(),
      16: new Image(),
      17: new Image(),
      // Novas máquinas
      18: new Image(), // Forno
      19: new Image(), // Moinho de Bolas
      21: new Image(), // Estação de Resfriamento
      22: new Image(), // Torno de Oleiro
      23: new Image(), // Ponto de Entrega
      24: new Image(), // Refinador de Argila
      // Portas
      30: new Image(), // Porta Fechada
      31: new Image(), // Porta Aberta
      32: new Image(), // Porta Esquerda Fechada
      33: new Image(), // Porta Esquerda Aberta
    };
    // ... seus códigos anteriores de portas e paredes ...

// --- NOVOS ELEMENTOS (IDs 50+) ---

//camaras de decoração de solo <-- elementos
this.decoracoesSoloSprites[1].src =
"src/assets/img/tiles/elementos/mesa.png";
this.decoracoesSoloSprites[2].src =
"src/assets/img/tiles/elementos/bancada_de_trabalho.png";
this.decoracoesSoloSprites[10].src =
"src/assets/img/tiles/parede/parede_esquerda/parede_s_e.png";
this.decoracoesSoloSprites[11].src =
"src/assets/img/tiles/parede/parede_esquerda/parede_e.png";
this.decoracoesSoloSprites[12].src =
"src/assets/img/tiles/parede/parede_superior/parede_s.png";
this.decoracoesSoloSprites[13].src =
"src/assets/img/tiles/parede/parede_direita/parede_s_d.png";
this.decoracoesSoloSprites[14].src =
"src/assets/img/tiles/parede/parede_direita/parede_d.png";
this.decoracoesSoloSprites[15].src =
"src/assets/img/tiles/parede/parede_inferior/parede_i.png";
this.decoracoesSoloSprites[16].src =
      "src/assets/img/tiles/parede/parede_superior/parede_s_l_d.png";
    this.decoracoesSoloSprites[17].src =
    "src/assets/img/tiles/parede/parede_superior/parede_s_l_e.png";
    // Carregando as imagens das novas máquinas
    this.decoracoesSoloSprites[18].src =
    "src/assets/img/tiles/elementos/forno.png";
    this.decoracoesSoloSprites[19].src =
    "src/assets/img/tiles/elementos/moinho.png";
    this.decoracoesSoloSprites[21].src =
    "src/assets/img/tiles/elementos/freezer.png";
    this.decoracoesSoloSprites[22].src =
    "src/assets/img/tiles/elementos/torno.png";
    this.decoracoesSoloSprites[23].src =
    "src/assets/img/tiles/elementos/box.png";
    this.decoracoesSoloSprites[24].src = "src/assets/img/tiles/elementos/refinador.png";
    // Sprites das Portas
    this.decoracoesSoloSprites[30].src =
    "src/assets/img/tiles/parede/parede_superior/close_door_d.png";
    // 🔹 MUDANÇA: Usar a imagem da BASE da porta quando ela estiver aberta.
    this.decoracoesSoloSprites[31].src = "src/assets/img/tiles/parede/parede_superior/open_door_d.png";
    
    // Adicione os caminhos para suas novas portas aqui
    this.decoracoesSoloSprites[32].src =
    "src/assets/img/tiles/parede/parede_superior/close_door_e.png"; // Exemplo
    this.decoracoesSoloSprites[33].src = "src/assets/img/tiles/parede/parede_superior/open_door_e.png"; // Exemplo
    // 1. MÁQUINAS E ESTRUTURAS DE CRAFTING
    this.decoracoesSoloSprites[52] = new Image(); this.decoracoesSoloSprites[52].src = "src/assets/img/tiles/elementos/prensa.png"; // Pode ser a mesa de preparo
    
    // 2. MOBÍLIA DE ESCRITÓRIO/SALA
    this.decoracoesSoloSprites[60] = new Image(); this.decoracoesSoloSprites[60].src = "src/assets/img/tiles/elementos/computador.png";
    this.decoracoesSoloSprites[61] = new Image(); this.decoracoesSoloSprites[61].src = "src/assets/img/tiles/elementos/escrivaninha.png";
    this.decoracoesSoloSprites[62] = new Image(); this.decoracoesSoloSprites[62].src = "src/assets/img/tiles/elementos/banquinho.png";
    this.decoracoesSoloSprites[63] = new Image(); this.decoracoesSoloSprites[63].src = "src/assets/img/tiles/elementos/estante.png";
    this.decoracoesSoloSprites[64] = new Image(); this.decoracoesSoloSprites[64].src = "src/assets/img/tiles/elementos/estante_2.png";
    this.decoracoesSoloSprites[65] = new Image(); this.decoracoesSoloSprites[65].src = "src/assets/img/tiles/elementos/prateleira.png";
    this.decoracoesSoloSprites[66] = new Image(); this.decoracoesSoloSprites[66].src = "src/assets/img/tiles/elementos/relogio.png";
    this.decoracoesSoloSprites[67] = new Image(); this.decoracoesSoloSprites[67].src = "src/assets/img/tiles/elementos/lixo.png";
    
    // 3. MOBÍLIA DE ESTAR (SOFÁS E TAPETES)
    this.decoracoesSoloSprites[70] = new Image(); this.decoracoesSoloSprites[70].src = "src/assets/img/tiles/elementos/sofa.png";
    this.decoracoesSoloSprites[71] = new Image(); this.decoracoesSoloSprites[71].src = "src/assets/img/tiles/elementos/sofa_d.png"; // Direita?
    this.decoracoesSoloSprites[72] = new Image(); this.decoracoesSoloSprites[72].src = "src/assets/img/tiles/elementos/sofa2.png";
    this.decoracoesSoloSprites[73] = new Image(); this.decoracoesSoloSprites[73].src = "src/assets/img/tiles/elementos/sofa3.png";
    this.decoracoesSoloSprites[74] = new Image(); this.decoracoesSoloSprites[74].src = "src/assets/img/tiles/elementos/sofa3_d.png";
    this.decoracoesSoloSprites[75] = new Image(); this.decoracoesSoloSprites[75].src = "src/assets/img/tiles/elementos/tapete.png";
    
    // 4. DIVERSOS
    this.decoracoesSoloSprites[80] = new Image(); this.decoracoesSoloSprites[80].src = "src/assets/img/tiles/elementos/mesa.png";
    this.decoracoesSoloSprites[81] = new Image(); this.decoracoesSoloSprites[81].src = "src/assets/img/tiles/elementos/mesinha.png";
    this.decoracoesSoloSprites[82] = new Image(); this.decoracoesSoloSprites[82].src = "src/assets/img/tiles/elementos/lamparinha.png";
    this.decoracoesSoloSprites[83] = new Image(); this.decoracoesSoloSprites[83].src = "src/assets/img/tiles/elementos/ferramentas.png";
    this.decoracoesSoloSprites[84] = new Image(); this.decoracoesSoloSprites[84].src = "src/assets/img/tiles/elementos/vaso_decoracao.png";
    
    this.decoracoesSoloSpritesDimensoes = {
      1: { baseWidth: 64, baseHeight: 32 },
      2: { baseWidth: 64, baseHeight: 32 },
      3: { baseWidth: 60, baseHeight: 69 },
      10: { baseWidth: 32, baseHeight: 96 },
      11: { baseWidth: 32, baseHeight: 32 },
      12: { baseWidth: 32, baseHeight: 96 },
      13: { baseWidth: 32, baseHeight: 96 },
      14: { baseWidth: 32, baseHeight: 32 },
      15: { baseWidth: 32, baseHeight: 64 },
      16: { baseWidth: 32, baseHeight: 96 },
      17: { baseWidth: 32, baseHeight: 96 },
      // Dimensões das novas máquinas (ajuste se necessário)
      18: { baseWidth: 64, baseHeight: 64 }, // Forno
      19: { baseWidth: 64, baseHeight: 64 }, // Moinho
      21: { baseWidth: 64, baseHeight: 64 }, // Resfriamento
      22: { baseWidth: 64, baseHeight: 64 }, // Torno
      23: { baseWidth: 64, baseHeight: 64 }, // Entrega
      24: { baseWidth: 71, baseHeight: 94 }, // Refinador
      // Dimensões das Portas
      30: { baseWidth: 32, baseHeight: 96 }, // Porta Fechada
      // 🔹 MUDANÇA: A porta aberta agora tem a altura de um tile de chão.
      31: { baseWidth: 32, baseHeight: 128 }, // Porta Aberta (Base)
      32: { baseWidth: 32, baseHeight: 96 }, // Porta Esquerda
      33: { baseWidth: 32, baseHeight: 128}, // Porta Esquerda aberta (Base)
      // ... suas dimensões anteriores ...

      // MÁQUINAS (Geralmente ocupam 1 ou 2 tiles)
      50: { baseWidth: 64, baseHeight: 64 }, // Refinador
      51: { baseWidth: 64, baseHeight: 96 }, // Moinho (parece alto)
      52: { baseWidth: 64, baseHeight: 64 }, // Prensa
      53: { baseWidth: 48, baseHeight: 48 }, // Torno
      54: { baseWidth: 64, baseHeight: 64 }, // Forno
      55: { baseWidth: 64, baseHeight: 64 }, // Freezer
      56: { baseWidth: 64, baseHeight: 48 }, // Bancada

      // ESCRITÓRIO
      60: { baseWidth: 69, baseHeight: 88 }, // Computador (com mesa)
      61: { baseWidth: 64, baseHeight: 48 }, // Escrivaninha
      62: { baseWidth: 32, baseHeight: 32 }, // Banquinho
      63: { baseWidth: 64, baseHeight: 96 }, // Estante (Alta)
      64: { baseWidth: 64, baseHeight: 96 }, // Estante 2
      65: { baseWidth: 64, baseHeight: 64 }, // Prateleira
      66: { baseWidth: 32, baseHeight: 64 }, // Relogio
      67: { baseWidth: 32, baseHeight: 32 }, // Lixo

      // SOFÁS E TAPETES
      70: { baseWidth: 32, baseHeight: 64 }, // Sofa 1 lugar
      71: { baseWidth: 32, baseHeight: 64 }, // Sofa virado
      72: { baseWidth: 64, baseHeight: 64 }, // Sofa 2 lugares
      73: { baseWidth: 24, baseHeight: 60 }, // Sofa 3 lugares
      74: { baseWidth: 24, baseHeight: 60 }, // Sofa 3 lugares virado? Ajustar se necessário
      75: { baseWidth: 96, baseHeight: 64 }, // Tapete

      // DIVERSOS
      80: { baseWidth: 64, baseHeight: 48 }, // Mesa
      81: { baseWidth: 32, baseHeight: 32 }, // Mesinha
      82: { baseWidth: 15, baseHeight: 46 }, // Lamparinha (fina)
      83: { baseWidth: 96, baseHeight: 61 }, // Ferramentas (parede)
      84: { baseWidth: 32, baseHeight: 48 }, // Vaso
    };
    //
    this.colisoresSoloPorTipoPx = {
      1: { offsetX: 0, offsetY: 0, width: 64, height: 32 },
      2: { offsetX: 0, offsetY: 0, width: 64, height: 32 },
      3: { offsetX: 12, offsetY: 75, width: 35, height: 15 },
      10: { offsetX: 0, offsetY: 64, width: 32, height: 32 },
      11: { offsetX: 0, offsetY: 0, width: 32, height: 32 },
      12: { offsetX: 0, offsetY: 32, width: 32, height: 32 },
      13: { offsetX: 0, offsetY: 64, width: 32, height: 32 },
      14: { offsetX: 0, offsetY: 0, width: 32, height: 32 },
      15: { offsetX: 0, offsetY: 64, width: 32, height: 32 },
      16: { offsetX: 0, offsetY: 32, width: 32, height: 32 },
      17: { offsetX: 0, offsetY: 32, width: 32, height: 32 },
      // Colisores das novas máquinas (ajuste se necessário)
      18: { offsetX: 8, offsetY: 16, width: 48, height: 48 }, // Forno
      19: { offsetX: 0, offsetY: 0, width: 64, height: 64 }, // Moinho
      21: { offsetX: 8, offsetY: 16, width: 48, height: 48 }, // Resfriamento
      22: { offsetX: 8, offsetY: 16, width: 48, height: 48 }, // Torno
      23: { offsetX: 8, offsetY: 16, width: 48, height: 48 }, // Entrega
      24: { offsetX: 0, offsetY: 0, width: 66, height: 80 }, // Refinador
      // Colisores das Portas
      30: null, // Porta Fechada (colide)
      31: null,                                               // Porta Aberta (não colide)
      32: null,  // Porta Esquerda Fechada (colide)
      33: null,                                               // Porta Esquerda Aberta (não colide)
      // ... suas dimensões anteriores ...

// ... seus colisores anteriores ...

// MÁQUINAS (Colisão na base para player andar na frente)
50: { offsetX: 0, offsetY: 32, width: 64, height: 32 }, // Refinador
51: { offsetX: 0, offsetY: 64, width: 64, height: 32 }, // Moinho
52: { offsetX: 0, offsetY: 32, width: 64, height: 32 }, // Prensa
53: { offsetX: 8, offsetY: 24, width: 32, height: 24 }, // Torno
54: { offsetX: 0, offsetY: 32, width: 64, height: 32 }, // Forno
55: { offsetX: 0, offsetY: 32, width: 64, height: 32 }, // Freezer
56: { offsetX: 0, offsetY: 20, width: 64, height: 28 }, // Bancada

// ESCRITÓRIO
60: { offsetX: 0, offsetY: 32, width: 64, height: 32 }, // PC
61: { offsetX: 0, offsetY: 20, width: 64, height: 28 }, // Escrivaninha
62: { offsetX: 4, offsetY: 10, width: 24, height: 22 }, // Banquinho
63: { offsetX: 0, offsetY: 64, width: 64, height: 32 }, // Estante (só o pé)
64: { offsetX: 0, offsetY: 64, width: 64, height: 32 }, // Estante 2
65: null, // Prateleira (geralmente fica na parede, player passa por baixo? Se for chão, mude para colisão)
66: { offsetX: 0, offsetY: 40, width: 32, height: 24 }, // Relogio
67: { offsetX: 4, offsetY: 10, width: 24, height: 22 }, // Lixo

// SOFÁS (Colisão no assento/encosto)
70: { offsetX: 0, offsetY: 20, width: 32, height: 44 },
71: { offsetX: 0, offsetY: 20, width: 32, height: 44 },
72: { offsetX: 0, offsetY: 20, width: 64, height: 44 },
73: { offsetX: 0, offsetY: 0, width: 24, height: 60 },
74: { offsetX: 0, offsetY: 0, width: 24, height: 60 },
75: null, // TAPETE NÃO TEM COLISÃO

// DIVERSOS
80: { offsetX: 0, offsetY: 20, width: 64, height: 28 }, // Mesa
81: { offsetX: 0, offsetY: 10, width: 32, height: 22 }, // Mesinha
82: { offsetX: 0, offsetY: 40, width: 16, height: 12 }, // Lamparinha
83: null, // Ferramentas (na parede)
84: { offsetX: 4, offsetY: 32, width: 24, height: 16 }, // Vaso
    };
    this.portaIds = [30, 31, 32, 33];
    this.converterMapaNumericoParaVisual();
  }

  // src/classes/background.js

  desenharPortas(ctx, cameraOffsetX, cameraOffsetY) {
    // Percorre a camada de solo procurando apenas portas
    this.camadaSoloMapa.forEach((linha, y) => {
      linha.forEach((elemento, x) => {
        if (!elemento) return;

        // SE FOR UMA PORTA, DESENHA AGORA
        if (this.portaIds.includes(elemento.tipo)) {
           // Reutilizamos sua lógica de desenho existente passando os sprites de solo
           const sprites = this.decoracoesSoloSprites;
           const dimensoes = this.decoracoesSoloSpritesDimensoes;
           
           // Copiamos a lógica do _desenharTileIndividual para cá ou chamamos ele
           // Como _desenharTileIndividual é auxiliar, podemos chamá-lo diretamente:
           this._desenharTileIndividual(ctx, this.camadaSoloMapa, sprites, dimensoes, x, y, cameraOffsetX, cameraOffsetY);
        }
      });
    });
  }

  updatePortas(player) {
    const playerBounds = player.getBounds();
    const playerCenterX = playerBounds.x + playerBounds.width / 2;
    const playerCenterY = playerBounds.y + playerBounds.height / 2;
    // 🔹 MUDANÇA: Aumentando o raio para 4 tiles.
    const openRadius = this.tileSize * 4; // Raio de 4 tiles para abrir a porta

    for (let y = 0; y < this.camadaSoloMapa.length; y++) {
      for (let x = 0; x < this.camadaSoloMapa[y].length; x++) {
        const elemento = this.camadaSoloMapa[y][x];

        // Verifica se é uma porta vertical (fechada ou aberta)
        if (elemento && (elemento.tipo === 30 || elemento.tipo === 31)) {
          const portaWorldX = x * this.tileSize + this.tileSize / 2;
          const portaWorldY = y * this.tileSize + this.tileSize / 2;

          const dist = Math.hypot(playerCenterX - portaWorldX, playerCenterY - portaWorldY);

          if (dist < openRadius) {
              const prev = elemento.tipo;
              elemento.tipo = 31; // Abre a porta
              if ((prev === 30) && elemento.tipo === 31) {
                try {
                  audioManager.play('openDoor');
                } catch (e) {
                  console.warn('Não foi possível tocar som de porta:', e);
                }
              }
          } else {
            elemento.tipo = 30; // Fecha a porta
          }
        }

        // Verifica se é uma porta horizontal (fechada ou aberta)
        if (elemento && (elemento.tipo === 32 || elemento.tipo === 33)) {
          const portaWorldX = x * this.tileSize + this.tileSize / 2;
          const portaWorldY = y * this.tileSize + this.tileSize / 2;

          const dist = Math.hypot(playerCenterX - portaWorldX, playerCenterY - portaWorldY);

          if (dist < openRadius) {
            const prev = elemento.tipo;
            elemento.tipo = 33; // Abre a porta
            if ((prev === 32) && elemento.tipo === 33) {
              try {
                audioManager.play('openDoor');
              } catch (e) {
                console.warn('Não foi possível tocar som de porta:', e);
              }
            }
          } else {
            elemento.tipo = 32; // Fecha a porta
          }
        }
      }
    }
  }

desenharMundoComYOrder(ctx, cameraOffsetX, cameraOffsetY, player) {
    const totalLinhas = this.mapa.length;
    const totalColunas = this.mapa[0].length;
    const playerBottomY = player.position.y + player.height;
    const playerTileY = Math.floor(playerBottomY / this.tileSize);

    for (let y = 0; y < totalLinhas; y++) {
      
      // 1. Desenha a camada de solo (Paredes e Chão)
      for (let x = 0; x < totalColunas; x++) {
        const elemento = this.camadaSoloMapa[y][x];
        
        // --- MODIFICAÇÃO AQUI ---
        // Se o elemento existe E é uma porta, pulamos (continue), 
        // pois ela já foi desenhada no método desenharPortas
        if (elemento && this.portaIds.includes(elemento.tipo)) {
            continue;
        }
        // ------------------------

        this._desenharTileIndividual(
          ctx,
          this.camadaSoloMapa,
          this.decoracoesSoloSprites,
          this.decoracoesSoloSpritesDimensoes,
          x,
          y,
          cameraOffsetX,
          cameraOffsetY
        );
      }

      // 2. Se for a linha do jogador, desenha as decorações daquela linha e o jogador por cima.
      if (y === playerTileY) {
        // Desenha decorações que devem ficar atrás do jogador
        for (let x = 0; x < totalColunas; x++) {
          this._desenharTileIndividual(ctx, this.decoracaoMapa, this.decoracoesSprites, this.decoracoesSpritesDimensoes, x, y, cameraOffsetX, cameraOffsetY);
        }
        // Desenha o jogador por cima de tudo (solo e decorações da sua linha)
        ctx.save();
        ctx.translate(cameraOffsetX, cameraOffsetY);
        player.draw(ctx);
        ctx.restore();
      } else {
        // Para todas as outras linhas, apenas desenha as decorações.
        for (let x = 0; x < totalColunas; x++) {
          this._desenharTileIndividual(ctx, this.decoracaoMapa, this.decoracoesSprites, this.decoracoesSpritesDimensoes, x, y, cameraOffsetX, cameraOffsetY);
        }
      }
    }
  }

  /**
   * Método auxiliar para desenhar um único tile de uma matriz específica
   */
  _desenharTileIndividual(ctx, mapa, sprites, dimensoes, x, y, cameraOffsetX, cameraOffsetY) {
    const elemento = mapa[y][x];
    if (!elemento) return;

    const img = sprites[elemento.tipo];
    if (img?.complete && img.naturalWidth > 0) {
      const worldX = x * this.tileSize;
      const worldY = y * this.tileSize;
      const posX = worldX + cameraOffsetX;
      const posY = worldY + cameraOffsetY;

      const baseDim = dimensoes[elemento.tipo] || {
        baseWidth: this.tileSize,
        baseHeight: this.tileSize,
      };
      
      const scale = elemento.scale || 1;
      const w = baseDim.baseWidth * scale;
      const h = baseDim.baseHeight * scale;

      // Centraliza horizontalmente no tile e alinha na base (bottom) do tile
      const drawX = posX + this.tileSize / 2 - w / 2;
      const drawY = posY + this.tileSize - h;

      ctx.drawImage(img, drawX, drawY, w, h);
    }
  }

converterMapaNumericoParaVisual() {
    // 1. Paredes / Solo
    const conversaoParedes = {
      5: 10, // Canto Superior Esquerdo
      1: 12, // Topo
      6: 13, // Canto Superior Direito
      3: 14, // Esquerda
      4: 11, // Direita
      // Adicionei estes abaixo porque vi que você usa 7, 8 e 2 no mapa numérico:
      7: 15, // Canto Inferior Esquerdo (Ajuste o ID visual conforme sua necessidade)
      8: 15, // Canto Inferior Direito (Ajuste o ID visual conforme sua necessidade)
      9: 16,
      '':17,
      30: 30, // Porta Fechada
      32: 32, // Porta Esquerda Fechada
    };

    // 2. Decoração
    const conversaoDecoracao = {
      // CORREÇÃO: Tem que ser um objeto { tipo: ID, scale: TAMANHO }
      2: { tipo: 20, scale: 1 }, 
      // Exemplo futuro:
      // 99: { tipo: 1, scale: 1.2 }
    };

    for (let y = 0; y < this.mapa.length; y++) {
      for (let x = 0; x < this.mapa[y].length; x++) {
        const tileAntigo = this.mapa[y][x];

        // --- Lógica de Paredes (Solo) ---
        if (conversaoParedes[tileAntigo]) {
          this.camadaSoloMapa[y][x] = {
            tipo: conversaoParedes[tileAntigo],
            scale: 1,
          };
        }

        // --- Lógica de Decorações ---
        if (conversaoDecoracao[tileAntigo]) {
          this.decoracaoMapa[y][x] = {
            tipo: conversaoDecoracao[tileAntigo].tipo,
            scale: conversaoDecoracao[tileAntigo].scale || 1,
            interactable: conversaoDecoracao[tileAntigo].interactable || null
          };
        }
      }
    }
  }

  criarMatriz(defaultValue) {
    const linhas = this.mapa.length;
    const colunas = this.mapa[0].length;
    return Array.from({ length: linhas }, () =>
      Array.from({ length: colunas }, () => defaultValue)
    );
  }

  createMap() {
  // A variável 'n' é usada para representar 'null' para economizar espaço
  let n = null;


  // O mapa é uma matriz (array de arrays) de 24 linhas por 48 colunas
  return [
    // Linha 1: Borda superior da seção à direita
    [ n, n, n, n, n, n, n, n, n, n, n, n, n, 5, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 6],
    [ n, n, n, n, n, n, n, n, n, n, n, n, n, 4, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 3],
    [ n, n, n, n, n, n, n, n, n, n, n, n, n, 4, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 3],
    [ n, n, n, n, n, n, n, n, n, n, n, n, n, 4, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 3],
    [ n, n, n, n, n, n, n, n, n, n, n, n, n, 4, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 3],
    [ n, n, n, n, n, n, n, n, n, n, n, n, n, 4, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 3],
    [ n, n, n, n, n, n, n, n, n, n, n, n, n, 4, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 3],
    [ 5, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 5, 1, 1, 1, 1, 9, 32, 30, '', 1, 1, 1, 1, 1, 1, 1, 6],
    [ 4, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 4, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 3],
    [ 4, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 4, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 3],
    [ 4, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 4, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 3],
    [ 4, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 4, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 3],
    [ 4, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 4, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 3],
    [ 4, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 3],
    [ 4, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 3],
    [ 4, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 3],
    [ 4, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 3],
    [ 5, 1, 1, 1, 1, 1, 1, 9, 32, 30, 5, 1, 1, 1, 1, 1, 1, 1, 9, 32, 30, '', 1, 1, 1, 1, 1, 1, 1, 6],
    [ 4, 0, 0, 0, 0, 0, 0, 0, 0, 0, 4, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 3],
    [ 4, 0, 0, 0, 0, 0, 0, 0, 0, 0, 4, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 3],
    [ 4, 0, 0, 0, 0, 0, 0, 0, 0, 0, 4, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 3],
    [ 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 4, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 3],
    [ n, n, n, n, n, n, n, n, n, n, 4, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 3],
    [ n, n, n, n, n, n, n, n, n, n, 4, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 3],
    [ n, n, n, n, n, n, n, n, n, n, 2, 2, 2, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 2, 2, 2],
    [ n, n, n, n, n, n, n, n, n, n, n, n, n, 5, 1, 1, 1, 1, 9, 32, 30, '', 1, 1, 1, 1, 6, n, n, n],
    [ n, n, n, n, n, n, n, n, n, n, n, n, n, 4, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 3, n, n, n, n, n, n, n],
    [ n, n, n, n, n, n, n, n, n, n, n, n, n, 4, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 3, n, n, n, n, n, n, n],
    [ n, n, n, n, n, n, n, n, n, n, n, n, n, 4, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 3, n, n, n, n, n, n, n],
    [ n, n, n, n, n, n, n, n, n, n, n, n, n, 4, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 3, n, n, n, n, n, n, n],
    [ n, n, n, n, n, n, n, n, n, n, n, n, n, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, n, n, n, n, n, n, n],
  ];
}

  preencherElementosFixos() {
    // Canto Direito
    //
    this.camadaSoloMapa[11][3] = {
      tipo: 24, // Refinador
      scale: 1.5,
      interactable: "clay_refiner",
    };
    this.camadaSoloMapa[11][8] = {
      tipo: 19, // Moinho de Bolas
      scale: 2,
      interactable: "ball_mill",
    };
    this.camadaSoloMapa[2][15] = {
      tipo: 52, // prensa
      scale: 1.7,
      interactable: "clay_table",
    };
    this.camadaSoloMapa[10][15] = {
      tipo: 22, // Torno
      scale: 1.7,
      interactable: "pottery_wheel",
    };
    this.camadaSoloMapa[2][20] = {
      tipo: 18, // Forno
      scale: 1.5,
      interactable: "oven",
    };
    this.camadaSoloMapa[2][25] = {
      tipo: 21, // Estação de Resfriamento
      scale: 1.5,
      interactable: "cooling_station",
    };
    this.camadaSoloMapa[8][26] = {
      tipo: 2, // Bancada de pintura (usa a bancada genérica)
      scale: 2,
      interactable: "workbench",
    };
    this.camadaSoloMapa[20][8] = {
      tipo: 23, // Caixa de Entrega
      scale: 1,
      interactable: "delivery_point",
    };
    this.camadaSoloMapa[19][20] = {
      tipo: 1, //balcao
      scale: 2,
      interactable: "",
    };
    this.camadaSoloMapa[19][2] = {
      tipo: 60, //cpmputador
      scale: 1.3,
      interactable: "",
    };
    this.camadaSoloMapa[23][11] = {
      tipo: 73, //sofa
      scale: 1.5,
      interactable: "",
    };
    this.camadaSoloMapa[21][11] = {
      tipo: 73, //sofa
      scale: 1.5,
      interactable: "",
    };
    this.camadaSoloMapa[19][11] = {
      tipo: 73, //sofa
      scale: 1.5,
      interactable: "",
    };
    this.camadaSoloMapa[19][28] = {
      tipo: 74, //sofa
      scale: 1.5,
      interactable: "",
    };
    this.camadaSoloMapa[21][28] = {
      tipo: 74, //sofa
      scale: 1.5,
      interactable: "",
    };
    this.camadaSoloMapa[23][28] = {
      tipo: 74, //sofa
      scale: 1.5,
      interactable: "",
    };
  }

  getInteractableNear(playerRect) {
    const playerCenterX = playerRect.x + playerRect.width / 2;
    const playerCenterY = playerRect.y + playerRect.height / 2;

    const searchRadius = 1;
    const playerTileX = Math.floor(playerCenterX / this.tileSize);
    const playerTileY = Math.floor(playerCenterY / this.tileSize);

    // Mapeia as camadas de onde buscar elementos interagíveis
    const camadas = [this.decoracaoMapa, this.camadaSoloMapa];

    for (const mapa of camadas) {
      for (
        let y = playerTileY - searchRadius;
        y <= playerTileY + searchRadius;
        y++
      ) {
        for (
          let x = playerTileX - searchRadius;
          x <= playerTileX + searchRadius;
          x++
        ) {
          // Verifica os limites do mapa
          if (y >= 0 && y < mapa.length && x >= 0 && x < mapa[0].length) {
            const elemento = mapa[y][x];
            // Verifica se o elemento existe e se tem uma propriedade 'interactable'
            if (elemento && elemento.interactable) {
              const elementoWorldX = x * this.tileSize + this.tileSize / 2;
              const elementoWorldY = y * this.tileSize + this.tileSize / 2;
              const dist = Math.hypot(
                playerCenterX - elementoWorldX,
                playerCenterY - elementoWorldY
              );

              // Retorna a interação se estiver dentro do raio de alcance
              if (dist < this.tileSize * 1.5) {
                return elemento.interactable;
              }
            }
          }
        }
      }
    }

    return null;
  }

  _loadSprites(config) {
    const sprites = {};
    for (const [key, path] of Object.entries(config)) {
      const img = new Image();
      img.src = path;
      sprites[key] = img;
    }
    return sprites;
  }

desenharBase(cameraOffsetX, cameraOffsetY) {
    this.mapa.forEach((linha, y) => {
      linha.forEach((tile, x) => {
        const posX = x * this.tileSize + cameraOffsetX;
        const posY = y * this.tileSize + cameraOffsetY;

        // Se for nulo, não desenha nada
        if (tile === null) return;

        // SEMPRE desenha o chão (grama) primeiro, mesmo se tiver parede.
        // Isso garante que a base da parede alta tenha chão embaixo.
        this.ctx.drawImage(
          this.imagemGrama,
          posX,
          posY,
          this.tileSize,
          this.tileSize
        );
        
        // NOTA: Removemos a parte que desenhava 'this.wallSprites'.
        // Agora as paredes são desenhadas pelo 'desenharCamadaSolo'
      });
    });
  }

  desenharDecoracoesCamada(cameraOffsetX, cameraOffsetY) {
    this._desenharCamadaGenerica(
      this.decoracaoMapa,
      this.decoracoesSprites,
      this.decoracoesSpritesDimensoes,
      cameraOffsetX,
      cameraOffsetY
    );
  }

  _desenharCamadaGenerica(
    mapa,
    sprites,
    dimensoes,
    cameraOffsetX,
    cameraOffsetY
  ) {
    mapa.forEach((linha, y) => {
      linha.forEach((elemento, x) => {
        if (!elemento) return;
        const img = sprites[elemento.tipo];
        if (img?.complete && img.naturalWidth > 0) {
          const worldX = x * this.tileSize;
          const worldY = y * this.tileSize;
          const posX = worldX + cameraOffsetX;
          const posY = worldY + cameraOffsetY;

          const baseDim = dimensoes[elemento.tipo] || {
            baseWidth: this.tileSize,
            baseHeight: this.tileSize,
          };
          const scale = elemento.scale || 1;
          const w = baseDim.baseWidth * scale;
          const h = baseDim.baseHeight * scale;
          const drawX = posX + this.tileSize / 2 - w / 2;
          const drawY = posY + this.tileSize - h;
          this.ctx.drawImage(img, drawX, drawY, w, h);
        }
      });
    });
  }

  desenharCamadaSolo(cameraOffsetX, cameraOffsetY) {
    this._desenharCamadaGenerica(
      this.camadaSoloMapa,
      this.decoracoesSoloSprites,
      this.decoracoesSoloSpritesDimensoes,
      cameraOffsetX,
      cameraOffsetY
    );
  }

  // --- FUNÇÃO ATUALIZADA: Agora ela lida com múltiplos colisores por tile ---

  getColisores(tipo) {
    const configs = {
      decoracao: {
        mapa: this.decoracaoMapa,
        dimensoes: this.decoracoesSpritesDimensoes,
        colisores: this.colisoresDecoracaoPorTipoPx,
      },
      solo: {
        mapa: this.camadaSoloMapa,
        dimensoes: this.decoracoesSoloSpritesDimensoes,
        colisores: this.colisoresSoloPorTipoPx,
      },
    };
    const { mapa, dimensoes, colisores } = configs[tipo];
    return this._getColisoresGenerico(mapa, dimensoes, colisores);
  }

  _getColisoresGenerico(mapa, dimensoes, colisoresPorTipo) {
    const colisores = [];
    mapa.forEach((linha, y) => {
      linha.forEach((elemento, x) => {
        if (!elemento) return;
        const tipo = elemento.tipo;
        const scale = elemento.scale || 1;
        const baseDim = dimensoes[tipo] || {
          baseWidth: this.tileSize,
          baseHeight: this.tileSize,
        };
        const baseColisor = colisoresPorTipo[tipo];

        // Se o colisor for nulo (como na porta aberta), não adiciona nada
        if (!baseColisor) return;

        // Se não houver colisor definido, usa o tamanho total do sprite
        const colisorFinal = baseColisor || { offsetX: 0, offsetY: 0, width: baseDim.baseWidth, height: baseDim.baseHeight };

        const spriteDrawX =
          x * this.tileSize +
          this.tileSize / 2 -
          (baseDim.baseWidth * scale) / 2;
        const spriteDrawY =
          y * this.tileSize + this.tileSize - baseDim.baseHeight * scale;
        colisores.push({
          x: spriteDrawX + colisorFinal.offsetX * scale,
          y: spriteDrawY + colisorFinal.offsetY * scale,
          width: colisorFinal.width * scale,
          height: colisorFinal.height * scale,
        });
      });
    });
    return colisores;
  }

  desenharColisores(tipo, cameraOffsetX, cameraOffsetY, cor = "red") {
    // Adicionamos a opção 'paredes' para debug
    const colisores =
      tipo === "paredes" ? this.getWallColliders() : this.getColisores(tipo);

    this.ctx.save();
    this.ctx.strokeStyle = cor;
    this.ctx.lineWidth = 2;
    colisores.forEach((colisor) => {
      this.ctx.strokeRect(
        colisor.x + cameraOffsetX,
        colisor.y + cameraOffsetY,
        colisor.width,
        colisor.height
      );
    });
    this.ctx.restore();
  }
}
export default Background;
