// v229 (Alex, 3.12.2026): toate întrebările stau sub un singur „+”; la început se vede o singură întrebare.
// Linkurile spre o întrebare sau o temă (#intrebare-…, #intrebari-…) deschid blocul înainte de restul scripturilor.
(function () {
  var w = document.getElementById('faq-toate'), b = document.getElementById('faq-toate-btn');
  if (!w || !b) return;
  var n = w.querySelectorAll('details.toggle').length, et = b.getAttribute('data-eticheta') || '';
  document.documentElement.classList.add('faq-strans-js');
  function seteaza(d) {
    w.classList.toggle('deschis', d);
    b.setAttribute('aria-expanded', d ? 'true' : 'false');
    b.textContent = d ? '\u2212 ' + et : '+ ' + et + ' (' + n + ')';
  }
  w._deschide = function () { seteaza(true); };
  seteaza(false);
  b.addEventListener('click', function () {
    var d = !w.classList.contains('deschis'); seteaza(d);
    // v241 (X16): la deschidere, prima temă se deschide singură
    if (d) { var g = w.querySelector('details.faq-group'); if (g && !w.querySelector('details.faq-group[open]')) g.open = true; }
  });
  function dinAdresa() {
    var id = decodeURIComponent((location.hash || '').slice(1));
    var t = id && document.getElementById(id);
    if (t && w.contains(t)) seteaza(true);
  }
  dinAdresa();
  window.addEventListener('hashchange', dinAdresa);
})();

// v220: pagina în engleză (src/en/body.html) folosește același script; T('ro', 'en') alege textul după limba paginii.
var RFN_EN = document.documentElement.lang === 'en';
function T(ro, en) { return RFN_EN ? en : ro; }
// v169 (T79): „de” după numerale (1 596 de semnături, 1 413 semnături); în engleză, nimic
function deNr(n) { return !RFN_EN && n >= 20 && (n % 100 === 0 || n % 100 >= 20) ? 'de ' : ''; }
// v241 (X2): anunțuri pentru cititoarele de ecran (de exemplu „Link copiat”)
function rfnAnunta(t) {
  var s = document.getElementById('rfn-anunt');
  if (!s) { s = document.createElement('p'); s.id = 'rfn-anunt'; s.className = 'sr-only'; s.setAttribute('role', 'status'); document.body.appendChild(s); }
  s.textContent = ''; setTimeout(function () { s.textContent = t; }, 60);
}
// v241 (X2): în carusele, cartonașul cu focus vine întreg pe ecran; submeniurile din antet se închid cu Escape
(function () {
  document.addEventListener('focusin', function (e) {
    var c = e.target.closest && e.target.closest('.docs > *, .faq-group > .toggles > *, .faq-teme > *, .rights > *, .keeps-cards > *, .steps-4 > *, .gains > *, #drumul .timeline > *, .patterns > *');
    if (c && window.matchMedia('(max-width: 760px)').matches) c.scrollIntoView({ block: 'nearest', inline: 'nearest' });
  });
  document.addEventListener('keydown', function (e) {
    if (e.key !== 'Escape') return;
    Array.prototype.forEach.call(document.querySelectorAll('.nav .has-sub'), function (li) { if (li.matches(':hover') || li.contains(document.activeElement)) li.classList.add('sub-inchis'); });
  });
  Array.prototype.forEach.call(document.querySelectorAll('.nav .has-sub'), function (li) {
    li.addEventListener('mouseleave', function () { li.classList.remove('sub-inchis'); });
    li.addEventListener('focusout', function (e) { if (!li.contains(e.relatedTarget)) li.classList.remove('sub-inchis'); });
  });
})();
(function () {
  'use strict';
  var header = document.getElementById('antet');
  var hero = document.getElementById('sus');
  var toggle = document.getElementById('buton-meniu');
  var menu = document.getElementById('meniu-mobil');
  if (!header) return;

  // Antetul: transparent peste imaginea de început, indigo după ea.
  // La coborâre antetul iese din ecran; la urcare reapare, micșorat.
  var lastY = window.scrollY;
  function setScrolled() {
    var y = window.scrollY;
    var limit = 40; // v65: antetul devine plin imediat ce se derulează, ca să nu acopere textul
    var scrolled = y > limit;
    header.classList.toggle('is-scrolled', scrolled);
    if (!scrolled || header.classList.contains('is-open')) header.classList.remove('is-hidden');
    else if (y > lastY + 4) header.classList.add('is-hidden');
    else if (y < lastY - 4) header.classList.remove('is-hidden');
    if (!scrolled) closeMenu();
    lastY = y;
  }
  function setPadding() {
    // antetul comprimat: banda de machetă (dacă există) plus rândul de meniu
    var strip = header.querySelector('.draft-strip');
    var row = window.innerWidth > 1040 ? 64 : 72;
    document.documentElement.style.scrollPaddingTop = ((strip ? strip.offsetHeight : 0) + row) + 'px';
  }
  // Înălțimea antetului de la începutul paginii (pe ecrane înguste secțiunile stau pe rânduri sub siglă),
  // ca titlul să înceapă sub el.
  function setHeaderHeight() {
    if (header.classList.contains('is-scrolled') || header.classList.contains('is-open')) return;
    document.documentElement.style.setProperty('--antet', header.offsetHeight + 'px');
  }
  setScrolled();
  setPadding();
  setHeaderHeight();
  window.addEventListener('load', setHeaderHeight);
  window.addEventListener('scroll', setScrolled, { passive: true });
  window.addEventListener('resize', function () { setScrolled(); setPadding(); setHeaderHeight(); });

  // Meniul pentru ecrane înguste.
  function closeMenu() {
    if (!menu || menu.hidden) return;
    menu.hidden = true;
    toggle.setAttribute('aria-expanded', 'false');
    toggle.setAttribute('aria-label', T('Deschide meniul', 'Open the menu'));
    header.classList.remove('is-open');
  }
  if (toggle && menu) {
    toggle.addEventListener('click', function () {
      if (menu.hidden) {
        menu.hidden = false;
        toggle.setAttribute('aria-expanded', 'true');
        toggle.setAttribute('aria-label', T('Închide meniul', 'Close the menu'));
        header.classList.add('is-open');
      } else {
        closeMenu();
      }
    });
    menu.addEventListener('click', function (e) {
      if (e.target.closest('a')) closeMenu();
    });
    // v241 (X2): meniul se închide când focusul iese din el
    menu.addEventListener('focusout', function (e) { if (!menu.hidden && e.relatedTarget && !menu.contains(e.relatedTarget) && e.relatedTarget !== toggle) closeMenu(); });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && !menu.hidden) { closeMenu(); toggle.focus(); }
    });
    window.addEventListener('resize', function () {
      if (window.innerWidth > 1040) closeMenu();
    });
  }

  // „Adu-ți organizația alături” (butonul a ieșit în v36; codul rămâne pentru o adresă nouă): deschide programul de e-mail fără să părăsească pagina;
  // dacă nu există unul, adresa rămâne scrisă pe buton și copiată.
  var org = document.getElementById('buton-organizatie');
  if (org) {
    org.addEventListener('click', function (e) {
      e.preventDefault();
      var href = org.getAttribute('href');
      var adresa = href.replace(/^mailto:/, '').split('?')[0];
      try {
        var f = document.createElement('iframe');
        f.style.display = 'none';
        f.src = href;
        document.body.appendChild(f);
        setTimeout(function () { if (f.parentNode) f.parentNode.removeChild(f); }, 2000);
      } catch (err) {}
      try { if (navigator.clipboard) navigator.clipboard.writeText(adresa).catch(function () {}); } catch (err) {}
      org.style.textTransform = 'none';
      org.textContent = adresa;
    });
  }


  // Pe telefon: bara „Semnează” apare după primul ecran și dispare lângă secțiunea de semnare.
  // Butonul „Sus” apare după al doilea ecran.
  var bara = document.getElementById('bara-semneaza');
  var sus = document.getElementById('buton-sus');
  var semneaza = document.getElementById('semneaza');
  function bare() {
    var y = window.scrollY, h = window.innerHeight;
    var langaSemnare = false;
    if (semneaza) { var r = semneaza.getBoundingClientRect(); langaSemnare = r.top < h && r.bottom > 0; }
    if (bara) {
      var vizibila = y > h * 0.9;
      bara.classList.toggle('is-visible', vizibila);
      bara.setAttribute('aria-hidden', vizibila ? 'false' : 'true');
      Array.prototype.forEach.call(bara.querySelectorAll('a, button'), function (el) { el.tabIndex = vizibila ? 0 : -1; });
      bara.inert = !vizibila;   // v241 (X2)
      document.body.classList.toggle('has-sign-bar', vizibila);
      // v151 (S2): în secțiunea „Semnează”, butonul barei duce direct la formularul Comisiei
      if (bara._direct !== langaSemnare) {
        bara._direct = langaSemnare;
        var a = bara.querySelector('a.btn'), mare = semneaza && semneaza.querySelector('.sign-cta a');
        bara.classList.toggle('is-direct', langaSemnare);
        if (a && langaSemnare && mare) {
          a.href = mare.href; a.target = '_blank'; a.rel = 'noopener';
          a.innerHTML = T('Semnează pe site-ul Comisiei', 'Sign on the Commission’s website') + ' <span aria-hidden="true">↗</span>';
        } else if (a) {
          a.href = '#semneaza'; a.removeAttribute('target'); a.removeAttribute('rel'); a.textContent = T('Semnează', 'Sign');
        }
      }
    }
    if (sus) sus.hidden = y < h * 2;
  }
  bare();
  window.addEventListener('scroll', bare, { passive: true });
  window.addEventListener('resize', bare);

  // Listele pe rânduri (susținătorii pe grupe, lecțiile, ambasadorii): la început se vede doar primul rând;
  // restul, la „Vezi toate”. Primul rând se recalculează când se schimbă lățimea ecranului.
  function elementVizibil(li) { return li.firstElementChild && getComputedStyle(li).display === 'contents' ? li.firstElementChild : li; }
  Array.prototype.forEach.call(document.querySelectorAll('[data-un-rand]'), function (lista) {
    var items = Array.prototype.slice.call(lista.children);
    var btn = document.createElement('button');
    btn.type = 'button';
    var cuPlus = lista.hasAttribute('data-un-rand-plus');
    btn.className = cuPlus ? 'plus-btn' : 'btn btn-outline btn-small';
    btn.setAttribute('aria-expanded', 'false');
    var textInchis = lista.getAttribute('data-un-rand-text') || T('Vezi toate', 'See all');
    var minim = parseInt(lista.getAttribute('data-un-rand-min') || '0', 10) || 0;   // v163: primele N rămân la vedere
    if (cuPlus) btn.setAttribute('aria-label', textInchis);
    var p = document.createElement('p');
    p.className = 'row-toggle';
    p.appendChild(btn);
    lista.parentNode.insertBefore(p, lista.nextSibling);
    var deschis = false;
    function aseaza() {
      var y = window.scrollY; // v81: recalcularea nu mișcă pagina
      items.forEach(function (li) { li.classList.remove('row-more'); });
      if (deschis) { p.hidden = false; return; }
      var sus = elementVizibil(items[0]).getBoundingClientRect().top;
      var ascunse = 0;
      items.forEach(function (li, k) {
        if (k >= minim && elementVizibil(li).getBoundingClientRect().top > sus + 4) { li.classList.add('row-more'); ascunse++; }
      });
      p.hidden = ascunse === 0;
      if (Math.abs(window.scrollY - y) > 1) window.scrollTo(0, y);
    }
    btn.addEventListener('click', function () {
      deschis = !deschis;
      btn.setAttribute('aria-expanded', deschis ? 'true' : 'false');
      if (cuPlus) { btn.textContent = deschis ? '−' : '+'; btn.setAttribute('aria-label', deschis ? T('Arată mai puține', 'Show fewer') : textInchis); }
      else btn.textContent = deschis ? (lista.getAttribute('data-un-rand-mai-putin') || T('Arată mai puține', 'Show fewer')) : textInchis;   // v241 (X12)
      aseaza();
      if (!deschis) lista.scrollIntoView({ block: 'nearest' });
      try { window.dispatchEvent(new Event('resize')); } catch (e) {}   // v153: fotografia din bandă se potrivește noii înălțimi
    });
    btn.textContent = cuPlus ? '+' : textInchis;
    aseaza();
    var t;
    window.addEventListener('resize', function () { clearTimeout(t); t = setTimeout(aseaza, 120); });
    window.addEventListener('load', aseaza);
  });

  // Întrebările frecvente: „Deschide toate” și deschiderea întrebării din adresă (#intrebare-…).
  var intrebari = Array.prototype.slice.call(document.querySelectorAll('#intrebari details'));
  var toate = document.getElementById('deschide-intrebarile');
  if (toate) {
    toate.addEventListener('click', function () {
      var deschide = toate.getAttribute('aria-expanded') !== 'true';
      intrebari.forEach(function (d) { d.open = deschide; });
      toate.setAttribute('aria-expanded', deschide ? 'true' : 'false');
      toate.textContent = deschide ? T('Închide toate', 'Close all') : T('Deschide toate', 'Open all');
    });
  }
  function dinAdresa() {
    var id = decodeURIComponent((location.hash || '').slice(1));
    if (!id) return;
    var d = document.getElementById(id);
    if (d && d.tagName === 'DETAILS') {
      d.open = true;
      for (var g = d.parentElement && d.parentElement.closest('details'); g; g = g.parentElement && g.parentElement.closest('details')) g.open = true; // v113: deschide și tema
      d.scrollIntoView();
    }
  }
  dinAdresa();
  window.addEventListener('hashchange', dinAdresa);
})();

