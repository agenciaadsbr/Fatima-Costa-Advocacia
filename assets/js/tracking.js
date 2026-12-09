/* Rastreamento — Meta Pixel e Google Ads.
 * Só carrega o que estiver configurado em LP_CONFIG.tracking.
 * Uso: LPTrack.lead({ event_id }) no envio do formulário.
 */
(function () {
  var cfg = (window.LP_CONFIG && window.LP_CONFIG.tracking) || {};

  function loadScript(src) {
    var s = document.createElement('script');
    s.async = true; s.src = src;
    document.head.appendChild(s);
  }

  // Meta Pixel
  if (cfg.metaPixelId) {
    !function (f, b, e, v, n, t, s) {
      if (f.fbq) return; n = f.fbq = function () { n.callMethod ? n.callMethod.apply(n, arguments) : n.queue.push(arguments); };
      if (!f._fbq) f._fbq = n; n.push = n; n.loaded = !0; n.version = '2.0'; n.queue = [];
    }(window, document);
    loadScript('https://connect.facebook.net/en_US/fbevents.js');
    window.fbq('init', cfg.metaPixelId);
    window.fbq('track', 'PageView');
  }

  // Google Ads (gtag.js)
  if (cfg.googleAdsId) {
    loadScript('https://www.googletagmanager.com/gtag/js?id=' + encodeURIComponent(cfg.googleAdsId));
    window.dataLayer = window.dataLayer || [];
    window.gtag = function () { window.dataLayer.push(arguments); };
    window.gtag('js', new Date());
    window.gtag('config', cfg.googleAdsId);
  }

  window.LPTrack = {
    // Conversão principal: lead enviado pelo formulário
    lead: function (data) {
      data = data || {};
      try {
        if (window.fbq) window.fbq('track', 'Lead', { content_name: 'BPC/LOAS idoso' }, { eventID: data.event_id });
        if (window.gtag && cfg.googleAdsLeadLabel) {
          window.gtag('event', 'conversion', { send_to: cfg.googleAdsId + '/' + cfg.googleAdsLeadLabel, transaction_id: data.event_id });
        }
        (window.dataLayer = window.dataLayer || []).push({ event: 'lead_form_submit', event_id: data.event_id });
      } catch (e) { /* rastreamento nunca pode travar o formulário */ }
    },
    // Abertura do WhatsApp na rota /redirect
    contact: function (data) {
      data = data || {};
      try {
        if (window.fbq) window.fbq('track', 'Contact', {}, { eventID: data.event_id ? data.event_id + '-wa' : undefined });
        (window.dataLayer = window.dataLayer || []).push({ event: 'whatsapp_open', event_id: data.event_id });
      } catch (e) {}
    }
  };
})();
