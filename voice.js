'use strict';

const Speech = globalThis.SpeechRecognition || globalThis.webkitSpeechRecognition;
const panel = $('voiceDialog');
let speech = null;
function indicateVoice(message = '') {
  $('dictate').textContent = t(speech ? 'Остановить' : 'Начать диктовку');
  $('dictate').disabled = !Speech;
  $('dictate').dataset.recording = String(!!speech);
  $('assistantLink').disabled = !!speech;
  $('voiceStatus').textContent = t(message);
}

function cancelSpeech() {
  const activeSession = speech;
  speech = null;
  activeSession?.abort();
}

$('voice').addEventListener('click', () => {
  closeMenu();
  prepareAssistant();
  indicateVoice(Speech ? '' : 'Диктовка недоступна. Введи текст вручную.');
  panel.showModal();
});
$('voiceClose').addEventListener('click', () => panel.close());
panel.addEventListener('close',()=>{ if (!panel.open) cancelSpeech(); });
panel.addEventListener('cancel',cancelSpeech);
window.addEventListener('pagehide',cancelSpeech);
document.addEventListener('visibilitychange',()=>{
  if (document.hidden && panel.open) { cancelSpeech(); panel.close(); }
});

$('dictate').addEventListener('click',()=>{
  if (speech) {
    $('dictate').disabled = true;
    speech.stop();
    return;
  }
  if (!Speech) return;
  if (conversation?.speaking) speechSynthesis.cancel();
  if (navigator.onLine === false) return indicateVoice('Нет связи со службой распознавания.');
  try {
    const session = speech = new Speech();
    session.lang = languages[locale][1];
    session.continuous = false;
    session.interimResults = false;
    session.onstart = () => {
      if (speech === session) indicateVoice('Идёт запись…');
    };
    session.onresult = event => {
      if (speech !== session || !panel.open) return;
      const text = event.results[0][0].transcript.trim();
      if (!text) return;
      const input = $('query');
      input.value = [input.value.trim(),text].filter(Boolean).join(' ');
      cancelSpeech();
      panel.close();
      input.focus();
    };
    session.onerror = event => {
      if (speech !== session) return;
      speech = null;
      const error = event.error;
      indicateVoice(['not-allowed','audio-capture','service-not-allowed'].includes(error)
        ? 'Нет доступа к микрофону.' : error === 'network' ? 'Нет связи со службой распознавания.'
        : error === 'no-speech' ? 'Речь не распознана. Попробуй ещё раз.'
        : 'Диктовка недоступна. Введи текст вручную.');
    };
    session.onend = () => {
      if (speech !== session) return;
      speech = null;
      indicateVoice('Речь не распознана. Попробуй ещё раз.');
    };
    session.start();
    indicateVoice();
  } catch {
    cancelSpeech();
    indicateVoice('Диктовка недоступна. Введи текст вручную.');
  }
});