// v59–v61: „+” deschide textul suplimentar; clic pe titlu face același lucru; „Deschide toate” pe fiecare listă.
// Fără JavaScript se vede tot textul.
(function () {
  var n = 0;
  function seteaza(bloc, deschis) {
    bloc._plusCorpuri.forEach(function (el) { el.hidden = !deschis; });
    var b = bloc._plusBtn;
    b.setAttribute('aria-expanded', deschis ? 'true' : 'false');
    b.textContent = deschis ? '−' : '+';
    b.setAttribute('aria-label', bloc._plusEticheta ? (deschis ? T('Mai puțin ', 'Less ') : T('Mai mult ', 'More ')) + bloc._plusEticheta : (deschis ? T('Mai puțin: ', 'Less: ') : T('Mai mult: ', 'More: ')) + bloc._plusNume);
    if (bloc._plusGrup) actualizeazaGrup(bloc._plusGrup);
  }
  function actualizeazaGrup(grup) {
    if (!grup._plusTool) return;
    var toate = grup._plusBlocuri.every(function (b) { return b._plusBtn.getAttribute('aria-expanded') === 'true'; });
    grup._plusTool.textContent = toate ? T('Închide toate', 'Close all') : T('Deschide toate', 'Open all');
    grup._plusTool.setAttribute('aria-expanded', toate ? 'true' : 'false');
  }
  Array.prototype.forEach.call(document.querySelectorAll('[data-plus]'), function (bloc) {
    var corpuri = Array.prototype.filter.call(bloc.querySelectorAll('.plus-body'), function (el) { return el.closest('[data-plus]') === bloc; });
    if (!corpuri.length) return;
    var titlu = bloc.querySelector('.step-title, h3, h4, .lesson-rule, .gain-title, .doc-title') || bloc.querySelector('.lead');
    bloc._plusNume = ((bloc.querySelector('h3, h4, .lesson-rule, .gain-title, .doc-title') || {}).textContent || T('acest text', 'this text')).trim().replace(/:$/, '');
    bloc._plusEticheta = bloc.getAttribute('data-plus-eticheta') || '';   // v169 (T82)
    bloc._plusCorpuri = corpuri;
    var ids = corpuri.map(function (el) { if (!el.id) el.id = 'plus-' + (++n); return el.id; });
    var b = document.createElement('button');
    b.type = 'button';
    b.className = 'plus-btn';
    b.setAttribute('aria-controls', ids.join(' '));
    bloc._plusBtn = b;
    if (titlu.classList.contains('step-title')) titlu.appendChild(b);
    else titlu.insertAdjacentElement('afterend', b);
    b.addEventListener('click', function (e) { e.stopPropagation(); seteaza(bloc, b.getAttribute('aria-expanded') !== 'true'); });
    if (titlu.tagName !== 'A' && !titlu.classList.contains('lead')) {
      titlu.classList.add('plus-titlu');
      titlu.addEventListener('click', function (e) {
        if (e.target.closest('a, button')) return;
        seteaza(bloc, b.getAttribute('aria-expanded') !== 'true');
      });
    }
    var grup = bloc.parentElement && bloc.parentElement.closest('[data-plus-grup]');
    if (grup) { bloc._plusGrup = grup; (grup._plusBlocuri = grup._plusBlocuri || []).push(bloc); }
    seteaza(bloc, false);
  });
  Array.prototype.forEach.call(document.querySelectorAll('[data-plus-grup]'), function (grup) {
    if (!grup._plusBlocuri || grup._plusBlocuri.length < 2) return;
    var p = document.createElement('p');
    p.className = 'plus-tools';
    var t = document.createElement('button');
    t.type = 'button';
    t.className = 'btn btn-outline btn-small';
    p.appendChild(t);
    grup.parentNode.insertBefore(p, grup);
    grup._plusTool = t;
    t.addEventListener('click', function () {
      var deschide = t.getAttribute('aria-expanded') !== 'true';
      grup._plusBlocuri.forEach(function (b) { seteaza(b, deschide); });
    });
    actualizeazaGrup(grup);
  });
})();


// v63: mișcare (apariție, cifre, paralaxă, film, bara de citire, libelula). Nimic pentru „mișcare redusă”.
(function () {
  var redus = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var root = document.documentElement;
  // bara de citire (și pentru mișcare redusă: nu e animație)
  var antet = document.getElementById('antet');
  if (antet) {
    var bara = document.createElement('div'); bara.className = 'read-progress'; bara.setAttribute('aria-hidden', 'true');
    antet.appendChild(bara);
    var citit = function () {
      var h = document.documentElement.scrollHeight - innerHeight;
      bara.style.setProperty('--citit', h > 0 ? Math.min(1, scrollY / h) : 0);
    };
    addEventListener('scroll', citit, { passive: true }); addEventListener('resize', citit); citit();
  }
  if (redus || !('IntersectionObserver' in window)) return;
  root.classList.add('anim');

  // apariție la derulare
  var sel = '.section-head, .step, .right, .lesson, .pattern, .tl-item, .stat, .figure-line, .section-art, .doc, .ambassador, .note-card, .aside-card, .band-panel, .example-text, .toggle, .partner-card, .initiator, .quote-band blockquote, .quote-band .band-line, .closing-inner, .keeps li, .banda-foto .section-head, .banda-foto .sub-head, .banda-foto .keep, .quote-band-foto .quote-text';  // v141: și fraza de la „Problema” (Alex: „textele de la fotografii inițial erau animate”)
  var io = new IntersectionObserver(function (intrari) {
    intrari.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('is-in'); io.unobserve(e.target); } });
  }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
  // v241 (X3): întâi toate citirile (poziții), apoi toate scrierile, ca browserul să nu recalculeze pagina la fiecare element
  var deAscuns = [];
  Array.prototype.forEach.call(document.querySelectorAll(sel), function (el, i) {
    if (el.closest('.hero') || el.closest('[hidden]')) return;
    if (el.getBoundingClientRect().top < innerHeight) return; // deja pe ecran: nu-l ascundem
    deAscuns.push([el, i]);
  });
  deAscuns.forEach(function (x) {
    var el = x[0], i = x[1];
    el.classList.add('reveal');
    // v175 (D15): pe fotografii, textul apare la fel peste tot, fără întârzieri diferite
    el.style.transitionDelay = el.closest('.quote-band-foto, .banda-foto') ? '0s' : ((i % 5) * 0.06) + 's';
    io.observe(el);
  });

  // linia drumului și barele contorului
  var io2 = new IntersectionObserver(function (intrari) {
    intrari.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('is-in'); io2.unobserve(e.target); } });
  }, { threshold: 0.3 });
  Array.prototype.forEach.call(document.querySelectorAll('.timeline, .steps'), function (el) { io2.observe(el); });

  // cifrele numără în sus
  function format(n, model) {
    var s = String(Math.round(n));
    if (/\d[   ]\d{3}/.test(model)) s = s.replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
    else if (/\d,\d{3}/.test(model)) s = s.replace(/\B(?=(\d{3})+(?!\d))/g, ',');   // v249: engleza
    return s;
  }
  function numara(el) {
    var final = el.textContent, m = final.match(/\d[\d   ,]*\d|\d/);   // v249: și virgula de mii (engleză)
    if (!m) return;
    var tinta = parseInt(m[0].replace(/\D/g, ''), 10), t0 = null, dur = 1400;
    var pas = function (t) {
      if (!t0) t0 = t;
      var k = Math.min(1, (t - t0) / dur), v = tinta * (1 - Math.pow(1 - k, 3));
      el.textContent = k < 1 ? final.replace(m[0], format(v, m[0])) : (el.getAttribute('data-final') || final);
      if (k < 1) requestAnimationFrame(pas);
    };
    requestAnimationFrame(pas);
  }
  var io3 = new IntersectionObserver(function (intrari) {
    intrari.forEach(function (e) { if (!e.isIntersecting) return; io3.unobserve(e.target); numara(e.target); });
  }, { threshold: 0.6 });
  Array.prototype.forEach.call(document.querySelectorAll('.stat-num'), function (el) { io3.observe(el); });

  // v127 (D1): contorul pornește când ajungi la el și după ce s-au citit cifrele noi (data/contor.json):
  // cifrele cresc de la zero o singură dată, iar barele se umplu în același timp.
  var meters = document.querySelector('.meters');
  if (meters) {
    var pornit = false;
    var porneste = function () {
      if (pornit) return; pornit = true;
      meters.classList.add('is-in');
      Array.prototype.forEach.call(meters.querySelectorAll('.meter-num b'), numara);
    };
    var cand = function () {
      if (root.getAttribute('data-contor') === 'gata') return porneste();
      document.addEventListener('contor-gata', porneste);
      setTimeout(porneste, 2500); // dacă fișierul nu răspunde, pornesc cu cifrele din pagină
    };
    var io6 = new IntersectionObserver(function (intrari) {
      intrari.forEach(function (e) { if (e.isIntersecting) { io6.unobserve(meters); cand(); } });
    }, { threshold: 0.3 });
    io6.observe(meters);
  }

  // paralaxă pe fundalurile benzilor (ecrane mari)
  var fundaluri = Array.prototype.slice.call(document.querySelectorAll('.band-art, .quote-art'));
  var paralaxa = function () {
    if (innerWidth <= 760) return;
    fundaluri.forEach(function (f) {
      var r = f.parentElement.getBoundingClientRect();
      if (r.bottom < 0 || r.top > innerHeight) return;
      var k = (r.top + r.height / 2 - innerHeight / 2) / innerHeight;
      f.style.setProperty('--py', (k * -60).toFixed(1) + 'px');
    });
  };
  addEventListener('scroll', paralaxa, { passive: true }); addEventListener('resize', paralaxa); paralaxa();

  // filmul de la final pornește când ajunge pe ecran
  var film = document.querySelector('.quote-video');
  if (film && !(navigator.connection && navigator.connection.saveData)) {   // v180 (E12): la economisirea datelor rămâne imaginea
    var io4 = new IntersectionObserver(function (intrari) {
      intrari.forEach(function (e) {
        if (e.isIntersecting) {
          if (!film.getAttribute('src')) film.setAttribute('src', (innerWidth * (window.devicePixelRatio || 1) > 1400 && film.getAttribute('data-src-hd')) || film.getAttribute('data-src'));
          var pr = film.play(); if (pr && pr.catch) pr.catch(function () {});
        } else { film.pause(); }
      });
    }, { threshold: 0.15 });
    io4.observe(film.parentElement);
  }

  // libelula trece din când în când prin site (după prima pagină), la 35–70 de secunde
  var hero = document.querySelector('.hero'), sursa = document.querySelector('.hero-libelula');
  // v241 (X3): mărimea primului ecran, pentru traiectoria libelulei
  if (hero) { var dimHero = function () { hero.style.setProperty('--hw', hero.offsetWidth + 'px'); hero.style.setProperty('--hh', hero.offsetHeight + 'px'); }; dimHero(); addEventListener('resize', dimHero); }
  if (hero && sursa) {
    var trece = sursa.cloneNode(true);
    trece.className = 'libelula-trece libelula-aripi'; trece.setAttribute('aria-hidden', 'true');
    document.body.appendChild(trece);
    var invers = false;
    var urmatoarea = function () { setTimeout(zboara, 35000 + Math.random() * 35000); };
    var zboara = function () {
      if (!document.hidden && scrollY > hero.offsetHeight) {
        trece.classList.remove('zboara'); invers = !invers;
        trece.classList.toggle('invers', invers);
        trece.style.top = (18 + Math.random() * 55) + 'vh';
        void trece.offsetWidth; trece.classList.add('zboara');
      }
      urmatoarea();
    };
    urmatoarea();
  }

  // libelula din siglă bate din aripi când treci peste „Semnează”
  var brand = document.querySelector('.site-header .brand');
  if (brand) {
    Array.prototype.forEach.call(document.querySelectorAll('.btn-cta'), function (b) {
      b.addEventListener('mouseenter', function () {
        brand.classList.remove('zboara'); void brand.offsetWidth; brand.classList.add('zboara');
      });
    });
  }
})();

// v71: file (tabs) pentru „Exemple din România” și „Oamenii”. Fără JavaScript se văd toate panourile, unul sub altul.
(function () {
  var n = 0;
  var grupuri = [];
  Array.prototype.forEach.call(document.querySelectorAll('[data-tabs]'), function (box) {
    var panouri = Array.prototype.filter.call(box.children, function (c) { return c.hasAttribute('data-tab'); });
    if (panouri.length < 2) return;
    var lista = document.createElement('div');
    lista.className = 'tab-list';
    lista.setAttribute('role', 'tablist');
    var butoane = panouri.map(function (p, i) {
      n++;
      if (!p.id) p.id = 'fila-' + n;
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'tab-btn';
      b.id = 'fila-btn-' + n;
      b.setAttribute('role', 'tab');
      b.setAttribute('aria-controls', p.id);
      b.textContent = p.getAttribute('data-tab');
      p.setAttribute('role', 'tabpanel');
      p.setAttribute('aria-labelledby', b.id);
      b.addEventListener('click', function () { arata(i, true); });
      b.addEventListener('keydown', function (e) {
        var k = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
        if (k) { e.preventDefault(); var j = (i + k + panouri.length) % panouri.length; arata(j, true); butoane[j].focus(); }
      });
      lista.appendChild(b);
      return b;
    });
    box.insertBefore(lista, box.firstChild);
    var hint = box.getAttribute('data-tabs-hint');
    if (hint) { var h = document.createElement('p'); h.className = 'tab-hint'; h.textContent = hint; box.insertBefore(h, lista); }
    var urm = box.getAttribute('data-tabs-next');
    if (urm) panouri.forEach(function (p, i) {
      var j = (i + 1) % panouri.length;
      var nb = document.createElement('button');
      nb.type = 'button'; nb.className = 'tab-next';
      nb.textContent = panouri[j].getAttribute('data-tab') + ' →';
      nb.addEventListener('click', function () { arata(j, true); box.scrollIntoView({ behavior: 'smooth', block: 'start' }); if (butoane[j]) butoane[j].focus({ preventScroll: true }); });   // v241 (X2)
      p.appendChild(nb);
    });
    box.classList.add('tabs-on');
    var activ = 0;
    function arata(i, dinClic) {
      // v80: trecerea între file: panoul nou intră glisând din partea în care merge utilizatorul
      var dir = i > activ ? 1 : (i < activ ? -1 : 0);
      // v81: bara cu file rămâne pe loc pe ecran (fără salt de pagină la schimbarea panoului)
      var sus0 = dinClic ? lista.getBoundingClientRect().top : null;
      panouri.forEach(function (p, j) {
        p.hidden = j !== i;
        p.classList.remove('intra-dr', 'intra-st');
        if (j === i && dinClic && dir) { void p.offsetWidth; p.classList.add(dir > 0 ? 'intra-dr' : 'intra-st'); }
      });
      activ = i;
      if (sus0 !== null) { var d = lista.getBoundingClientRect().top - sus0; if (Math.abs(d) > 1) window.scrollBy(0, d); }
      box.style.setProperty('--fila', i);
      box.style.setProperty('--file', panouri.length);
      butoane.forEach(function (b, j) {
        b.setAttribute('aria-selected', j === i ? 'true' : 'false');
        b.tabIndex = j === i ? 0 : -1;
      });
      // listele „pe un rând” își recalculează rândurile după ce panoul devine vizibil
    }
    arata(0, false);
    // pe telefon: glisare la stânga / la dreapta
    var x0 = null, y0 = null;
    box.addEventListener('touchstart', function (e) { var t = e.touches[0]; x0 = t.clientX; y0 = t.clientY; }, { passive: true });
    box.addEventListener('touchend', function (e) {
      if (x0 === null) return;
      var t = e.changedTouches[0], dx = t.clientX - x0, dy = t.clientY - y0; x0 = null;
      if (Math.abs(dx) > 60 && Math.abs(dx) > Math.abs(dy) * 1.5) {
        var j = Math.max(0, Math.min(panouri.length - 1, activ + (dx < 0 ? 1 : -1)));
        if (j !== activ) arata(j, true);
      }
    }, { passive: true });
    grupuri.push({ panouri: panouri, arata: arata });
  });
  // Legăturile din meniu (#parteneri, #rosia...) deschid fila care conține ținta.
  function deschideFila(id) {
    var t = id && document.getElementById(id);
    if (!t) return false;
    var gasit = false;
    grupuri.forEach(function (g) {
      g.panouri.forEach(function (p, i) { if (p === t || p.contains(t)) { g.arata(i, true); gasit = true; } });
    });
    return gasit;
  }
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[href^="#"]');
    if (!a) return;
    var id = decodeURIComponent(a.getAttribute('href').slice(1));
    if (deschideFila(id)) {
      var t = document.getElementById(id);
      var box = t.closest('[data-tabs]');
      setTimeout(function () { (box || t).scrollIntoView({ behavior: 'smooth', block: 'start' }); }, 0);
      e.preventDefault();
      history.replaceState(null, '', '#' + id);
    }
  });
  if (location.hash) deschideFila(decodeURIComponent(location.hash.slice(1)));
})();

