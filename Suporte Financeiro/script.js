/* ============================================
   MANUAL DE UTILIZAÇÃO - SCRIPT.JS
   Funcionalidades: Menu Mobile, Scroll Spy, Smooth Scroll, Animações
   ============================================ */

(function() {
  'use strict';

  // ============================================
  // CONFIGURAÇÕES E UTILITÁRIOS
  // ============================================

  const isLocalhost = window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1';
  
  function log(...args) {
    if (isLocalhost) {
      console.log('[Manual]', ...args);
    }
  }

  // Debounce function
  function debounce(func, wait) {
    let timeout;
    return function executedFunction(...args) {
      const later = () => {
        clearTimeout(timeout);
        func(...args);
      };
      clearTimeout(timeout);
      timeout = setTimeout(later, wait);
    };
  }

  // Throttle com requestAnimationFrame
  function throttleRAF(func) {
    let rafId = null;
    return function(...args) {
      if (rafId === null) {
        rafId = requestAnimationFrame(() => {
          func(...args);
          rafId = null;
        });
      }
    };
  }

  // ============================================
  // MENU MOBILE
  // ============================================

  const menuToggle = document.getElementById('menuToggle');
  const menuClose = document.getElementById('menuClose');
  const mobileMenu = document.getElementById('mobileMenu');
  const mobileNavLinks = document.querySelectorAll('.mobile-nav-link');
  const mobileMenuOverlay = document.querySelector('.mobile-menu-overlay');

  function openMobileMenu() {
    mobileMenu.setAttribute('aria-hidden', 'false');
    menuToggle.setAttribute('aria-expanded', 'true');
    document.body.style.overflow = 'hidden';
    log('Menu mobile aberto');
  }

  function closeMobileMenu() {
    mobileMenu.setAttribute('aria-hidden', 'true');
    menuToggle.setAttribute('aria-expanded', 'false');
    document.body.style.overflow = '';
    log('Menu mobile fechado');
  }

  // Event listeners do menu mobile
  if (menuToggle) {
    menuToggle.addEventListener('click', openMobileMenu);
  }

  if (menuClose) {
    menuClose.addEventListener('click', closeMobileMenu);
  }

  if (mobileMenuOverlay) {
    mobileMenuOverlay.addEventListener('click', closeMobileMenu);
  }

  // Fechar menu ao clicar em um link
  mobileNavLinks.forEach(link => {
    link.addEventListener('click', () => {
      setTimeout(closeMobileMenu, 300); // Delay para permitir scroll suave
    });
  });

  // Fechar menu com ESC
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && mobileMenu.getAttribute('aria-hidden') === 'false') {
      closeMobileMenu();
    }
  });

  // ============================================
  // SMOOTH SCROLL
  // ============================================

  function scrollToSection(sectionId) {
    const element = document.getElementById(sectionId);
    if (!element) {
      log(`Seção "${sectionId}" não encontrada`);
      return;
    }

    const header = document.getElementById('header');
    const headerHeight = header ? header.offsetHeight : 80;
    const elementPosition = element.getBoundingClientRect().top;
    const offsetPosition = elementPosition + window.pageYOffset - headerHeight - 20; // Extra padding

    // Smooth scroll com easing customizado
    const startPosition = window.pageYOffset;
    const distance = offsetPosition - startPosition;
    const duration = Math.min(800, Math.abs(distance) * 0.5); // Duração baseada na distância
    let start = null;

    function easeInOutCubic(t) {
      return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
    }

    function animation(currentTime) {
      if (start === null) start = currentTime;
      const timeElapsed = currentTime - start;
      const progress = Math.min(timeElapsed / duration, 1);
      const ease = easeInOutCubic(progress);
      
      window.scrollTo(0, startPosition + distance * ease);
      
      if (timeElapsed < duration) {
        requestAnimationFrame(animation);
      }
    }

    requestAnimationFrame(animation);
    log(`Rolando para seção: ${sectionId}`);
  }

  // Tornar função global para uso em onclick
  window.scrollToSection = scrollToSection;

  // Smooth scroll para todos os links de navegação
  const navLinks = document.querySelectorAll('a[href^="#"]');
  navLinks.forEach(link => {
    link.addEventListener('click', (e) => {
      const href = link.getAttribute('href');
      if (href !== '#' && href.length > 1) {
        e.preventDefault();
        const sectionId = href.substring(1);
        scrollToSection(sectionId);
      }
    });
  });

  // ============================================
  // HEADER SHADOW (ao rolar)
  // ============================================

  const header = document.getElementById('header');
  
  function updateHeaderShadow() {
    if (window.scrollY > 50) {
      header.classList.add('header-scrolled');
    } else {
      header.classList.remove('header-scrolled');
    }
  }

  // Usar throttle com RAF para performance
  const handleScroll = throttleRAF(updateHeaderShadow);
  window.addEventListener('scroll', handleScroll, { passive: true });

  // ============================================
  // SCROLL SPY
  // ============================================

  const sections = document.querySelectorAll('section[id]');
  const navLinksDesktop = document.querySelectorAll('.nav-link');
  const navLinksMobile = document.querySelectorAll('.mobile-nav-link');

  function updateActiveSection() {
    const scrollPosition = window.scrollY + 150; // Offset para ativação

    sections.forEach(section => {
      const sectionTop = section.offsetTop;
      const sectionHeight = section.offsetHeight;
      const sectionId = section.getAttribute('id');

      if (scrollPosition >= sectionTop && scrollPosition < sectionTop + sectionHeight) {
        // Atualizar links desktop
        navLinksDesktop.forEach(link => {
          const linkSection = link.getAttribute('data-section');
          if (linkSection === sectionId) {
            link.classList.add('active');
          } else {
            link.classList.remove('active');
          }
        });

        // Atualizar links mobile
        navLinksMobile.forEach(link => {
          const linkSection = link.getAttribute('data-section');
          if (linkSection === sectionId) {
            link.classList.add('active');
          } else {
            link.classList.remove('active');
          }
        });

        log(`Seção ativa: ${sectionId}`);
      }
    });
  }

  // Usar throttle com RAF para performance
  const handleScrollSpy = throttleRAF(updateActiveSection);
  window.addEventListener('scroll', handleScrollSpy, { passive: true });

  // Atualizar na carga inicial
  updateActiveSection();

  // ============================================
  // ANIMAÇÕES COM INTERSECTION OBSERVER
  // ============================================

  const observerOptions = {
    root: null,
    rootMargin: '0px 0px -50px 0px',
    threshold: [0, 0.1, 0.3]
  };

  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry, index) => {
      if (entry.isIntersecting) {
        // Delay progressivo para efeito cascata
        setTimeout(() => {
          entry.target.classList.add('visible');
        }, index * 50);
      }
    });
  }, observerOptions);

  // Observar seções
  const contentSections = document.querySelectorAll('.content-section');
  contentSections.forEach(section => {
    observer.observe(section);
  });

  // Observar cards individuais
  const cards = document.querySelectorAll(
    '.content-card, .highlight-card, .benefit-card, .channel-card, .step-card, .practice-card, .contact-card, .index-card, .dica-card'
  );
  cards.forEach((card, index) => {
    // Delay progressivo reduzido para efeito cascata mais rápido
    card.style.transitionDelay = `${Math.min(index * 0.05, 0.5)}s`;
    observer.observe(card);
  });

  log('IntersectionObserver configurado');

  // ============================================
  // SCROLL TO TOP BUTTON
  // ============================================

  const scrollTopBtn = document.getElementById('scrollTop');

  function updateScrollTopButton() {
    if (window.scrollY > 500) {
      scrollTopBtn.classList.add('visible');
    } else {
      scrollTopBtn.classList.remove('visible');
    }
  }

  const handleScrollTop = throttleRAF(updateScrollTopButton);
  window.addEventListener('scroll', handleScrollTop, { passive: true });

  if (scrollTopBtn) {
    scrollTopBtn.addEventListener('click', () => {
      window.scrollTo({
        top: 0,
        behavior: 'smooth'
      });
      log('Rolando para o topo');
    });
  }

  // ============================================
  // ATUALIZAR ANO NO FOOTER
  // ============================================

  const currentYearElement = document.getElementById('currentYear');
  if (currentYearElement) {
    currentYearElement.textContent = new Date().getFullYear();
  }

  // ============================================
  // LAZY LOADING DE IMAGENS (se houver)
  // ============================================

  if ('loading' in HTMLImageElement.prototype) {
    // Navegador suporta lazy loading nativo
    const images = document.querySelectorAll('img[loading="lazy"]');
    images.forEach(img => {
      img.src = img.dataset.src || img.src;
    });
  } else {
    // Fallback para navegadores antigos
    const imageObserver = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          const img = entry.target;
          img.src = img.dataset.src || img.src;
          img.classList.remove('lazy');
          imageObserver.unobserve(img);
        }
      });
    });

    const lazyImages = document.querySelectorAll('img[data-src]');
    lazyImages.forEach(img => {
      imageObserver.observe(img);
    });
  }

  // ============================================
  // INICIALIZAÇÃO
  // ============================================

  // Aguardar DOM estar completamente carregado
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }

  function init() {
    log('Manual inicializado');
    
    // Atualizar estados iniciais
    updateHeaderShadow();
    updateActiveSection();
    updateScrollTopButton();
  }

  // ============================================
  // TRATAMENTO DE ERROS
  // ============================================

  window.addEventListener('error', (e) => {
    if (isLocalhost) {
      console.error('[Manual] Erro:', e.error);
    }
  });

})();
