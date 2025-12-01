// src/index.js
import Player from "./classes/player.js";
import GameUI from "./classes/gameui.js";
import Background from "./classes/background.js";
import InputHandler from "./handlers/inputhandler.js";
import Camera from "./classes/camera.js";
import Mouse from "./handlers/mouse.js";
//
import GameTimer from "./utils/timer.js";
import GameRules from "./rules/gamerule.js";
//
import PotteryMinigame from "./minigame/potteryMinigame.js";
import ClayPrepMinigame from "./minigame/clayPrepMinigame.js";
import ClayRefinementMinigame from "./minigame/clayRefinementMinigame.js";
import BallMillMinigame from "./minigame/ballMillMinigame.js";
import OvenMinigame from "./minigame/ovenMinigame.js";
import CoolingMinigame from "./minigame/coolingMinigame.js";
import WorkbenchMinigame from "./minigame/workbenchMinigame.js";
//
import VaseDatabase from "./minigame/VaseDatabase.js";
//
import Minimap from "./utils/minimap.js";
import DialogueSystem from "./classes/DialogueSystem.js";
//
import CutsceneManager from "./utils/CutsceneManager.js";
import CutsceneData from "./utils/CutsceneData.js";
//
import VisualFX from "./utils/VisualFX.js";
//
import audioManager from "./utils/audio.js";
class Game {
  constructor(canvas) {
    this.canvas = canvas;
    canvas.width = innerWidth - 100;
    canvas.height = innerHeight - 100;
    this.ctx = canvas.getContext("2d");
    this.ctx.imageSmoothingEnabled = false;
    this.gameRunning = true;
    this.gamePaused = false;
    this.lastTime = 0;
    this.deliveryCount = 0;
    this.finalCutscene = null;

    //
    this.zoomLevel = 3;
    this.gameState = "CUTSCENE"; // Começa na cutscene
    //
    this.mousePosition = new Mouse();
    this.mousePosition.init(this.canvas);
    this.inputHandler = new InputHandler();
    //
    this.playerInventory = [];
    this.gameUI = new GameUI(
      this.canvas,
      this.ctx,
      this.playerInventory,
      this.mousePosition
    );
    this.lastCreatedVaseId = null;
    //
    this.decorationComplete = false;
    this.currentVase = null;
    this.currentProduction = null;
    //
    this.productionData = {
      clay: null,
      mill: null,
      prep: null,
      model: null,
      kiln: null,
      cooling: null,
      workbench: null,
    };

    // --- Instância dos Minigames ---
    this.clayRefinementMinigame = new ClayRefinementMinigame(
      this.canvas,
      this.ctx,
      this.mousePosition,
      this.onClayRefinementComplete.bind(this)
    );

    this.ballMillMinigame = new BallMillMinigame(
      this.canvas,
      this.ctx,
      this.mousePosition,
      this.onBallMillComplete.bind(this)
    );

    this.clayPrepMinigame = new ClayPrepMinigame(
      this.canvas,
      this.ctx,
      this.mousePosition,
      this.onClayPrepComplete.bind(this)
    );

    this.potteryMinigame = new PotteryMinigame(
      this.canvas,
      this.ctx,
      this.mousePosition,
      this.onPotteryComplete.bind(this)
    );

    this.ovenMinigame = new OvenMinigame(
      canvas,
      this.ctx,
      this.mousePosition,
      this.onOvenComplete.bind(this)
    );

    this.coolingMinigame = new CoolingMinigame(
      this.canvas,
      this.ctx,
      this.mousePosition,
      this.onCoolingComplete.bind(this)
    );

    this.workbenchMinigame = new WorkbenchMinigame(
      this.canvas,
      this.ctx,
      this.mousePosition,
      this.onWorkbenchComplete.bind(this)
    );
    //
    this.gameRules = new GameRules();
    this.background = new Background(this.canvas, this.ctx);
    //
    this.machineLocations = {};
    this.scanMachineLocations();
    //
    this.player = new Player(
      this,
      this.background,
      this.gameRules,
      this.canvas,
      this.restartGame.bind(this)
    );
    //
    this.camera = new Camera(this.canvas, this.player);
    //
    this.gameTimer = new GameTimer();
    this.player.gameTimer = this.gameTimer;
    //
    this.cutsceneManager = new CutsceneManager(
      this.canvas,
      this.ctx,
      this.onCutsceneEnd.bind(this)
    );
    //
    this.visualFX = new VisualFX(this.canvas, this.ctx);
    //
    this.audioManager = audioManager;
    // Background music control: try to play now, and also start on first user interaction
    this.bgMusicStarted = false;
    const startBgMusic = () => {
      if (this.bgMusicStarted) return;
      try {
        // Use the key defined in audioManager ('tilhaSonora') and set low master volume
        try {
          this.audioManager.setMasterVolume(0.05);
        } catch (e) {}
        this.audioManager.play("tilhaSonora", true);
        this.bgMusicStarted = true;
      } catch (e) {
        console.warn("Background music play failed:", e);
      }
    };

    // Try immediately (may be blocked by browser autoplay policies)
    startBgMusic();

    // Ensure music starts on first user interaction if autoplay was blocked
    const startHandler = () => {
      startBgMusic();
      document.removeEventListener("pointerdown", startHandler);
      document.removeEventListener("keydown", startHandler);
    };
    document.addEventListener("pointerdown", startHandler);
    document.addEventListener("keydown", startHandler);
    //
    this.fadeTransition = {
      isFading: true,
      alpha: 1.0,
      speed: 0.001,
    };
    //
    this.minimap = new Minimap(
      this.canvas,
      this.background,
      this.player,
      this.gameUI
    );
    //
    this.dialogueSystem = new DialogueSystem(this.canvas, this.ctx);
    //
    this.tutorialFlags = {
      intro: false,
      clay_refiner: false,
      ball_mill: false,
      clay_table: false,
      pottery_wheel: false,
      oven: false,
      cooling_station: false,
      workbench: false,
      delivery_point: false,
    };

    // --- Listeners de Mouse ---
    this.canvas.addEventListener("mousedown", (e) => {
      this.inputHandler.mouseClicked = true; // Marca que houve clique
      switch (this.gameState) {
        case "CLAY_PREP_MINIGAME":
          this.clayPrepMinigame.handleMouseDown(e);
          break;
        case "POTTERY_MINIGAME":
          this.potteryMinigame.handleMouseDown(e);
          break;
        case "OVEN_MINIGAME":
          this.ovenMinigame.handleMouseDown(e);
          break;
        case "WORKBENCH_MINIGAME":
          this.workbenchMinigame.handleMouseDown(e);
          break;
        case "CLAY_REFINEMENT_MINIGAME":
          this.clayRefinementMinigame.handleMouseDown(e);
          break;

        // ADICIONE ESTE BLOCO ABAIXO:
        case "BALL_MILL_MINIGAME":
          this.ballMillMinigame.handleMouseDown();
          break;

        // Dica: Se você adicionar o overlay no Cooling, precisará disto também:
        case "COOLING_MINIGAME":
          this.coolingMinigame.handleMouseDown();
          break;
      }
    });

    this.canvas.addEventListener("mouseup", (e) => {
      switch (this.gameState) {
        case "POTTERY_MINIGAME":
          this.potteryMinigame.handleMouseUp(e);
          break;
        case "OVEN_MINIGAME":
          this.ovenMinigame.handleMouseUp(e);
          break;
        case "WORKBENCH_MINIGAME":
          this.workbenchMinigame.handleMouseUp(e);
          break;
      }
      setTimeout(() => {
        this.inputHandler.mouseClicked = false;
      }, 100);
    });

    window.addEventListener("keydown", (e) => {
      if (this.gameState === "CUTSCENE") {
        if (e.key === "e" || e.key === "E") {
          this.cutsceneManager.nextScene();
        }
        return;
      }
      if (e.key === "Escape" && this.gameState !== "TOP_DOWN") {
        this.setGameState("TOP_DOWN");
        this.gamePaused = false;
        this.mousePosition.deactivateMenuCursor();
        console.log("Minigame cancelado via ESC.");
      }
    });
    const CLAY_ICONS = {
      REFINED: {
        pixelMask: [
          "0000000000",
          "0000000000",
          "0011001100", // Pedaços/Pedras
          "0111101110",
          "1111111111",
          "1111111111",
          "0111111110",
          "0011111100",
        ],
      },
      MILLED: {
        pixelMask: [
          "0000000000",
          "0000000000",
          "0000110000", // Monte de pó fino
          "0001111000",
          "0011111100",
          "0111111110",
          "1111111111",
          "1111111111",
        ],
      },
      PREPPED: {
        pixelMask: [
          "0000000000",
          "0011111100", // Bola compacta
          "0111111110",
          "1111111111",
          "1111111111",
          "1111111111",
          "0111111110",
          "0011111100",
        ],
      },
    };
  }