// v87: după semnare. Linkul de semnare se deschide în altă filă; când omul revine pe pagina noastră,
// îi arătăm o fâșie cu butoanele de distribuire. Nu știm dacă a semnat cu adevărat, de aceea textul e o întrebare.
(function () {
  var CHEIE = 'rfn-semneaza-clic', share = document.querySelector('#semneaza .share');
  if (!share) return;
  function citeste() { try { return +sessionStorage.getItem(CHEIE) || 0; } catch (e) { return 0; } }
  function scrie(v) { try { if (v) sessionStorage.setItem(CHEIE, String(v)); else sessionStorage.removeItem(CHEIE); } catch (e) {} }
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[href*="eci.ec.europa.eu"]');
    if (a) scrie(Date.now());
  });
  var fasie = document.createElement('div');
  fasie.className = 'back-strip'; fasie.setAttribute('role', 'status'); fasie.hidden = true;
  fasie.innerHTML = T('<p class="back-text"><strong>Ai semnat? Mulțumim!</strong> Acum adu încă un om:</p>',
                      '<p class="back-text"><strong>Have you signed? Thank you!</strong> Now bring one more person:</p>') +
    '<button type="button" class="back-close" aria-label="' + T('Închide', 'Close') + '">×</button>';
  var copie = share.cloneNode(true), et = copie.querySelector('.share-label');
  if (et) et.remove();
  fasie.insertBefore(copie, fasie.querySelector('.back-close'));
  var voce = document.getElementById('voce');
  if (voce) {
    var lv = document.createElement('a');
    lv.className = 'back-voice'; lv.href = '#voce';
    lv.addEventListener('click', function () { fasie.hidden = true; });
    lv.textContent = T('Tu a cui voce ești? Fă-ți imaginea „Sunt vocea…” →', 'Whose voice are you? Make your ‘I am the voice of…’ image →');
    fasie.insertBefore(lv, fasie.querySelector('.back-close'));
  }
  document.body.appendChild(fasie);
  fasie.querySelector('.back-close').addEventListener('click', function () { fasie.hidden = true; });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !fasie.hidden) fasie.hidden = true; });   // v241 (X2)
  function verifica() {
    var t = citeste();
    if (document.visibilityState === 'visible' && t && Date.now() - t > 8000) { scrie(0); fasie.hidden = false; }
  }
  document.addEventListener('visibilitychange', verifica);
  window.addEventListener('focus', verifica);
  window.addEventListener('pageshow', verifica);
})();

// v71: „Copiază linkul” și, pe telefoane, meniul de distribuire al sistemului.
(function () {
  Array.prototype.forEach.call(document.querySelectorAll('.share'), function (box) {
    var url = box.getAttribute('data-share-url'), text = box.getAttribute('data-share-text');
    var copy = box.querySelector('.share-copy'), nat = box.querySelector('.share-native');
    if (copy && navigator.clipboard) {
      copy.hidden = false;
      copy.addEventListener('click', function () {
        navigator.clipboard.writeText(url).then(function () {
          var t = copy.textContent; copy.textContent = T('Link copiat', 'Link copied'); rfnAnunta(copy.textContent); setTimeout(function () { copy.textContent = t; }, 2000);
        }).catch(function () {});
      });
    }
    // numai pe telefoane și tablete: pe calculator, meniul sistemului e neclar (Alex, 18.11.2026)
    if (nat && navigator.share && window.matchMedia('(pointer: coarse)').matches) {
      nat.hidden = false;
      nat.addEventListener('click', function () { navigator.share({ title: T('Drepturi pentru Natură', 'Rights for Nature'), text: text, url: url }).catch(function () {}); });
    }
  });
})();

