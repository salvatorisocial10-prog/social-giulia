/* =========================================================
   Social.Giulia – Ponte Creativo · Interazioni
   ========================================================= */
(() => {
  'use strict';

  // Le animazioni "reveal" si attivano solo se il JS è caricato:
  // senza JS il contenuto resta sempre visibile.
  document.documentElement.classList.add('js');

  /* ---------- Pagina sempre aggiornata ----------
     Se il browser mostra una copia vecchia della pagina, la ricarica una volta sola. */
  const navInfo = performance.getEntriesByType('navigation')[0];
  if (location.protocol === 'https:' && navInfo && navInfo.type !== 'reload') {
    fetch(location.pathname, { cache: 'no-cache' }).then((res) => {
      const online = Date.parse(res.headers.get('last-modified'));
      const mostrata = Date.parse(document.lastModified);
      const staScrivendo = /^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement.tagName);
      if (res.ok && online - mostrata > 1000 && !staScrivendo) location.reload();
    }).catch(() => {});
  }

  /* ---------- Anno nel footer ---------- */
  const year = document.getElementById('year');
  if (year) year.textContent = new Date().getFullYear();

  /* ---------- Header: ombra allo scroll ---------- */
  const header = document.querySelector('.site-header');
  // ogni elemento della barra diventa chiaro quando sotto di lui c'è una parte marrone
  // (le sezioni scure e, nei Contatti, la scelta selezionata)
  const scure = '.method, .site-footer, .appt-option input:checked + span';
  const vociBarra = [...header.querySelectorAll('.logo, .main-nav a, .nav-toggle')];
  const onScroll = () => {
    header.classList.toggle('scrolled', window.scrollY > 10);
    const y = header.offsetHeight / 2;
    const sotto = [...document.querySelectorAll(scure)].map((el) => el.getBoundingClientRect()).filter((r) => r.top <= y && r.bottom >= y);
    vociBarra.forEach((v) => {
      const r = v.getBoundingClientRect();
      const x = r.left + r.width / 2;
      v.classList.toggle('su-scuro', sotto.some((s) => s.left <= x && s.right >= x));
    });
  };
  onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll);

  /* ---------- Icone WhatsApp/Email: nascoste mentre si scorre (solo telefono, via CSS) ---------- */
  const floatContact = document.querySelector('.floating-contacts');
  if (floatContact) {
    let idle;
    // se in quel punto c'è un bottone, le icone restano nascoste per non coprirlo
    const bottoniPagina = [...document.querySelectorAll('main .btn')];
    const controllaIcone = () => {
      const x = floatContact.offsetLeft, y = floatContact.offsetTop, margine = 6;
      floatContact.classList.toggle('sopra-bottone', bottoniPagina.some((b) => {
        const r = b.getBoundingClientRect();
        return r.width > 0 && r.right > x - margine && r.left < x + floatContact.offsetWidth + margine
          && r.bottom > y - margine && r.top < y + floatContact.offsetHeight + margine;
      }));
    };
    controllaIcone();
    window.addEventListener('load', controllaIcone);
    // ricontrollo quando finisce l'animazione d'ingresso, che sposta i bottoni
    document.addEventListener('transitionend', (e) => { if (e.target.matches('.reveal')) controllaIcone(); });
    window.addEventListener('resize', controllaIcone);
    if (document.fonts) document.fonts.ready.then(controllaIcone);
    window.addEventListener('scroll', () => {
      floatContact.classList.add('is-scrolling');
      clearTimeout(idle);
      idle = setTimeout(() => {
        controllaIcone();
        floatContact.classList.remove('is-scrolling');
      }, 900);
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
      : 'Obiettivi, idee, esempi che ti piacciono…';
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
    const con = form.querySelector('input[name="appuntamento"]:checked').value;
    apptNote.textContent = conGiulia()
      ? 'Ti ascolto, capisco il progetto e ti consiglio la strada giusta.'
      : `${con === 'Con il professionista' ? 'Fisso io l’appuntamento e voi parlate direttamente.' : 'Io, te e il professionista: ne parliamo insieme.'} Giorno e orario li concordo io con il professionista: ti scrivo su WhatsApp con le sue disponibilità.`;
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
    quando: 'Indica entro quando ti serve.',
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
    if (input.id === 'quando' && appointment.hidden) ok = true; // chi si candida non vede questa domanda
    field.classList.toggle('invalid', !ok);
    input.setAttribute('aria-invalid', String(!ok));
    err.textContent = ok ? '' : messages[input.id];
    return ok;
  }

  const required = ['quando', 'nome', 'email', 'servizio', 'messaggio'].map((id) => document.getElementById(id));
  required.forEach((input) => {
    input.addEventListener('blur', () => validateField(input));
    input.addEventListener('input', () => { if (input.closest('.field').classList.contains('invalid')) validateField(input); });
  });

  const privacy = document.getElementById('privacy');
  const privacyErr = form.querySelector('.error-privacy');
  const success = document.getElementById('form-success');
  // Numero WhatsApp (formato internazionale, solo cifre)
  const WHATSAPP = '393520735011';
  const EMAIL = 'salvatorisocial10@icloud.com';
  // Toglie emoji e caratteri non riconosciuti (�) dal messaggio WhatsApp
  const pulisciMessaggio = (testo) => testo
    .replace(/\uFFFD/g, '')
    .replace(/[\p{Extended_Pictographic}\uFE0F]/gu, '')
    .replace(/[ \t]{2,}/g, ' ')
    .replace(/^[ \t]+|[ \t]+$/gm, '')
    .trim();

  /* ---------- Preventivo: i settori compaiono solo se si risponde Sì ---------- */
  const settori = document.getElementById('settori');
  const settoriErr = settori.querySelector('.error-msg');
  const preventivo = () => (form.querySelector('input[name="preventivo"]:checked') || {}).value || '';
  const scelti = () => [...settori.querySelectorAll('input:checked')].map((x) => x.value);
  const pulisciErrore = () => { settori.classList.remove('invalid'); settoriErr.textContent = ''; };
  const updatePreventivo = () => { settori.hidden = preventivo() !== 'si'; pulisciErrore(); };
  form.querySelectorAll('input[name="preventivo"]').forEach((r) => r.addEventListener('change', updatePreventivo));
  settori.addEventListener('change', pulisciErrore);
  window.addEventListener('pageshow', updatePreventivo);
  // per il messaggio: "sì, per siti web, foto e video"
  const testoPreventivo = () => {
    if (preventivo() !== 'si') return preventivo() === 'no' ? 'non richiesto' : '';
    const s = scelti();
    if (!s.length) return 'sì, settore da definire';
    return `sì, per ${s.length > 1 ? `${s.slice(0, -1).join(', ')} e ${s[s.length - 1]}` : s[0]}`;
  };

  // Compone il messaggio con i dati del modulo (le voci ancora vuote restano fuori).
  // Su WhatsApp i titoli sono in grassetto (*cosi*), nell'email il testo e' semplice.
  const val = (id) => document.getElementById(id).value.trim();
  const CON = { 'Con Giulia': 'con te', 'Con il professionista': 'con il professionista' };
  const AREE = { 'Non lo so ancora, consigliami tu': 'Da definire insieme' };
  function componi(canale) {
    const wa = canale === 'whatsapp';
    const talent = form.ruolo.value === 'talento';
    const nome = val('nome');
    const titolo = (t) => (wa ? `*${t}*` : t);
    const voce = (t, valore) => (valore ? `${titolo(`${t}:`)} ${valore}` : null);

    const con = (form.querySelector('input[name="appuntamento"]:checked') || {}).value || 'Con Giulia';
    const data = val('giorno') ? new Date(`${val('giorno')}T12:00`) : null;
    const quando = con === 'Con Giulia' && data && ORARI[data.getDay()]
      ? data.toLocaleDateString('it-IT', { weekday: 'long', day: 'numeric', month: 'long' }) + (val('orario') ? ` alle ${val('orario')}` : ', orario da concordare')
      : 'giorno da concordare';
    const area = AREE[val('servizio')] || val('servizio');

    const intro = talent ? 'vorrei entrare nella rete di Ponte Creativo.' : 'cerco un professionista per il mio progetto.';
    const dati = talent
      ? [voce('Area', area), voce('Sito / portfolio', val('azienda')), voce('Email', val('email'))]
      : [
        voce('Azienda / attività', val('azienda')),
        voce('Servizio', area),
        voce('Appuntamento', `${CON[con] || 'con te e il professionista'}, ${quando}`),
        voce('Tempi', val('quando')),
        voce('Preventivo', testoPreventivo()),
        voce('Budget indicativo', val('budget')),
        voce('Email', val('email')),
      ];
    const corpo = [
      `${wa ? 'Buongiorno' : 'Gentile'} Giulia,\n${nome ? `sono ${nome} e ` : ''}${intro}`,
      dati.filter(Boolean).join('\n'),
      val('messaggio') ? `${titolo(talent ? 'Presentazione' : 'Il progetto')}${wa ? '' : ':'}\n${val('messaggio')}` : '',
    ].filter(Boolean).join('\n\n');
    return {
      corpo: pulisciMessaggio(corpo),
      chiusura: pulisciMessaggio(`Resto in attesa di un tuo riscontro.\nCordiali saluti${nome ? `,\n${nome}` : ''}`),
      oggetto: `${talent ? 'Candidatura alla rete' : 'Richiesta di appuntamento'}${nome ? ` – ${nome}` : ''}`,
    };
  }

  // Mentre si compila, il messaggio compare anche nell'iPhone
  const campi = ['giorno', 'quando', 'budget', 'nome', 'email', 'azienda', 'servizio', 'messaggio'];
  const mostraNelTelefono = () => {
    const compilato = campi.some(val) || form.ruolo.value === 'talento' || !conGiulia() || preventivo() !== '';
    document.dispatchEvent(new CustomEvent('modulo-compilato', { detail: compilato ? { whatsapp: componi('whatsapp'), email: componi('email') } : null }));
  };
  form.addEventListener('input', mostraNelTelefono);
  form.addEventListener('change', mostraNelTelefono);
  window.addEventListener('pageshow', mostraNelTelefono);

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

    // preventivo richiesto senza settore
    if (!appointment.hidden && preventivo() === 'si' && !scelti().length) {
      settori.classList.add('invalid');
      settoriErr.textContent = 'Scegli almeno un settore.';
      settori.querySelector('input').focus();
      return;
    }

    if (results.includes(false) || !privacyOk) {
      const firstInvalid = required[results.indexOf(false)] || privacy;
      firstInvalid.focus();
      return;
    }

    // Apri WhatsApp o l'email con il messaggio, in base al pulsante
    const canale = e.submitter && e.submitter.dataset.canale === 'email' ? 'email' : 'whatsapp';
    const { corpo, chiusura, oggetto } = componi(canale);
    const testo = `${corpo}\n\n${chiusura}`;
    if (canale === 'email') {
      window.location.href = `mailto:${EMAIL}?subject=${encodeURIComponent(oggetto)}&body=${encodeURIComponent(testo.replace(/\n/g, '\r\n'))}`;
    } else {
      window.open(`https://wa.me/${WHATSAPP}?text=${encodeURIComponent(testo)}`, '_blank', 'noopener');
    }
    success.hidden = false;
  });
})();

