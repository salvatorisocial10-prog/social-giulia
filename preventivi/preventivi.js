/* =========================================================
   Social.Giulia – Pagina Preventivi
   Il cliente compone la richiesta, il riepilogo si aggiorna
   in tempo reale e l'invio apre WhatsApp col messaggio pronto.
   ========================================================= */
(() => {
  'use strict';

  const WHATSAPP = '393520735011'; // numero in formato internazionale, solo cifre
  const EMAIL = 'salvatorisocial10@icloud.com';

  /* Pulisce il testo del preventivo prima di aprirlo su WhatsApp:
     toglie i caratteri non riconosciuti (il simbolo \uFFFD), le emoji e gli spazi in eccesso */
  function pulisciPreventivo(testo) {
    return testo
      .replace(/\uFFFD/g, '') // rimuove il carattere non riconosciuto
      .replace(/[\p{Extended_Pictographic}\uFE0F]/gu, '') // rimuove emoji
      .replace(/[ \t]{2,}/g, ' ') // compatta spazi doppi
      .replace(/^[ \t]+|[ \t]+$/gm, '') // toglie gli spazi rimasti a inizio e fine riga dove c'era un'emoji
      .trim();
  }

  const form = document.getElementById('quote-form');
  if (!form) return;

  const $ = (sel) => form.querySelector(sel);
  const checked = (name) => [...form.querySelectorAll(`input[name="${name}"]:checked`)].map((i) => i.value);
  const one = (name) => checked(name)[0] || '';
  const val = (id) => document.getElementById(id).value.trim();

  const detailsSito = document.getElementById('details-sito');
  const detailsSocial = document.getElementById('details-social');
  const bar = document.getElementById('summary-bar');
  const hint = document.getElementById('summary-hint');
  const success = document.getElementById('quote-success');

  /* ---------- Precompilazione da link (?servizio=siti | social) ---------- */
  const params = new URLSearchParams(location.search);
  const pre = { siti: 'sito', social: 'social' }[params.get('servizio')];
  if (pre) {
    const first = form.querySelector(`input[name="servizi"][data-area="${pre}"]`);
    if (first) first.checked = true;
  }

  /* ---------- Aggiornamento riepilogo ---------- */
  const required = ['tipo', 'servizi', 'tempi'];

  function update() {
    const servizi = form.querySelectorAll('input[name="servizi"]:checked');
    const areas = new Set([...servizi].map((s) => s.dataset.area));
    detailsSito.hidden = !areas.has('sito');
    detailsSocial.hidden = !areas.has('social');

    const sum = {
      tipo: one('tipo'),
      servizi: checked('servizi').join(', '),
      tempi: one('tempi'),
    };
    Object.entries(sum).forEach(([k, v]) => {
      document.querySelector(`[data-sum="${k}"]`).textContent = v || '—';
    });

    const steps = [...required.map((k) => !!sum[k]), !!val('q-nome'), $('#q-privacy').checked];
    const done = steps.filter(Boolean).length;
    bar.style.width = `${(done / steps.length) * 100}%`;
    hint.textContent = done === steps.length
      ? 'Tutto pronto! Invia la richiesta 👇'
      : `Passaggi completati: ${done} di ${steps.length}`;

    // togli l'errore appena il campo viene compilato
    required.forEach((k) => { if (sum[k]) setError(k, ''); });
    if ($('#q-privacy').checked) setError('privacy', '');
    if (val('q-nome')) setNameError(false);
  }

  function setError(key, msg) {
    const el = form.querySelector(`[data-error="${key}"]`);
    if (!el) return;
    el.textContent = msg;
    el.closest('.q-step').classList.toggle('invalid', !!msg);
  }

  function setNameError(on) {
    const input = $('#q-nome');
    const field = input.closest('.field');
    field.classList.toggle('invalid', on);
    input.setAttribute('aria-invalid', String(on));
    field.querySelector('.error-msg').textContent = on ? 'Inserisci il tuo nome.' : '';
  }

  form.addEventListener('change', update);
  form.addEventListener('input', update);
  update();

  /* ---------- Invio su WhatsApp ---------- */
  const errors = {
    tipo: 'Scegli un’opzione.',
    servizi: 'Scegli almeno un servizio.',
    tempi: 'Indica le tempistiche.',
  };

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    let firstBad = null;

    required.forEach((k) => {
      const ok = checked(k).length > 0;
      setError(k, ok ? '' : errors[k]);
      if (!ok && !firstBad) firstBad = form.querySelector(`input[name="${k}"]`);
    });
    if (!val('q-nome')) { setNameError(true); firstBad = firstBad || $('#q-nome'); }
    if (!$('#q-privacy').checked) {
      setError('privacy', 'È necessario accettare l’informativa privacy.');
      firstBad = firstBad || $('#q-privacy');
    }

    if (firstBad) {
      firstBad.closest('.q-step').scrollIntoView({ behavior: 'smooth', block: 'center' });
      firstBad.focus({ preventScroll: true });
      return;
    }

    const areas = new Set([...form.querySelectorAll('input[name="servizi"]:checked')].map((s) => s.dataset.area));
    const r = ['Ciao Giulia! Vorrei un preventivo 📋', ''];
    r.push(`Nome: ${val('q-nome')}${val('q-azienda') ? ` – ${val('q-azienda')}` : ''}${val('q-citta') ? ` (${val('q-citta')})` : ''}`);
    r.push(`Tipo: ${one('tipo')}`);
    r.push('', `🛠 Servizi: ${checked('servizi').join(', ')}`);

    if (areas.has('sito')) {
      if (one('pagine')) r.push(`• Sito: ${one('pagine')}`);
      if (checked('hai-gia').length) r.push(`• Mi serve: ${checked('hai-gia').join(', ')}`);
    }
    if (areas.has('social')) {
      if (checked('canali').length) r.push(`• Canali: ${checked('canali').join(', ')}`);
      if (one('frequenza')) r.push(`• ${one('frequenza')}`);
    }

    r.push('', `📅 Tempi: ${one('tempi')}`);
    if (val('q-sito')) r.push(`Sito o profilo: ${val('q-sito')}`);
    if (val('q-note')) r.push('', val('q-note'));

    const testo = pulisciPreventivo(r.join('\n'));
    if (e.submitter && e.submitter.dataset.canale === 'whatsapp') {
      window.open(`https://wa.me/${WHATSAPP}?text=${encodeURIComponent(testo)}`, '_blank', 'noopener');
    } else {
      const oggetto = `Richiesta preventivo – ${val('q-nome')}`;
      window.location.href = `mailto:${EMAIL}?subject=${encodeURIComponent(oggetto)}&body=${encodeURIComponent(testo)}`;
    }
    success.hidden = false;
  });
})();