// v77: navigare între secțiuni: pe calculator, o coloană de puncte în dreapta; pe telefon, butonul ☰ din bara de jos.
// v127 (N1): un singur meniu. Punctele și foaia de jos se fac din lista meniului de telefon (aceeași ca în antet și în
// subsol), deci au aceleași secțiuni, în aceeași ordine și cu aceleași nume; secțiunea curentă e marcată peste tot.
(function () {
  var sursa = document.querySelector('#meniu-mobil .nav-list');
  if (!sursa) return;
  var lista = Array.prototype.slice.call(sursa.querySelectorAll(':scope > li > a[data-sec]'))
    .map(function (a) { return [a.getAttribute('data-sec'), a.textContent]; })
    .filter(function (x) { return document.getElementById(x[0]); });
  if (!lista.length) return;
  // coloana de puncte
  var rail = document.createElement('nav'); rail.className = 'section-rail'; rail.setAttribute('aria-label', T('Secțiunile paginii, puncte', 'Page sections, dots'));
  lista.forEach(function (x) {
    var a = document.createElement('a'); a.href = '#' + x[0]; a.className = 'rail-link'; a.setAttribute('data-sec', x[0]);
    a.innerHTML = '<span class="nav-dot" aria-hidden="true"></span><span class="nav-label"></span>';
    a.querySelector('.nav-label').textContent = x[1];
    rail.appendChild(a);
  });
  document.body.appendChild(rail);
  // foaia de pe telefon: aceeași listă ca meniul de sus
  var bar = document.getElementById('bara-semneaza');
  var sheet = document.createElement('div'); sheet.className = 'section-sheet'; sheet.id = 'foaie-sectiuni'; sheet.hidden = true;
  var nav = document.createElement('nav'); nav.setAttribute('aria-label', T('Secțiunile paginii, de jos', 'Page sections, at the bottom'));
  nav.innerHTML = '<p class="sheet-title">' + T('Mergi la', 'Go to') + '</p>';
  nav.appendChild(sursa.cloneNode(true));
  sheet.appendChild(nav);
  document.body.appendChild(sheet);
  if (bar) {
    var b = document.createElement('button'); b.type = 'button'; b.className = 'sheet-toggle';
    b.setAttribute('aria-controls', 'foaie-sectiuni'); b.setAttribute('aria-expanded', 'false');
    b.innerHTML = '<span aria-hidden="true">☰</span>'; b.setAttribute('aria-label', T('Secțiunile paginii', 'Page sections')); b.title = T('Secțiunile paginii', 'Page sections');
    bar.insertBefore(b, bar.firstChild);
    // v241 (X2): la deschidere, focusul intră în foaie; la Escape revine pe ☰; foaia se închide când focusul iese din ea
    var inchide = function (focus) { if (sheet.hidden) return; sheet.hidden = true; b.setAttribute('aria-expanded', 'false'); if (focus) b.focus(); };
    b.addEventListener('click', function () { var d = sheet.hidden; sheet.hidden = !d; b.setAttribute('aria-expanded', d ? 'true' : 'false'); if (d) { var f = sheet.querySelector('a'); if (f) f.focus(); } });
    sheet.addEventListener('click', function (e) { if (e.target.closest('a')) inchide(false); });
    sheet.addEventListener('focusout', function (e) { if (e.relatedTarget && !sheet.contains(e.relatedTarget) && e.relatedTarget !== b) inchide(false); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') inchide(true); });
    document.addEventListener('click', function (e) { if (!sheet.hidden && !sheet.contains(e.target) && !b.contains(e.target)) inchide(false); });
  }
  // în antet, după o apăsare, lista de la „Oamenii” se închide (altfel rămâne deschisă cât timp linkul are focusul)
  Array.prototype.forEach.call(document.querySelectorAll('.nav a'), function (a) {
    a.addEventListener('click', function () { setTimeout(function () { a.blur(); }, 0); });
  });
  // secțiunea curentă, în toate listele
  var curent = null;
  function marcheaza() {
    var y = window.innerHeight * 0.35, gasit = lista[0][0];
    lista.forEach(function (x) { var el = document.getElementById(x[0]); if (el.getBoundingClientRect().top <= y) gasit = x[0]; });
    rail.classList.toggle('is-shown', window.scrollY > 300);
    if (gasit === curent) return;
    curent = gasit;
    Array.prototype.forEach.call(document.querySelectorAll('[data-sec]'), function (a) {
      var on = a.getAttribute('data-sec') === gasit;
      a.classList.toggle('is-current', on);
      if (on) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current');
    });
  }
  var t;
  window.addEventListener('scroll', function () { if (t) return; t = requestAnimationFrame(function () { t = null; marcheaza(); }); }, { passive: true });
  window.addEventListener('resize', marcheaza);
  marcheaza();
})();


// v78: contorul se actualizează singur. O acțiune GitHub citește registrul Comisiei la fiecare 3 ore și scrie
// data/contor.json în depozit; pagina îl citește de acolo (cifrele din pagină rămân dacă fișierul nu se poate citi).
(function () {
  var URL = 'https://raw.githubusercontent.com/alexgavan/drepturipentrunatura/main/data/contor.json';
  if (!window.fetch) return;
  var nr = function (n) { return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, RFN_EN ? ',' : '\u00a0'); };   // v249 (E4): virgulă la mii, în engleză
  var pct = function (a, b) { return RFN_EN ? (a / b * 100).toFixed(1) + '%' : (a / b * 100).toFixed(1).replace('.', ',') + '\u00a0%'; };   // v220: „7.1%” în engleză
  var num = function (t) { return parseInt(String(t).replace(/\D/g, ''), 10); };
  var gata = function () {
    document.documentElement.setAttribute('data-contor', 'gata');
    try { document.dispatchEvent(new Event('contor-gata')); } catch (e) {}
  };
  // v127 (D1): „Actualizat azi la …”: ora la care cifrele noi au fost citite din registru (citit_la, în UTC),
  // arătată în ora vizitatorului
  var actualizat = function (iso) {
    var el = document.querySelector('.meter-update'), t = el && el.querySelector('.meter-update-text');
    var d = iso ? new Date(iso) : null;
    if (!t || !d || isNaN(d)) return;
    var zi = function (x) { return x.getFullYear() + '-' + x.getMonth() + '-' + x.getDate(); };
    var azi = new Date(), ieri = new Date(azi.getTime() - 864e5);
    var ora = String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0');
    var luni = ['ianuarie', 'februarie', 'martie', 'aprilie', 'mai', 'iunie', 'iulie', 'august', 'septembrie', 'octombrie', 'noiembrie', 'decembrie'];
    var cand = zi(d) === zi(azi) ? 'azi la ' + ora : zi(d) === zi(ieri) ? 'ieri la ' + ora : 'pe ' + d.getDate() + ' ' + luni[d.getMonth()] + ', la ' + ora;
    if (RFN_EN) {   // v220
      var months = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
      cand = zi(d) === zi(azi) ? 'today at ' + ora : zi(d) === zi(ieri) ? 'yesterday at ' + ora : 'on ' + d.getDate() + ' ' + months[d.getMonth()] + ', at ' + ora;
    }
    t.textContent = T('Actualizat ', 'Updated ') + cand + T(', din registrul Comisiei Europene.', ', from the European Commission’s register.');
    el.hidden = false;
  };
  fetch(URL, { cache: 'no-cache' }).then(function (r) { return r.ok ? r.json() : null; }).then(function (d) {
    if (!d || typeof d.total !== 'number') return gata();
    actualizat(d.citit_la);
    try { document.dispatchEvent(new CustomEvent('contor-date', { detail: d })); } catch (e) {}
    Array.prototype.forEach.call(document.querySelectorAll('[data-contor]'), function (m) {
      var v = d[m.getAttribute('data-contor')], din = num(m.getAttribute('data-din'));
      if (typeof v !== 'number' || !din) return;
      var b = m.querySelector('.meter-num b'), fill = m.querySelector('.meter-fill'), nota = m.querySelector('.meter-note'), tr = m.querySelector('.meter-track');
      if (b) { b.setAttribute('data-final', nr(v)); b.textContent = nr(v); }
      if (fill) fill.style.setProperty('--p', Math.min(100, v / din * 100).toFixed(2) + '%');
      if (nota) nota.textContent = pct(v, din) + ' ' + m.getAttribute('data-nota');
      if (tr) tr.setAttribute('aria-label', m.getAttribute('data-nume') + ': ' + nr(v) + ' ' + deNr(v) + T('semnături din ', 'signatures out of ') + m.getAttribute('data-aria') + nr(din) + T(', adică ', ', that is ') + pct(v, din));
    });
    Array.prototype.forEach.call(document.querySelectorAll('[data-contor-nr]'), function (el) {
      var v = d[el.getAttribute('data-contor-nr')]; if (typeof v === 'number') el.textContent = nr(v);
    });
    Array.prototype.forEach.call(document.querySelectorAll('[data-contor-de]'), function (el) {
      var v = d[el.getAttribute('data-contor-de')]; if (typeof v === 'number') el.textContent = deNr(v);
    });
    gata();
  }).catch(gata);
})();

// v90: adresa de contact se compune aici, din bucăți inversate, ca să nu apară în HTML (fără link, Alex, 18.11.2026)
(function () {
  Array.prototype.forEach.call(document.querySelectorAll('.join-mail[data-u]'), function (el) {
    var r = function (s) { return s.split('').reverse().join(''); };
    el.textContent = r(el.getAttribute('data-u')) + String.fromCharCode(64) + r(el.getAttribute('data-d'));
  });
})();

// v104: „Fii vocea naturii”, pe site-ul nostru. Imaginea se desenează în browser, pe canvas;
// poza aleasă nu pleacă de pe dispozitiv. Ideea uneltei vine de la Pachamama România (voce.pachamamaromania.ro).
(function () {
  var sec = document.getElementById('voce'), cv = document.getElementById('voce-canvas');
  if (!sec || !cv || !cv.getContext) return;
  var ctx = cv.getContext('2d');
  var C = { indigo: '#2C367E', yellow: '#FFF278', orange: '#FF774A', paper: '#ffffff' };
  var FD = '"RFN Display", "Archivo", "Helvetica Neue", Arial, sans-serif';
  var FM = '"RFN Mono", "Space Mono", ui-monospace, Menlo, monospace';
  var SITE = T('drepturipentrunatura.ro', 'drepturipentrunatura.ro/en');
  var st = { mod: 'profil', format: 'postare',
             poza: { profil: null, postare: null },
             ultima: { profil: null, postare: null },   // v115: poza scoasă cu „Fără poză”, ca să poată fi pusă la loc
             poz: { profil: { z: 1, x: 0, y: 0 }, postare: { z: 1, x: 0, y: 0 } } };
  var inLoc = document.getElementById('voce-loc'), inPoza = document.getElementById('voce-poza');
  var zoom = document.getElementById('voce-zoom'), zoomEt = document.getElementById('voce-zoom-et');
  var muta = document.getElementById('voce-muta'), fara = document.getElementById('voce-fara');
  var etPoza = document.getElementById('voce-et-poza'), pasFormat = document.getElementById('voce-pas-format');
  var txt = document.getElementById('voce-text');
  var semnat = document.getElementById('voce-semnat');   // v151 (C5)
  function aSemnat() { return !!(semnat && semnat.checked); }
  function img(src) { var i = new Image(); i.onload = desen; i.src = src; return i; }
  var sigla = img(sec.getAttribute('data-sigla')), libelula = img(sec.getAttribute('data-libelula'));
  // v114: la postare, până își alege omul poza, apare o fotografie de exemplu (Alex Găvan)
  // v151 (R1): fotografia se încarcă abia când unealta ajunge aproape de ecran sau când omul alege „Postare”
  var exSrc = sec.getAttribute('data-exemplu'), exemplu = null;
  if (exSrc) { exemplu = new Image(); exemplu.onload = function () { desen(); }; st.poza.postare = exemplu; }
  function incarcaExemplu() { if (exemplu && !exemplu.getAttribute('src')) exemplu.src = exSrc; }
  if (exemplu) {
    if ('IntersectionObserver' in window) {
      var ioEx = new IntersectionObserver(function (e) {
        if (e.some(function (x) { return x.isIntersecting; })) { incarcaExemplu(); ioEx.disconnect(); }
      }, { rootMargin: '400px 0px' });
      ioEx.observe(cv);
    } else incarcaExemplu();
  }
  function gata(i) { return i && i.complete && i.naturalWidth > 0; }
  // v151 (C1): pe telefoanele care pot trimite fișiere din pagină, imaginea pleacă direct în aplicații (Web Share API).
  // Imaginea se pregătește după fiecare schimbare, ca trimiterea să pornească imediat la apăsare.
  var poateTrimite = false, blobGata = null, tBlob = null;
  try {
    poateTrimite = !!(navigator.share && navigator.canShare && window.matchMedia && matchMedia('(pointer: coarse)').matches &&
      navigator.canShare({ files: [new File([new Blob(['x'], { type: 'image/jpeg' })], 'proba.jpg', { type: 'image/jpeg' })] }));
  } catch (e) { poateTrimite = false; }
  function pregatesteBlob() {
    if (!poateTrimite) return;
    clearTimeout(tBlob);
    tBlob = setTimeout(function () { cv.toBlob(function (bl) { if (bl) blobGata = bl; }, 'image/jpeg', 0.92); }, 250);   // v156: JPG, nu PNG
  }

  function locul() {
    var v = (inLoc.value || '').replace(/\s+/g, ' ').trim();
    return v || T('naturii', 'nature');
  }
  // v157 (Alex, 22.11.2026): când locul e „naturii”, întrebarea îl include și pe cel care primește imaginea;
  // la un loc anume rămâne „Tu a cui voce ești?” (locul e scris liber, poate fi și la plural).
  function intrebare() {
    return locul().toLowerCase() === T('naturii', 'nature') ? T('Îi dai și tu voce?', 'Will you give it a voice too?') : T('Tu a cui voce ești?', 'Whose voice are you?');
  }
  function mari(s) { try { return s.toLocaleUpperCase(T('ro-RO', 'en-GB')); } catch (e) { return s.toUpperCase(); } }
  function dim() {
    if (st.mod === 'profil') return [1080, 1080];
    return st.format === 'story' ? [1080, 1920] : [1080, 1350];
  }

  // Poza, acoperind dreptunghiul dat, cu mărirea și mutarea alese (mutarea nu lasă margini goale).
  function poza(x, y, w, h) {
    var p = st.poza[st.mod], o = st.poz[st.mod];
    if (!gata(p)) return false;
    var s = Math.max(w / p.naturalWidth, h / p.naturalHeight) * o.z;
    var dw = p.naturalWidth * s, dh = p.naturalHeight * s;
    var mx = (dw - w) / 2, my = (dh - h) / 2;
    o.x = Math.max(-mx, Math.min(mx, o.x)); o.y = Math.max(-my, Math.min(my, o.y));
    ctx.drawImage(p, x + (w - dw) / 2 + o.x, y + (h - dh) / 2 + o.y, dw, dh);
    return true;
  }
  function libelulaFundal(cx, cy, w, alfa) {
    if (!gata(libelula)) return;
    var h = w * libelula.naturalHeight / libelula.naturalWidth;
    ctx.save(); ctx.globalAlpha = alfa; ctx.drawImage(libelula, cx - w / 2, cy - h / 2, w, h); ctx.restore();
  }

  // Text pe arc: sus se citește în sensul acelor de ceas, jos invers, ca literele să stea drepte.
  function arc(text, cx, cy, r, centru, font, culoare, jos, spatiere) {
    ctx.save(); ctx.font = font; ctx.fillStyle = culoare; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    var ch = Array.from(text), lat = ch.map(function (c) { return ctx.measureText(c).width + spatiere; });
    var total = lat.reduce(function (a, b) { return a + b; }, 0) - spatiere, a = centru + (jos ? 1 : -1) * total / r / 2;
    ch.forEach(function (c, i) {
      var m = a + (jos ? -1 : 1) * (lat[i] - spatiere) / r / 2;
      ctx.save(); ctx.translate(cx + r * Math.cos(m), cy + r * Math.sin(m));
      ctx.rotate(m + (jos ? -1 : 1) * Math.PI / 2); ctx.fillText(c, 0, 0); ctx.restore();
      a += (jos ? -1 : 1) * lat[i] / r;
    });
    ctx.restore();
    return total;
  }
  function marimeArc(text, font, maxLat, start, min, spatiere) {
    var m = start;
    for (; m > min; m -= 2) {
      ctx.font = font.replace('{m}', m);
      var w = Array.from(text).reduce(function (a, c) { return a + ctx.measureText(c).width + spatiere; }, 0);
      if (w <= maxLat) break;
    }
    return m;
  }

  function profil() {
    var W = 1080, c = W / 2, inel = 132, rPoza = c - inel;
    ctx.fillStyle = C.indigo; ctx.fillRect(0, 0, W, W);
    ctx.save(); ctx.beginPath(); ctx.arc(c, c, rPoza + 2, 0, Math.PI * 2); ctx.clip();
    if (!poza(c - rPoza, c - rPoza, rPoza * 2, rPoza * 2)) libelulaFundal(c, c, 640, .16);
    ctx.restore();
    var rText = c - inel / 2;
    ctx.save(); ctx.lineWidth = inel; ctx.strokeStyle = C.yellow; ctx.beginPath(); ctx.arc(c, c, rText, 0, Math.PI * 2); ctx.stroke(); ctx.restore();
    var jos = mari(aSemnat() ? T('Am semnat · ', 'I signed · ') + intrebare() : intrebare()), spJos = 4;
    ctx.font = '700 40px ' + FM;
    var latJosEst = Array.from(jos).reduce(function (a, ch) { return a + ctx.measureText(ch).width + spJos; }, 0);
    var sus = mari(T('Sunt vocea ', 'I am the voice of ') + locul()), spSus = 3;
    var mSus = marimeArc(sus, '700 {m}px ' + FD, Math.min(rText * 4.1, 2 * Math.PI * rText - latJosEst - 160), 76, 30, spSus);
    var latSus = arc(sus, c, c, rText, -Math.PI / 2, '700 ' + mSus + 'px ' + FD, C.indigo, false, spSus);
    var latJos = arc(jos, c, c, rText, Math.PI / 2, '700 40px ' + FM, C.indigo, true, spJos);
    // două puncte portocalii, la jumătatea distanței dintre cele două texte
    var capSus = latSus / rText / 2, capJos = latJos / rText / 2;
    var golDr = (Math.PI / 2 - capJos) - (-Math.PI / 2 + capSus);
    [(-Math.PI / 2 + capSus) + golDr / 2, (Math.PI * 1.5 - capSus) - golDr / 2].forEach(function (u) {
      if (golDr < 0.12) return;
      ctx.fillStyle = C.orange; ctx.beginPath(); ctx.arc(c + rText * Math.cos(u), c + rText * Math.sin(u), 12, 0, Math.PI * 2); ctx.fill();
    });
  }

  function randuri(text, maxLat, marime) {
    ctx.font = '700 ' + marime + 'px ' + FD;
    // v241 (X8): un cuvânt prea lung, cu cratime, se rupe la cratimă
    var cuv = [], r = [], cur = '';
    text.split(' ').forEach(function (w) {
      if (w.indexOf('-') > 0 && ctx.measureText(w).width > maxLat) { var p = w.split('-'); p.forEach(function (x, k) { cuv.push({ t: k < p.length - 1 ? x + '-' : x, lipit: k > 0 }); }); }
      else cuv.push({ t: w, lipit: false });
    });
    for (var i = 0; i < cuv.length; i++) {
      var t = cur ? cur + (cuv[i].lipit ? '' : ' ') + cuv[i].t : cuv[i].t;
      if (ctx.measureText(t).width <= maxLat || !cur) cur = t; else { r.push(cur); cur = cuv[i].t; }
    }
    if (cur) r.push(cur);
    var lat = Math.max.apply(null, r.map(function (x) { return ctx.measureText(x).width; }));
    return { r: r, ok: lat <= maxLat };
  }

  function postare() {
    var d = dim(), W = d[0], H = d[1], m = 72, maxLat = W - 2 * m;
    // la story, aplicațiile acoperă susul și josul imaginii: textul și sigla stau mai înăuntru
    var sus = st.format === 'story' ? 190 : m, jos = st.format === 'story' ? 280 : m;
    ctx.fillStyle = C.indigo; ctx.fillRect(0, 0, W, H);
    var arePoza = poza(0, 0, W, H);
    if (!arePoza) libelulaFundal(W / 2, H * .38, 820, .14);
    else {
      var g = ctx.createLinearGradient(0, H * .4, 0, H);
      g.addColorStop(0, 'rgba(44,54,126,0)'); g.addColorStop(.55, 'rgba(44,54,126,.78)'); g.addColorStop(1, 'rgba(44,54,126,.95)');
      ctx.fillStyle = g; ctx.fillRect(0, H * .4, W, H * .6);
      var gs = ctx.createLinearGradient(0, 0, 0, 300);
      gs.addColorStop(0, 'rgba(17,21,24,.45)'); gs.addColorStop(1, 'rgba(17,21,24,0)');
      ctx.fillStyle = gs; ctx.fillRect(0, 0, W, 300);
    }
    if (gata(sigla)) { var sw = 230, sh = sw * sigla.naturalHeight / sigla.naturalWidth; ctx.drawImage(sigla, m, sus - 10, sw, sh); }
    // de jos în sus: adresa, linia, locul, „Sunt vocea”
    var y = H - jos;
    ctx.fillStyle = C.paper; ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic';
    ctx.font = '700 30px ' + FM; ctx.fillText(T('Semnează pe ', 'Sign at ') + SITE, m, y);
    y -= 50; ctx.font = '600 46px ' + FD; ctx.fillText(intrebare(), m, y);
    y -= 50; ctx.fillStyle = C.yellow; ctx.fillRect(m, y, maxLat, 4);
    var loc = mari(locul()), mar = 190, rez;
    for (; mar >= 56; mar -= 4) { rez = randuri(loc, maxLat, mar); if (rez.ok && rez.r.length <= 3) break; }
    ctx.font = '700 ' + mar + 'px ' + FD; ctx.fillStyle = C.yellow;
    var lh = mar * .98; y -= 44;
    for (var i = rez.r.length - 1; i >= 0; i--) { ctx.fillText(rez.r[i], m - mar * .04, y); y -= lh; }
    y += lh - mar * .82 - 30;
    ctx.fillStyle = C.paper; ctx.font = '700 54px ' + FM;
    ctx.fillText(mari(T('Sunt vocea', 'I am the voice of')), m, y);
    if (aSemnat()) { ctx.fillStyle = C.yellow; ctx.font = '700 34px ' + FM; ctx.fillText(mari(T('Am semnat', 'I signed')), m, y - 76); }
  }

  function desen() {
    var d = dim();
    if (cv.width !== d[0]) cv.width = d[0];
    if (cv.height !== d[1]) cv.height = d[1];
    ctx.clearRect(0, 0, cv.width, cv.height);
    if (st.mod === 'profil') profil(); else postare();
    pregatesteBlob();
  }

  function textPostare() {
    if (RFN_EN) return 'I am the voice of ' + locul() + '.\n\n' +   // v220
      'A river cannot say what is happening to it. Nor can a forest.\n\n' +
      (aSemnat() ? 'I signed' : 'I support') + ' the European citizens’ initiative ‘Rights for Nature’, which calls for a European Union law under which nature has rights and people to defend it.\n\n' +
      (aSemnat() ? 'Sign too, it takes a minute: ' : 'Sign, it takes a minute: ') + SITE + '\n\n' +
      intrebare();
    return 'Sunt vocea ' + locul() + '.\n\n' +
      'Un râu nu poate spune ce i se întâmplă. Nici o pădure.\n\n' +
      (aSemnat() ? 'Am semnat' : 'Susțin') + ' inițiativa cetățenească europeană „Drepturi pentru Natură”, care cere o lege a Uniunii Europene prin care natura să aibă drepturi și oameni care s-o apere.\n\n' +
      (aSemnat() ? 'Semnează și tu, durează un minut: ' : 'Semnează, durează un minut: ') + SITE + '\n\n' +
      intrebare();
  }

  function stare() {
    var arePoza = !!st.poza[st.mod];
    sec.querySelectorAll('[data-mod]').forEach(function (b) { b.setAttribute('aria-pressed', String(b.getAttribute('data-mod') === st.mod)); });
    sec.querySelectorAll('[data-format]').forEach(function (b) { b.setAttribute('aria-pressed', String(b.getAttribute('data-format') === st.format)); });
    etPoza.textContent = st.mod === 'profil' ? T('1. Alege o poză cu tine', '1. Choose a photo of yourself') : T('1. Alege o poză cu locul tău', '1. Choose a photo of your place');
    pasFormat.hidden = st.mod === 'profil';
    // v115: butonul nu mai dispare după „Fără poză”: devine „Pune la loc…”
    var ultima = st.ultima[st.mod];
    fara.hidden = !(st.mod === 'postare' && (arePoza || ultima));
    fara.textContent = arePoza ? T('Fără poză: fundalul albastru', 'No photo: blue background')
      : (ultima === exemplu ? T('Pune la loc fotografia de exemplu', 'Put back the sample photo') : T('Pune la loc poza ta', 'Put back your photo'));
    muta.hidden = zoomEt.hidden = !arePoza;
    zoom.value = st.poz[st.mod].z;
    cv.classList.toggle('is-profil', st.mod === 'profil');
    txt.value = textPostare();
    // v241 (X2): previzualizarea își descrie imaginea; e oprire Tab doar când există o poză de mutat
    cv.tabIndex = arePoza ? 0 : -1;
    cv.setAttribute('aria-label', T('Previzualizare: ', 'Preview: ') + (st.mod === 'profil' ? T('poză de profil', 'profile picture') : (st.format === 'story' ? 'story' : T('postare', 'post'))) +
      T(' cu textul „Sunt vocea ', ' with the text ‘I am the voice of ') + locul() + T('”', '’') + (aSemnat() ? T(' și „Am semnat”', ' and ‘I signed’') : '') +
      (arePoza ? T('. Trage poza ca s-o muți; cu tastatura, folosește săgețile.', '. Drag the photo to move it; with the keyboard, use the arrow keys.') : '.'));
    desen();
  }

  sec.querySelectorAll('[data-mod]').forEach(function (b) {
    b.addEventListener('click', function () { st.mod = b.getAttribute('data-mod'); if (st.mod === 'postare') incarcaExemplu(); stare(); });
  });
  sec.querySelectorAll('[data-format]').forEach(function (b) {
    b.addEventListener('click', function () { st.format = b.getAttribute('data-format'); stare(); });
  });
  inLoc.addEventListener('input', stare);
  if (semnat) semnat.addEventListener('change', stare);
  inPoza.addEventListener('change', function () {
    var f = inPoza.files && inPoza.files[0]; if (!f) return;
    var mod = st.mod, i = new Image(), url = URL.createObjectURL(f);
    // v241 (X8): mesaj când fișierul ales nu e o imagine
    var err = sec.querySelector('.voce-eroare');
    if (!err) { err = document.createElement('p'); err.className = 'voce-eroare'; err.setAttribute('role', 'alert'); err.hidden = true; inPoza.closest('label, div').insertAdjacentElement('afterend', err); }
    err.hidden = true; err.textContent = '';
    i.onload = function () { st.poza[mod] = i; st.ultima[mod] = null; st.poz[mod] = { z: 1, x: 0, y: 0 }; stare(); };
    i.onerror = function () { URL.revokeObjectURL(url); err.textContent = T('Fișierul ales nu este o imagine. Alege o fotografie (JPG sau PNG).', 'The file you chose is not an image. Choose a photo (JPG or PNG).'); err.hidden = false; };
    i.src = url; inPoza.value = '';
  });
  fara.addEventListener('click', function () {
    if (st.poza[st.mod]) { st.ultima[st.mod] = st.poza[st.mod]; st.poza[st.mod] = null; }
    else if (st.ultima[st.mod]) { st.poza[st.mod] = st.ultima[st.mod]; st.ultima[st.mod] = null; }
    stare();
  });
  zoom.addEventListener('input', function () { st.poz[st.mod].z = +zoom.value; desen(); });

  // mutarea pozei: cu degetul sau mouse-ul, și cu săgețile
  var trag = null;
  cv.addEventListener('pointerdown', function (e) {
    if (!st.poza[st.mod]) return;
    trag = { x: e.clientX, y: e.clientY }; cv.setPointerCapture(e.pointerId); e.preventDefault();
  });
  cv.addEventListener('pointermove', function (e) {
    if (!trag) return;
    var k = cv.width / cv.getBoundingClientRect().width, o = st.poz[st.mod];
    o.x += (e.clientX - trag.x) * k; o.y += (e.clientY - trag.y) * k; trag = { x: e.clientX, y: e.clientY }; desen();
  });
  ['pointerup', 'pointercancel'].forEach(function (t) { cv.addEventListener(t, function () { trag = null; }); });
  cv.addEventListener('keydown', function (e) {
    var p = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key];
    if (!p || !st.poza[st.mod]) return;
    var pas = e.shiftKey ? 80 : 20, o = st.poz[st.mod];
    o.x += p[0] * pas; o.y += p[1] * pas; desen(); e.preventDefault();
  });

  function numeFisier() {
    var s = locul().toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
    return T('sunt-vocea-', 'i-am-the-voice-of-') + (s || T('naturii', 'nature')) + (st.mod === 'profil' ? '-profil' : '-' + st.format) + '.jpg';
  }
  function descarca() {
    cv.toBlob(function (b) {
      if (!b) return;
      var a = document.createElement('a'), u = URL.createObjectURL(b);
      a.href = u; a.download = numeFisier(); document.body.appendChild(a); a.click(); a.remove();
      setTimeout(function () { URL.revokeObjectURL(u); }, 4000);
    }, 'image/jpeg', 0.92);   // v156: imaginea se descarcă în JPG (Alex: „nu ar trebui să se descarce jpg și nu png?”)
  }
  var btnImg = document.getElementById('voce-descarca');
  btnImg.addEventListener('click', function () {
    desen();
    if (poateTrimite && blobGata) {
      var f = new File([blobGata], numeFisier(), { type: 'image/jpeg' });
      navigator.share({ files: [f] }).catch(function (e) { if (!e || e.name !== 'AbortError') descarca(); });
      return;
    }
    descarca();
  });
  if (poateTrimite) btnImg.textContent = T('Trimite imaginea', 'Share the image');
  var cop = document.getElementById('voce-copiaza');
  cop.addEventListener('click', function () {
    function ok() { var t = cop.textContent; cop.textContent = T('Text copiat', 'Text copied'); rfnAnunta(cop.textContent); setTimeout(function () { cop.textContent = t; }, 2000); }
    if (navigator.clipboard) navigator.clipboard.writeText(txt.value).then(ok, function () { txt.select(); });
    else { txt.select(); try { document.execCommand('copy'); ok(); } catch (e) {} }
  });

  stare();
  if (document.fonts && document.fonts.load) {
    Promise.all([document.fonts.load('700 80px ' + FD), document.fonts.load('700 40px ' + FM)]).then(desen, desen);
  }
})();

