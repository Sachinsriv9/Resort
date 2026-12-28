/**
 * Arya Lawn — Contact Enquiry Form Validation & Honest Submission Handling
 * Security principles:
 *  - Client-side validation for UX only (must be mirrored server-side)
 *  - Strict input length limits & character sanitization
 *  - No innerHTML for user-supplied values (uses textContent / safe DOM APIs)
 *  - No localStorage / sessionStorage storage of personal enquiry data
 *  - Honest fallback: when no verified HTTPS backend endpoint is configured,
 *    never pretends an enquiry was sent. Offers copy-to-clipboard & official
 *    Google Profile / configured WhatsApp contact options.
 */

(function () {
  'use strict';

  document.addEventListener('DOMContentLoaded', function () {
    const form = document.getElementById('enquiry-form');
    const noticeContainer = document.getElementById('form-notice');
    if (!form || !noticeContainer) return;

    const config = window.ARYA_CONFIG || {};

    const fields = {
      name: document.getElementById('full-name'),
      phone: document.getElementById('mobile-number'),
      email: document.getElementById('email-address'),
      eventType: document.getElementById('event-type'),
      eventDate: document.getElementById('event-date'),
      guests: document.getElementById('guest-count'),
      message: document.getElementById('enquiry-message'),
      honeypot: document.getElementById('company-website')
    };

    // Set minimum date to today so users cannot accidentally select past dates
    if (fields.eventDate) {
      const today = new Date();
      const yyyy = today.getFullYear();
      const mm = String(today.getMonth() + 1).padStart(2, '0');
      const dd = String(today.getDate()).padStart(2, '0');
      fields.eventDate.setAttribute('min', yyyy + '-' + mm + '-' + dd);
    }

    function setError(fieldEl, message) {
      if (!fieldEl) return;
      const errEl = document.getElementById(fieldEl.id + '-error');
      fieldEl.classList.toggle('is-invalid', Boolean(message));
      fieldEl.setAttribute('aria-invalid', message ? 'true' : 'false');
      if (errEl) errEl.textContent = message || '';
    }

    function clearNotice() {
      noticeContainer.hidden = true;
      noticeContainer.className = 'form-notice';
      while (noticeContainer.firstChild) {
        noticeContainer.removeChild(noticeContainer.firstChild);
      }
    }

    function sanitizeSingleLine(value, maxLen) {
      return String(value || '')
        .replace(/[\r\n\t]+/g, ' ')
        .replace(/[<>]/g, '')
        .trim()
        .slice(0, maxLen);
    }

    function sanitizeMultiLine(value, maxLen) {
      return String(value || '')
        .replace(/[<>]/g, '')
        .trim()
        .slice(0, maxLen);
    }

    function validateForm() {
      let isValid = true;
      let firstInvalid = null;

      function fail(el, msg) {
        setError(el, msg);
        isValid = false;
        if (!firstInvalid && el) firstInvalid = el;
      }

      // Full Name
      const nameVal = sanitizeSingleLine(fields.name.value, 80);
      if (nameVal.length < 2) {
        fail(fields.name, 'Please enter your full name (at least 2 characters).');
      } else {
        setError(fields.name, '');
      }

      // Mobile Number (Indian 10-digit or international +91 style)
      const phoneDigits = String(fields.phone.value || '').replace(/\D/g, '');
      if (phoneDigits.length < 10 || phoneDigits.length > 13) {
        fail(fields.phone, 'Please enter a valid 10-digit mobile number.');
      } else if (phoneDigits.length === 10 && !/^[6-9]\d{9}$/.test(phoneDigits)) {
        fail(
          fields.phone,
          'Indian mobile numbers should start with 6, 7, 8, or 9.'
        );
      } else {
        setError(fields.phone, '');
      }

      // Email (optional)
      const emailVal = sanitizeSingleLine(fields.email.value, 120);
      if (emailVal && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(emailVal)) {
        fail(fields.email, 'Please enter a valid email address or leave it blank.');
      } else {
        setError(fields.email, '');
      }

      // Event Type
      const typeVal = sanitizeSingleLine(fields.eventType.value, 60);
      if (!typeVal) {
        fail(fields.eventType, 'Please select an event type.');
      } else {
        setError(fields.eventType, '');
      }

      // Event Date
      const dateVal = fields.eventDate.value;
      if (!dateVal) {
        fail(fields.eventDate, 'Please choose your expected event date.');
      } else {
        const minDate = fields.eventDate.getAttribute('min');
        if (minDate && dateVal < minDate) {
          fail(fields.eventDate, 'Please select today or a future date.');
        } else {
          setError(fields.eventDate, '');
        }
      }

      // Guest Count (optional)
      const guestRaw = String(fields.guests.value || '').trim();
      if (guestRaw) {
        const guestNum = Number(guestRaw);
        if (!Number.isInteger(guestNum) || guestNum < 10 || guestNum > 5000) {
          fail(
            fields.guests,
            'Please enter an estimated guest count between 10 and 5,000.'
          );
        } else {
          setError(fields.guests, '');
        }
      } else {
        setError(fields.guests, '');
      }

      // Message (optional but length-limited)
      const msgVal = sanitizeMultiLine(fields.message.value, 1000);
      if (fields.message.value.length > 1000) {
        fail(fields.message, 'Please keep your message within 1,000 characters.');
      } else {
        setError(fields.message, '');
      }

      if (firstInvalid) firstInvalid.focus();

      return {
        isValid: isValid,
        payload: {
          name: nameVal,
          phone: phoneDigits,
          email: emailVal,
          eventType: typeVal,
          eventDate: dateVal,
          guests: guestRaw ? Number(guestRaw) : null,
          message: msgVal
        }
      };
    }

    function formatEnquirySummary(data) {
      const lines = [
        'Event Enquiry — Arya Lawn',
        'Name: ' + data.name,
        'Mobile: ' + data.phone
      ];
      if (data.email) lines.push('Email: ' + data.email);
      lines.push('Event Type: ' + data.eventType);
      lines.push('Expected Date: ' + data.eventDate);
      if (data.guests) lines.push('Estimated Guests: ' + data.guests);
      if (data.message) lines.push('Notes: ' + data.message);
      return lines.join('\n');
    }

    function showNotice(type, headingText, bodyText, actions) {
      clearNotice();
      noticeContainer.hidden = false;
      noticeContainer.classList.add('form-notice');
      if (type === 'error') noticeContainer.classList.add('form-notice--error');
      if (type === 'success') noticeContainer.classList.add('form-notice--success');

      const heading = document.createElement('strong');
      heading.textContent = headingText;
      heading.style.display = 'block';
      heading.style.marginBottom = '0.35rem';

      const body = document.createElement('p');
      body.textContent = bodyText;

      noticeContainer.appendChild(heading);
      noticeContainer.appendChild(body);

      if (actions && actions.length) {
        const actionsWrap = document.createElement('div');
        actionsWrap.className = 'form-notice-actions';
        actions.forEach(function (node) {
          actionsWrap.appendChild(node);
        });
        noticeContainer.appendChild(actionsWrap);
      }

      noticeContainer.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }

    // Clear inline validation errors as user edits
    Object.values(fields).forEach(function (el) {
      if (!el || el === fields.honeypot) return;
      el.addEventListener('input', function () {
        if (el.classList.contains('is-invalid')) {
          setError(el, '');
        }
      });
    });

    form.addEventListener('submit', function (event) {
      event.preventDefault();
      clearNotice();

      // Basic bot honeypot check
      if (fields.honeypot && fields.honeypot.value.trim() !== '') {
        return;
      }

      const result = validateForm();
      if (!result.isValid) {
        showNotice(
          'error',
          'Please check the highlighted fields',
          'Some details need correction before your enquiry can be prepared.'
        );
        return;
      }

      const summaryText = formatEnquirySummary(result.payload);
      const endpoint = (config.formEndpoint || '').trim();

      // If NO verified server-side endpoint is configured, behave honestly
      if (!endpoint || !endpoint.startsWith('https://')) {
        const actionNodes = [];

        const whatsappDigits = String(config.whatsappNumber || '').replace(/\D/g, '');
        if (whatsappDigits.length >= 10) {
          const waLink = document.createElement('a');
          waLink.className = 'btn btn--primary btn--sm';
          waLink.href =
            'https://wa.me/' +
            encodeURIComponent(whatsappDigits) +
            '?text=' +
            encodeURIComponent(summaryText);
          waLink.target = '_blank';
          waLink.rel = 'noopener noreferrer';
          waLink.textContent = 'Send via WhatsApp';
          actionNodes.push(waLink);
        }

        const copyBtn = document.createElement('button');
        copyBtn.type = 'button';
        copyBtn.className = 'btn btn--outline btn--sm';
        copyBtn.textContent = 'Copy Enquiry Details';
        copyBtn.addEventListener('click', function () {
          if (navigator.clipboard && navigator.clipboard.writeText) {
            navigator.clipboard.writeText(summaryText).then(
              function () {
                copyBtn.textContent = 'Details Copied';
              },
              function () {
                copyBtn.textContent = 'Copy unavailable';
              }
            );
          } else {
            copyBtn.textContent = 'Please copy manually';
          }
        });
        actionNodes.push(copyBtn);

        const gbpLink = document.createElement('a');
        gbpLink.className = 'btn btn--gold btn--sm';
        gbpLink.href =
          config.googleProfileUrl || 'https://share.google/TgWEU5OBb1GTa5ekr';
        gbpLink.target = '_blank';
        gbpLink.rel = 'noopener noreferrer';
        gbpLink.textContent = 'Open Google Profile';
        actionNodes.push(gbpLink);

        showNotice(
          'info',
          'Online Form Backend Not Yet Connected',
          'Your enquiry details passed validation, but this static website does not have a live server endpoint configured yet—so your message has not been sent. Nothing has been stored in your browser. Please use the options below to share your enquiry directly with Arya Lawn.',
          actionNodes
        );
        return;
      }

      // When a verified HTTPS server endpoint is configured later
      const submitBtn = form.querySelector('button[type="submit"]');
      if (submitBtn) {
        submitBtn.disabled = true;
        submitBtn.textContent = 'Sending...';
      }

      fetch(endpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json'
        },
        body: JSON.stringify(result.payload)
      })
        .then(function (response) {
          if (!response.ok) {
            throw new Error('Request failed');
          }
          form.reset();
          showNotice(
            'success',
            'Enquiry Received',
            'Thank you for contacting Arya Lawn. Our team will review your event details and respond shortly.'
          );
        })
        .catch(function () {
          showNotice(
            'error',
            'Unable to Send Enquiry Right Now',
            'We could not reach the enquiry server. Please try again shortly or reach Arya Lawn directly via Google Business Profile.'
          );
        })
        .finally(function () {
          if (submitBtn) {
            submitBtn.disabled = false;
            submitBtn.textContent = 'Send Enquiry';
          }
        });
    });
  });
})();
