// gameRules.js
class GameRules {
  moverPlayer(player, acoes) {
    let newX = player.position.x;
    let newY = player.position.y;
    if (acoes.esquerda) newX -= player.velocidade;
    if (acoes.direita) newX += player.velocidade;
    if (acoes.cima) newY -= player.velocidade;
    if (acoes.baixo) newY += player.velocidade;
    return { x: newX, y: newY };
  }
  //
collisionBackground(entity, newX, newY) {
    const entityBox = {
      x: newX,
      y: newY +20,
      width: entity.width,
      height: entity.height,
    };

    // --- LÓGICA DE COLISÃO ATUALIZADA ---
    // 1. Pega as caixas de colisão personalizadas das paredes.
    

    // 3. Mantém a colisão com decorações e outros objetos.
    const decorRects = entity.background.getColisores("decoracao");
    const soloRects = entity.background.getColisores("solo");
    const allRects = [...decorRects, ...soloRects];

    for (const rect of allRects) {
      if (
        entityBox.x < rect.x + rect.width &&
        entityBox.x + entityBox.width > rect.x &&
        entityBox.y < rect.y + rect.height &&
        entityBox.y + entityBox.height > rect.y
      ) {
        return true;
      }
    }

    return false;
  }
  //
  checkCollision(a, b) {
    return (
      a.x < b.x + b.width &&
      a.x + a.width > b.x &&
      a.y < b.y + b.height &&
      a.y + a.height > b.y
    );
  }
}
export default GameRules;
