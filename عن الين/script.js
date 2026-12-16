/**
 * موقع السيرة الذاتية - الين مراد
 * يتعامل مع: قائمة الجوال، التمرير السلس، إبراز القسم النشط،
 * زر العودة للأعلى، وظهور العناصر عند التمرير.
 */

document.addEventListener('DOMContentLoaded', () => {
  const header = document.getElementById('site-header');
  const menuToggle = document.getElementById('menu-toggle');
  const navLinksList = document.getElementById('nav-links');
  const navLinks = Array.from(document.querySelectorAll('.nav-link[href^="#"]'));
  const backToTop = document.getElementById('back-to-top');
  const revealElements = Array.from(document.querySelectorAll('.reveal'));
  const sections = Array.from(document.querySelectorAll('section[id]'));

  const headerOffset = () => (header ? header.offsetHeight + 16 : 90);

  /* -----------------------------
   * ظل شريط التنقل عند التمرير
   * ----------------------------- */
  function handleHeaderScroll() {
    if (!header) return;
    if (window.scrollY > 10) {
      header.classList.add('scrolled');
    } else {
      header.classList.remove('scrolled');
    }
  }

  /* -----------------------------
   * قائمة الجوال
   * ----------------------------- */
  if (menuToggle && navLinksList) {
    menuToggle.addEventListener('click', () => {
      const isOpen = navLinksList.classList.toggle('open');
      menuToggle.classList.toggle('open', isOpen);
      menuToggle.setAttribute('aria-expanded', String(isOpen));
      menuToggle.setAttribute('aria-label', isOpen ? 'إغلاق القائمة' : 'فتح القائمة');
    });

    // إغلاق القائمة عند الضغط خارجها
    document.addEventListener('click', (event) => {
      const target = event.target;
      if (!navLinksList.classList.contains('open')) return;
      if (header && !header.contains(target)) {
        navLinksList.classList.remove('open');
        menuToggle.classList.remove('open');
        menuToggle.setAttribute('aria-expanded', 'false');
        menuToggle.setAttribute('aria-label', 'فتح القائمة');
      }
    });

    // إغلاق القائمة عند تغيير حجم الشاشة إلى سطح المكتب
    window.addEventListener('resize', () => {
      if (window.innerWidth > 920) {
        navLinksList.classList.remove('open');
        menuToggle.classList.remove('open');
        menuToggle.setAttribute('aria-expanded', 'false');
        menuToggle.setAttribute('aria-label', 'فتح القائمة');
      }
    });

    // إغلاق القائمة بزر Escape
    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && navLinksList.classList.contains('open')) {
        closeMobileMenu();
        menuToggle.focus();
      }
    });
  }

  function closeMobileMenu() {
    if (!navLinksList || !menuToggle) return;
    navLinksList.classList.remove('open');
    menuToggle.classList.remove('open');
    menuToggle.setAttribute('aria-expanded', 'false');
    menuToggle.setAttribute('aria-label', 'فتح القائمة');
  }

  /* -----------------------------
   * تمرير سلس مع مراعاة ارتفاع الشريط
   * ----------------------------- */
  function smoothScrollTo(targetSelector) {
    const target = document.querySelector(targetSelector);
    if (!target) return;

    const top = target.getBoundingClientRect().top + window.scrollY - headerOffset();
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    window.scrollTo({
      top: Math.max(top, 0),
      behavior: prefersReduced ? 'auto' : 'smooth'
    });
  }

  // تطبيق التمرير السلس على روابط التنقل والزر الرئيسي ومؤشر التمرير
  document.querySelectorAll('a[href^="#"]').forEach((link) => {
    link.addEventListener('click', (event) => {
      const href = link.getAttribute('href');
      if (!href || href === '#') return;
      const target = document.querySelector(href);
      if (!target) return;

      event.preventDefault();
      closeMobileMenu();
      smoothScrollTo(href);

      // تحديث الهاش دون قفزة مفاجئة
      history.pushState(null, '', href);
    });
  });

  /* -----------------------------
   * زر العودة للأعلى
   * ----------------------------- */
  function handleBackToTop() {
    if (!backToTop) return;
    if (window.scrollY > 500) {
      backToTop.classList.add('show');
    } else {
      backToTop.classList.remove('show');
    }
  }

  if (backToTop) {
    backToTop.addEventListener('click', () => {
      const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      window.scrollTo({ top: 0, behavior: prefersReduced ? 'auto' : 'smooth' });
    });
  }

  /* -----------------------------
   * تحديد رابط القسم النشط
   * ----------------------------- */
  function setActiveLink() {
    let currentId = '';
    const offset = headerOffset() + 80;

    sections.forEach((section) => {
      const top = section.offsetTop - offset;
      const bottom = top + section.offsetHeight;
      if (window.scrollY >= top && window.scrollY < bottom) {
        currentId = section.getAttribute('id') || '';
      }
    });

    // إذا وصلنا إلى أسفل الصفحة نفعّل آخر قسم
    if (window.innerHeight + window.scrollY >= document.body.offsetHeight - 50 && sections.length > 0) {
      currentId = sections[sections.length - 1].getAttribute('id') || currentId;
    }

    navLinks.forEach((link) => {
      const href = link.getAttribute('href');
      const isActive = href === `#${currentId}`;
      link.classList.toggle('active', isActive);
      if (isActive) {
        link.setAttribute('aria-current', 'true');
      } else {
        link.removeAttribute('aria-current');
      }
    });
  }

  /* -----------------------------
   * ظهور العناصر عند التمرير
   * ----------------------------- */
  function revealOnLoadFallback() {
    // إظهار العناصر القريبة من الشاشة مباشرة
    revealElements.forEach((el) => {
      const rect = el.getBoundingClientRect();
      if (rect.top < window.innerHeight - 40) {
        el.classList.add('visible');
      }
    });
  }

  if ('IntersectionObserver' in window) {
    const revealObserver = new IntersectionObserver((entries, observer) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
          observer.unobserve(entry.target);
        }
      });
    }, {
      threshold: 0.12,
      rootMargin: '0px 0px -30px 0px'
    });

    revealElements.forEach((el) => revealObserver.observe(el));
  } else {
    // دعم متصفحات قديمة
    revealElements.forEach((el) => el.classList.add('visible'));
  }

  /* -----------------------------
   * معالجة صور الوجهات عند الخطأ (احتياط إضافي)
   * ----------------------------- */
  document.querySelectorAll('.place-image').forEach((img) => {
    img.addEventListener('error', function handleError() {
      const wrap = img.closest('.place-image-wrap');
      if (wrap) {
        wrap.classList.add('img-fallback');
        const fallback = wrap.querySelector('.image-fallback');
        if (fallback) fallback.style.display = 'flex';
      }
      img.style.display = 'none';
    }, { once: true });
  });

  /* -----------------------------
   * تشغيل عند التحميل والتمرير
   * ----------------------------- */
  function onScroll() {
    handleHeaderScroll();
    handleBackToTop();
    setActiveLink();
  }

  window.addEventListener('scroll', onScroll, { passive: true });

  // تشغيل أولي
  handleHeaderScroll();
  handleBackToTop();
  setActiveLink();
  revealOnLoadFallback();

  // في حال فتح الصفحة مع هاش
  if (window.location.hash) {
    const target = document.querySelector(window.location.hash);
    if (target) {
      setTimeout(() => smoothScrollTo(window.location.hash), 60);
    }
  }
});
