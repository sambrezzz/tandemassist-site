const seller = document.getElementById('seller');
seller.textContent = 'Загружаем реквизиты…';
fetch('https://tandem-seller-contacts.arvis--icensing.workers.dev/seller', {
  credentials: 'omit', cache: 'no-store', signal: AbortSignal.timeout(12000)
}).then(response => {
  if (!response.ok) throw Error();
  return response.text();
}).then(text => {
  seller.textContent = text;
}).catch(() => {
  seller.textContent = 'Не удалось загрузить реквизиты. ';
  const retry = document.createElement('a');
  retry.href = 'details.html';
  retry.textContent = 'Повторить';
  seller.append(retry);
});
