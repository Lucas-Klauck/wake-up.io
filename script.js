// CONTROLE DO ESTADO DA APLICAÇÃO
class EspacoDescanso {
    constructor() {
        this.estado = 'inicial';
        this.tocando = false;
        this.audioAtual = 0;
        this.audioPlayer = null;
        this.volumeInicial = 0.3;
        this.modoLoopEspecifico = false; // controle de loop específico
        this.intervaloFrases = null; // controle de frases aleatórias
        
        this.playlist = [
            'audio/1.mp4',
            'audio/2.mp4',
            'audio/3.mp4',
            'audio/4.mp4',
            'audio/5.mp4',
            'audio/6.mp4'
        ];
        
        this.frasesCarinhosas = [
            "Estou aqui com você.",
            "Você é meu lugar seguro.",
            "Descansa, eu cuido de você.",
            "Você é muito amada.",
            "Meu abraço sempre te encontra.",
            "Respire, estou contigo.",
            "Você é minha paz.",
            "Fique, eu não vou embora.",
            "Sua calma me acalma.",
            "Você é meu porto seguro."
        ];
        
        this.init();
    }

    init() {
        // Criar elemento de áudio no constructor
        this.audioPlayer = new Audio();
        this.audioPlayer.preload = 'auto';
        this.audioPlayer.loop = false;
        this.audioPlayer.volume = 0;
        
        // Referências dos elementos
        this.telaInicial = document.getElementById('telaInicial');
        this.botaoTocar = document.getElementById('botaoTocar');
        this.overlayDescanso = document.getElementById('overlayDescanso');
        
        // Event listener para transição entre áudios
        this.audioPlayer.addEventListener('ended', () => this.proximoAudio());
        
        // Event listeners do botão
        this.botaoTocar.addEventListener('click', () => this.toggleTocar());
        this.botaoTocar.addEventListener('touchstart', (e) => {
            e.preventDefault();
            this.toggleTocar();
        });
        
        // Event listeners do seletor de áudios
        this.configurarSidebarAudios();
        
        // Referências do container de frases
        this.frasesContainer = document.getElementById('frasesContainer');
    }

    toggleTocar() {
        if (this.tocando) {
            this.parar();
        } else {
            this.tocar();
        }
    }

    async tocar() {
        this.tocando = true;
        this.estado = 'descansando';
        this.modoLoopEspecifico = false; // Resetar modo loop específico
        
        // Esconder tela inicial com fade-out
        this.telaInicial.classList.add('escondida');
        
        // Remover tela inicial após a transição
        setTimeout(() => {
            this.telaInicial.classList.add('removida');
        }, 2000);
        
        // Remover seleção ativa dos itens de áudio
        this.audioItems.forEach(item => item.classList.remove('ativo'));
        
        // Ativar modo descanso visual
        document.body.classList.add('descansando');
        this.overlayDescanso.classList.add('ativo');
        this.botaoTocar.classList.add('tocando');
        this.botaoTocar.textContent = 'Pausar';
        
        // Iniciar frases aleatórias
        this.iniciarFrasesAleatorias();
        
        // Carregar e tocar primeiro áudio diretamente (requisito mobile)
        await this.carregarETocarAudio(0);
    }

    async parar() {
        this.tocando = false;
        this.estado = 'inicial';
        
        // Fade out do áudio atual
        await this.fadeOutAudio();
        
        // Pausar áudio
        this.audioPlayer.pause();
        this.audioPlayer.currentTime = 0;
        
        // Parar frases aleatórias
        this.pararFrasesAleatorias();
        
        // Remover modo descanso visual
        document.body.classList.remove('descansando');
        this.overlayDescanso.classList.remove('ativo');
        this.botaoTocar.classList.remove('tocando');
        this.botaoTocar.textContent = 'Tocar';
        
        // Mostrar tela inicial novamente
        this.telaInicial.classList.remove('escondida');
        this.telaInicial.classList.remove('removida');
        
        // Resetar índice
        this.audioAtual = 0;
    }

    async carregarETocarAudio(index) {
        if (!this.playlist[index]) return;
        
        // Carregar novo áudio
        this.audioPlayer.src = this.playlist[index];
        this.audioPlayer.currentTime = 0;
        this.audioPlayer.volume = 0;
        
        try {
            // Reproduzir diretamente no evento do usuário (requisito mobile)
            await this.audioPlayer.play();
            
            // Fade in suave
            await this.fadeInAudio();
        } catch (error) {
            console.log('Erro ao reproduzir áudio:', error);
            // Tentar próximo áudio se houver erro
            this.proximoAudio();
        }
    }

    async fadeInAudio() {
        const duracaoFade = 2000; // 2 segundos
        const incremento = this.volumeInicial / (duracaoFade / 50);
        
        return new Promise((resolve) => {
            const fadeInterval = setInterval(() => {
                if (this.audioPlayer.volume < this.volumeInicial) {
                    this.audioPlayer.volume = Math.min(this.audioPlayer.volume + incremento, this.volumeInicial);
                } else {
                    clearInterval(fadeInterval);
                    resolve();
                }
            }, 50);
        });
    }

    async fadeOutAudio() {
        const duracaoFade = 1500; // 1.5 segundos
        const volumeAtual = this.audioPlayer.volume;
        const decremento = volumeAtual / (duracaoFade / 50);
        
        return new Promise((resolve) => {
            const fadeInterval = setInterval(() => {
                if (this.audioPlayer.volume > 0) {
                    this.audioPlayer.volume = Math.max(this.audioPlayer.volume - decremento, 0);
                } else {
                    clearInterval(fadeInterval);
                    this.audioPlayer.pause();
                    resolve();
                }
            }, 50);
        });
    }

