const pergunta = [
    "mãe",
    "arrotar", 
    "temperatura",
    "dorme",
    "evacuar"
];

const resposta = [
    "A pega é considerada correta quando o bebê abocanha não só o mamilo, mas também grande parte da aréola. O queixo encosta na mama, os lábios ficam virados para fora e a sucção é ritmada. A mãe não sente dor, e o bebê engole o leite sem fazer barulho de estalos.",
    "O arroto ajuda a liberar o ar que o bebê engole durante a mamada. Se esse ar ficar preso, pode causar desconforto, cólicas e até regurgitação. Por isso, colocar o bebê para arrotar evita incômodos e melhora a digestão.",
    "A água do banho deve ficar entre 36 graus e 37 graus celsius, que é a temperatura próxima à do corpo do bebê. Assim evita frio, queimaduras ou desconforto.",
    "Um recém-nascido costuma dormir entre 16 e 18 horas por dia, divididas em vários períodos curtos. O sono ainda não é organizado, então eles acordam com frequência para mamar.",
    "Sim! É totalmente normal. Bebês alimentados exclusivamente com leite materno podem evacuar após quase todas as mamadas, chegando a 6 ou mais vezes por dia. Isso acontece porque o leite materno é muito bem absorvido e estimula o intestino."
];

function falar(texto) {
    // Para a síntese anterior se estiver rodando
    window.speechSynthesis.cancel();
    
    // Aguarda um pouco antes de iniciar nova síntese
    setTimeout(() => {
        const discurso = new SpeechSynthesisUtterance(texto);
        discurso.lang = "pt-BR";
        discurso.rate = 0.9;
        discurso.pitch = 1;
        discurso.volume = 1;
        
        // Tenta usar uma voz feminina em português se disponível
        const vozes = window.speechSynthesis.getVoices();
        const vozPortugues = vozes.find(voz => 
            voz.lang.includes('pt') || voz.lang.includes('BR')
        );
        
        if (vozPortugues) {
            discurso.voice = vozPortugues;
        }
        
        // Eventos para debug
        discurso.onstart = () => console.log('Iniciando fala...');
        discurso.onend = () => console.log('Fala finalizada');
        discurso.onerror = (e) => console.error('Erro na síntese:', e);
        
        window.speechSynthesis.speak(discurso);
    }, 100);
    
    // Mostra a resposta na tela
    const responseArea = document.getElementById("respostaTexto");
    responseArea.innerHTML = `<div class="response-content">${texto}</div>`;
}

function ouvir() {
    // Verifica se o navegador suporta reconhecimento de voz
    if (!('webkitSpeechRecognition' in window) && !('SpeechRecognition' in window)) {
        alert('Seu navegador não suporta reconhecimento de voz. Use Chrome ou Edge.');
        return;
    }
    
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    const reconhecer = new SpeechRecognition();
    
    reconhecer.lang = "pt-BR";
    reconhecer.continuous = false;
    reconhecer.interimResults = false;
    reconhecer.maxAlternatives = 1;
    
    // Feedback visual
    const btn = document.getElementById('voiceBtn');
    const originalText = btn.innerHTML;
    btn.innerHTML = '<i class="fas fa-spinner fa-spin"></i><span>Ouvindo...</span>';
    btn.disabled = true;
    
    reconhecer.onstart = () => {
        console.log('Reconhecimento iniciado');
    };
    
    reconhecer.onresult = (event) => {
        const textoFalado = event.results[0][0].transcript.toLowerCase();
        console.log('Texto reconhecido:', textoFalado);
        
        let encontrou = false;
        for (let i = 0; i < pergunta.length; i++) {
            if (textoFalado.includes(pergunta[i])) {
                falar(resposta[i]);
                encontrou = true;
                break;
            }
        }
        
        if (!encontrou) {
            falar("Desculpe, não entendi sua pergunta. Tente perguntar sobre: amamentação, arroto, temperatura do banho, sono do bebê ou evacuação.");
        }
    };
    
    reconhecer.onerror = (event) => {
        console.error('Erro no reconhecimento:', event.error);
        let mensagem = "Erro no reconhecimento de voz. ";
        
        switch(event.error) {
            case 'no-speech':
                mensagem += "Nenhuma fala detectada. Tente novamente.";
                break;
            case 'audio-capture':
                mensagem += "Microfone não encontrado.";
                break;
            case 'not-allowed':
                mensagem += "Permissão para microfone negada.";
                break;
            default:
                mensagem += "Tente novamente.";
        }
        
        alert(mensagem);
    };
    
    reconhecer.onend = () => {
        btn.innerHTML = originalText;
        btn.disabled = false;
        console.log('Reconhecimento finalizado');
    };
    
    try {
        reconhecer.start();
    } catch (error) {
        console.error('Erro ao iniciar reconhecimento:', error);
        btn.innerHTML = originalText;
        btn.disabled = false;
        alert('Erro ao iniciar o reconhecimento de voz. Verifique as permissões do microfone.');
    }
}

// Carrega as vozes quando disponíveis
window.speechSynthesis.onvoiceschanged = () => {
    console.log('Vozes carregadas:', window.speechSynthesis.getVoices().length);
};