document.addEventListener('DOMContentLoaded', () => {
    // Referências aos elementos principais
    const gameContainer = document.getElementById('game-container');
    const mainMenu = document.getElementById('main-menu');
    const gameArea = document.getElementById('game-area');
    
    // Referências aos botões
    const startBtn = document.getElementById('start-btn');
    const controlsBtn = document.getElementById('controls-btn');
    const configBtn = document.getElementById('config-btn');
    const backBtns = document.querySelectorAll('.back-btn');

    
    // --- FUNÇÃO DE NAVEGAÇÃO ENTRE TELAS ---
    function navigateTo(targetScreenId) {
        const currentActive = document.querySelector('.game-screen.active');
        if (currentActive) {
            currentActive.classList.remove('active');
        }
        
        const targetScreen = document.getElementById(targetScreenId);
        if (targetScreen) {
            targetScreen.classList.add('active');
        }
    }

    // --- EVENTOS DOS BOTÕES DE NAVEGAÇÃO ---
    
    controlsBtn.addEventListener('click', () => {
        navigateTo('controls-screen');
    });

    configBtn.addEventListener('click', () => {
        navigateTo('config-screen');
    });

    backBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            navigateTo('main-menu');
        });
    });


    // --- LÓGICA DA TRANSIÇÃO AO CLICAR EM 'COMEÇAR' (Subida da Câmera) ---
    startBtn.addEventListener('click', () => {
        
        // 1. Inicia a animação de subida do container do jogo
        gameContainer.style.transform = 'translateY(-100vh)'; 

        // 2. Inicia o desaparecimento do menu principal
        mainMenu.classList.add('fade-out');
        
        // 3. Espera o tempo da transição (1.5s) para finalizar a troca de tela
        setTimeout(() => {
            
            document.querySelectorAll('.game-screen').forEach(screen => {
                screen.classList.remove('active', 'fade-out');
            });
            
            // Ativa a tela de jogo/cutscene
            gameArea.classList.add('active'); 
            
            console.log("Cutscene/Jogo Iniciado!");

        }, 1500); 
    });


    // --- LÓGICA DE MUDANÇA AUTOMÁTICA DE FUNDO (A cada 10 segundos) ---

    // Lista das classes de fundo que você criou no CSS
    const backgroundClasses = ['fundo-1', 'fundo-2', 'fundo-3']; 
    let currentBackgroundIndex = 0;
    const intervalTime = 10000;      // 10 segundos

    function changeBackground() {
        // Remove a classe de fundo atual
        document.body.classList.remove(backgroundClasses[currentBackgroundIndex]);

        // Avança para o próximo fundo (e volta para o 0 se chegar ao fim)
        currentBackgroundIndex = (currentBackgroundIndex + 1) % backgroundClasses.length;

        // Adiciona a nova classe de fundo. O CSS fará a transição suave.
        document.body.classList.add(backgroundClasses[currentBackgroundIndex]);
        
        console.log(`Fundo alterado para: ${backgroundClasses[currentBackgroundIndex]}`);
    }


    // --- INICIALIZAÇÃO ---
    // Coloca o primeiro fundo na tela
    document.body.classList.add(backgroundClasses[currentBackgroundIndex]);

    // Inicia o loop de mudança de fundo a cada 10 segundos
    setInterval(changeBackground, intervalTime);
    
    // Inicia o menu principal ao carregar a página
    navigateTo('main-menu');
});