  // Função auxiliar de colisão mouse/retângulo
  isMouseOver(x, y, w, h) {
    const mx = this.mousePosition.x;
    const my = this.mousePosition.y;
    return mx >= x && mx <= x + w && my >= y && my <= y + h;
  }

  // Função para reiniciar o jogo sem recarregar a página (Pula intro)
  resetGameSession() {
    // 1. Resetar Variáveis de Progresso
    this.deliveryCount = 0;
    this.playerInventory = [];
    this.currentProduction = null;

    // 2. Limpar dados das máquinas
    this.productionData = {
      clay: null,
      mill: null,
      prep: null,
      model: null,
      kiln: null,
      cooling: null,
      workbench: null,
    };

    // 3. Resetar Tutoriais (Para o jogador ver as dicas de novo)
    // Se preferir que ele NÃO veja os tutoriais de novo, comente esta linha.
    Object.keys(this.tutorialFlags).forEach(
      (key) => (this.tutorialFlags[key] = false)
    );

    // 4. Reposicionar o Player (Spawn inicial)
    // Ajuste X e Y para onde você quer que ele nasça
    this.player.position = { x: 200, y: 200 };

    // 5. Resetar Câmera e Mouse
    this.camera.target = this.player;
    this.mousePosition.activateGameCursor();

    // 6. Resetar Estado do Jogo
    this.gameState = "TOP_DOWN"; // Pula a Cutscene inicial e vai direto pro jogo
    this.gamePaused = false;

    // 7. Atualizar a UI para a primeira missão
    this.gameUI.updateQuest(
      { id: "refiner_1", text: "Vá para a Máquina de Refino de Argila." },
      true
    );

    console.log("Sessão reiniciada com sucesso!");
  }

  startFinalCutscene() {
    console.log("Iniciando Cutscene Final...");
    this.gameState = "CUTSCENE";

    // Inicia o CutsceneManager passando as cenas finais e o callback de fim
    this.cutsceneManager.start(
      CutsceneData.finalScenes,
      this.onFinalCutsceneEnd.bind(this)
    );
  }

  onFinalCutsceneEnd() {
    console.log("Cutscene Final acabou. Iniciando rolagem de créditos.");

    this.gameState = "CREDITS_SCROLL"; // Novo estado
    this.gamePaused = true;
    this.mousePosition.activateMenuCursor();

    // Inicia o texto lá embaixo da tela
    this.creditsScrollY = this.canvas.height + 50;
  }

