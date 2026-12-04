(() => {
  'use strict';

  const data = window.PORTFOLIO_DATA;
  const projectsGrid = document.getElementById('projectsGrid');
  const techTrack = document.getElementById('techTrack');
  const navbar = document.querySelector('.site-navbar');

  const escapeHtml = (value) => String(value)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#039;');

  const renderTechs = () => {
    const set = data.technologies.map((tech) => {
      const icon = tech.symbol
        ? `<span class="${escapeHtml(tech.icon)}" aria-hidden="true">${escapeHtml(tech.symbol)}</span>`
        : `<i class="${escapeHtml(tech.icon)}" aria-hidden="true"></i>`;
      return `<div class="tech-item" title="${escapeHtml(tech.name)}">${icon}<span>${escapeHtml(tech.name)}</span></div>`;
    }).join('');

    // Repetição intencional para criar o carrossel contínuo sem salto visual.
    techTrack.innerHTML = `<div class="tech-group">${set}</div><div class="tech-group" aria-hidden="true">${set}</div>`;
  };

  const setupTechMarquee = () => {
    const strip = techTrack?.parentElement;
    const group = techTrack?.firstElementChild;
    if (!strip || !group) return;

    const speed = 48; // pixels por segundo, independente da quantidade de tecnologias
    let distance = 0;
    let cycleWidth = 0;
    let lastTime = null;
    let paused = false;

    const measure = () => {
      cycleWidth = group.getBoundingClientRect().width;
      if (!cycleWidth) return;
      distance %= cycleWidth;
      const needed = Math.max(2, Math.ceil(strip.clientWidth / cycleWidth) + 1);
      while (techTrack.children.length < needed) {
        const copy = group.cloneNode(true);
        copy.setAttribute('aria-hidden', 'true');
        techTrack.appendChild(copy);
      }
      while (techTrack.children.length > needed) techTrack.lastElementChild.remove();
    };

    strip.addEventListener('pointerenter', (event) => {
      if (event.pointerType === 'mouse') paused = true;
    });
    strip.addEventListener('pointerleave', (event) => {
      if (event.pointerType === 'mouse') paused = false;
    });
    window.addEventListener('blur', () => { paused = false; lastTime = null; });
    window.addEventListener('resize', measure);
    if ('ResizeObserver' in window) {
      const observer = new ResizeObserver(measure);
      observer.observe(group);
      observer.observe(strip);
    }
    document.fonts?.ready.then(measure);
    measure();

    const frame = (now) => {
      const elapsed = lastTime === null ? 0 : Math.min(now - lastTime, 100);
      lastTime = now;
      if (!paused && cycleWidth > 0) {
        distance = (distance + speed * elapsed / 1000) % cycleWidth;
        techTrack.style.transform = `translate3d(${-distance}px, 0, 0)`;
      }
      requestAnimationFrame(frame);
    };
    requestAnimationFrame(frame);
  };

  const renderProjects = () => {
    projectsGrid.innerHTML = data.projects.map((project, index) => `
      <div class="col-md-6 col-xl-4 reveal" style="--reveal-delay:${(index % 3) * 90}ms">
        <article class="project-card h-100" data-tone="${escapeHtml(project.tone)}">
          <a class="project-visual" href="projeto.html?id=${encodeURIComponent(project.id)}" aria-label="Conhecer ${escapeHtml(project.title)}">
            <span class="project-visual-grid" aria-hidden="true"></span>
            <span class="project-main-icon"><i class="${escapeHtml(project.icon)}"></i></span>
            <span class="project-index">0${index + 1}</span>
            <span class="project-code" aria-hidden="true">&lt;/&gt;</span>
          </a>
          <div class="project-card-body">
            <span class="project-label">${escapeHtml(project.category)}</span>
            <h3>${escapeHtml(project.shortTitle)}</h3>
            <p>${escapeHtml(project.lead)}</p>
            <div class="project-tech-preview">${project.techs.slice(0, 3).map((tech) => `<span>${escapeHtml(tech)}</span>`).join('')}</div>
            <div class="d-flex justify-content-between align-items-center gap-3 mt-auto pt-4">
              <a href="projeto.html?id=${encodeURIComponent(project.id)}" class="text-link">Conhecer projeto <i class="bi bi-arrow-right"></i></a>
              ${project.github ? `<a href="${escapeHtml(project.github)}" target="_blank" rel="noreferrer" class="icon-link" aria-label="Abrir ${escapeHtml(project.title)} no GitHub"><i class="bi bi-github"></i></a>` : ''}
            </div>
          </div>
        </article>
      </div>
    `).join('');
  };

  const setupNavbar = () => {
    const onScroll = () => navbar?.classList.toggle('is-scrolled', window.scrollY > 24);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });

    document.querySelectorAll('#mainNav .nav-link').forEach((link) => {
      link.addEventListener('click', () => {
        const nav = document.getElementById('mainNav');
        const collapse = bootstrap.Collapse.getInstance(nav);
        if (collapse && window.innerWidth < 992) collapse.hide();
      });
    });
  };

  const setupReveal = () => {
    const items = [...document.querySelectorAll('.reveal')];
    if (!('IntersectionObserver' in window) || window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      items.forEach((item) => item.classList.add('is-visible'));
      return;
    }

    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -40px' });

    items.forEach((item) => observer.observe(item));
  };

  renderTechs();
  setupTechMarquee();
  renderProjects();
  document.getElementById('year').textContent = new Date().getFullYear();
  setupNavbar();
  setupReveal();
})();
