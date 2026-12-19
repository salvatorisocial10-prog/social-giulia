/* =========================================================
   Social.Giulia – Ponte Creativo · Interazioni
   ========================================================= */
(() => {
  'use strict';

  // Le animazioni "reveal" si attivano solo se il JS è caricato:
  // senza JS il contenuto resta sempre visibile.
  document.documentElement.classList.add('js');

  /* ---------- Anno nel footer ---------- */
  const year = document.getElementById('year');
  if (year) year.textContent = new Date().getFullYear();

  /* ---------- Header: ombra allo scroll ---------- */
  const header = document.querySelector('.site-header');
  const onScroll = () => header.classList.toggle('scrolled', window.scrollY > 10);
  onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });

  /* ---------- Icone WhatsApp/Email: nascoste mentre si scorre (solo telefono, via CSS) ---------- */
  const floatContact = document.querySelector('.float-contact');
  if (floatContact) {
    let idle;
    window.addEventListener('scroll', () => {
      floatContact.classList.add('is-scrolling');
      clearTimeout(idle);
      idle = setTimeout(() => floatContact.classList.remove('is-scrolling'), 900);
    }, { passive: true });
  }

  /* ---------- Menu mobile ---------- */
  const toggle = document.getElementById('nav-toggle');
  const nav = document.getElementById('main-nav');

  const setMenu = (open) => {
    nav.classList.toggle('open', open);
    toggle.setAttribute('aria-expanded', String(open));
    toggle.setAttribute('aria-label', open ? 'Chiudi il menu' : 'Apri il menu');
  };

  toggle.addEventListener('click', () => setMenu(!nav.classList.contains('open')));
  nav.querySelectorAll('a').forEach((a) => a.addEventListener('click', () => setMenu(false)));
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') setMenu(false); });
  window.addEventListener('resize', () => { if (window.innerWidth > 900) setMenu(false); });

  /* ---------- Animazioni in entrata ---------- */
  const reveals = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        // leggero sfasamento per gli elementi fratelli
        const siblings = [...entry.target.parentElement.children].filter((el) => el.classList.contains('reveal'));
        const i = Math.max(0, siblings.indexOf(entry.target));
        entry.target.style.transitionDelay = `${Math.min(i * 90, 360)}ms`;
        entry.target.classList.add('visible');
        io.unobserve(entry.target);
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
    reveals.forEach((el) => io.observe(el));
  } else {
    reveals.forEach((el) => el.classList.add('visible'));
  }

  /* ---------- Voce di menu attiva ---------- */
  // solo i link interni alla pagina (#sezione)
  const navLinks = [...document.querySelectorAll('.main-nav ul a[href^="#"]')];
  const sections = navLinks.map((a) => document.querySelector(a.getAttribute('href'))).filter(Boolean);
  if ('IntersectionObserver' in window) {
    const spy = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        navLinks.forEach((a) => a.classList.toggle('active', a.getAttribute('href') === `#${entry.target.id}`));
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    sections.forEach((s) => spy.observe(s));
  }

  /* ---------- FAQ: una sola aperta alla volta ---------- */
  const faqs = document.querySelectorAll('.faq-item');
  faqs.forEach((item) => {
    item.addEventListener('toggle', () => {
      if (item.open) faqs.forEach((other) => { if (other !== item) other.open = false; });
    });
  });

  /* ---------- Recensioni (dati in recensioni.js) ---------- */
  const reviewsGrid = document.getElementById('reviews-grid');
  if (reviewsGrid) {
    const list = (window.RECENSIONI || []).filter((r) => r && r.nome && r.testo);
    const empty = document.getElementById('reviews-empty');
    const summary = document.getElementById('reviews-summary');
    const el = (tag, cls, text) => { const n = document.createElement(tag); if (cls) n.className = cls; if (text) n.textContent = text; return n; };
    const stars = (n) => '★★★★★'.slice(0, n) + '☆☆☆☆☆'.slice(0, 5 - n);

    if (!list.length) {
      empty.hidden = false;
    } else {
      // media e numero di recensioni
      const media = list.reduce((s, r) => s + Math.min(5, Math.max(1, +r.stelle || 5)), 0) / list.length;
      summary.hidden = false;
      summary.append(
        el('span', 'rs-stars', stars(Math.round(media))),
        el('strong', '', media.toFixed(1).replace('.', ',')),
        el('span', '', `su 5 · ${list.length} ${list.length === 1 ? 'recensione' : 'recensioni'}`)
      );

      list.forEach((r) => {
        const n = Math.min(5, Math.max(1, +r.stelle || 5));
        const card = el('article', 'review-card reveal visible');
        const top = el('div', 'review-top');
        const st = el('span', 'review-stars', stars(n));
        st.setAttribute('aria-label', `${n} stelle su 5`);
        top.append(st);
        if (r.servizio) top.append(el('span', `review-tag${/social/i.test(r.servizio) ? ' review-tag--social' : ''}`, r.servizio));
        card.append(top, el('blockquote', 'review-text', `“${r.testo}”`));

        if (r.professionista) {
          const pro = el('p', 'review-pro');
          pro.append(el('span', '', 'Lavoro realizzato da '), el('strong', '', r.professionista));
          card.append(pro);
        }
        if (r.link && /^https?:\/\//.test(r.link)) {
          const a = el('a', 'review-link', 'Guarda il lavoro →');
          a.href = r.link; a.target = '_blank'; a.rel = 'noopener nofollow';
          card.append(a);
        }

        const who = el('footer', 'review-author');
        const avatar = el('span', 'review-avatar', r.nome.trim().charAt(0).toUpperCase());
        avatar.setAttribute('aria-hidden', 'true');
        const info = el('div');
        info.append(el('strong', '', r.nome));
        const sub = [r.attivita, r.data].filter(Boolean).join(' · ');
        if (sub) info.append(el('small', '', sub));
        who.append(avatar, info);
        card.append(who);
        reviewsGrid.append(card);
      });
    }
  }

  /* ---------- Modulo contatti (solo nella pagina contatti) ---------- */
  const form = document.getElementById('preventivi');
  if (!form) return;
  const select = document.getElementById('servizio');

  /* ---------- Form: testi in base al ruolo ---------- */
  const labelServizio = form.querySelector('label[for="servizio"]');
  const labelMsg = form.querySelector('label[for="messaggio"]');
  const textarea = document.getElementById('messaggio');
  const labelAzienda = form.querySelector('label[for="azienda"]');

  function updateRole() {
    const talent = form.ruolo.value === 'talento';
    labelServizio.textContent = talent ? 'In quale area lavori? *' : 'Di cosa hai bisogno? *';
    labelMsg.textContent = talent ? 'Presentati e lasciami il link al portfolio *' : 'Raccontami il progetto *';
    textarea.placeholder = talent
      ? 'Competenze, anni di esperienza, link a portfolio o profilo…'
      : 'Obiettivi, tempistiche, budget indicativo…';
    labelAzienda.textContent = talent ? 'Sito / portfolio' : 'Azienda / attività';
    // la prenotazione dell'appuntamento è per chi cerca un professionista
    if (appointment) appointment.hidden = talent;
  }

  /* ---------- Appuntamento: giorni e orari disponibili ----------
     Orari di Giulia (0 = domenica … 6 = sabato), fasce [inizio, fine] in ore.
     Per cambiarli basta modificare questa tabella. */
  const ORARI = {
    1: [[9, 18]],              // lunedì
    // martedì–venerdì: 15–18 solo messaggi ed email, 18–19 di nuovo disponibile
    2: [[8, 13], [18, 19]],    // martedì
    3: [[8, 13], [18, 19]],    // mercoledì
    4: [[8, 13], [18, 19]],    // giovedì
    5: [[8, 13], [18, 19]],    // venerdì
    6: [[9, 12]],              // sabato
  };
  const DURATA = 1;    // durata appuntamento in ore (l'ultimo inizio è 1 ora prima della chiusura)
  const PASSO = 0.5;   // un orario ogni 30 minuti

  const appointment = document.getElementById('appuntamento');
  const giorno = document.getElementById('giorno');
  const orario = document.getElementById('orario');
  const giornoErr = document.getElementById('giorno-error');
  const pad = (n) => String(n).padStart(2, '0');
  const fmt = (h) => `${Math.floor(h)}:${pad(Math.round((h % 1) * 60))}`;

  function updateOrari() {
    orario.innerHTML = '';
    giornoErr.textContent = '';
    giorno.closest('.field').classList.remove('invalid');

    if (!giorno.value) {
      orario.add(new Option('Scegli prima il giorno', ''));
      orario.disabled = true;
      return;
    }

    const d = new Date(`${giorno.value}T00:00`);
    const fasce = ORARI[d.getDay()];
    if (!fasce) {
      giornoErr.textContent = 'La domenica non ricevo appuntamenti: scegli un altro giorno.';
      giorno.closest('.field').classList.add('invalid');
      orario.add(new Option('Giorno non disponibile', ''));
      orario.disabled = true;
      return;
    }

    // se è oggi, niente orari già passati
    const now = new Date();
    const oggi = d.toDateString() === now.toDateString();
    const adesso = now.getHours() + now.getMinutes() / 60;

    orario.add(new Option('Scegli un orario', ''));
    let count = 0;
    fasce.forEach(([inizio, fine]) => {
      for (let h = inizio; h <= fine - DURATA; h += PASSO) {
        if (oggi && h <= adesso) continue;
        orario.add(new Option(fmt(h), fmt(h)));
        count++;
      }
    });
    if (!count) {
      orario.innerHTML = '';
      orario.add(new Option('Nessun orario libero oggi', ''));
      orario.disabled = true;
      return;
    }
    orario.disabled = false;
  }

  /* Giorno e orario solo per l'appuntamento con Giulia:
     con il professionista (o tutti insieme) gli orari si concordano dopo */
  const apptWhen = document.getElementById('appt-when');
  const apptNote = document.getElementById('appt-note');
  const conGiulia = () => ((form.querySelector('input[name="appuntamento"]:checked') || {}).value || 'Con Giulia') === 'Con Giulia';
  function updateAppt() {
    if (!apptWhen) return;
    apptWhen.hidden = !conGiulia();
    apptNote.hidden = conGiulia();
  }
  form.querySelectorAll('input[name="appuntamento"]').forEach((r) => r.addEventListener('change', updateAppt));
  updateAppt();

  if (giorno) {
    const d = new Date();
    giorno.min = `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
    giorno.addEventListener('change', updateOrari);
    updateOrari();
  }
  form.querySelectorAll('input[name="ruolo"]').forEach((r) => r.addEventListener('change', updateRole));

  /* ---------- Precompilazione dai link della home ----------
     contatti/index.html?servizio=siti | ?servizio=social | ?ruolo=talento */
  const params = new URLSearchParams(window.location.search);
  const servizi = { siti: 'Siti Web su Misura', social: 'Social Media & Contenuti' };
  if (servizi[params.get('servizio')]) select.value = servizi[params.get('servizio')];
  if (params.get('ruolo') === 'talento') form.querySelector('input[value="talento"]').checked = true;
  // "Prenota un appuntamento" porta qui: mostra sempre il modulo cliente
  const toBooking = () => {
    if (location.hash !== '#appuntamento') return;
    form.querySelector('input[value="cliente"]').checked = true;
    updateRole();
  };
  window.addEventListener('pageshow', toBooking);
  window.addEventListener('hashchange', () => { toBooking(); appointment.scrollIntoView({ behavior: 'smooth' }); });
  updateRole();

  /* ---------- Form: validazione e invio ---------- */
  const emailRe = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
  const messages = {
    nome: 'Inserisci il tuo nome.',
    email: 'Inserisci un indirizzo email valido.',
    servizio: 'Seleziona un’area.',
    messaggio: 'Scrivi qualche riga sul progetto (almeno 10 caratteri).',
  };

  function validateField(input) {
    const field = input.closest('.field');
    const err = field.querySelector('.error-msg');
    const v = input.value.trim();
    let ok = v.length > 0;
    if (input.type === 'email') ok = emailRe.test(v);
    if (input.id === 'messaggio') ok = v.length >= 10;
    field.classList.toggle('invalid', !ok);
    input.setAttribute('aria-invalid', String(!ok));
    err.textContent = ok ? '' : messages[input.id];
    return ok;
  }

  const required = ['nome', 'email', 'servizio', 'messaggio'].map((id) => document.getElementById(id));
  required.forEach((input) => {
    input.addEventListener('blur', () => validateField(input));
    input.addEventListener('input', () => { if (input.closest('.field').classList.contains('invalid')) validateField(input); });
  });

  const privacy = document.getElementById('privacy');
  const privacyErr = form.querySelector('.error-privacy');
  const success = document.getElementById('form-success');
  // Numero WhatsApp (formato internazionale, solo cifre)
  const WHATSAPP = '393520735011';

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const results = required.map(validateField);
    const privacyOk = privacy.checked;
    privacyErr.textContent = privacyOk ? '' : 'È necessario accettare l’informativa privacy.';

    // una domenica scelta per l'appuntamento blocca l'invio
    if (!appointment.hidden && conGiulia() && giorno.value && !ORARI[new Date(`${giorno.value}T00:00`).getDay()]) {
      updateOrari();
      giorno.focus();
      return;
    }

    if (results.includes(false) || !privacyOk) {
      const firstInvalid = required[results.indexOf(false)] || privacy;
      firstInvalid.focus();
      return;
    }

    // Componi il messaggio con i dati del modulo e apri WhatsApp
    const val = (id) => document.getElementById(id).value.trim();
    const talent = form.ruolo.value === 'talento';

    // Dettagli appuntamento (solo per i clienti)
    let appt = null;
    if (!talent && appointment) {
      const con = (form.querySelector('input[name="appuntamento"]:checked') || {}).value || 'Con Giulia';
      const g = val('giorno')
        ? new Date(`${val('giorno')}T12:00`).toLocaleDateString('it-IT', { weekday: 'long', day: 'numeric', month: 'long' })
        : '';
      const quando = con === 'Con Giulia'
        ? [g, val('orario') ? `ore ${val('orario')}` : ''].filter(Boolean).join(', ')
        : '';
      appt = `📅 Vorrei un appuntamento: ${con}${quando ? ` – ${quando}` : ''}`;
    }

    const righe = [
      talent ? 'Ciao Giulia! Vorrei entrare nella rete di Ponte Creativo.' : 'Ciao Giulia! Cerco un professionista.',
      '',
      `Nome: ${val('nome')}`,
      `Email: ${val('email')}`,
      val('azienda') ? `${talent ? 'Sito / portfolio' : 'Azienda'}: ${val('azienda')}` : null,
      `${talent ? 'Area' : 'Servizio'}: ${val('servizio')}`,
      appt,
      '',
      val('messaggio'),
    ].filter((r) => r !== null);

    const url = `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(righe.join('\n'))}`;
    window.open(url, '_blank', 'noopener');
    success.hidden = false;
  });
})();