/* ---------- iPhone nei Contatti: messaggio veloce su WhatsApp o via email ---------- */
(() => {
  const schermo = document.querySelector('.ip-screen');
  if (!schermo) return;
  const schede = document.querySelectorAll('.ip-tabs button');
  const viste = schermo.querySelectorAll('.ip-view');
  const testi = schermo.querySelectorAll('textarea');

  schede.forEach((b) => b.addEventListener('click', () => {
    schermo.dataset.canale = b.dataset.canale;
    schede.forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
    viste.forEach((v) => { v.hidden = v.dataset.canale !== b.dataset.canale; });
    if (b.dataset.canale === 'whatsapp') { adatta(); scorri(); }
  }));

  // la casella della chat cresce mentre scrivi, come su WhatsApp
  const chat = schermo.querySelector('.ip-write textarea');
  const barra = schermo.querySelector('.ip-write');
  let riepilogo = null;   // i messaggi preparati dal modulo accanto, per WhatsApp e per l'email
  // mostra il testo con il grassetto di WhatsApp
  const scrivi = (el, testo) => {
    el.textContent = '';
    testo.split(/(\*[^*\n]+\*)/).forEach((pezzo) => {
      const grassetto = /^\*[^*\n]+\*$/.test(pezzo);
      const nodo = document.createElement(grassetto ? 'strong' : 'span');
      nodo.textContent = grassetto ? pezzo.slice(1, -1) : pezzo;
      el.append(nodo);
    });
  };
  // il messaggio lungo si legge dall'inizio
  const scorri = () => {
    const mio = schermo.querySelector('.ip-mio');
    const fumetti = schermo.querySelector('.ip-chat');
    fumetti.scrollTop = mio.hidden ? fumetti.scrollHeight : mio.offsetTop - fumetti.offsetTop - 8;
  };
  const adatta = () => {
    barra.classList.toggle('scritto', chat.value.trim() !== '' || riepilogo !== null);
    chat.style.height = 'auto';
    chat.style.height = `${Math.max(40, Math.min(chat.scrollHeight, 130))}px`;
  };
  barra.addEventListener('click', (e) => { if (!e.target.closest('button')) chat.focus(); });
  window.addEventListener('pageshow', adatta);

  // i dati del modulo compaiono come messaggio nella chat e nel testo dell'email
  document.addEventListener('modulo-compilato', (e) => {
    riepilogo = e.detail;
    viste.forEach((v) => {
      const dati = v.querySelector('.ip-dati');
      const m = riepilogo && riepilogo[v.dataset.canale];
      dati.hidden = !m;
      if (v.dataset.canale === 'whatsapp') scrivi(dati, m ? `${m.corpo}\n\n${m.chiusura}` : '');
      else dati.textContent = m ? `${m.corpo}\n\n${m.chiusura}` : '';
    });
    schermo.querySelector('.ip-oggetto').textContent = riepilogo ? riepilogo.email.oggetto : 'Richiesta informazioni';
    schermo.querySelector('.ip-mail textarea').placeholder = riepilogo ? 'Vuoi aggiungere altro?' : 'Ciao Giulia, vorrei realizzare…';
    schermo.querySelectorAll('.ip-error').forEach((x) => { x.textContent = ''; });
    adatta();
    scorri();
  });

  // quello che scrivi resta anche se passi da WhatsApp a Email
  testi.forEach((t) => t.addEventListener('input', () => {
    testi.forEach((x) => { if (x !== t) x.value = t.value; });
    schermo.querySelectorAll('.ip-error').forEach((e) => { e.textContent = ''; });
    if (t === chat) adatta();
  }));

  viste.forEach((v) => v.addEventListener('submit', (e) => {
    e.preventDefault();
    const campo = v.querySelector('textarea');
    // le emoji arrivano come simboli illeggibili su alcuni telefoni: le tolgo
    const scritto = campo.value.replace(/[\p{Extended_Pictographic}\uFE0F\uFFFD]/gu, '').trim();
    // quello che si aggiunge a mano va prima dei saluti
    const m = riepilogo ? riepilogo[v.dataset.canale] : { corpo: '', chiusura: '', oggetto: 'Richiesta informazioni' };
    const testo = [m.corpo, scritto, m.chiusura].filter(Boolean).join('\n\n');
    if (!testo) {
      v.querySelector('.ip-error').textContent = 'Scrivi prima il tuo messaggio.';
      campo.focus();
      return;
    }
    if (v.dataset.canale === 'email') {
      window.location.href = `mailto:salvatorisocial10@icloud.com?subject=${encodeURIComponent(m.oggetto)}&body=${encodeURIComponent(testo.replace(/\n/g, '\r\n'))}`;
    } else {
      window.open(`https://wa.me/393520735011?text=${encodeURIComponent(testo)}`, '_blank', 'noopener');
    }
  }));
})();