  updateAndDrawCredits(deltaTime) {
    // 1. Fundo Preto
    this.ctx.fillStyle = "black";
    this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);

    const cx = this.canvas.width / 2;
    const speed = 0.05; // Velocidade da subida (ajuste se quiser mais rápido)

    // Atualiza a posição (Sobe o texto)
    this.creditsScrollY -= speed * deltaTime;

    this.ctx.textAlign = "center";
    this.ctx.fillStyle = "white";
    this.ctx.font = "24px 'Press Start 2P', cursive"; // Fonte maior para destaque

    // Lista de Créditos
    const creditsList = [
      "CERÂMICA TERRA",
      "",
      "",
      "--- DESENVOLVIMENTO ---",
      "Gustavo",
      "",
      "--- ARTE & PIXEL ART ---",
      "Gustavo",
      "",
      "--- HISTÓRIA ---",
      "Gustavo",
      "",
      "--- AGRADECIMENTOS ---",
      "Lucia Ramos",
      "Família & Amigos",
      "",
      "",
      "Obrigado por Jogar!",
      "",
      "",
      "", // Espaços extras para dar tempo de ler o final
    ];

    let currentY = this.creditsScrollY;
    const lineHeight = 40;
    let lastLineY = 0;

    // Desenha cada linha
    creditsList.forEach((line) => {
      this.ctx.fillText(line, cx, currentY);
      lastLineY = currentY; // Guarda a posição da última linha
      currentY += lineHeight;
    });

    // Pular Créditos (Tecla E ou Clique)
    this.ctx.font = "14px Arial";
    this.ctx.fillStyle = "gray";
    this.ctx.fillText(
      "Pressione 'E' para pular",
      this.canvas.width - 100,
      this.canvas.height - 20
    );

