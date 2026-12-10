(function () {
  var PAGES = [
    ['Home', 'index.html'],
    ['Adult Classes', 'adult-classes.html'],
    ['Youth Classes', 'youth-classes.html'],
    ['Instructors', 'instructors.html'],
    ['Schedule', 'schedule.html'],
    ['Events', 'events.html'],
    ['About', 'about.html'],
    ['Contact', 'contact.html'],
    ['Checkin', 'checkin.html'],
    ['Pay', 'pay.html']
  ];

  // Inline SVG icons (24x24, filled with currentColor)
  var SOCIALS = [
    {
      name: 'TikTok',
      svg: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M16.6 5.8a4.3 4.3 0 0 1-1-2.8h-3.1v12.4a2.6 2.6 0 1 1-2.6-2.6c.3 0 .5 0 .8.1V9.7a5.8 5.8 0 1 0 5 5.7V9.1a7.4 7.4 0 0 0 4.3 1.4V7.4a4.3 4.3 0 0 1-3.4-1.6z"/></svg>'
    },
    {
      name: 'Instagram',
      svg: '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill-rule="evenodd" d="M7.5 2h9A5.5 5.5 0 0 1 22 7.5v9a5.5 5.5 0 0 1-5.5 5.5h-9A5.5 5.5 0 0 1 2 16.5v-9A5.5 5.5 0 0 1 7.5 2zm0 2A3.5 3.5 0 0 0 4 7.5v9A3.5 3.5 0 0 0 7.5 20h9a3.5 3.5 0 0 0 3.5-3.5v-9A3.5 3.5 0 0 0 16.5 4h-9zM12 7a5 5 0 1 1 0 10 5 5 0 0 1 0-10zm0 2a3 3 0 1 0 0 6 3 3 0 0 0 0-6zm5.3-3.1a1.2 1.2 0 1 1 0 2.4 1.2 1.2 0 0 1 0-2.4z"/></svg>'
    },
    {
      name: 'Facebook',
      svg: '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill-rule="evenodd" d="M12 1.5a10.5 10.5 0 1 0 0 21 10.5 10.5 0 0 0 0-21zm1.5 19.4v-7.4h2.4l.4-2.9h-2.8V8.8c0-.8.3-1.4 1.5-1.4h1.4V4.8c-.3 0-1.1-.1-2.1-.1-2.1 0-3.6 1.3-3.6 3.7v2.2H8.3v2.9h2.4v7.4c.4.1.9.1 1.3.1s.9 0 1.5-.1z"/></svg>'
    },
    {
      name: 'YouTube',
      svg: '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill-rule="evenodd" d="M21.6 7.2a2.5 2.5 0 0 0-1.8-1.8C18.2 5 12 5 12 5s-6.2 0-7.8.4A2.5 2.5 0 0 0 2.4 7.2C2 8.8 2 12 2 12s0 3.2.4 4.8a2.5 2.5 0 0 0 1.8 1.8C5.8 19 12 19 12 19s6.2 0 7.8-.4a2.5 2.5 0 0 0 1.8-1.8c.4-1.6.4-4.8.4-4.8s0-3.2-.4-4.8zM10 15V9l5.2 3L10 15z"/></svg>'
    }
  ];

  var SITE_NAME = 'Dev Ixample Mebsite Art';
  var PHONE = '801-555-5555';

  var current = location.pathname.split('/').pop() || 'index.html';

  /* ---------- Header ---------- */
  var header = document.getElementById('site-header');
  if (header) {
    var socialsHtml = SOCIALS.map(function (s) {
      return '<button type="button" class="social-btn" data-social="' + s.name +
             '" aria-label="' + s.name + '" title="' + s.name + '">' + s.svg + '</button>';
    }).join('');

    var navHtml = PAGES.map(function (p) {
      var cls = p[1] === current ? ' class="active"' : '';
      return '<li><a href="' + p[1] + '"' + cls + '>' + p[0] + '</a></li>';
    }).join('');

    header.className = 'site-header';
    header.innerHTML =
      // line 1: logo + title on the left, page buttons on the right
      '<div class="hdr-inner hdr-row1">' +
        '<a class="brand" href="index.html"><img src="logo.svg" alt="Logo"><span>' + SITE_NAME + '</span></a>' +
        '<nav class="nav">' +
          '<button type="button" class="nav-toggle" id="nav-toggle">&#9776; Menu</button>' +
          '<ul id="nav-list">' + navHtml + '</ul>' +
        '</nav>' +
      '</div>' +
      // line 2: socials + phone, right justified
      '<div class="hdr-inner subbar">' +
        '<div class="socials">' + socialsHtml + '</div>' +
        '<a class="phone" href="tel:' + PHONE.replace(/-/g, '') + '">' + PHONE + '</a>' +
      '</div>';

    document.getElementById('nav-toggle').addEventListener('click', function () {
      document.getElementById('nav-list').classList.toggle('open');
    });
  }

  /* ---------- Footer ---------- */
  var footer = document.getElementById('site-footer');
  if (footer) {
    footer.className = 'site-footer';
    footer.innerHTML =
      '<strong>' + SITE_NAME + '</strong><br>' +
      '123 Example Street, Salt Lake City, UT 84101<br>' +
      '<a href="mailto:info@example.com">info@example.com</a> &middot; ' + PHONE + '<br>' +
      '&copy; ' + new Date().getFullYear() + ' ' + SITE_NAME + '. Example site only.';
  }

  /* ---------- Social event modal ---------- */
  var modal = document.createElement('div');
  modal.className = 'modal';
  modal.hidden = true;
  modal.innerHTML =
    '<div class="modal-box" role="dialog" aria-modal="true" aria-labelledby="modal-title">' +
      '<button type="button" class="modal-close" aria-label="Close">&times;</button>' +
      '<h3 id="modal-title">Social Media Event</h3>' +
      '<p id="modal-text"></p>' +
      '<button type="button" class="btn modal-ok">Close</button>' +
    '</div>';
  document.body.appendChild(modal);

  function openModal(name) {
    document.getElementById('modal-text').textContent =
      'Event fired: the ' + name + ' button was clicked. (Example message only.)';
    modal.hidden = false;
  }
  function closeModal() { modal.hidden = true; }

  modal.addEventListener('click', function (e) {
    if (e.target === modal ||
        e.target.classList.contains('modal-close') ||
        e.target.classList.contains('modal-ok')) {
      closeModal();
    }
  });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') closeModal();
  });
  document.addEventListener('click', function (e) {
    var btn = e.target.closest ? e.target.closest('.social-btn') : null;
    if (btn) openModal(btn.getAttribute('data-social'));
  });
})();