    async proximoAudio() {
        if (!this.tocando) return;
        
        // Se estiver em modo loop específico, repetir o mesmo áudio
        if (this.modoLoopEspecifico) {
            this.audioPlayer.currentTime = 0;
            await this.audioPlayer.play();
            return;
        }
        
        // Fade out do áudio atual
        await this.fadeOutAudio();
        
        // Calcular próximo índice (loop infinito)
        const proximoIndex = (this.audioAtual + 1) % this.playlist.length;
        this.audioAtual = proximoIndex;
        
        // Pequena pausa suave entre áudios
        setTimeout(() => {
            if (this.tocando) {
                this.carregarETocarAudio(proximoIndex);
            }
        }, 500);
    }

    // NOVO: Configurar sidebar de áudios
    configurarSidebarAudios() {
        this.sidebarAudios = document.getElementById('sidebarAudios');
        this.audioItems = document.querySelectorAll('.audio-item');
        
        this.audioItems.forEach((item, index) => {
            item.addEventListener('click', () => this.selecionarAudio(index));
            item.addEventListener('touchstart', (e) => {
                e.preventDefault();
                this.selecionarAudio(index);
            });
        });
    }

    // NOVO: Selecionar áudio específico
    async selecionarAudio(index) {
        // Remover classe ativo de todos
        this.audioItems.forEach(item => item.classList.remove('ativo'));
        
        // Adicionar classe ativo ao selecionado
        this.audioItems[index].classList.add('ativo');
        
        // Se já estiver tocando o mesmo áudio, não fazer nada
        if (this.tocando && this.audioAtual === index && this.modoLoopEspecifico) {
            return;
        }
        
        // Parar áudio atual se estiver tocando
        if (this.tocando) {
            await this.fadeOutAudio();
            this.audioPlayer.pause();
        }
        
        // Configurar modo loop específico
        this.modoLoopEspecifico = true;
        this.audioAtual = index;
        
        // Ativar modo descanso visual se não estiver ativo
        if (!this.tocando) {
            this.tocando = true;
            this.estado = 'descansando';
            document.body.classList.add('descansando');
            this.overlayDescanso.classList.add('ativo');
            this.botaoTocar.classList.add('tocando');
            this.botaoTocar.textContent = 'Pausar';
            
            // Iniciar frases aleatórias
            this.iniciarFrasesAleatorias();
        }
        
        // Carregar e tocar o áudio específico
        await this.carregarETocarAudio(index);
    }

    // NOVO: Sistema de frases aleatórias
    iniciarFrasesAleatorias() {
        // Limpar intervalo existente
        if (this.intervaloFrases) {
            clearInterval(this.intervaloFrases);
        }
        
        // Mostrar primeira frase imediatamente
        this.mostrarFraseAleatoria();
        
        // Configurar intervalo para novas frases (6-10 segundos)
        this.intervaloFrases = setInterval(() => {
            this.mostrarFraseAleatoria();
        }, this.getRandomInterval());
    }

    pararFrasesAleatorias() {
        if (this.intervaloFrases) {
            clearInterval(this.intervaloFrases);
            this.intervaloFrases = null;
        }
        
        // Esconder frase atual
        const fraseAtual = this.frasesContainer.querySelector('.frase-aleatoria');
        if (fraseAtual) {
            fraseAtual.classList.remove('visivel');
            setTimeout(() => {
                fraseAtual.remove();
            }, 3000);
        }
    }

    mostrarFraseAleatoria() {
        // Remover frase anterior se existir
        const fraseAnterior = this.frasesContainer.querySelector('.frase-aleatoria');
        if (fraseAnterior) {
            fraseAnterior.classList.remove('visivel');
            setTimeout(() => {
                fraseAnterior.remove();
            }, 2000);
        }
        
        // Selecionar frase aleatória
        const fraseIndex = Math.floor(Math.random() * this.frasesCarinhosas.length);
        const frase = this.frasesCarinhosas[fraseIndex];
        
        // Criar elemento da frase
        const fraseElement = document.createElement('div');
        fraseElement.className = 'frase-aleatoria';
        fraseElement.textContent = frase;
        
        // Adicionar ao container
        this.frasesContainer.appendChild(fraseElement);
        
        // Mostrar com fade in após pequeno delay
        setTimeout(() => {
            fraseElement.classList.add('visivel');
        }, 100);
        
        // Esconder após tempo
        setTimeout(() => {
            fraseElement.classList.remove('visivel');
            setTimeout(() => {
                if (fraseElement.parentNode) {
                    fraseElement.remove();
                }
            }, 3000);
        }, 8000);
    }

    getRandomInterval() {
        // Retornar intervalo entre 6 e 10 segundos
        return 6000 + Math.random() * 4000;
    }
}

// INICIALIZAÇÃO
document.addEventListener('DOMContentLoaded', () => {
    new EspacoDescanso();
});

// PREVENIR ZOOM E COMPORTAMENTOS PADRÃO EM MOBILE
document.addEventListener('touchstart', function(event) {
    if (event.touches.length > 1) {
        event.preventDefault();
    }
});

let lastTouchEnd = 0;
document.addEventListener('touchend', function(event) {
    const now = Date.now();
    if (now - lastTouchEnd <= 300) {
        event.preventDefault();
    }
    lastTouchEnd = now;
});

// PREVENIR MENU DE CONTEXTO EM MOBILE
document.addEventListener('contextmenu', function(e) {
    e.preventDefault();
    return false;
});

// PREVENIR SELEÇÃO DE TEXTO
document.addEventListener('selectstart', function(e) {
    e.preventDefault();
    return false;
});