    // Lógica de transição para o Menu
    // Se a última linha subiu muito (passou do meio da tela ou saiu da tela)
    // Vamos esperar a última linha chegar perto do topo (-100 é margem de segurança)
    if (lastLineY < -100) {
      // -100 dá um tempinho extra após o texto sumir
      console.log("Créditos finalizados. Redirecionando...");
      window.location.href = "index2.html";
    }
  }

  scanMachineLocations() {
    if (!this.background) return;

    // CORREÇÃO: Vamos varrer TODAS as camadas onde podem haver máquinas
    const camadas = [
      this.background.decoracaoMapa,
      this.background.camadaSoloMapa,
    ];

    const tileSize = this.background.tileSize || 32; // Seu background.js define como 32 no constructor

    camadas.forEach((map) => {
      if (!map) return;
      for (let y = 0; y < map.length; y++) {
        for (let x = 0; x < map[y].length; x++) {
          const item = map[y][x];
          // Verifica se tem item e se é interagível
          if (item && item.interactable) {
            this.machineLocations[item.interactable] = {
              x: x * tileSize + tileSize / 2,
              y: y * tileSize + tileSize / 2,
            };
            // Debug para confirmar que achou
            // console.log("Máquina encontrada:", item.interactable, x, y);
          }
        }
      }
    });
  }

  // --- NOVA FUNÇÃO: Mantém o ID da quest ao mostrar avisos ---
  triggerWarning(message) {
    const currentId = this.gameUI.currentQuest?.id;
    // Atualiza a quest preservando o ID para o minimapa não quebrar
    this.gameUI.updateQuest(
      {
        id: currentId,
        text: message,
      },
      false
    );
  }

  checkProximityTutorials() {
    if (this.gamePaused || this.dialogueSystem.isActive) return;

    const questToMachine = {
      refiner_1: "clay_refiner",
      ball_mill_1: "ball_mill",
      clay_prep_1: "clay_table",
      pottery_start: "pottery_wheel",
      oven_1: "oven",
      cooling_1: "cooling_station",
      workbench_1: "workbench",
      delivery_1: "delivery_point",
    };

    const currentQuestId = this.gameUI.currentQuest
      ? this.gameUI.currentQuest.id
      : null;
    const targetMachineId = questToMachine[currentQuestId];

    if (!targetMachineId || !this.machineLocations[targetMachineId]) return;
    if (this.tutorialFlags[targetMachineId]) return;

    const machinePos = this.machineLocations[targetMachineId];
    const dist = Math.hypot(
      this.player.position.x + this.player.width / 2 - machinePos.x,
      this.player.position.y + this.player.height / 2 - machinePos.y
    );

    const triggerRadius = 150;

    if (dist < triggerRadius) {
      console.log(`Tutorial ativado por proximidade: ${targetMachineId}`);
      this.dialogueSystem.start(targetMachineId);
      this.tutorialFlags[targetMachineId] = true;
      this.gamePaused = true;
      this.mousePosition.activateMenuCursor();
    }
  }

  // 1. ATUALIZAR CALLBACK DE REFINO
  onClayRefinementComplete(data) {
    if (this.gameState !== "CLAY_REFINEMENT_MINIGAME") return;
    this.setGameState("TOP_DOWN");
    this.gamePaused = false;

    try {
      audioManager.play(data.success === false ? "fail" : "success");
    } catch (e) {
      console.warn("Audio play falhou:", e);
    }

    if (data.success) {
      this.currentProduction = {
        clay: data.result,
        mill: null, // Resetar etapas futuras
        prep: null,
        model: null,
        kiln: null,
        cool: null,
        paint: null,
      };

      // ATUALIZAÇÃO DO INVENTÁRIO VISUAL
      this.playerInventory.length = 0; // Limpa slot
      this.playerInventory.push({
        name: "Argila Refinada",
        type: "raw_material",
        imageKey: "refined", // Referência para argila1.png
        quality: data.result.quality,
      });

      console.log(`Argila refinada. Qualidade: ${data.result.quality}`);
      this.gameUI.updateQuest(
        {
          id: "ball_mill_1",
          text: "Argila refinada. Vá para o Moinho de Bolas.",
        },
        true
      );
    } else {
      this.handleMinigameFailure("Refinamento falhou. Tente novamente.");
    }
  }

  // 2. ATUALIZAR CALLBACK DO MOINHO
  onBallMillComplete(data) {
    if (this.gameState !== "BALL_MILL_MINIGAME") return;
    this.setGameState("TOP_DOWN");
    this.gamePaused = false;

    try {
      audioManager.play(data.success === false ? "fail" : "success");
    } catch (e) {
      console.warn("Audio play falhou:", e);
    }

    if (data.success && this.currentProduction) {
      this.currentProduction.mill = data.result;
      this.productionData.mill = data.result;

      // ATUALIZAÇÃO DO INVENTÁRIO VISUAL
      this.playerInventory.length = 0;
      this.playerInventory.push({
        name: "Pó de Argila",
        type: "raw_material",
        imageKey: "milled", // Referência para argila3.png
        quality: data.result.quality,
      });

      console.log(`Argila moída. Qualidade: ${data.result.quality}`);
      this.gameUI.updateQuest(
        {
          id: "clay_prep_1",
          text: "Argila moída. Vá para a Amassadeira (Mesa).",
        },
        true
      );
    } else {
      this.handleMinigameFailure("Moagem falhou. Excesso de RPM.");
    }
  }

  // 3. ATUALIZAR CALLBACK DE PREPARAÇÃO
  onClayPrepComplete(data) {
    if (this.gameState !== "CLAY_PREP_MINIGAME") return;
    this.setGameState("TOP_DOWN");
    this.gamePaused = false;

    try {
      audioManager.play(data.success === false ? "fail" : "success");
    } catch (e) {
      console.warn("Audio play falhou:", e);
    }

    if (data.success && this.currentProduction) {
      this.currentProduction.prep = data.result;
      this.productionData.prep = data.result;

      // ATUALIZAÇÃO DO INVENTÁRIO VISUAL
      this.playerInventory.length = 0;
      this.playerInventory.push({
        name: "Barro Preparado",
        type: "raw_material",
        imageKey: "prepped", // Referência para argila4.png
        quality: data.result.quality,
      });

      console.log(`Barro preparado. Qualidade: ${data.result.quality}`);
      this.gameUI.updateQuest(
        {
          id: "pottery_start",
          text: "Barro pronto! Vá para o Torno de Oleiro.",
        },
        true
      );
    } else {
      this.handleMinigameFailure("Preparação falhou.");
    }
  }

  onPotteryComplete(data) {
    if (this.gameState !== "POTTERY_MINIGAME") return;
    this.setGameState("TOP_DOWN");
    this.gamePaused = false;
    this.mousePosition.deactivateMenuCursor();

    try {
      audioManager.play(data.success === false ? "fail" : "success");
    } catch (e) {
      console.warn("Audio play falhou:", e);
    }

    const resultData = data.details || data.result;

    if (data.success && this.currentProduction) {
      // --- CORREÇÃO AQUI ---
      // Remova ou comente esta linha:
      // this.currentProduction.prep = null;
      // ---------------------

      this.currentProduction.model = resultData;
      // Garante que o productionData global também guarde o histórico
      this.productionData.model = resultData;

      // (Opcional) Se quiser garantir que os dados anteriores persistam no productionData:
      this.productionData.clay = this.currentProduction.clay;
      this.productionData.mill = this.currentProduction.mill;
      this.productionData.prep = this.currentProduction.prep;

      this.playerInventory.push({
        recipeId: data.taskId,
        name: data.taskName,
        type: "vaso-moldado",
        quality: resultData.quality,
        score: resultData.score,
        pixelMask: VaseDatabase[data.taskId]?.pixelMask,
      });

      this.gameUI.updateQuest(
        { id: "oven_1", text: "Vaso moldado! Leve-o para o Forno de Queima." },
        true
      );
    } else {
      this.handleMinigameFailure("Modelagem falhou.");
    }
  }

  onOvenComplete(data) {
    if (this.gameState !== "OVEN_MINIGAME") return;
    this.setGameState("TOP_DOWN");
    this.gamePaused = false;
    this.mousePosition.deactivateMenuCursor();

    try {
      audioManager.play(data.success === false ? "fail" : "success");
    } catch (e) {
      console.warn("Audio play falhou:", e);
    }

    if (data.success && this.currentProduction) {
      const itemMoldado = this.playerInventory.pop();
      if (!itemMoldado) return;

      this.currentProduction.kiln = data.result;
      this.productionData.kiln = data.result;

      this.playerInventory.push({
        ...itemMoldado,
        type: "vaso-queimado",
        kilnQuality: data.result.quality,
      });

      this.gameUI.updateQuest(
        {
          id: "cooling_1",
          text: "Vaso queimado! Leve-o para a Estação de Resfriamento.",
        },
        true
      );
    } else {
      this.playerInventory.pop();
      this.handleMinigameFailure("O vaso quebrou no forno!");
    }
  }

  onCoolingComplete(data) {
    if (this.gameState !== "COOLING_MINIGAME") return;
    this.setGameState("TOP_DOWN");
    this.gamePaused = false;
    this.mousePosition.deactivateMenuCursor();

    try {
      audioManager.play(data.success === false ? "fail" : "success");
    } catch (e) {
      console.warn("Audio play falhou:", e);
    }

    if (data.success && this.currentProduction) {
      const itemQueimado = this.playerInventory.pop();
      if (!itemQueimado) return;

      this.currentProduction.cool = data.result;
      this.productionData.cool = data.result;

      this.playerInventory.push({
        ...itemQueimado,
        type: "vaso-resfriado",
        coolQuality: data.result.quality,
      });

      this.gameUI.updateQuest(
        {
          id: "workbench_1",
          text: "Vaso resfriado! Vá para a Bancada de Pintura.",
        },
        true
      );
    } else {
      this.playerInventory.pop();
      this.handleMinigameFailure("Choque térmico! O vaso rachou.");
    }
  }

  onWorkbenchComplete(data) {
    const result = data.result;
    this.setGameState("TOP_DOWN");
    this.gamePaused = false;

    try {
      audioManager.play(data.success === false ? "fail" : "success");
    } catch (e) {
      console.warn("Audio play falhou:", e);
    }

    if (this.currentProduction) {
      this.currentProduction.paint = result;
      this.productionData.paint = result;
      this.productionData.workbench = result;
    }

    const itemResfriado = this.playerInventory.pop();
    if (itemResfriado) {
      this.playerInventory.push({
        ...itemResfriado,
        type: "vaso-pintado",
        paintQuality: result.quality,
      });
    }

    this.gameUI.updateQuest(
      {
        id: "delivery_1",
        text: "Peça finalizada! Leve-a para o Ponto de Entrega.",
      },
      true
    );
  }

  handleMinigameFailure(message) {
    console.log(message);

    // UX MELHORADA: Não apague o currentProduction.
    // Apenas force o jogador a tentar a mesma máquina novamente.

    // Opcional: Adicionar uma penalidade visual ou sonora, mas manter o progresso.
    this.triggerWarning(message + " Tente novamente esta etapa.");

    // Reabre o tutorial da máquina específica se necessário
    const currentQuestId = this.gameUI.currentQuest?.id;
    if (currentQuestId) {
      const machineId = this.minimap.questToMachine[currentQuestId];
      if (machineId) this.tutorialFlags[machineId] = false;
    }
  }

  // --- START MINIGAMES ---
  startClayPrepMinigame() {
    this.gameState = "CLAY_PREP_MINIGAME";
    this.clayPrepMinigame.start();
    this.mousePosition.activateMenuCursor();
    console.log("Minigame de Preparação de Argila iniciado.");
  }

  startClayRefinementMinigame() {
    this.gameState = "CLAY_REFINEMENT_MINIGAME";
    this.clayRefinementMinigame.start();
    this.mousePosition.activateMenuCursor();
    console.log("Minigame de Refinamento de Argila iniciado.");
  }

  startBallMillMinigame() {
    this.gameState = "BALL_MILL_MINIGAME";
    this.ballMillMinigame.start();
    this.mousePosition.activateMenuCursor();
    console.log("Minigame de Moinho de Bolas iniciado.");
  }

  startPotteryMinigame(vaseData) {
    this.gameState = "POTTERY_MINIGAME";
    this.mousePosition.activateMenuCursor();
    console.log(
      "Minigame de Tornear/Moldar iniciado:",
      vaseData ? vaseData.name : "livre"
    );
    this.potteryMinigame.start(vaseData);
  }

  startOvenMinigame() {
    this.gameState = "OVEN_MINIGAME";
    this.ovenMinigame.start();
    this.mousePosition.activateMenuCursor();
    console.log("Minigame do Forno iniciado.");
  }

  startCoolingMinigame() {
    this.gameState = "COOLING_MINIGAME";
    this.coolingMinigame.start();
    this.mousePosition.activateMenuCursor();
    console.log("Minigame de Resfriamento iniciado.");
  }

  startWorkbenchMinigame() {
    if (this.playerInventory.length === 0) {
      this.triggerWarning("Inventário vazio. Vá ao torno primeiro.");
      return;
    }

    const itemParaPintar =
      this.playerInventory[this.playerInventory.length - 1];

    if (!itemParaPintar.recipeId) {
      this.triggerWarning("Item inválido para pintar.");
      return;
    }

    const vaseId = itemParaPintar.recipeId;
    const vaseData = VaseDatabase[vaseId];

    if (!vaseData || !vaseData.pixelMask) {
      this.triggerWarning(`Erro: Vaso ${vaseId} não encontrado.`);
      return;
    }

    this.setGameState("WORKBENCH_MINIGAME");
    this.gamePaused = true;
    this.mousePosition.activateMenuCursor();
    this.workbenchMinigame.start(vaseId);
  }

  setGameState(newState, task = null) {
    this.gameState = newState;
    if (newState === "POTTERY_MINIGAME") {
      this.mousePosition.activateMenuCursor();
      this.potteryMinigame.start(task);
    } else {
      this.mousePosition.activateGameCursor();
    }
  }

  // --- UPDATE TOP DOWN ---
  updateTopDown(deltaTime, acoes) {
    const cappedDeltaTime = Math.min(deltaTime, 100);
    this.checkProximityTutorials();

    if (this.gamePaused) return;

    this.camera.update();
    this.player.mover(acoes.mover);
    this.background.updatePortas(this.player);
    this.player.sprite?.update(cappedDeltaTime);

    const interactableId = this.background.getInteractableNear(
      this.player.getBounds()
    );

    if (!acoes.interagir) return;

    // 1. MÁQUINA DE REFINO
    if (interactableId === "clay_refiner") {
      if (this.currentProduction === null) {
        if (!this.tutorialFlags.clay_refiner) {
          this.dialogueSystem.start("clay_refiner");
          this.tutorialFlags.clay_refiner = true;
          this.gamePaused = true;
          return;
        }
      }
      if (this.currentProduction === null) {
        this.startClayRefinementMinigame();
      } else {
        this.triggerWarning("Argila já refinada. Vá para o Moinho de Bolas.");
      }
      return;
    }

    // 2. MOINHO DE BOLAS
    if (interactableId === "ball_mill") {
      if (
        this.currentProduction === null ||
        this.currentProduction.clay === null
      ) {
        this.triggerWarning("Você precisa refinar a argila primeiro!");
        return;
      }
      if (this.currentProduction.mill === null) {
        this.startBallMillMinigame();
      } else {
        this.triggerWarning("Argila moída. Vá para a mesa de amassar.");
      }
      return;
    }

    // 3. MESA DE AMASSAR
    if (interactableId === "clay_table") {
      if (
        this.currentProduction === null ||
        this.currentProduction.mill === null
      ) {
        this.triggerWarning("Você precisa refinar e moer a argila primeiro!");
        return;
      }
      if (this.currentProduction.prep === null) {
        this.startClayPrepMinigame();
      } else {
        this.triggerWarning("Barro pronto! Vá para o torno.");
      }
      return;
    }

    // 4. TORNO
    if (interactableId === "pottery_wheel") {
      if (
        this.currentProduction === null ||
        this.currentProduction.prep === null
      ) {
        this.triggerWarning("Refine, moa e amasse a argila antes!");
        return;
      }
      if (this.currentProduction.model !== null) {
        this.triggerWarning(
          "Você já tem uma peça em produção! Termine-a primeiro."
        );
        return;
      }

      const recipeIds = Object.keys(VaseDatabase);
      if (recipeIds.length === 0) return;

      const randomRecipeId =
        recipeIds[Math.floor(Math.random() * recipeIds.length)];
      let recipe;
      try {
        recipe = JSON.parse(JSON.stringify(VaseDatabase[randomRecipeId]));
      } catch (e) {
        console.error("Falha ao clonar receita.", e);
        return;
      }

      if (!recipe || !recipe.pixelMask) return;

      this.startPotteryMinigame(recipe);

      return;
    }

    // 5. FORNO
    if (interactableId === "oven") {
      if (
        this.currentProduction === null ||
        this.currentProduction.model === null
      ) {
        this.triggerWarning("Você precisa moldar um vaso no torno primeiro!");
        return;
      }
      if (this.currentProduction.kiln === null) {
        this.gamePaused = true;
        this.startOvenMinigame();
      } else {
        this.triggerWarning("Vaso já queimado. Vá resfriar!");
      }
      return;
    }

    // 6. RESFRIAMENTO
    if (interactableId === "cooling_station") {
      if (
        this.currentProduction === null ||
        this.currentProduction.kiln === null
      ) {
        this.triggerWarning("Você precisa queimar um vaso no forno primeiro!");
        return;
      }
      if (this.currentProduction.cool === null) {
        this.gamePaused = true;
        this.startCoolingMinigame();
      } else {
        this.triggerWarning("Vaso já resfriado. Vá decorar!");
      }
      return;
    }

    // 7. BANCADA DE TRABALHO
    if (interactableId === "workbench") {
      if (
        this.currentProduction === null ||
        this.currentProduction.cool === null
      ) {
        this.triggerWarning("O vaso precisa ser resfriado antes de decorar!");
        return;
      }
      if (this.currentProduction.paint === null) {
        this.gamePaused = true;
        this.startWorkbenchMinigame();
      } else {
        this.triggerWarning("Vaso já decorado. Vá embalar! (Próxima máquina)");
      }
      return;
    }

    // 8. PONTO DE ENTREGA
    if (interactableId === "delivery_point") {
      if (
        this.currentProduction === null ||
        this.currentProduction.paint === null
      ) {
        this.triggerWarning(
          "Você precisa finalizar a pintura de um vaso primeiro!"
        );
        return;
      }

      this.gamePaused = true;
      this.deliveryCount++;

      // --- ALTERAÇÃO AQUI ---
      // Em vez de .pop(), usamos length = 0 para garantir que o inventário
      // fique visualmente vazio e pronto para o próximo ciclo.
      this.playerInventory.length = 0;
      // ----------------------

      this.gameUI.showSummary(this.currentProduction, this.deliveryCount);

      // Reseta os dados globais de produção
      this.productionData = {
        clay: null,
        mill: null,
        prep: null,
        model: null,
        kiln: null,
        cooling: null,
        workbench: null,
      };

      this.setGameState("SUMMARY_SCREEN");
    }
  }

  // src/index.js

  // No arquivo: src/index.js

  drawQuestArrow(offX, offY) {
    // 1. Verificações de segurança
    if (
      !this.gameUI ||
      !this.gameUI.currentQuest ||
      this.gameUI.currentQuest.completed
    )
      return;
    if (!this.player || !this.minimap) return;

    // 2. Identificar o alvo
    const questId = this.gameUI.currentQuest.id;

    // Usa o mapeamento que já existe dentro do minimap
    const machineId = this.minimap.questToMachine[questId];
    if (!machineId) return;

    const targetPos = this.machineLocations[machineId];
    if (!targetPos) return;

    // 3. Cálculos matemáticos (Centro do Player vs Centro do Alvo)
    const playerCenterX = this.player.position.x + this.player.width / 2;
    const playerCenterY = this.player.position.y + this.player.height / 2;

    const dx = targetPos.x - playerCenterX;
    const dy = targetPos.y - playerCenterY;

    // Distância total
    const dist = Math.hypot(dx, dy);

    // CONFIGURAÇÃO: Distância mínima para a seta aparecer (reduzi para 50 para testar mais fácil)
    if (dist > 50) {
      const angle = Math.atan2(dy, dx);

      // Animação de "flutuar" (vai e volta)
      const floatOffset = Math.sin(Date.now() / 150) * 8;
      const arrowDist = 80 + floatOffset; // Distância da seta em relação ao player

      // Posição no MUNDO onde a seta deve ficar
      const arrowWorldX = playerCenterX + Math.cos(angle) * arrowDist;
      const arrowWorldY = playerCenterY + Math.sin(angle) * arrowDist;

      this.ctx.save();

      // Translação: Posição no Mundo + Offset da Câmera
      // Como estamos desenhando dentro do contexto com Zoom, isso posiciona a seta corretamente
      this.ctx.translate(arrowWorldX + offX, arrowWorldY + offY);

      this.ctx.rotate(angle);

      // --- Desenho da Seta ---
      this.ctx.fillStyle = "#AAEC33"; // Verde Neon
      this.ctx.shadowColor = "rgba(0,0,0,0.8)";
      this.ctx.shadowBlur = 10;

      this.ctx.beginPath();
      this.ctx.moveTo(15, 0); // Ponta
      this.ctx.lineTo(-15, 12); // Base Esq
      this.ctx.lineTo(-8, 0); // Centro recuado
      this.ctx.lineTo(-15, -12); // Base Dir
      this.ctx.closePath();
      this.ctx.fill();

      // Borda Branca
      this.ctx.strokeStyle = "#ffffff";
      this.ctx.lineWidth = 2;
      this.ctx.stroke();

      this.ctx.restore();
    }
  }

  drawTopDown() {
    const offX = this.camera.getOffsetX();
    const offY = this.camera.getOffsetY();

    this.ctx.save();

    // --- Aplica o Zoom e a Câmera (Global Scale) ---
    this.ctx.translate(this.canvas.width / 2, this.canvas.height / 2);
    this.ctx.scale(this.zoomLevel, this.zoomLevel);
    this.ctx.translate(-this.canvas.width / 2, -this.canvas.height / 2);

    // 1. Desenha o fundo (Grama)
    this.background.desenharBase(offX, offY);

    // 1.5 Desenha as Portas (Elas ficam em cima da grama, mas "atrás" do resto)
    this.background.desenharPortas(this.ctx, offX, offY);

    // 2. Desenha o mundo (Paredes, Decorações e Player com ordem Y)
    // Este método agora pula o desenho das portas, evitando duplicidade.
    this.background.desenharMundoComYOrder(this.ctx, offX, offY, this.player);

    // 3. --- CHAMA A SETA PASSANDO OS OFFSETS ---
    this.drawQuestArrow(offX, offY);
    // ------------------------------------------

    // Debugs (se houver)
    // this.background.desenharColisores('decoracao', offX, offY);
    // this.background.desenharColisores('solo', offX, offY);

    this.ctx.restore(); // Restaura o zoom/translate para a UI não ficar gigante

    // ... restante do código (VisualFX, UI, etc) desenhado SEM zoom
    if (this.visualFX) {
      this.visualFX.draw(this.gameState);
    }

    // UI e Minimapa desenhados por cima de tudo
    this.gameUI.draw(this.currentProduction);
    if (this.minimap) {
      this.minimap.draw();
    }
  }

  drawInteractionPrompt() {
    const interactableId = this.background.getInteractableNear(
      this.player.getBounds()
    );
    if (!interactableId) return;

    const messages = {
      clay_refiner: "Refinar Argila",
      ball_mill: "Moer Argila",
      clay_table: "Amassar Barro",
      pottery_wheel: "Torno de Oleiro",
      oven: "Forno de Queima",
      cooling_station: "Resfriamento",
      workbench: "Bancada de Pintura",
      delivery_point: "Entregar Pedido",
    };

    const message = messages[interactableId] || "Interagir";

    const x = this.canvas.width / 2;
    const y = this.canvas.height - 120;

    this.ctx.save();
    const textWidth = this.ctx.measureText(message).width + 60;
    this.ctx.fillStyle = "rgba(53, 80, 112, 0.9)";
    this.ctx.beginPath();
    this.ctx.roundRect(x - textWidth / 2, y - 20, textWidth, 40, 10);
    this.ctx.fill();
    this.ctx.strokeStyle = "#e2cab2";
    this.ctx.lineWidth = 2;
    this.ctx.stroke();

    this.ctx.font = "bold 18px Montserrat, Arial";
    this.ctx.fillStyle = "white";
    this.ctx.textAlign = "center";
    this.ctx.textBaseline = "middle";

    this.ctx.fillStyle = "#AAEC33";
    this.ctx.fillText("[E]", x - textWidth / 2 + 25, y);

    this.ctx.fillStyle = "white";
    this.ctx.fillText(message, x + 15, y);

    this.ctx.restore();
  }

  restartGame() {
    this.mousePosition.activateMenuCursor();
    location.reload();
  }

  update(timestamp) {
    if (!this.gameRunning) return;

    const deltaTime = timestamp - (this.lastTime || timestamp);
    this.lastTime = timestamp;

    this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);

    if (this.fadeTransition.isFading && this.gameState === "TOP_DOWN") {
      this.fadeTransition.alpha -= deltaTime * this.fadeTransition.speed;
      if (this.fadeTransition.alpha <= 0) {
        this.fadeTransition.alpha = 0;
        this.fadeTransition.isFading = false;
        this.gamePaused = true;
        this.dialogueSystem.start("intro");
      }
    }

    this.inputHandler.update();
    const acoes = this.inputHandler.getAcoes();

    if (acoes.debug_skip) {
      this.handleDebugSkip();
    }

    if (this.dialogueSystem.isActive) {
      this.drawTopDown();
      this.dialogueSystem.draw();

      if (acoes.interagir) {
        this.dialogueSystem.next();
        if (!this.dialogueSystem.isActive) {
          this.gamePaused = false;
          this.mousePosition.activateGameCursor();
          acoes.interagir = false;
        }
      }

      if (this.gameState === "CUTSCENE") {
        this.cutsceneManager.update(deltaTime);
        this.cutsceneManager.draw();
        if (acoes.interagir) {
          this.cutsceneManager.nextScene();
        }
        requestAnimationFrame(this.update.bind(this));
        return;
      }

      requestAnimationFrame(this.update.bind(this));
      return;
    }

    switch (this.gameState) {
      case "TOP_DOWN":
        this.updateTopDown(deltaTime, acoes);
        this.drawTopDown();
        if (this.gameState === "TOP_DOWN" && !this.gamePaused) {
          this.drawInteractionPrompt();
        }
        if (this.fadeTransition.isFading) {
          this.ctx.save();
          this.ctx.globalAlpha = this.fadeTransition.alpha;
          this.ctx.fillStyle = "black";
          this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
          this.ctx.restore();
        }
        break;
      case "CUTSCENE":
        this.cutsceneManager.update(deltaTime);
        this.cutsceneManager.draw();
        break;
      case "CLAY_REFINEMENT_MINIGAME":
        this.clayRefinementMinigame.update(deltaTime, acoes);
        this.clayRefinementMinigame.draw();
        break;
      case "BALL_MILL_MINIGAME":
        this.ballMillMinigame.update(deltaTime, acoes);
        this.ballMillMinigame.draw();
        break;
      case "OVEN_MINIGAME":
        this.ovenMinigame.update(deltaTime, acoes);
        this.ovenMinigame.draw();
        break;
      case "CLAY_PREP_MINIGAME":
        this.clayPrepMinigame.update(deltaTime, acoes);
        this.clayPrepMinigame.draw();
        break;
      case "POTTERY_MINIGAME":
        this.potteryMinigame.update(deltaTime, acoes);
        this.potteryMinigame.draw();
        break;
      case "COOLING_MINIGAME":
        this.coolingMinigame.update(deltaTime, acoes);
        this.coolingMinigame.draw();
        break;
      case "WORKBENCH_MINIGAME":
        this.workbenchMinigame.update(deltaTime, acoes);
        this.workbenchMinigame.draw();
        break;
      case "SUMMARY_SCREEN":
        this.gameUI.draw();
        if (acoes.interagir) {
          this.gameUI.hideSummary();

          // --- LÓGICA DO FINAL DO JOGO ---
          if (this.deliveryCount >= 3) {
            // Se completou 3 vasos, vai para a Cutscene Final
            this.startFinalCutscene();
          } else {
            // Se não, continua o jogo normal
            this.setGameState("TOP_DOWN");
            this.gamePaused = false;

            this.currentProduction = null;

            this.gameUI.updateQuest(
              {
                id: "refiner_1",
                text: "Vá para a Máquina de Refino de Argila.",
              },
              true
            );
          }
        }
        break;
      case "CREDITS_SCROLL":
        this.updateAndDrawCredits(deltaTime);

        // Permite pular os créditos com 'E' ou Clique, redirecionando imediatamente
        if (acoes.interagir || this.inputHandler.mouseClicked) {
          console.log("Créditos pulados. Redirecionando...");
          window.location.href = "final.html";
          // Limpa os inputs para evitar loops
          this.inputHandler.mouseClicked = false;
          acoes.interagir = false;
        }
        break;

        // O estado GAME_OVER_MENU foi removido, pois não é mais necessário.
        // A lógica agora está dentro de CREDITS_SCROLL.
        break;
    }
    if (this.gameState !== "CUTSCENE") {
      this.mousePosition.draw(this.ctx);
    }
    requestAnimationFrame(this.update.bind(this));
  }

  start() {
    this.cutsceneManager.start();
    requestAnimationFrame(this.update.bind(this));
  }

  onCutsceneEnd() {
    console.log("Cutscene terminada. Iniciando jogo.");
    this.gameState = "TOP_DOWN";
    this.fadeTransition.isFading = true;
    this.fadeTransition.alpha = 1.0;
    this.camera.target = this.player;
    this.camera.update();
  }

  handleDebugSkip() {
    console.log(`--- CHEAT: PULA MINIGAME (${this.gameState}) ---`);
    const mockResult = { quality: "Alta", score: 1 };

    try {
      switch (this.gameState) {
        case "CLAY_REFINEMENT_MINIGAME":
          this.onClayRefinementComplete({ success: true, result: mockResult });
          break;
        case "BALL_MILL_MINIGAME":
          this.onBallMillComplete({ success: true, result: mockResult });
          break;
        case "CLAY_PREP_MINIGAME":
          this.onClayPrepComplete({ success: true, result: mockResult });
          break;
        case "POTTERY_MINIGAME":
          if (this.potteryMinigame && this.potteryMinigame.task) {
            this.onPotteryComplete({
              success: true,
              taskId: this.potteryMinigame.task.id,
              taskName: this.potteryMinigame.task.name,
              details: mockResult,
            });
          } else {
            this.setGameState("TOP_DOWN");
            this.gamePaused = false;
          }
          break;
        case "OVEN_MINIGAME":
          this.onOvenComplete({ success: true, result: mockResult });
          break;
        case "COOLING_MINIGAME":
          this.onCoolingComplete({ success: true, result: mockResult });
          break;
        case "WORKBENCH_MINIGAME":
          if (this.workbenchMinigame && this.workbenchMinigame.vase) {
            this.onWorkbenchComplete({ success: true, result: mockResult });
          } else {
            this.setGameState("TOP_DOWN");
            this.gamePaused = false;
          }
          break;
      }
    } catch (error) {
      console.error("Erro ao pular minigame:", error);
      this.setGameState("TOP_DOWN");
      this.gamePaused = false;
    }
  }
}

document.addEventListener("DOMContentLoaded", () => {
  const canvas = document.querySelector("canvas");
  const game = new Game(canvas);
  game.start();
});
