
const CutsceneData = {
  scenes: [
    {
      image: "src/assets/img/cutscenes/int_cena1.png", // Imagem do primeiro painel
      text: "Em um futuro não tão distante, a arte manual se tornou rara...",
      delay: 500, // Tempo de espera antes de exibir o texto
      duration: 3000 // Quanto tempo este painel fica em tela (ou até o clique)
    },
    {
      image: "src/assets/img/cutscenes/int_cena2.png",
      text: "Mas Lucia Ramos, uma mestre ceramista, sonhava em preservar a paixão...",
      delay: 500,
      duration: 3000
    },
    {
      image: "src/assets/img/cutscenes/int_cena3.png",
      text: "Ela criou o Ateliê-Escola Virtual, um lugar seguro para treinar novos artistas.",
      delay: 500,
      duration: 3000
    },
    {
      image: "src/assets/img/cutscenes/int_cena4.png",
      text: "Agora, você é o próximo aprendiz. Bem-vindo ao desafio do barro e fogo!",
      delay: 500,
      duration: 3000
    }
    // Adicione mais cenas aqui conforme a história se desenvolve
  ],
  finalScenes: [
    {
      image: "src/assets/img/cutscenes/end_cena1.png", // Crie/Coloque a imagem correta
      text: "Você dominou o fogo e a terra com paciência e segurança. Não é mais um aprendiz, mas um guardião da nossa arte.",
      delay: 500,
      duration: 4000
    },
    {
      image: "src/assets/img/cutscenes/end_cena2.png",
      text: "O que suas mãos aprenderam aqui, o mundo lá fora precisa. A simulação acabou; a verdadeira criação começa agora.",
      delay: 500,
      duration: 4000
    },
    {
      image: "src/assets/img/cutscenes/end_cena3.png",
      text: "Em cada lar que sua arte toca, a tradição renasce. Você trouxe o calor humano de volta para um mundo frio.",
      delay: 500,
      duration: 5000
    },
    {
      image: "src/assets/img/cutscenes/end_cena4.png",
      text: "O forno nunca esfria de verdade. Bem-vindo à família da Cerâmica Terra. Agora, é a sua vez de ensinar.",
      delay: 500,
      duration: 5000
    }
  ]
};

export default CutsceneData;