// v112: animația de pe primul ecran. Se încarcă după pagină, în mărimea potrivită ecranului; se oprește când primul
// ecran nu se vede; nu pornește deloc pentru cine a cerut mai puțină mișcare în sistem.
(function () {
  var v = document.querySelector('.hero-video');
  if (!v || !v.play) return;
  if (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  if (navigator.connection && navigator.connection.saveData) return; // v180 (E12): fără film la economisirea datelor
  function porneste() {
    var art = v.parentElement, r = art.getBoundingClientRect(), dpr = window.devicePixelRatio || 1;
    var lat = innerWidth <= 760 ? r.height * 0.48 * 1.5 : Math.max(r.width, r.height * 1.5);
    var px = lat * dpr;
    var mobil = innerWidth <= 760; // pe telefon, cel mult 1920 px (date mobile)
    v.src = px > 2000 && !mobil ? v.getAttribute('data-src-hd') : px > 1300 ? v.getAttribute('data-src-md') : v.getAttribute('data-src');
    v.addEventListener('playing', function () { v.classList.add('is-playing'); }, { once: true });
    var pr = v.play(); if (pr && pr.catch) pr.catch(function () {});
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (e) {
        if (e[0].isIntersecting) { var q = v.play(); if (q && q.catch) q.catch(function () {}); } else v.pause();
      }, { threshold: 0.05 }).observe(art);
    }
  }
  // v151 (R3): după încărcarea paginii (ilustrația e deja afișată) și când browserul e liber; și la economisirea datelor
  var liber = window.requestIdleCallback ? function (f) { requestIdleCallback(f, { timeout: 2000 }); } : function (f) { setTimeout(f, 300); };
  if (document.readyState === 'complete') liber(porneste);
  else addEventListener('load', function () { liber(porneste); });
})();

// v124: fotografiile din benzi se încarcă doar când banda se apropie de ecran
(function () {
  var benzi = Array.prototype.slice.call(document.querySelectorAll('.quote-band-foto, .banda-foto, .problema-banda, .quote-art-libelula'));   // v241 (X3)
  if (!benzi.length) return;
  if (!('IntersectionObserver' in window)) { benzi.forEach(function (b) { b.classList.add('vede'); var v = b.querySelector('video[data-poster]'); if (v) v.poster = v.getAttribute('data-poster'); }); return; }
  // v241 (X3): afișul filmului de final se pune odată cu fundalul; observarea începe după încărcarea paginii (după ilustrația de sus)
  function vede(el) { el.classList.add('vede'); Array.prototype.forEach.call(el.querySelectorAll('video[data-poster]'), function (v) { if (!v.poster) v.poster = v.getAttribute('data-poster'); }); }
  var io5 = new IntersectionObserver(function (intrari) {
    intrari.forEach(function (e) { if (e.isIntersecting) { vede(e.target); io5.unobserve(e.target); } });
  }, { rootMargin: '900px 0px' });
  var porneste5 = function () { benzi.forEach(function (b) { io5.observe(b); }); };
  if (document.readyState === 'complete') porneste5(); else addEventListener('load', porneste5);
})();
// v124: în machetă, formularul de abonare nu trimite nimic până există contul de newsletter
(function () {
  var f = document.querySelector('.newsletter-form[data-ciorna]');
  if (!f) return;
  f.addEventListener('submit', function (e) {
    e.preventDefault();
    var n = f.querySelector('.nl-ciorna'); if (n) { n.textContent = T('În machetă: abonarea nu este încă activă. Formularul se activează după ce Fundația Centura Verde creează contul de newsletter.', 'In the mock-up: the subscription is not active yet. The form will be activated once Fundația Centura Verde creates the newsletter account.'); }
  });
})();

// v126: pe telefon, exemplele (Vâlsan, Roșia Montană) arată primul paragraf, iar restul se deschide cu „+”
(function () {
  Array.prototype.forEach.call(document.querySelectorAll('#valsan .example, #rosia .example'), function (ex) {
    var b = ex.querySelector('.ex-plus-rand .plus-btn');
    if (!b) return;
    var nume = (b.getAttribute('aria-label') || '').replace(/^(Mai mult|More): /, '');
    ex.classList.add('ex-plus-activ');
    b.addEventListener('click', function () {
      var d = ex.classList.toggle('ex-deschis');
      b.setAttribute('aria-expanded', d ? 'true' : 'false');
      b.textContent = d ? '\u2212' : '+';
      b.setAttribute('aria-label', (d ? T('Mai puțin: ', 'Less: ') : T('Mai mult: ', 'More: ')) + nume);
    });
  });
})();

