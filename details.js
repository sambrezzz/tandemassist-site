const panel = document.getElementById('requisites');
const seller = document.getElementById('seller');
let request;
async function showSeller() {
  request?.abort();
  seller.textContent = '';
  if (!panel.open) return;
  const controller = request = new AbortController();
  const timer = setTimeout(() => controller.abort(), 12000);
  seller.textContent = 'Загружаем реквизиты…';
  try {
    const response = await fetch('https://tandem-seller-contacts.arvis--icensing.workers.dev/seller', {
      credentials: 'omit', cache: 'no-store', signal: controller.signal
    });
    if (!response.ok) throw Error();
    const text = await response.text();
    if (!text.trim()) throw Error();
    if (request === controller && panel.open) seller.textContent = text;
  } catch {
    if (request !== controller || !panel.open) return;
    seller.textContent = 'Не удалось загрузить реквизиты. ';
    const retry = document.createElement('button');
    retry.textContent = 'Повторить';
    retry.onclick = showSeller;
    seller.append(retry);
  } finally {
    clearTimeout(timer);
  }
}
panel.addEventListener('toggle', showSeller);
