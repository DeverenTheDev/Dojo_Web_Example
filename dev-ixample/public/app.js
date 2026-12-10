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
    ['Checkin', 'checkin.html']
  ];

  var SOCIALS = [
    ['TikTok', 'TT'],
    ['Instagram', 'IG'],
    ['Facebook', 'FB'],
    ['YouTube', 'YT']
  ];

  var SITE_NAME = 'Dev Ixample Mebsite Art';
  var PHONE = '801-555-5555';

  var current = location.pathname.split('/').pop() || 'index.html';

  /* ---------- Header ---------- */
  var header = document.getElementById('site-header');
  if (header) {
    var socialsHtml = SOCIALS.map(function (s) {
      return '<button type="button" class="social-btn" data-social="' + s[0] +
             '" aria-label="' + s[0] + '">' + s[1] + '</button>';
    }).join('');

    var navHtml = PAGES.map(function (p) {
      var cls = p[1] === current ? ' class="active"' : '';
      return '<li><a href="' + p[1] + '"' + cls + '>' + p[0] + '</a></li>';
    }).join('');

    header.className = 'site-header';
    header.innerHTML =
      '<div class="topbar">' +
        '<a class="brand" href="index.html"><img src="logo.svg" alt="Logo"><span>' + SITE_NAME + '</span></a>' +
        '<div class="topright">' +
          '<div class="socials">' + socialsHtml + '</div>' +
          '<a class="phone" href="tel:' + PHONE.replace(/-/g, '') + '">' + PHONE + '</a>' +
        '</div>' +
      '</div>' +
      '<nav class="nav"><div class="nav-inner">' +
        '<button type="button" class="nav-toggle" id="nav-toggle">&#9776; Menu</button>' +
        '<ul id="nav-list">' + navHtml + '</ul>' +
      '</div></nav>';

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