// v127 (N4, aprobată de Alex): „Copiază linkul” sub fiecare răspuns. (N3, căutarea, a ieșit în v132: „scoate caută o întrebare”.)
(function () {
  var faq = document.querySelector('#intrebari .faq');
  if (!faq) return;
  var intrebari = Array.prototype.slice.call(faq.querySelectorAll('details.toggle[id]'));
  if (!intrebari.length) return;

  // N4: butonul „Copiază linkul” a ieșit în v143 (Alex: „scoate copiază linkul”); linkurile întrebărilor funcționează în continuare
  if (false) intrebari.forEach(function (d) {
    var corp = d.querySelector('.toggle-body');
    if (!corp) return;
    var p = document.createElement('p'); p.className = 'faq-link';
    var b = document.createElement('button'); b.type = 'button'; b.className = 'faq-copy'; b.textContent = 'Copiază linkul';
    var titlu = (d.querySelector('summary') || {}).textContent || '';
    b.setAttribute('aria-label', 'Copiază linkul întrebării: ' + titlu.trim());
    p.appendChild(b); corp.appendChild(p);
    b.addEventListener('click', function () {
      var url = location.origin + location.pathname + '#' + d.id;
      var spune = function (t) { b.textContent = t; rfnAnunta(t); clearTimeout(b._t); b._t = setTimeout(function () { b.textContent = 'Copiază linkul'; }, 2500); };
      var rezerva = function () {
        try { history.replaceState(null, '', '#' + d.id); } catch (e) {}
        spune('Linkul e în bara de adrese');
      };
      if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(url).then(function () { spune(T('Linkul a fost copiat', 'Link copied')); }, rezerva);
      else rezerva();
    });
  });

  // linkul unei întrebări: după ce scripturile au adăugat butoanele, întrebarea se aduce din nou sub antet
  // (fără animație, ca imaginile încărcate între timp să nu mute ținta; nu se mai corectează după ce omul derulează singur)
  var miscat = false;
  ['wheel', 'touchstart', 'keydown', 'mousedown'].forEach(function (ev) { window.addEventListener(ev, function () { miscat = true; }, { passive: true, once: true }); });
  var reia = function () {
    if (miscat) return;
    var id = decodeURIComponent((location.hash || '').slice(1)), el = id && document.getElementById(id);
    if (el && el.tagName === 'DETAILS' && faq.contains(el)) el.scrollIntoView({ block: 'start', behavior: 'instant' });
  };
  setTimeout(reia, 0);
  window.addEventListener('load', function () { reia(); setTimeout(reia, 700); });
})();

// v129: creditul fotografiilor (aparatul foto și numele) apare treptat la derulare, ca pe centuraverde.ro
(function () {
  var cr = Array.prototype.slice.call(document.querySelectorAll('.foto-credit-banda'));
  if (!cr.length || !document.documentElement.classList.contains('anim')) return;
  var t = null;
  var f = function () {
    t = null;
    var vh = window.innerHeight;
    cr.forEach(function (c) {
      var top = c.getBoundingClientRect().top;
      var o = Math.max(0, Math.min(1, (vh * 0.95 - top) / (vh * 0.45)));
      c.style.setProperty('--credit-o', o.toFixed(3));
    });
  };
  window.addEventListener('scroll', function () { if (!t) t = requestAnimationFrame(f); }, { passive: true });
  window.addEventListener('resize', f);
  f();
})();

// v129 (M1): rândurile glisante de pe telefon au puncte (sau o bară) și „1 / 5”; prima dată se mișcă puțin
(function () {
  var mq = window.matchMedia('(max-width: 760px)');
  var redus = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  Array.prototype.forEach.call(document.querySelectorAll('.rights, .keeps-cards, .steps.steps-4, .lessons, .docs-strip .docs, #drumul .timeline, .faq-group > .toggles, .patterns, .band-castig .gains'), function (r) {
    var items = Array.prototype.slice.call(r.children);
    if (items.length < 2) return;
    var nav = document.createElement('div'); nav.className = 'swipe-nav'; nav.setAttribute('aria-hidden', 'true');
    var dots = [], bar = null;
    if (items.length <= 8) items.forEach(function () { var d = document.createElement('span'); d.className = 'swipe-dot'; nav.appendChild(d); dots.push(d); });
    else { bar = document.createElement('span'); bar.className = 'swipe-bar'; bar.appendChild(document.createElement('span')); nav.appendChild(bar); }
    var cnt = document.createElement('span'); cnt.className = 'swipe-count'; nav.appendChild(cnt);
    r.parentNode.insertBefore(nav, r.nextSibling);
    var curent = -1;
    function update() {
      if (!mq.matches) return;
      var pas = items[1].getBoundingClientRect().left - items[0].getBoundingClientRect().left;
      var i = pas > 0 ? Math.round(r.scrollLeft / pas) : 0;
      if (r.scrollLeft + r.clientWidth >= r.scrollWidth - 2) i = items.length - 1;
      i = Math.max(0, Math.min(items.length - 1, i));
      if (i === curent) return;
      curent = i;
      dots.forEach(function (d, k) { d.classList.toggle('is-on', k === i); });
      if (bar) bar.firstChild.style.width = ((i + 1) / items.length * 100) + '%';
      cnt.textContent = (i + 1) + ' / ' + items.length;
    }
    var raf = null;
    r.addEventListener('scroll', function () { if (!raf) raf = requestAnimationFrame(function () { raf = null; update(); }); }, { passive: true });
    window.addEventListener('resize', function () { curent = -1; update(); });
    update();
    if (!redus && 'IntersectionObserver' in window) {
      var io = new IntersectionObserver(function (e) {
        if (!e[0].isIntersecting || !mq.matches) return;
        io.disconnect();
        if (r.scrollLeft > 4) return;
        r.classList.add('swipe-hint');
        setTimeout(function () { r.classList.remove('swipe-hint'); }, 1700);
      }, { threshold: 0.7 });
      io.observe(r);
    }
  });
})();

// v129 (M9): pe telefon, paragraful despre proiectul rezoluției se deschide cu „+”
(function () {
  var card = document.querySelector('#drumul .aside-card'), b = card && card.querySelector('.comisia-plus-rand .plus-btn');
  if (!b) return;
  b.addEventListener('click', function () {
    var d = !card.classList.contains('comisia-deschis');
    card.classList.toggle('comisia-deschis', d);
    b.setAttribute('aria-expanded', d ? 'true' : 'false');
    b.textContent = d ? '−' : '+';
    b.setAttribute('aria-label', (d ? T('Mai puțin', 'Less') : T('Mai mult', 'More')) + T(': cum lucrăm', ': how we work'));
  });
})();

// v129 (D2): progresul pe țări. Ordinea, după cât din prag a atins fiecare țară; România rămâne mereu la vedere.
// Cifrele noi vin din data/contor.json (evenimentul „contor-date”); pragurile, din registrul Comisiei.
(function () {
  var box = document.querySelector('.tari');
  if (!box) return;
  var lista = box.querySelector('.tari-lista'), sumEl = box.querySelector('[data-tari-atinse]');
  var VIZIBILE = 6;
  var nr = function (n) { return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ' '); };
  var de = function (n) { return n >= 20 && (n % 100 === 0 || n % 100 >= 20) ? 'de ' : ''; };
  var pScurt = function (p) { return (p >= 10 ? String(Math.round(p)) : p.toFixed(1).replace('.', ',')) + ' %'; };
  function aseaza() {
    var li = Array.prototype.slice.call(lista.children);
    li.sort(function (a, b) { return (b.dataset.semn / b.dataset.prag) - (a.dataset.semn / a.dataset.prag); });
    var atinse = 0;
    li.forEach(function (x, i) {
      lista.appendChild(x);
      var s = +x.dataset.semn, pr = +x.dataset.prag, p = s / pr * 100;
      if (s >= pr) atinse++;
      x.querySelector('.tara-fill').style.setProperty('--p', Math.min(100, p).toFixed(2) + '%');
      x.querySelector('.tara-pct').textContent = pScurt(p);
      x.querySelector('.sr-only').textContent = ', ' + nr(s) + ' ' + (RFN_EN ? '' : de(s)) + T('semnături din pragul de ', 'signatures out of a threshold of ') + nr(pr);
      x.classList.toggle('tara-ascunsa', i >= VIZIBILE && !x.classList.contains('tara-ro'));
    });
    if (sumEl) sumEl.textContent = atinse;
  }
  var n = lista.children.length;
  box.classList.add('tari-scurt');
  var p = document.createElement('p'); p.className = 'tari-more';
  var b = document.createElement('button'); b.type = 'button'; b.className = 'btn btn-outline btn-small'; b.setAttribute('aria-expanded', 'false');
  var text = T('Vezi toate cele ' + n + ' de țări', 'See all ' + n + ' countries');
  b.textContent = text;
  p.appendChild(b); box.appendChild(p);
  b.addEventListener('click', function () {
    var d = !box.classList.contains('tari-toate');
    box.classList.toggle('tari-toate', d);
    b.setAttribute('aria-expanded', d ? 'true' : 'false');
    b.textContent = d ? T('Arată mai puține', 'Show fewer') : text;
  });
  aseaza();
  document.addEventListener('contor-date', function (e) {
    var t = e.detail && e.detail.tari;
    if (!t) return;
    Array.prototype.forEach.call(lista.children, function (x) { var v = t[x.dataset.cod]; if (typeof v === 'number') x.dataset.semn = v; });
    aseaza();
  });
})();

// v136: „+” numai pe telefon (Alex, 22.11.2026): „Tu a cui voce ești?”, după primul paragraf, și notele de la „Semnează inițiativa”
(function () {
  var n = 0;
  Array.prototype.forEach.call(document.querySelectorAll('[data-plus-tel]'), function (bl) {
    var dupa = bl.querySelector('[data-plus-tel-dupa]'), corpuri = bl.querySelectorAll('.plus-tel-body');
    if (!dupa || !corpuri.length) return;
    var nume = bl.getAttribute('data-plus-tel-nume') || dupa.textContent.trim();
    var et = bl.getAttribute('data-plus-tel-eticheta');   // v151 (C2): „+ Fă-ți imaginea”
    var ids = Array.prototype.map.call(corpuri, function (c) { if (!c.id) c.id = 'plus-tel-' + (++n); return c.id; });
    var p = document.createElement('p'); p.className = 'plus-tel-rand';
    var b = document.createElement('button'); b.type = 'button'; b.className = 'plus-btn';
    b.setAttribute('aria-controls', ids.join(' '));
    p.appendChild(b); dupa.insertAdjacentElement('afterend', p);
    function seteaza(d) {
      bl.classList.toggle('plus-tel-deschis', d);
      b.setAttribute('aria-expanded', d ? 'true' : 'false');
      b.textContent = d ? '\u2212' : (et ? '+ ' + et : '+');
      b.classList.toggle('plus-btn-eticheta', !!et && !d);
      b.setAttribute('aria-label', (d ? T('Mai puțin: ', 'Less: ') : T('Mai mult: ', 'More: ')) + nume);
    }
    bl._plusTel = seteaza;
    seteaza(false);
    b.addEventListener('click', function () { seteaza(!bl.classList.contains('plus-tel-deschis')); });
    if (dupa.tagName === 'H3') dupa.addEventListener('click', function () { if (bl.hasAttribute('data-plus-mereu') || window.matchMedia('(max-width: 760px)').matches) seteaza(!bl.classList.contains('plus-tel-deschis')); });
  });
  // linkurile spre „Tu a cui voce ești?” deschid unealta
  var voce = document.querySelector('#voce [data-plus-tel]');
  function deschideVoce() { if (voce && voce._plusTel && (location.hash === '#voce' || location.hash.indexOf('#voce-') === 0)) voce._plusTel(true); }
  document.addEventListener('click', function (e) { var a = e.target.closest && e.target.closest('a[href="#voce"]'); if (a && voce && voce._plusTel) voce._plusTel(true); });
  window.addEventListener('hashchange', deschideVoce);
  deschideVoce();
})();

// v136: pe telefon, răspunsurile la întrebări stau pe cartonașe care se trag cu degetul, deschise
(function () {
  var mq = window.matchMedia('(max-width: 760px)');
  var toate = document.querySelectorAll('.faq-group > .toggles > details.toggle');
  function aplica() { if (mq.matches) Array.prototype.forEach.call(toate, function (d) { d.open = true; }); }
  if (mq.addEventListener) mq.addEventListener('change', aplica);
  aplica();
  // linkul unei întrebări: rândul se derulează la cartonașul ei
  function laIntrebare() {
    if (!mq.matches || !location.hash) return;
    var d = document.getElementById(location.hash.slice(1));
    if (!d || !d.matches('.faq-group > .toggles > details.toggle')) return;
    var r = d.parentElement; r.scrollLeft = d.offsetLeft - r.offsetLeft - parseFloat(getComputedStyle(r).paddingLeft || 0);
  }
  window.addEventListener('hashchange', laIntrebare);
  window.addEventListener('load', laIntrebare);
})();

