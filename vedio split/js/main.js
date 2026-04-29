/* ===== MAIN.JS – UI interactions ===== */
(function () {
  // Navbar scroll effect
  const navbar = document.getElementById('navbar');
  if (navbar) {
    window.addEventListener('scroll', () => {
      navbar.classList.toggle('scrolled', window.scrollY > 40);
    }, { passive: true });
  }

  // Mobile nav toggle
  const navToggle = document.getElementById('navToggle');
  const navLinks = document.getElementById('navLinks');
  if (navToggle && navLinks) {
    navToggle.addEventListener('click', () => {
      navToggle.classList.toggle('open');
      navLinks.classList.toggle('open');
    });
    navLinks.querySelectorAll('a').forEach(a => {
      a.addEventListener('click', () => {
        navToggle.classList.remove('open');
        navLinks.classList.remove('open');
      });
    });
  }

  // Intersection observer for .fade-in elements
  const fadeEls = document.querySelectorAll('.fade-in');
  if (fadeEls.length) {
    const obs = new IntersectionObserver((entries) => {
      entries.forEach(e => {
        if (e.isIntersecting) {
          e.target.classList.add('visible');
          obs.unobserve(e.target);
        }
      });
    }, { threshold: 0.15 });
    fadeEls.forEach(el => obs.observe(el));
  }

  // Menu filter tabs (menu.html)
  const filterBtns = document.querySelectorAll('.filter-btn');
  const menuItems = document.querySelectorAll('.menu-item');
  if (filterBtns.length) {
    filterBtns.forEach(btn => {
      btn.addEventListener('click', () => {
        filterBtns.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        const cat = btn.dataset.cat;
        menuItems.forEach(item => {
          if (cat === 'all' || item.dataset.cat === cat) {
            item.style.display = 'flex';
          } else {
            item.style.display = 'none';
          }
        });
      });
    });
  }

  // Contact form submit
  const contactForm = document.getElementById('contactForm');
  if (contactForm) {
    contactForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const btn = contactForm.querySelector('button[type=submit]');
      if (btn) {
        btn.textContent = 'Message Sent! 🎉';
        btn.style.background = '#2d6a2d';
        setTimeout(() => {
          btn.textContent = 'Send Message';
          btn.style.background = '';
          contactForm.reset();
        }, 3000);
      }
    });
  }

  // Add fade-in class to key sections programmatically
  document.querySelectorAll('.statement-section, .features-section, .stats-section, .cta-section, .food-card, .menu-item, .team-card, .gallery-item, .about-grid').forEach(el => {
    el.classList.add('fade-in');
  });

  // Re-run observer for dynamically added classes
  const allFade = document.querySelectorAll('.fade-in');
  if (allFade.length) {
    const obs2 = new IntersectionObserver((entries) => {
      entries.forEach(e => {
        if (e.isIntersecting) {
          e.target.classList.add('visible');
          obs2.unobserve(e.target);
        }
      });
    }, { threshold: 0.1 });
    allFade.forEach(el => obs2.observe(el));
  }
})();
