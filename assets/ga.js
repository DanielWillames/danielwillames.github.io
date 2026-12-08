/* Google Analytics 4 da Willames Store: visitas e 3 eventos (whatsapp_click, diagnostico_click e, na página do diagnóstico, diagnostico_enviado) */
window.dataLayer = window.dataLayer || [];
function gtag(){ dataLayer.push(arguments); }
gtag('js', new Date());
gtag('config', 'G-49KBZMWDTR');
document.addEventListener('click', function (e) {
  var a = e.target.closest && e.target.closest('a[href]');
  if (!a) return;
  var h = a.getAttribute('href') || '';
  var onde = { pagina: location.pathname, link_texto: (a.textContent || a.getAttribute('aria-label') || '').trim().slice(0, 60) };
  if (h.indexOf('wa.me/') > -1 || h.indexOf('api.whatsapp.com') > -1) gtag('event', 'whatsapp_click', onde);
  else if (h.indexOf('diagnostico.html') > -1 && location.pathname.indexOf('diagnostico') === -1) gtag('event', 'diagnostico_click', onde);
}, true);
