// src/utils/audioManager.js
export default class AudioManager {
  constructor() {
    this.sounds = {};
    this.masterVolume = 0.5;
    this.muted = false;
    this.init();
  }

  init() {
    // LISTA DE SONS - Adicione seus arquivos aqui
    const soundList = {
      // UI / Geral
      "click": "src/assets/aud/click.mp3",
      "success": "src/assets/aud/success.mp3",
      "fail": "src/assets/aud/fail.mp3",
      "tilhaSonora": "src/assets/aud/som.mp3",
      "openDoor": "src/assets/aud/opendoor.mp3",
      "passo": "src/assets/aud/passos2.mp3"
    };

    // Carregar sons
    for (const [key, path] of Object.entries(soundList)) {
      this.sounds[key] = new Audio(path);
      this.sounds[key].volume = this.masterVolume; // Volume padrão (0.0 a 1.0)
    }
  }

  play(key, loop = false) {
    const sound = this.sounds[key];
    if (sound) {
      sound.loop = loop;
      sound.currentTime = 0; // Reinicia o som se já estiver tocando (bom para cliques rápidos)
      // Se estiver mutado, apenas garanta que não toque
      if (this.muted) return;
      sound.play().catch(e => console.warn("Interação necessária para áudio:", e));
    } else {
      console.warn(`Som não encontrado: ${key}`);
    }
  }

  stop(key) {
    const sound = this.sounds[key];
    if (sound) {
      sound.pause();
      sound.currentTime = 0;
    }
  }

  // Para parar todos os sons (útil ao mudar de estado/minigame)
  stopAll() {
    Object.values(this.sounds).forEach(sound => {
      sound.pause();
      sound.currentTime = 0;
    });
  }

  setMasterVolume(vol) {
    const v = Math.max(0, Math.min(1, Number(vol)));
    this.masterVolume = v;
    Object.values(this.sounds).forEach(sound => {
      try { sound.volume = v; } catch (e) { /* ignore */ }
    });
  }

  toggleMute() {
    this.muted = !this.muted;
    if (this.muted) {
      Object.values(this.sounds).forEach(s => { try { s.volume = 0; } catch(e){} });
    } else {
      Object.values(this.sounds).forEach(s => { try { s.volume = this.masterVolume; } catch(e){} });
    }
  }

  isMuted() {
    return this.muted;
  }
}