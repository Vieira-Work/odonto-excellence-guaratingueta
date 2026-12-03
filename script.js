(() => {
  'use strict';

  const $ = (sel, ctx = document) => ctx.querySelector(sel);
  const $$ = (sel, ctx = document) => Array.from(ctx.querySelectorAll(sel));

  // 1. Live clinic status (Guaratinguetá/SP - America/Sao_Paulo)
  function updateLiveStatus() {
    const now = new Date();
    const parts = new Intl.DateTimeFormat('en-US', {
      timeZone: 'America/Sao_Paulo',
      weekday: 'short',
      hour: '2-digit',
      minute: '2-digit',
      hour12: false
    }).formatToParts(now);

    const map = Object.fromEntries(parts.map((p) => [p.type, p.value]));
    const dayMap = { Sun: 0, Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6 };
    const day = dayMap[map.weekday] ?? now.getDay();
    const mins = Number(map.hour) * 60 + Number(map.minute);

    let open = false;
    let label = 'FECHADO AGORA';

    if (day >= 1 && day <= 5) {
      if (mins >= 480 && mins < 1140) {
        open = true;
        label = 'ABERTO AGORA · ATÉ 19H';
      } else {
        label = mins < 480 ? 'ABRE HOJE ÀS 08H' : 'ABRE AMANHÃ ÀS 08H';
      }
    } else if (day === 6) {
      if (mins >= 480 && mins < 780) {
        open = true;
        label = 'ABERTO AGORA · ATÉ 13H';
      } else {
        label = mins < 480 ? 'ABRE HOJE ÀS 08H' : 'ABRE SEGUNDA ÀS 08H';
      }
    } else {
      label = 'FECHADO · ABRE SEGUNDA 08H';
    }

    [
      { box: $('#liveStatusPill'), txt: $('#liveStatusText') },
      { box: $('#hoursStatusBadge'), txt: $('#hoursStatusText') }
    ].forEach(({ box, txt }) => {
      if (!box || !txt) return;
      box.classList.toggle('is-open', open);
      box.classList.toggle('is-closed', !open);
      txt.textContent = label;
    });

    $$('#hoursList li').forEach((li) => {
      li.classList.toggle('is-today', Number(li.dataset.day) === day);
    });
  }

  // 2. Scroll progress & header elevation
  const header = $('#siteHeader');
  const progress = $('#scrollProgress');
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let ticking = false;

  function onScroll() {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(() => {
      const y = window.scrollY || window.pageYOffset;
      const docH = document.documentElement.scrollHeight - window.innerHeight;
      if (progress && docH > 0) {
        progress.style.width = `${Math.min(100, (y / docH) * 100)}%`;
      }
      if (header) {
        header.classList.toggle('is-scrolled', y > 24);
      }
      ticking = false;
    });
  }

  // 3. Scroll reveal with catch-up
  function initReveal() {
    const els = $$('.reveal');
    if (reducedMotion || !('IntersectionObserver' in window)) {
      els.forEach((el) => el.classList.add('is-in'));
      return;
    }
    const checkVisible = () => {
      const vh = window.innerHeight || document.documentElement.clientHeight;
      els.forEach((el) => {
        if (!el.classList.contains('is-in') && el.getBoundingClientRect().top < vh * 0.96) {
          el.classList.add('is-in');
        }
      });
    };
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting || entry.boundingClientRect.top < window.innerHeight) {
            entry.target.classList.add('is-in');
            io.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.05, rootMargin: '0px 0px -10px 0px' }
    );
    els.forEach((el) => io.observe(el));
    window.addEventListener('scroll', checkVisible, { passive: true });
    window.addEventListener('hashchange', () => setTimeout(checkVisible, 60));
    checkVisible();
  }

  // 4. Interactive 7-Specialty Explorer
  const specialties = {
    clinico: {
      code: 'ESPECIALIDADE 01 // CLÍNICO GERAL',
      tag: 'PREVENÇÃO & SAÚDE BUCAL',
      title: 'Clínico Geral & Prevenção',
      img: 'assets/clinica-suite.webp',
      alt: 'Consultório moderno preparado para diagnóstico clínico completo',
      pick: 'Clínico Geral',
      desc: 'A base de um sorriso duradouro. Realizamos avaliação completa, profilaxia (limpeza profunda), restaurações estéticas e acompanhamento contínuo para prevenir problemas antes que causem dor.',
      bullets: [
        'Avaliação diagnóstica completa com plano personalizado',
        'Limpeza periódica, controle de tártaro e restaurações',
        'Encaminhamento integrado com todas as áreas na própria clínica'
      ]
    },
    ortodontia: {
      code: 'ESPECIALIDADE 02 // ORTODONTIA',
      tag: 'ALINHAMENTO & OCLUSÃO',
      title: 'Ortodontia & Alinhadores',
      img: 'assets/ortodontia-implante.webp',
      alt: 'Alinhador ortodôntico transparente e modelo odontológico',
      pick: 'Ortodontia',
      desc: 'Correção da posição dos dentes e da mordida para jovens e adultos — unindo estética facial, conforto na mastigação e facilidade na higienização diária.',
      bullets: [
        'Opções de aparelhos estéticos, convencionais e alinhadores',
        'Planejamento individual focado em função e harmonia',
        'Acompanhamento mensal próximo e pontual no Centro'
      ]
    },
    implantes: {
      code: 'ESPECIALIDADE 03 // IMPLANTODONTIA',
      tag: 'REABILITAÇÃO FIXA',
      title: 'Implantes Dentários',
      img: 'assets/ortodontia-implante.webp',
      alt: 'Modelo odontológico detalhando implante dentário de precisão',
      pick: 'Implantes Dentários',
      desc: 'Recupere a segurança ao sorrir e mastigar com implantes de alta estabilidade que devolvem aparência e função próximas às dos dentes naturais.',
      bullets: [
        'Substituição unitária, múltipla ou de arcada completa',
        'Planejamento cirúrgico detalhado e seguro',
        'Conforto mastigatório e recuperação da autoestima'
      ]
    },
    proteses: {
      code: 'ESPECIALIDADE 04 // REABILITAÇÃO ORAL',
      tag: 'FUNÇÃO & ESTÉTICA',
      title: 'Próteses Dentárias',
      img: 'assets/clinica-suite.webp',
      alt: 'Suíte clínica para moldagem e ajuste de próteses dentárias',
      pick: 'Próteses Dentárias',
      desc: 'Próteses fixas ou removíveis desenhadas com precisão para devolver equilíbrio à fala, mastigação e estética do sorriso com encaixe confortável.',
      bullets: [
        'Coroas, pontes fixas e próteses sobre implantes',
        'Materiais resistentes com tonalidade natural',
        'Ajuste cuidadoso para adaptação confortável'
      ]
    },
    endodontia: {
      code: 'ESPECIALIDADE 05 // ENDODONTIA',
      tag: 'ALÍVIO DA DOR & PRESERVAÇÃO',
      title: 'Endodontia (Tratamento de Canal)',
      img: 'assets/clinica-suite.webp',
      alt: 'Ambiente clínico preparado para tratamento endodôntico confortável',
      pick: 'Endodontia (Canal)',
      desc: 'Tratamento preciso para eliminar dor e infecções internas, salvando o dente natural com técnicas atuais que priorizam seu conforto durante o atendimento.',
      bullets: [
        'Alívio rápido de sensibilidade intensa e dor de dente',
        'Preservação da estrutura dental natural sempre que possível',
        'Atendimento acolhedor para reduzir a ansiedade na cadeira'
      ]
    },
    clareamento: {
      code: 'ESPECIALIDADE 06 // CLAREAMENTO',
      tag: 'LUMINOSIDADE SEGURA',
      title: 'Clareamento Dental',
      img: 'assets/estetica-sorriso.webp',
      alt: 'Sorriso claro, natural e saudável após clareamento dental',
      pick: 'Clareamento',
      desc: 'Protocolo supervisionado por dentista para devolver luminosidade aos dentes escurecidos pelo tempo, mantendo o esmalte protegido e a naturalidade do sorriso.',
      bullets: [
        'Opções em consultório, caseiro supervisionado ou combinado',
        'Controle rigoroso de sensibilidade dental',
        'Resultado visível sem perder o aspecto natural'
      ]
    },
    estetica: {
      code: 'ESPECIALIDADE 07 // ESTÉTICA & HARMONIZAÇÃO',
      tag: 'LENTES DE RESINA & BOTOX',
      title: 'Estética Dental & Botox',
      img: 'assets/estetica-sorriso.webp',
      alt: 'Sorriso harmônico com acabamento estético natural',
      pick: 'Estética e Lentes / Botox',
      desc: 'Lentes de resina e procedimentos de estética facial com toxina botulínica para realçar a beleza natural do seu sorriso e proporcionar equilíbrio ao rosto.',
      bullets: [
        'Lentes em resina para formato, fechamento de espaços e cor',
        'Aplicação estética e funcional de toxina botulínica (Botox)',
        'Planejamento personalizado respeitando suas proporções'
      ]
    }
  };

  let setScheduledSpecialty = null;

  function initSpecialties() {
    const btns = $$('.spec-item');
    const codeEl = $('#specCode');
    const tagEl = $('#specTag');
    const titleEl = $('#specTitle');
    const descEl = $('#specDesc');
    const bulletsEl = $('#specBullets');
    const imgEl = $('#specImg');
    const pickBtn = $('#specSelectBtn');

    function renderSpec(key) {
      const s = specialties[key];
      if (!s) return;
      btns.forEach((b) => {
        const active = b.dataset.spec === key;
        b.classList.toggle('is-active', active);
        b.setAttribute('aria-selected', String(active));
      });
      if (codeEl) codeEl.textContent = s.code;
      if (tagEl) tagEl.textContent = s.tag;
      if (titleEl) titleEl.textContent = s.title;
      if (descEl) descEl.textContent = s.desc;
      if (imgEl) {
        imgEl.src = s.img;
        imgEl.alt = s.alt;
      }
      if (bulletsEl) {
        bulletsEl.innerHTML = s.bullets.map((item) => `<li>${item}</li>`).join('');
      }
      if (pickBtn) {
        pickBtn.dataset.pick = s.pick;
      }
    }

    btns.forEach((b) => {
      b.addEventListener('click', () => renderSpec(b.dataset.spec));
    });

    if (pickBtn) {
      pickBtn.addEventListener('click', () => {
        if (typeof setScheduledSpecialty === 'function') {
          setScheduledSpecialty(pickBtn.dataset.pick);
        }
      });
    }
  }

  // 5. Smart WhatsApp Scheduler
  function initScheduler() {
    const state = {
      name: '',
      spec: 'Clínico Geral',
      time: 'Manhã (08h às 12h)'
    };

    const nameInput = $('#patientName');
    const preview = $('#msgPreview');
    const waBtn = $('#schedWaBtn');
    const specBtns = $$('#schedSpecGroup .pill-btn');
    const timeBtns = $$('#schedTimeGroup .pill-btn');

    function updateMessage() {
      const greeting = state.name.trim()
        ? `Olá! Me chamo ${state.name.trim()}, encontrei`
        : 'Olá! Encontrei';
      const text = `${greeting} a Odonto Excellence Guaratinguetá pelo site e gostaria de agendar uma avaliação para ${state.spec}, no período da ${state.time}.`;
      if (preview) preview.textContent = `Prévia da mensagem: "${text}"`;
      if (waBtn) {
        waBtn.href = `https://api.whatsapp.com/send?phone=5512982561703&text=${encodeURIComponent(text)}`;
      }
    }

    setScheduledSpecialty = (val) => {
      state.spec = val;
      specBtns.forEach((b) => b.classList.toggle('is-selected', b.dataset.val === val));
      updateMessage();
    };

    if (nameInput) {
      nameInput.addEventListener('input', () => {
        state.name = nameInput.value;
        updateMessage();
      });
    }

    specBtns.forEach((b) => {
      b.addEventListener('click', () => {
        specBtns.forEach((o) => o.classList.remove('is-selected'));
        b.classList.add('is-selected');
        state.spec = b.dataset.val;
        updateMessage();
      });
    });

    timeBtns.forEach((b) => {
      b.addEventListener('click', () => {
        timeBtns.forEach((o) => o.classList.remove('is-selected'));
        b.classList.add('is-selected');
        state.time = b.dataset.val;
        updateMessage();
      });
    });

    updateMessage();
  }

  // 6. Mobile Drawer
  function initDrawer() {
    const drawer = $('#mobileDrawer');
    const openBtn = $('#menuToggle');
    const closeBtn = $('#menuClose');
    if (!drawer || !openBtn || !closeBtn) return;

    const setOpen = (open) => {
      drawer.classList.toggle('is-open', open);
      drawer.setAttribute('aria-hidden', String(!open));
      openBtn.setAttribute('aria-expanded', String(open));
      document.body.style.overflow = open ? 'hidden' : '';
    };

    openBtn.addEventListener('click', () => setOpen(true));
    closeBtn.addEventListener('click', () => setOpen(false));
    drawer.addEventListener('click', (e) => {
      if (e.target === drawer) setOpen(false);
    });
    $$('.drawer__link', drawer).forEach((l) => l.addEventListener('click', () => setOpen(false)));
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && drawer.classList.contains('is-open')) setOpen(false);
    });
  }

  // 7. Toast, Clipboard & Back to Top
  let toastTimer = null;
  function showToast(msg) {
    const toast = $('#toast');
    if (!toast) return;
    toast.textContent = msg;
    toast.classList.add('is-visible');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove('is-visible'), 2600);
  }

  function initExtras() {
    const copyBtn = $('#copyAddrBtn');
    if (copyBtn) {
      copyBtn.addEventListener('click', async () => {
        const addr = 'R. Comendador Rodrigues Alves, 382 - Centro, Guaratinguetá - SP, 12500-090';
        try {
          await navigator.clipboard.writeText(addr);
          showToast('Endereço copiado para a área de transferência.');
        } catch {
          showToast(addr);
        }
      });
    }

    const backTop = $('#backTopBtn');
    if (backTop) {
      backTop.addEventListener('click', () => {
        window.scrollTo({ top: 0, behavior: reducedMotion ? 'auto' : 'smooth' });
      });
    }
  }

  updateLiveStatus();
  setInterval(updateLiveStatus, 60000);
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();
  initReveal();
  initSpecialties();
  initScheduler();
  initDrawer();
  initExtras();
})();
