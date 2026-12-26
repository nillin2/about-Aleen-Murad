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

  /* -----------------------------
   * نموذج التواصل وإرساله عبر واتساب
   * ----------------------------- */
  const contactForm = document.getElementById('contact-form');
  if (contactForm) {
    const nameInput = document.getElementById('contact-name');
    const phoneInput = document.getElementById('contact-phone');
    const emailInput = document.getElementById('contact-email');
    const messageInput = document.getElementById('contact-message');
    const submitButton = document.getElementById('contact-submit');
    const whatsappAlert = document.getElementById('contact-whatsapp-alert');
    const retryLink = document.getElementById('contact-retry-link');

    // رقم واتساب المستقبِل ثابت، ولا يتغير بناءً على رقم الجوال الذي تدخله المرسلة
    const WHATSAPP_NUMBER = '966576066137';

    // منع النقرات المتكررة التي قد تفتح عدة نوافذ دون داعٍ
    let isSending = false;

    const errorElements = {
      name: document.getElementById('contact-name-error'),
      phone: document.getElementById('contact-phone-error'),
      email: document.getElementById('contact-email-error'),
      message: document.getElementById('contact-message-error')
    };

    function setFieldError(input, errorElement, message) {
      if (errorElement) {
        errorElement.textContent = message;
        errorElement.hidden = false;
      }
      if (input) {
        input.setAttribute('aria-invalid', 'true');
      }
    }

    function clearFieldError(input, errorElement) {
      if (errorElement) {
        errorElement.hidden = true;
      }
      if (input) {
        input.removeAttribute('aria-invalid');
      }
    }

    // مسح رسالة الخطأ عند إدخال قيمة جديدة، مع الاحتفاظ بالقيم المدخلة
    if (nameInput) {
      nameInput.addEventListener('input', () => clearFieldError(nameInput, errorElements.name));
    }
    if (phoneInput) {
      phoneInput.addEventListener('input', () => clearFieldError(phoneInput, errorElements.phone));
    }
    if (emailInput) {
      emailInput.addEventListener('input', () => clearFieldError(emailInput, errorElements.email));
    }
    if (messageInput) {
      messageInput.addEventListener('input', () => clearFieldError(messageInput, errorElements.message));
    }

    contactForm.addEventListener('submit', (event) => {
      event.preventDefault();
      if (isSending) return;

      const name = nameInput ? nameInput.value.trim() : '';
      const phone = phoneInput ? phoneInput.value.trim() : '';
      const email = emailInput ? emailInput.value.trim() : '';
      const message = messageInput ? messageInput.value.trim() : '';

      let firstInvalidInput = null;

      // اسم المرسلة إجباري، ولا يُقبل فارغًا أو مسافات فقط
      if (!name) {
        setFieldError(nameInput, errorElements.name, 'يرجى إدخال اسم المرسلة');
        firstInvalidInput = nameInput;
      } else {
        clearFieldError(nameInput, errorElements.name);
      }

      // رقم الجوال اختياري، ويُتحقق من صيغتي 05xxxxxxxx و +9665xxxxxxxx إذا أُدخل
      const phoneCompact = phone.replace(/[\s-]/g, '');
      if (phone && !/^(?:\+966|966|0)5\d{8}$/.test(phoneCompact)) {
        setFieldError(phoneInput, errorElements.phone, 'يرجى إدخال رقم جوال سعودي صحيح بصيغة 05xxxxxxxx أو +9665xxxxxxxx');
        if (!firstInvalidInput) firstInvalidInput = phoneInput;
      } else {
        clearFieldError(phoneInput, errorElements.phone);
      }

      // البريد الإلكتروني إجباري، ولا يُقبل فارغًا ويُتحقق من صيغته
      if (!email) {
        setFieldError(emailInput, errorElements.email, 'يرجى إدخال البريد الإلكتروني');
        if (!firstInvalidInput) firstInvalidInput = emailInput;
      } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) {
        setFieldError(emailInput, errorElements.email, 'يرجى إدخال بريد إلكتروني صحيح');
        if (!firstInvalidInput) firstInvalidInput = emailInput;
      } else {
        clearFieldError(emailInput, errorElements.email);
      }

      // الرسالة إجبارية، ولا تُقبل فارغة أو مسافات فقط
      if (!message) {
        setFieldError(messageInput, errorElements.message, 'يرجى كتابة الرسالة');
        if (!firstInvalidInput) firstInvalidInput = messageInput;
      } else {
        clearFieldError(messageInput, errorElements.message);
      }

      if (firstInvalidInput) {
        firstInvalidInput.focus();
        return;
      }

      // تجهيز نص رسالة واتساب بالتنسيق المطلوب
      const whatsappMessage = [
        'رسالة جديدة من نموذج التواصل',
        '',
        `اسم المرسلة: ${name}`,
        '',
        `رقم الجوال: ${phone || 'غير مذكور'}`,
        '',
        `البريد الإلكتروني: ${email || 'غير مذكور'}`,
        '',
        'نص الرسالة:',
        message
      ].join('\n');

      const whatsappUrl = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(whatsappMessage)}`;

      isSending = true;
      if (submitButton) {
        submitButton.disabled = true;
        submitButton.setAttribute('aria-disabled', 'true');
      }
      if (whatsappAlert) {
        whatsappAlert.hidden = true;
      }

      let popup = null;
      try {
        popup = window.open(whatsappUrl, '_blank');
      } catch (error) {
        popup = null;
      }

      if (!popup) {
        // تعذّر فتح واتساب (مثلًا بسبب حظر النوافذ المنبثقة): إظهار تنبيه مع محاولة أخرى، دون إظهار نجاح
        if (retryLink) {
          retryLink.href = whatsappUrl;
        }
        if (whatsappAlert) {
          whatsappAlert.hidden = false;
        }
        isSending = false;
        if (submitButton) {
          submitButton.disabled = false;
          submitButton.removeAttribute('aria-disabled');
        }
        return;
      }

      try {
        popup.opener = null;
      } catch (error) {
        // تجاهل أي خطأ أثناء تعيين opener
      }

      // إعادة تفعيل الزر بعد مهلة قصيرة لمنع النقرات المتكررة
      window.setTimeout(() => {
        isSending = false;
        if (submitButton) {
          submitButton.disabled = false;
          submitButton.removeAttribute('aria-disabled');
        }
      }, 2000);
    });
  }
});
