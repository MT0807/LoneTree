(() => {
  const synth = window.speechSynthesis;
  const hint = document.querySelector('#voice-hint');
  const status = document.querySelector('#status');
  function tessa() {
    return synth.getVoices()
      .filter(v => /^en(?:[-_]|$)/i.test(v.lang) && /\bTessa\b/i.test(v.name))
      .sort((a,b) => Number(/premium|enhanced/i.test(b.name)) - Number(/premium|enhanced/i.test(a.name)))[0];
  }
  function refresh() {
    const voice = synth && tessa();
    hint.textContent = voice ? '例句统一由 Tessa 朗读。'
      : '尚未检测到 Tessa，请确认设备已安装并加载此英文音色；不会切换为其他声音。';
  }
  window.speakEnglish = text => {
    if (!synth) { status.textContent = '此浏览器暂不支持语音朗读。'; return; }
    // Resolve on every tap, including after asynchronously loaded voices change.
    const voice = tessa();
    refresh();
    if (!voice) {
      status.textContent = 'Tessa 尚不可用，请加载该音色后重试。';
      return;
    }
    synth.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.voice = voice;
    utterance.lang = voice.lang;
    utterance.rate = 1;
    utterance.pitch = 1;
    utterance.onstart = () => { status.textContent = ''; };
    utterance.onerror = e => {
      if (!['canceled', 'interrupted'].includes(e.error))
        status.textContent = 'Tessa 暂时无法播放，请稍后重试。';
    };
    synth.speak(utterance);
  };
  if (synth) synth.addEventListener('voiceschanged', refresh);
  refresh();
})();