// v139: pe telefon, întrebările frecvente au deasupra un rând cu cele 5 teme; tema aleasă își arată imediat
// răspunsurile, pe cartonașe care se trag cu degetul (Alex, 22.11.2026: „Răspunsuri la întrebările frecvente – tot cu glisare”)
(function () {
  var faq = document.querySelector('#intrebari .faq');
  if (!faq) return;
  var grupuri = Array.prototype.slice.call(faq.querySelectorAll(':scope > details.faq-group'));
  if (grupuri.length < 2) return;
  var mq = window.matchMedia('(max-width: 760px)');
  var bara = document.createElement('div'); bara.className = 'faq-teme'; bara.setAttribute('role', 'tablist'); bara.setAttribute('aria-label', T('Temele întrebărilor', 'Question topics'));
  var butoane = grupuri.map(function (g) {
    var b = document.createElement('button'); b.type = 'button'; b.className = 'faq-tema'; b.setAttribute('role', 'tab');
    var t = g.querySelector('.faq-group-title'), c = g.querySelector('.faq-count');
    b.innerHTML = '<span></span><small></small>';
    b.firstChild.textContent = t ? t.textContent.trim() : '';
    b.lastChild.textContent = c ? c.textContent.trim() : '';
    b.setAttribute('aria-controls', g.id);
    b.addEventListener('click', function () { alege(g, true); });
    bara.appendChild(b); return b;
  });
  faq.parentNode.insertBefore(bara, faq);
  // v241 (X2): săgețile, Home și End schimbă tema
  bara.addEventListener('keydown', function (e) {
    var i = butoane.indexOf(document.activeElement); if (i < 0) return;
    var j = e.key === 'ArrowRight' ? (i + 1) % butoane.length : e.key === 'ArrowLeft' ? (i - 1 + butoane.length) % butoane.length : e.key === 'Home' ? 0 : e.key === 'End' ? butoane.length - 1 : -1;
    if (j < 0) return; e.preventDefault(); alege(grupuri[j], true); butoane[j].focus();
  });
  // v143: semnul că rândul se trage cu degetul
  // v147: fără text („Glisează…”); se înțelege din mișcarea temelor (Alex, 22.11.2026)
  var nota = { style: {} };
  bara.addEventListener('scroll', function () {
    var capat = bara.scrollLeft + bara.clientWidth >= bara.scrollWidth - 4;
    bara.classList.toggle('la-capat', capat);
    if (bara.scrollLeft > 10) nota.style.visibility = 'hidden';
  }, { passive: true });
  if ('IntersectionObserver' in window && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    var ioT = new IntersectionObserver(function (e) {
      if (!e[0].isIntersecting || !mq.matches) return;
      ioT.disconnect();
      var atins = false;
      ['touchstart', 'scroll'].forEach(function (ev) { bara.addEventListener(ev, function () { atins = true; }, { passive: true, once: true }); });
      var arata = function () { if (atins) return; bara.classList.remove('teme-hint'); void bara.offsetWidth; bara.classList.add('teme-hint'); };
      arata(); setTimeout(arata, 4500);   // a doua oară, dacă omul n-a atins încă rândul
    }, { threshold: 0.8 });
    ioT.observe(bara);
  }
  var activ = grupuri[0];
  function alege(g, deLaOm) {
    activ = g;
    grupuri.forEach(function (x, k) {
      var da = x === g;
      x.classList.toggle('faq-activ', da);
      butoane[k].classList.toggle('is-on', da);
      butoane[k].setAttribute('aria-selected', da ? 'true' : 'false');
      butoane[k].tabIndex = da ? 0 : -1;   // v241 (X2)
      if (da && mq.matches) x.open = true;
    });
    if (deLaOm) { var r = g.querySelector('.toggles'); if (r) r.scrollLeft = 0; var bi = butoane[grupuri.indexOf(g)]; bara.scrollTo({ left: bi.offsetLeft - 16, behavior: 'smooth' }); }
  }
  function mod() { faq.classList.toggle('faq-tab', mq.matches); if (mq.matches) alege(activ, false); }
  if (mq.addEventListener) mq.addEventListener('change', mod);
  // linkul unei teme sau al unei întrebări alege tema ei
  function dinAdresa() {
    if (!location.hash) return;
    var t = document.getElementById(location.hash.slice(1)); if (!t) return;
    var g = t.closest ? t.closest('details.faq-group') : null;
    if (g && grupuri.indexOf(g) >= 0) alege(g, false);
    var r = t.parentElement;
    if (mq.matches && t.matches('.faq-group > .toggles > details.toggle')) {
      var muta = function () { r.scrollLeft += t.getBoundingClientRect().left - r.getBoundingClientRect().left - parseFloat(getComputedStyle(r).paddingLeft || 0); };
      muta(); setTimeout(muta, 400); window.addEventListener('load', function () { setTimeout(muta, 300); });
    }
  }
  window.addEventListener('hashchange', function () { dinAdresa(); });
  dinAdresa();
  mod();
})();

// v140: fotografiile de sub citate: zoom lent când banda intră pe ecran; pe calculator, și paralaxă ușoară
(function () {
  if (!document.documentElement.classList.contains('anim')) return;
  var benzi = Array.prototype.slice.call(document.querySelectorAll('.quote-band .quote-art-foto')).map(function (f) { return f.parentElement; });
  if (!benzi.length) return;
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (e) {
      e.forEach(function (x) { if (x.isIntersecting) { x.target.classList.add('foto-zoom'); io.unobserve(x.target); } });
    }, { threshold: 0.3 });
    benzi.forEach(function (b) { io.observe(b); });
  } else benzi.forEach(function (b) { b.classList.add('foto-zoom'); });
  var raf = null;
  function paralaxa() {
    raf = null;
    benzi.forEach(function (b) {
      var f = b.querySelector('.quote-art-foto');
      if (innerWidth <= 760) { f.style.removeProperty('--pyf'); return; }
      var r = b.getBoundingClientRect();
      if (r.bottom < 0 || r.top > innerHeight) return;
      var k = (r.top + r.height / 2 - innerHeight / 2) / innerHeight;   // -0,5 … 0,5 cât timp banda e pe ecran
      var max = r.height * 0.02;                                           // jumătate din cei 4 % în plus
      var y = Math.max(-max, Math.min(max, k * -2 * max));
      f.style.setProperty('--pyf', y.toFixed(1) + 'px');
    });
  }
  // v143: mișcarea o face acum blocul de mai jos, după derulare (paralaxa de aici nu mai pornește)
  void paralaxa;
})();

// v143: fotografiile de sub citate: zoomul (108 % → 118 %) și mișcarea (cel mult 3,5 % din înălțime) urmează derularea, pe toate ecranele
(function () {
  if (!document.documentElement.classList.contains('anim')) return;
  var benzi = Array.prototype.slice.call(document.querySelectorAll('.quote-band .quote-art-foto')).map(function (f) { return f.parentElement; });
  // v145: și benzile cu fotografie pe fundal („O voce pentru natură”, „25 de lecții”): fotografia trece într-un strat care se mișcă
  var cuStrat = Array.prototype.slice.call(document.querySelectorAll('.prop-banda.banda-foto, .lectii-banda, .oameni-foto')   /* v169: și banda „Cei ce dau voce naturii” (Alex) */);
  function strat(b) {
    if (!b.classList.contains('vede')) return;
    var f = b._strat;
    if (!f) { f = b._strat = document.createElement('div'); f.className = 'foto-strat'; f.setAttribute('aria-hidden', 'true'); b.insertBefore(f, b.firstChild); }
    b.classList.remove('are-strat');
    var cs = getComputedStyle(b);
    f.style.backgroundImage = cs.backgroundImage; f.style.backgroundPosition = cs.backgroundPosition;
    f.style.backgroundSize = cs.backgroundSize; f.style.backgroundRepeat = cs.backgroundRepeat;
    if (cs.backgroundImage && cs.backgroundImage !== 'none') b.classList.add('are-strat');
  }
  cuStrat.forEach(function (b) {
    strat(b);
    if ('MutationObserver' in window) new MutationObserver(function () { if (b.classList.contains('vede') && !b.classList.contains('are-strat')) { strat(b); misca(); } }).observe(b, { attributes: true, attributeFilter: ['class'] });
  });
  addEventListener('resize', function () { cuStrat.forEach(strat); });
  benzi = benzi.concat(cuStrat);
  if (!benzi.length) return;
  var raf = null;
  function misca() {
    raf = null;
    benzi.forEach(function (b) {
      var f = b.querySelector('.quote-art-foto') || b._strat, r = b.getBoundingClientRect();
      if (!f) return;
      if (r.bottom < -50 || r.top > innerHeight + 50) return;
      // v175 (D14): aceeași viteză pentru toate fotografiile, oricât de înaltă e banda: progresul se măsoară pe un drum
      // fix (înălțimea ecranului + 800 px), cu jumătatea la mijlocul benzii
      var p = Math.max(0, Math.min(1, 0.5 + (innerHeight / 2 - (r.top + r.height / 2)) / (innerHeight + 800)));
      var s = 1.08 + 0.1 * p, max = Math.min(28, r.height * ((s - 1) / 2 - 0.005));
      f.style.setProperty('--zs', s.toFixed(4));
      f.style.setProperty('--pyf', ((0.5 - p) * 2 * max).toFixed(1) + 'px');
    });
  }
  addEventListener('scroll', function () { if (!raf) raf = requestAnimationFrame(misca); }, { passive: true });
  addEventListener('resize', misca);
  misca();
})();

// v144: la „25 de lecții”, pe telefon, semnul că rândul se trage cu degetul
(function () {
  var r = document.querySelector('.lectii-banda .lessons');
  if (!r) return;
  // v148: fără text („Glisează…”); se înțelege din mișcarea cartonașelor, ca la „Întrebări” (Alex, 22.11.2026)
  var nota = { style: {} };
  var mq = window.matchMedia('(max-width: 760px)');
  if ('IntersectionObserver' in window && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    var atins = false;
    ['touchstart', 'pointerdown', 'wheel'].forEach(function (ev) { r.addEventListener(ev, function () { atins = true; }, { passive: true, once: true }); });
    var arata = function () { if (atins) return; r.classList.remove('teme-hint'); void r.offsetWidth; r.classList.add('teme-hint'); };
    var io = new IntersectionObserver(function (e) {
      if (!e[0].isIntersecting || !mq.matches) return;
      io.disconnect(); arata(); setTimeout(arata, 4500);
    }, { threshold: 0.4 });
    io.observe(r);
  }
  r.addEventListener('scroll', function () {
    r.classList.toggle('la-capat', r.scrollLeft + r.clientWidth >= r.scrollWidth - 4);
    if (r.scrollLeft > 10) nota.style.visibility = 'hidden';
  }, { passive: true });
})();


// v151 (C3): „Trimite mai departe” în banda de final: pe telefon, meniul de distribuire; pe calculator, copiază linkul
(function () {
  var b = document.querySelector('.closing-share');
  if (!b) return;
  var sh = document.querySelector('#semneaza .share');
  var url = (sh && sh.getAttribute('data-share-url')) || location.href.split('#')[0];
  var text = (sh && sh.getAttribute('data-share-text')) || '';
  var tel = !!(window.matchMedia && matchMedia('(pointer: coarse)').matches);
  var et = b.textContent;
  function copiat() { b.textContent = T('Linkul a fost copiat', 'Link copied'); rfnAnunta(b.textContent); setTimeout(function () { b.textContent = et; }, 2500); }
  function copiazaVechi() {
    var t = document.createElement('textarea'); t.value = url; t.setAttribute('readonly', ''); t.style.position = 'fixed'; t.style.opacity = '0';
    document.body.appendChild(t); t.select();
    try { document.execCommand('copy'); copiat(); } catch (e) {}
    t.remove();
  }
  b.addEventListener('click', function () {
    if (tel && navigator.share) { navigator.share({ title: document.title, text: text, url: url }).catch(function () {}); return; }
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(url).then(copiat, copiazaVechi);
    else copiazaVechi();
  });
})();


// v192: căutarea în baza de texte (aceeași în pagină și în serviciul intermediar): BM25, fără diacritice, rădăcini de 6 litere.
var RFN_STOP = ' si sau dar de la in din pe cu pentru ca care ce este sunt un o una unei unui al ale a ai lui le lor se sa nu mai fi fost va vor ar cum cand unde cine acest aceasta aceste acesti prin dupa despre fara catre intre doar tot toate toti eu tu el ea noi voi ei ele ma mi imi iti ne va lea poate pot daca sau ori asa atunci decat foarte '.split(' ')
  // v220: și cuvintele de umplutură din engleză (pagina /en/)
  .concat(' the and for are was were with that this these those what how can could will would does did which who whom from have has had not but they their them there about into than then also any all its our your you yes she him her his would should may might must being been some such very just only when where why one '.split(' '));
function rfnNorm(s) {
  return (s || '').toLowerCase().replace(/[şș]/g, 's').replace(/[ţț]/g, 't').normalize('NFD').replace(/[̀-ͯ]/g, '');
}
function rfnTok(s) {
  var out = [], w = rfnNorm(s).split(/[^a-z0-9]+/);
  for (var i = 0; i < w.length; i++) { var t = w[i]; if (t.length < 3 || RFN_STOP.indexOf(t) >= 0) continue; out.push(t.length > 6 ? t.slice(0, 6) : t); }
  return out;
}
function rfnIndex(baza) {
  var N = baza.chunks.length, df = {}, docs = [], tot = 0;
  for (var i = 0; i < N; i++) {
    var c = baza.chunks[i], tf = {}, toks = rfnTok(c.t + ' ' + (c.q || '') + ' ' + (c.q || ''));
    for (var j = 0; j < toks.length; j++) tf[toks[j]] = (tf[toks[j]] || 0) + 1;
    for (var k in tf) df[k] = (df[k] || 0) + 1;
    docs.push({ tf: tf, len: toks.length }); tot += toks.length;
  }
  return { N: N, df: df, docs: docs, avg: tot / Math.max(1, N), baza: baza };
}
// v192: cuvinte pe care oamenii le folosesc, dar textele spun altfel (doar în întrebare).
var RFN_SIN = { gardia: 'reprez', gardie: 'reprez', tutore: 'reprez', tutori: 'reprez', custod: 'reprez', avocat: 'reprez' };
var RFN_SIN_EN = { guardi: 'repres', stewar: 'repres', custod: 'repres', advoca: 'repres', truste: 'repres' };   // v220
// Întrebări despre „câte semnături” caută și pragul.
// v195: „pentru noi toți”, „cu toții” trimit la ce câștigă fiecare (secțiunea „Câștigăm cu toții” și legătura cu oamenii).
function rfnExtinde(q, lang) {
  var n = rfnNorm(q);
  if (lang === 'en') {   // v220: aceleași extinderi, pentru întrebările în engleză
    if (/for all of us|all of us|everyone|everybody/.test(n)) q += ' gain communities businesses europe people water food healthy';
    if (/behind (it|this|the)|who are you|who (is|are) (organi|running|funding|paying|financing)|who (organises|organizes|runs|funds|finances|pays for|started|proposed|leads)|which organi/.test(n)) q += ' organises funding organisers network partners Pachamama Centura Verde Rechte Natur foundations';
    if (/(how long|how much time|how quick)/.test(n) && /sign|form|fill/.test(n) && !/campaign|collect/.test(n)) q += ' takes minute steps form official website sign';
    if (/how many (signature|people|votes|statements)|number of signatures/.test(n)) q += ' threshold';
    return q;
  }
  if (/noi toti|cu totii|toata lumea|tuturor/.test(n)) q += ' castigam comunitatile firmele europa oamenii apa hrana sanatoase';
  // v198: întrebările despre oamenii din spatele inițiativei (cine e în spate, cine sunteți, cine o face, cine plătește).
  if (/in spate|in spatele|cine sunteti|cine sunt organizator|cine (a )?(face|facut|organizeaza|initiat|propus|condu)|cine (o )?(sustine|finanteaza|plateste campania)|ce organizatii|cine sta/.test(n)) q += ' organizeaza finanteaza organizatori retea parteneri Pachamama Centura Verde Rechte Natur fundatii';
  // v213 (decizia A2, Alex): „cât durează să semnez / cât timp îmi ia” = timpul de semnare, nu durata campaniei.
  if (/(cat|cit) (dureaza|timp|ia|imi ia)|dureaza mult|e rapid|cat de repede/.test(n) && /semn|formular|complet/.test(n) && !/campani|strang|strangerea/.test(n)) q += ' dureaza un minut pasii formular site oficial semneaza';
  return rfnExtinde0(q);
}
function rfnExtinde0(q) { return /c[aâ]t[ea]?\b[^?]*semn[aă]tur|num[aă]r[^?]*semn[aă]tur/i.test(rfnNorm(q)) || /c[aâ]te semn/i.test(q) ? q + ' prag pragul' : q; }
function rfnCauta(ix, q, n) {
  var lang = ix.baza.lang || 'ro', SIN = lang === 'en' ? RFN_SIN_EN : RFN_SIN;   // v220
  q = rfnExtinde(q, lang);
  var qt = rfnTok(q).map(function (t) { return SIN[t] || t; }), sc = [], k1 = 1.4, b = 0.75;
  if (!qt.length) return [];
  for (var i = 0; i < ix.N; i++) {
    var d = ix.docs[i], s = 0;
    for (var j = 0; j < qt.length; j++) {
      var f = d.tf[qt[j]]; if (!f) continue;
      var idf = Math.log(1 + (ix.N - ix.df[qt[j]] + 0.5) / (ix.df[qt[j]] + 0.5));
      s += idf * f * (k1 + 1) / (f + k1 * (1 - b + b * d.len / ix.avg));
    }
    var ch = ix.baza.chunks[i];
    if (s > 0) sc.push({ i: i, s: s * (ch.d === 'faq' ? 1.35 : ch.d === 'site' ? 1.15 : 1) });
  }
  sc.sort(function (a, b2) { return b2.s - a.s; });
  return sc.slice(0, n || 5).map(function (x) { return ix.baza.chunks[x.i]; });
}
if (typeof module !== 'undefined') module.exports = { rfnTok: rfnTok, rfnIndex: rfnIndex, rfnCauta: rfnCauta, rfnNorm: rfnNorm };

