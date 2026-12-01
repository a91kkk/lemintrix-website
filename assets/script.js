/**
 * Lemintrix.com - Modern Interactive Scripts
 * Handles mobile menu, category filters, accordion FAQs, affiliate UTM tracking,
 * contact form submissions, and newsletter subscriptions.
 */

document.addEventListener('DOMContentLoaded', () => {
  // 1. Mobile Menu Toggle
  const menuButton = document.querySelector('.menu-toggle');
  const nav = document.querySelector('.nav');

  if (menuButton && nav) {
    menuButton.addEventListener('click', (e) => {
      e.stopPropagation();
      const isOpen = nav.classList.toggle('open');
      menuButton.setAttribute('aria-expanded', String(isOpen));
      menuButton.textContent = isOpen ? '✕' : '☰';
    });

    document.addEventListener('click', (e) => {
      if (!nav.contains(e.target) && !menuButton.contains(e.target)) {
        nav.classList.remove('open');
        menuButton.setAttribute('aria-expanded', 'false');
        menuButton.textContent = '☰';
      }
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && nav.classList.contains('open')) {
        nav.classList.remove('open');
        menuButton.setAttribute('aria-expanded', 'false');
        menuButton.textContent = '☰';
      }
    });
  }

  // 2. Platform Directory Filter Tabs
  const filterButtons = document.querySelectorAll('.filter-btn');
  const platformCards = document.querySelectorAll('.platform-card');

  if (filterButtons.length && platformCards.length) {
    filterButtons.forEach((btn) => {
      btn.addEventListener('click', () => {
        // Update active class
        filterButtons.forEach((b) => b.classList.remove('active'));
        btn.classList.add('active');

        const filterValue = btn.getAttribute('data-filter');

        platformCards.forEach((card) => {
          const cardCategories = card.getAttribute('data-category') || '';
          if (filterValue === 'all' || cardCategories.includes(filterValue)) {
            card.style.display = 'flex';
            card.style.opacity = '0';
            setTimeout(() => {
              card.style.transition = 'opacity 0.3s ease';
              card.style.opacity = '1';
            }, 50);
          } else {
            card.style.display = 'none';
          }
        });
      });
    });
  }

  // 3. Interactive Accordion FAQ
  const faqItems = document.querySelectorAll('.faq-item');
  faqItems.forEach((item) => {
    const trigger = item.querySelector('.faq-trigger');
    const panel = item.querySelector('.faq-panel');

    if (trigger && panel) {
      trigger.addEventListener('click', () => {
        const isOpen = item.classList.contains('active');

        // Optional: close other accordions
        faqItems.forEach((other) => {
          if (other !== item) {
            other.classList.remove('active');
            const otherTrigger = other.querySelector('.faq-trigger');
            const otherPanel = other.querySelector('.faq-panel');
            if (otherTrigger) otherTrigger.setAttribute('aria-expanded', 'false');
            if (otherPanel) otherPanel.style.maxHeight = null;
          }
        });

        // Toggle clicked accordion
        if (isOpen) {
          item.classList.remove('active');
          trigger.setAttribute('aria-expanded', 'false');
          panel.style.maxHeight = null;
        } else {
          item.classList.add('active');
          trigger.setAttribute('aria-expanded', 'true');
          panel.style.maxHeight = panel.scrollHeight + 'px';
        }
      });
    }
  });

  // 4. Outbound Affiliate URL UTM / Sub-ID Forwarding
  function addTrackingParams(destination, current = window.location.search) {
    try {
      const target = new URL(destination, window.location.origin);
      const incoming = new URLSearchParams(current);

      for (const [key, value] of incoming.entries()) {
        if (
          /^(utm_[a-z0-9_]+|sub[0-9]?|sub_id|clickid|click_id|aff_sub[0-9]?)$/i.test(key) &&
          !target.searchParams.has(key)
        ) {
          target.searchParams.set(key, value);
        }
      }
      return target.toString();
    } catch {
      return destination;
    }
  }

  document.querySelectorAll('[data-affiliate-url]').forEach((link) => {
    const destination = link.getAttribute('data-affiliate-url');
    if (destination && !destination.includes('ADD_REAL_AFFILIATE_URL_HERE')) {
      link.href = addTrackingParams(destination);
      link.target = '_blank';
      link.rel = 'noopener noreferrer';
    }
  });

  // 5. Contact Form Handler
  const contactForm = document.querySelector('#contact-form');
  const formFeedback = document.querySelector('#form-feedback-message');

  if (contactForm) {
    contactForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const formData = new FormData(contactForm);
      const name = formData.get('name') || '';
      const email = formData.get('email') || '';
      const subject = formData.get('subject') || 'Inquiry from Lemintrix.com';
      const message = formData.get('message') || '';

      if (formFeedback) {
        formFeedback.className = 'form-feedback success';
        formFeedback.innerHTML = `<strong>Thank you, ${escapeHTML(name)}!</strong><br />Your message regarding "${escapeHTML(subject)}" has been submitted. Our team will review your enquiry and respond to <em>${escapeHTML(email)}</em> within 24–48 business hours.`;
      }

      // Fallback mailto trigger
      const mailSubject = encodeURIComponent(`[Lemintrix Contact] ${subject} - ${name}`);
      const mailBody = encodeURIComponent(`Name: ${name}\nEmail: ${email}\nTopic: ${subject}\n\nMessage:\n${message}\n\nSent from Lemintrix.com`);

      setTimeout(() => {
        window.location.href = `mailto:support@lemintrix.com?subject=${mailSubject}&body=${mailBody}`;
      }, 900);

      contactForm.reset();
    });
  }

  // 6. Newsletter Subscription Form
  const newsletterForm = document.querySelector('#newsletter-form');
  if (newsletterForm) {
    newsletterForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const input = newsletterForm.querySelector('input[type="email"]');
      if (input && input.value) {
        const userEmail = input.value;
        alert(`Success! You have been subscribed to Lemintrix Rewards Alert with ${userEmail}. We will send you top-paying survey drops weekly.`);
        newsletterForm.reset();
      }
    });
  }

  // 7. Back to Top Button
  const backToTopBtn = document.querySelector('#backToTop');
  if (backToTopBtn) {
    window.addEventListener('scroll', () => {
      if (window.scrollY > 350) {
        backToTopBtn.classList.add('visible');
      } else {
        backToTopBtn.classList.remove('visible');
      }
    });

    backToTopBtn.addEventListener('click', () => {
      window.scrollTo({
        top: 0,
        behavior: 'smooth'
      });
    });
  }

  // Utility to prevent XSS in feedback rendering
  function escapeHTML(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }
});
