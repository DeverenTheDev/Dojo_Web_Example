(function () {
  'use strict';

  /* ---------- settings ---------- */
  var EARLY_MIN = 10; // minutes BEFORE a class start that still counts as "now"
  var LATE_MIN = 10;  // minutes AFTER a class start that still counts as "now"
  var DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  var SCHEDULE = window.CLASS_SCHEDULE || {};

  var NAMES = [
    'Adams, Olivia', 'Baker, Liam', 'Carter, Emma', 'Davis, Noah', 'Evans, Ava',
    'Foster, Mason', 'Garcia, Sophia', 'Harris, Lucas', 'Ingram, Mia', 'Jackson, Ethan',
    'Kim, Amelia', 'Lopez, Logan', 'Martinez, Harper', 'Nguyen, Elijah', 'Ortiz, Ella',
    'Patel, James', 'Quinn, Grace', 'Reyes, Henry', 'Smith, Chloe', 'Taylor, Jack',
    'Underwood, Zoe', 'Vargas, Owen', 'Walker, Lily', 'Xiong, Caleb', 'Young, Nora',
    'Zimmerman, Isaac', 'Allen, Hannah', 'Brooks, Wyatt', 'Cole, Layla', 'Dunn, Leo',
    'Ellis, Aria', 'Fisher, Eli', 'Grant, Stella', 'Hughes, Dylan', 'Irwin, Ruby',
    'Jensen, Aaron', 'Knight, Violet', 'Lane, Gavin', 'Moore, Hazel', 'Nash, Felix'
  ].sort(function (a, b) { return a.localeCompare(b); });

  /* ---------- elements ---------- */
  var input = document.getElementById('student-input');
  var picker = document.getElementById('picker');
  var list = document.getElementById('picker-list');
  var twoCol = document.getElementById('class-time');
  var svg = document.getElementById('link-layer');
  var dbgAuto = document.getElementById('dbg-auto');
  var dbgTime = document.getElementById('dbg-time');
  var dbgDay = document.getElementById('dbg-day');
  var dbgReset = document.getElementById('dbg-reset');
  var readout = document.getElementById('dbg-readout');

  var classInputs = [].slice.call(document.querySelectorAll('input[name="class"]'));
  var timeInputs = [].slice.call(document.querySelectorAll('input[name="time"]'));

  /* ---------- helpers ---------- */
  function toMins(t) {
    var m = /^(\d{1,2}):(\d{2})(am|pm)$/i.exec(String(t).trim());
    if (!m) return NaN;
    var h = parseInt(m[1], 10) % 12;
    if (m[3].toLowerCase() === 'pm') h += 12;
    return h * 60 + parseInt(m[2], 10);
  }

  function pad(n) { return (n < 10 ? '0' : '') + n; }

  function fmt(mins) {
    var h = Math.floor(mins / 60);
    var m = mins % 60;
    return ((h % 12) || 12) + ':' + pad(m) + (h >= 12 ? 'pm' : 'am');
  }

  function rowOf(inp) { return inp.closest('label'); }

  function selectedValue(name) {
    var el = document.querySelector('input[name="' + name + '"]:checked');
    return el ? el.value : null;
  }

  function autoOn() { return dbgAuto.checked; }

  /* "now" = live clock unless the debug overrides are set */
  function getNow() {
    var d = new Date();
    var day = d.getDay();
    var mins = d.getHours() * 60 + d.getMinutes();
    if (dbgTime.value) {
      var p = dbgTime.value.split(':');
      mins = parseInt(p[0], 10) * 60 + parseInt(p[1], 10);
    }
    if (dbgDay.value !== '') day = parseInt(dbgDay.value, 10);
    return { day: day, mins: mins };
  }

  function entriesFor(cls, day) {
    return (SCHEDULE[cls] && SCHEDULE[cls][DAYS[day]]) || [];
  }

  function timesFor(cls, day) {
    return entriesFor(cls, day).map(function (e) { return e[0]; });
  }

  function startsNear(cls, now) {
    return entriesFor(cls, now.day).some(function (e) {
      var s = toMins(e[0]);
      return now.mins >= s - EARLY_MIN && now.mins <= s + LATE_MIN;
    });
  }

  /* ---------- styling ---------- */
  function clearStyles() {
    classInputs.concat(timeInputs).forEach(function (i) {
      rowOf(i).classList.remove('pred', 'dim');
    });
  }

  function clearSelections() {
    classInputs.concat(timeInputs).forEach(function (i) { i.checked = false; });
  }

  function styleGroup(inputs, predictedValues) {
    inputs.forEach(function (i) {
      var hit = predictedValues.indexOf(i.value) > -1;
      rowOf(i).classList.toggle('pred', hit);
      rowOf(i).classList.toggle('dim', !hit);
    });
  }

  /* ---------- decorative curves ---------- */
  function drawCurves(animate) {
    svg.innerHTML = '';
    if (!autoOn()) return;

    var clsInput = document.querySelector('input[name="class"]:checked');
    if (!clsInput) return;

    var slots = timesFor(clsInput.value, getNow().day);
    if (!slots.length) return;

    var box = twoCol.getBoundingClientRect();
    var ox = box.left + twoCol.clientLeft;
    var oy = box.top + twoCol.clientTop;

    var cr = rowOf(clsInput).getBoundingClientRect();
    var x1 = cr.right - ox;
    var y1 = cr.top + cr.height / 2 - oy;

    var html = '';
    slots.forEach(function (t) {
      var inp = document.querySelector('input[name="time"][value="' + t + '"]');
      if (!inp) return;
      var r = inp.getBoundingClientRect();
      var x2 = r.left - ox - 6;
      var y2 = r.top + r.height / 2 - oy;
      var dx = (x2 - x1) * 0.55;

      html += '<path class="curve' + (animate ? ' draw' : '') + '" pathLength="1" d="M' +
        x1 + ' ' + y1 + ' C' + (x1 + dx) + ' ' + y1 + ' ' + (x2 - dx) + ' ' + y2 + ' ' + x2 + ' ' + y2 + '"/>' +
        '<circle class="dot" cx="' + x2 + '" cy="' + y2 + '" r="3.5"/>';
    });

    if (html) html += '<circle class="dot" cx="' + x1 + '" cy="' + y1 + '" r="3.5"/>';
    svg.innerHTML = html;
  }

  function redrawSoon(animate) {
    requestAnimationFrame(function () { drawCurves(animate); });
  }

  /* ---------- prediction ---------- */

  // Step 2: a class is selected (auto or manual) -> style times + pick closest time
  function onClassChanged() {
    if (!autoOn()) { drawCurves(false); return; }

    var cls = selectedValue('class');
    if (!cls) return;

    var now = getNow();
    var slots = timesFor(cls, now.day);

    styleGroup(timeInputs, slots);

    if (slots.length) {
      var best = null;
      var bestDiff = Infinity;
      slots.forEach(function (t) {
        var diff = Math.abs(toMins(t) - now.mins);
        if (diff < bestDiff) { bestDiff = diff; best = t; }
      });
      timeInputs.forEach(function (i) { i.checked = (i.value === best); });
    } else {
      timeInputs.forEach(function (i) { i.checked = false; });
    }

    redrawSoon(true);
  }

  // Step 1: a student name was picked -> start fresh and predict the class
  function runPrediction() {
    clearStyles();
    clearSelections();
    svg.innerHTML = '';
    updateReadout();

    if (!autoOn()) return;

    var now = getNow();
    var matches = classInputs
      .map(function (i) { return i.value; })       // DOM order = top to bottom
      .filter(function (v) { return startsNear(v, now); });

    if (!matches.length) return;

    styleGroup(classInputs, matches);

    classInputs.forEach(function (i) { i.checked = (i.value === matches[0]); });
    onClassChanged();
  }

  classInputs.forEach(function (i) {
    i.addEventListener('change', onClassChanged);
  });

  /* ---------- name picker ---------- */
  NAMES.forEach(function (n) {
    var b = document.createElement('button');
    b.type = 'button';
    b.textContent = n;
    b.addEventListener('click', function () {
      input.value = n;
      picker.hidden = true;
      runPrediction();
    });
    list.appendChild(b);
  });

  input.addEventListener('click', function () {
    picker.hidden = false;
    list.scrollTop = 0;
  });
  document.getElementById('picker-cancel').addEventListener('click', function () {
    picker.hidden = true;
  });
  picker.addEventListener('click', function (e) {
    if (e.target === picker) picker.hidden = true;
  });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') picker.hidden = true;
  });

  /* ---------- check in button ---------- */
  document.getElementById('checkin-btn').addEventListener('click', function () {
    var out = document.getElementById('checkin-result');
    var cls = selectedValue('class');
    var time = selectedValue('time');

    if (!input.value || !cls || !time) {
      out.textContent = 'Please choose a name, a class, and a time.';
      return;
    }
    out.textContent = 'Checked in: ' + input.value + ' - ' + cls + ' at ' + time + ' (example only).';
  });

  /* ---------- debug panel ---------- */
  function updateReadout() {
    var now = getNow();
    var live = !dbgTime.value && dbgDay.value === '';
    readout.textContent =
      (autoOn() ? 'Auto-select ON' : 'Auto-select OFF') +
      ' | Using: ' + DAYS[now.day] + ' ' + fmt(now.mins) +
      (live ? ' (live clock)' : ' (override)');
  }

  function rerun() {
    updateReadout();
    if (!autoOn()) return;
    if (input.value) runPrediction();
    else if (selectedValue('class')) onClassChanged();
  }

  dbgAuto.addEventListener('change', function () {
    if (!autoOn()) {
      clearStyles();
      svg.innerHTML = '';
      updateReadout();
    } else {
      rerun();
    }
  });
  dbgTime.addEventListener('change', rerun);
  dbgDay.addEventListener('change', rerun);
  dbgReset.addEventListener('click', function () {
    dbgTime.value = '';
    dbgDay.value = '';
    rerun();
  });

  window.addEventListener('resize', function () { drawCurves(false); });
  setInterval(updateReadout, 30000);
  updateReadout();
})();