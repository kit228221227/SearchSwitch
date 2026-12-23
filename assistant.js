'use strict';

// A separate, explicitly named audio conversation. Never pass the search field to the model.
const talkButton = $('assistantLink');
let conversation = null;

function endConversation() {
  const turn = conversation;
  conversation = null;
  if (turn) {
    clearTimeout(turn.timer);
    turn.stream?.getTracks().forEach(track=>track.stop());
    turn.model?.destroy();
    if (turn.speaking) speechSynthesis.cancel();
  }
  $('assistantReply').textContent = '';
  $('assistantBox').hidden = true;
}

function live(turn) {
  return conversation === turn && panel.open && !document.hidden;
}

function showTalkButton(turn, recording = false) {
  talkButton.textContent = recording ? t('Остановить') :
    t('Голосовой разговор') + ' · Gemini Nano (' + turn.voice.lang + ')';
  talkButton.dataset.recording = String(recording);
  talkButton.disabled = !!speech;
  $('dictate').disabled = recording || !Speech;
}

async function prepareAssistant() {
  endConversation();
  if (!globalThis.LanguageModel?.availability || !navigator.mediaDevices?.getUserMedia ||
      !globalThis.MediaRecorder || !globalThis.speechSynthesis || !globalThis.SpeechSynthesisUtterance) return;
  const turn = conversation = {};
  const voices = speechSynthesis.getVoices().filter(v => v.localService);
  // Chrome can populate its voice list after the first request.
  if (!voices.length) return;
  for (const lang of new Set([locale.split('-')[0],'en'])) {
    const voice = voices.find(v => v.lang === languages[locale][1] && v.lang.startsWith(lang)) ||
      voices.find(v => v.lang.split('-')[0] === lang);
    if (!voice) continue;
    const options = {
      expectedInputs:[{type:'text',languages:['en']},{type:'audio'}],
      expectedOutputs:[{type:'text',languages:[lang]}]
    };
    try {
      if (await LanguageModel.availability(options) !== 'available') continue;
      if (!live(turn)) return;
      Object.assign(turn,{voice,options,lang});
      showTalkButton(turn);
      $('assistantBox').hidden = false;
      return;
    } catch { /* Unsupported language or model. */ }
  }
}

async function answer(turn, clip) {
  if (!live(turn)) return;
  clearTimeout(turn.timer);
  turn.stream.getTracks().forEach(track=>track.stop());
  turn.stream = null;
  talkButton.disabled = true;
  talkButton.dataset.recording = 'false';
  talkButton.textContent = 'Gemini Nano…';
  try {
    const value = await clip.arrayBuffer();
    if (!live(turn)) return;
    const text = await turn.model.prompt([{role:'user',content:[
      {type:'text',value:'Answer the spoken question briefly in '+turn.lang+'. Use plain text.'},
      {type:'audio',value}
    ]}]);
    if (!live(turn)) return;
    $('assistantReply').textContent = text;
    const reply = new SpeechSynthesisUtterance(text);
    reply.voice = turn.voice;
    reply.lang = turn.voice.lang;
    turn.speaking = true;
    reply.onend = reply.onerror = () => { turn.speaking = false; };
    speechSynthesis.speak(reply);
  } catch {
    if (live(turn)) $('assistantReply').textContent = t('Не удалось получить ответ.');
  } finally {
    if (live(turn)) showTalkButton(turn);
  }
}

talkButton.addEventListener('click',async ()=>{
  const turn = conversation;
  if (!turn?.options || !live(turn) || speech) return;
  if (turn.stream) {
    if (turn.recorder.state === 'recording') turn.recorder.stop();
    return;
  }
  talkButton.disabled = $('dictate').disabled = true;
  if (turn.speaking) speechSynthesis.cancel();
  $('assistantReply').textContent = '';
  try {
    if (!turn.model) {
      const session = await LanguageModel.create(turn.options);
      if (!live(turn)) { session.destroy(); return; }
      turn.model = session;
    }
    const stream = await navigator.mediaDevices.getUserMedia({audio:true});
    if (!live(turn)) { stream.getTracks().forEach(track=>track.stop()); return; }
    turn.stream = stream;
    const recorder = turn.recorder = new MediaRecorder(stream);
    const chunks = [];
    recorder.ondataavailable = event => chunks.push(event.data);
    recorder.onstop = () => answer(turn,new Blob(chunks,{type:recorder.mimeType}));
    recorder.start();
    showTalkButton(turn,true);
    $('assistantReply').textContent = t('Идёт запись…');
    turn.timer = setTimeout(()=>{ if (recorder.state === 'recording') recorder.stop(); },30000);
  } catch (error) {
    turn.stream?.getTracks().forEach(track=>track.stop());
    turn.stream = null;
    if (live(turn)) {
      showTalkButton(turn);
      $('assistantReply').textContent = t(error.name === 'NotAllowedError' ? 'Нет доступа к микрофону.' : 'Не удалось получить ответ.');
    }
  }
});

globalThis.speechSynthesis?.addEventListener?.('voiceschanged',()=>{
  if (panel.open && conversation && !conversation.options) prepareAssistant();
});
panel.addEventListener('close',()=>{ if (!panel.open) endConversation(); });
panel.addEventListener('cancel',endConversation);
window.addEventListener('pagehide',endConversation);
document.addEventListener('visibilitychange',()=>{ if (document.hidden) endConversation(); });
