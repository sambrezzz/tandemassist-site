// Only the Moscow calendar day stays in this browser. No visitor ID is sent.
(async () => {
  if (navigator.doNotTrack === '1' || navigator.globalPrivacyControl) return;
  const key = 'tandem.visitDay';
  const day = String(Math.floor((Date.now() + 10800000) / 86400000));
  const previous = localStorage.getItem(key);
  if (previous === day) return;
  localStorage.setItem(key, day);
  try {
    const type = previous ? 'return' : 'new';
    const response = await fetch('https://jarvis-licensing.arvis--icensing.workers.dev/visit/' + type, {
      method:'POST', credentials:'omit', referrerPolicy:'no-referrer', keepalive:true
    });
    if (!response.ok) throw Error();
  } catch {
    if (previous) localStorage.setItem(key,previous);
    else localStorage.removeItem(key);
  }
})().catch(()=>{}); // Storage can be disabled.