// v192: „Pune o întrebare” (Alex, N1–N5, O1): căutare în textele site-ului și ale documentelor; asistent AI când există serviciul
(function () {
  var box = document.getElementById('intreaba'); if (!box) return;
  var form = box.querySelector('form'), inp = box.querySelector('input'), rez = box.querySelector('.intreaba-rez');
  var ai = (box.getAttribute('data-ai') || '').trim(), nota = box.querySelector('.intreaba-nota');
  if (ai) nota.textContent = nota.getAttribute('data-nota-ai');
  var ix = null, inc = null;
  // v241 (X8): dacă textele nu se încarcă, promisiunea se golește, ca următoarea întrebare să încerce din nou
  function incarca() { if (!inc) inc = fetch(T('assets/data/intrebari-baza.json', '../assets/data/intrebari-baza-en.json')).then(function (r) { if (!r.ok) throw new Error('baza'); return r.json(); }).then(function (b) { ix = rfnIndex(b); return ix; }); inc.catch(function () { inc = null; }); return inc; }
  inp.addEventListener('focus', incarca, { once: true });
  function el(t, c, x) { var e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; }
  function docDe(id) { var d = ix.baza.docs; for (var i = 0; i < d.length; i++) if (d[i].id === id) return d[i]; return null; }
  function link(ch) {
    var d = docDe(ch.d) || {}, a = el('a', 'intreaba-sursa');
    if (ch.d === 'faq') { a.href = '#intrebari'; a.textContent = T('Întrebări frecvente: ', 'Frequently asked questions: ') + ch.q;
      a.addEventListener('click', function (e) { e.preventDefault(); deschideIntrebarea(ch.q); }); return a; }
    if (ch.d === 'site') { a.href = ch.a || '#'; a.textContent = T('Pe această pagină', 'On this page'); return a; }
    if (d.url) { a.href = d.url + (ch.p ? '#page=' + ch.p : ''); a.target = '_blank'; a.rel = 'noopener'; }
    a.textContent = (d.titlu || ch.titlu || 'Document') + (ch.p ? T(', pagina ', ', page ') + ch.p : '');
    if (!d.url) { var s = el('span', 'intreaba-sursa', a.textContent); return s; }
    return a;
  }
  function deschideIntrebarea(q) {
    var sum = Array.prototype.slice.call(document.querySelectorAll('#intrebari details summary')).filter(function (s) { return s.textContent.trim() === q; })[0];
    if (!sum) { location.hash = '#intrebari'; return; }
    var fw = document.getElementById('faq-toate'); if (fw && fw._deschide && fw.contains(sum)) fw._deschide();
    var grup = sum.closest('.faq-group'); if (grup && !grup.open) grup.open = true;
    if (grup && window.matchMedia('(max-width: 760px)').matches) { var bt = document.querySelector('.faq-tema[aria-controls="' + grup.id + '"]'); if (bt && bt.getAttribute('aria-selected') !== 'true') bt.click(); }   // v241 (X16)
    var det = sum.closest('details'); if (det) det.open = true;
    sum.scrollIntoView({ behavior: 'smooth', block: 'center' }); sum.focus && sum.focus();
  }
  function extras(t, q) {
    var qt = rfnTok(q), nt = rfnNorm(t), best = 0, bi = 0;
    for (var i = 0; i < qt.length; i++) { var k = nt.indexOf(qt[i]); if (k >= 0 && (best === 0 || k < bi)) { bi = k; best = 1; } }
    return taie(t, Math.max(0, bi - 80), 230);
  }
  // v192: fragmentul se taie la margine de cuvânt.
  function taie(t, s, lung) {
    if (s > 0) { var sp = t.indexOf(' ', s); s = sp > 0 && sp < s + 30 ? sp + 1 : s; }
    var e = Math.min(t.length, s + lung);
    if (e < t.length) { var sp2 = t.lastIndexOf(' ', e); if (sp2 > s + lung / 2) e = sp2; }
    return (s > 0 ? '…' : '') + t.slice(s, e).trim().replace(/[,;:.]$/, '') + (e < t.length ? '…' : '');
  }
  function arataPasaje(q, hits, mesaj) {
    rez.innerHTML = ''; rez.hidden = false;
    if (mesaj) rez.appendChild(el('p', 'intreaba-mesaj', mesaj));
    if (!hits.length) { rez.appendChild(el('p', 'intreaba-mesaj', T('Nu am găsit nimic potrivit. Încearcă alte cuvinte sau uită-te în întrebările de mai jos.', 'We found nothing that matches. Try other words or look at the questions below.'))); return; }
    var ul = el('ul', 'intreaba-lista');
    // v241 (X8): la întrebările frecvente, întâi întrebarea, apoi extrasul răspunsului
    hits.forEach(function (ch) { var li = el('li'); if (ch.d === 'faq') { var s = link(ch); s.classList.add('intreaba-sursa-sus'); li.appendChild(s); li.appendChild(el('p', 'intreaba-extras', taie(ch.t.slice(ch.q.length).trim(), 0, 230))); } else { li.appendChild(el('p', 'intreaba-extras', extras(ch.t, q))); li.appendChild(link(ch)); } ul.appendChild(li); });
    rez.appendChild(ul);
  }
  function arataRaspuns(r) {
    rez.innerHTML = ''; rez.hidden = false;
    var p = el('div', 'intreaba-raspuns'); String(r.raspuns || '').split(/\n{2,}/).forEach(function (par) { p.appendChild(el('p', null, par)); }); rez.appendChild(p);
    if (r.surse && r.surse.length) { rez.appendChild(el('p', 'intreaba-et-surse', T('Surse', 'Sources'))); var ul = el('ul', 'intreaba-lista'); r.surse.forEach(function (ch) { var li = el('li'); li.appendChild(link(ch)); ul.appendChild(li); }); rez.appendChild(ul); }
  }
  // v194: mesaje separate pentru limita pe oră și pentru limita zilnică (se reface la 00:00 UTC, afișat în ora locală).
  function mesajLimita(e) {
    if (e.eroare === 'limita_ora') return T('Ai pus multe întrebări în ultima oră (cel mult ' + (e.limita || 20) + '). Mai încearcă peste puțin; până atunci, iată pasajele care se potrivesc:', 'You have asked a lot of questions in the last hour (' + (e.limita || 20) + ' at most). Try again a little later; in the meantime, here are the passages that match:');
    if (e.eroare === 'limita_zi') {
      var n = new Date(), r = new Date(Date.UTC(n.getUTCFullYear(), n.getUTCMonth(), n.getUTCDate() + 1));
      var ora = ('0' + r.getHours()).slice(-2) + ':' + ('0' + r.getMinutes()).slice(-2);
      return T('Asistentul a atins limita de întrebări pentru azi și revine la ora ' + ora + '. Până atunci, iată pasajele care se potrivesc:', 'The assistant has reached its limit of questions for today and will be back at ' + ora + '. In the meantime, here are the passages that match:');
    }
    return T('Asistentul nu poate răspunde acum. Iată pasajele care se potrivesc:', 'The assistant cannot answer right now. Here are the passages that match:');
  }
  form.addEventListener('submit', function (e) {
    e.preventDefault(); var q = inp.value.trim();
    var btn = form.querySelector('button[type=submit]');
    if (btn.getAttribute('aria-disabled') === 'true') return;
    // v241 (X8): mesaj pentru întrebările prea scurte
    if (q.length < 3) { rez.hidden = false; rez.innerHTML = ''; rez.appendChild(el('p', 'intreaba-mesaj', T('Scrie o întrebare ceva mai lungă.', 'Write a slightly longer question.'))); inp.setAttribute('aria-invalid', 'true'); inp.focus(); return; }
    inp.removeAttribute('aria-invalid');
    // v196: cât timp caută, se vede o animație (trei puncte și o bară), iar butonul arată „Caut…”.
    rez.hidden = false; rez.innerHTML = '';
    var asteapta = el('div', 'intreaba-asteapta'); asteapta.setAttribute('role', 'status');
    asteapta.appendChild(el('span', 'intreaba-puncte')); asteapta.lastChild.innerHTML = '<i></i><i></i><i></i>';
    asteapta.appendChild(el('span', 'intreaba-mesaj', ai ? T('Caut în textele inițiativei și formulez răspunsul…', 'Searching the initiative’s texts and writing the answer…') : T('Caut…', 'Searching…')));
    asteapta.appendChild(el('span', 'intreaba-bara'));
    rez.appendChild(asteapta);
    // v241 (X2, X8): butonul nu se dezactivează (focusul rămâne pe el); trimiterile repetate se ignoră cât caută
    var txt = btn.getAttribute('data-txt') || btn.textContent; btn.setAttribute('data-txt', txt);
    btn.setAttribute('aria-disabled', 'true'); btn.textContent = T('Caut…', 'Searching…'); form.setAttribute('aria-busy', 'true');
    var gata = function () { btn.removeAttribute('aria-disabled'); btn.textContent = txt; form.removeAttribute('aria-busy'); };
    incarca().then(function () {
      var hits = rfnCauta(ix, q, 4);
      if (!ai) { gata(); arataPasaje(q, hits); return; }
      // v241 (X8): după 12 secunde fără răspuns, apar pasajele
      var ctl = window.AbortController ? new AbortController() : null, tmo = setTimeout(function () { if (ctl) ctl.abort(); }, 12000);
      fetch(ai, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(RFN_EN ? { q: q, lang: 'en' } : { q: q }), signal: ctl ? ctl.signal : undefined })
        .then(function (r) { if (!r.ok) return r.json().then(function (j) { throw j; }, function () { throw {}; }); return r.json(); })
        .then(function (r) { clearTimeout(tmo); gata(); arataRaspuns(r); })
        .catch(function (e) { clearTimeout(tmo); gata(); arataPasaje(q, hits, mesajLimita(e && e.eroare ? e : {})); });
    }, function () {
      gata(); rez.innerHTML = ''; rez.hidden = false;
      rez.appendChild(el('p', 'intreaba-mesaj', T('Nu am putut încărca textele. Verifică legătura la internet și încearcă din nou.', 'We could not load the texts. Check your internet connection and try again.')));
    });
  });
})();

// v220: comutatorul de limbă păstrează locul din pagină (secțiunile și întrebările au aceleași id-uri în română și în engleză)
(function () {
  Array.prototype.forEach.call(document.querySelectorAll('a[data-lang-switch]'), function (a) {
    a.addEventListener('click', function () {
      // v241 (X16): fără ancoră (sau cu una care nu mai e pe ecran), duce la secțiunea afișată acum
      var baza = a.getAttribute('href').split('#')[0], h = location.hash, t = h && document.getElementById(decodeURIComponent(h.slice(1)));
      var peEcran = t && (function (r) { return r.bottom > 0 && r.top < innerHeight; })(t.getBoundingClientRect());
      var cur = document.querySelector('.section-rail .rail-link.is-current');
      if (peEcran) a.href = baza + h; else if (cur && scrollY > 200) a.href = baza + '#' + cur.getAttribute('data-sec'); else a.href = baza;
    });
  });
})();

// v241 (X16): linkurile directe spre „Semnează” și „Sunt vocea…” se recorectează după ce antetul își stabilește înălțimea
(function () {
  var h = location.hash; if (h !== '#semneaza' && h !== '#voce') return;
  var t = document.getElementById(h.slice(1)); if (!t) return;
  addEventListener('load', function () { setTimeout(function () { t.scrollIntoView({ block: 'start' }); }, 120); });
})();
// v256 → v257 (U1): „#sus” nu rămâne în adresă (sigla, „Acasă”, butonul „Sus”); celelalte ancore rămân.
(function () {
  function curata() {
    if (location.hash !== '#sus') return;
    try { history.replaceState(null, '', location.pathname + location.search); } catch (e) {}
  }
  addEventListener('hashchange', curata);
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[href="#sus"]');
    if (a) setTimeout(curata, 0);
  });
  if (location.hash === '#sus') addEventListener('load', function () { setTimeout(curata, 200); });
})();
