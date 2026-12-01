// Crux validation survey. One question per screen. Answers stay in this tab until the
// last screen, then go to /api/submit, which writes one row to the founders' Google Sheet.

(function () {
  'use strict';

  var PROTOTYPE_URL = 'https://crux-prototype-eta.vercel.app';
  var STORE_KEY = 'crux-survey-v1';
  var QUESTIONS = window.CRUX_QUESTIONS;
  var TOTAL = QUESTIONS.length;
  var TEXT_MAX = 1500;
  var EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

  var app = document.getElementById('app');
  // step: -1 intro, 0..TOTAL-1 questions, TOTAL done
  var state = load() || { step: -1, answers: {} };
  var sending = false;
  var sendError = '';
  var advanceTimer = null;

  // ---- storage (this tab only) ------------------------------------------------

  function load() {
    try {
      var raw = sessionStorage.getItem(STORE_KEY);
      var s = raw ? JSON.parse(raw) : null;
      if (!s || typeof s.step !== 'number' || !s.answers) return null;
      s.step = Math.max(-1, Math.min(TOTAL, s.step));
      return s;
    } catch (e) {
      return null;
    }
  }
  function save() {
    try {
      sessionStorage.setItem(STORE_KEY, JSON.stringify(state));
    } catch (e) {}
  }

  // ---- helpers ------------------------------------------------------------------

  function h(tag, attrs, children) {
    var el = document.createElement(tag);
    if (attrs) {
      Object.keys(attrs).forEach(function (k) {
        var v = attrs[k];
        if (v === null || v === undefined || v === false) return;
        if (k === 'class') el.className = v;
        else if (k === 'text') el.textContent = v;
        else if (k.slice(0, 2) === 'on') el.addEventListener(k.slice(2), v);
        else if (v === true) el.setAttribute(k, '');
        else el.setAttribute(k, v);
      });
    }
    (children || []).forEach(function (c) {
      if (c === null || c === undefined || c === false) return;
      el.appendChild(typeof c === 'string' ? document.createTextNode(c) : c);
    });
    return el;
  }

  function optionFor(q, label) {
    for (var i = 0; i < q.options.length; i++) if (q.options[i].label === label) return q.options[i];
    return null;
  }

  function followValid(f, value) {
    var v = String(value || '').trim();
    if (f.kind === 'email') return v.length <= 200 && EMAIL_RE.test(v);
    if (f.kind === 'amount') return /^\d{1,4}$/.test(v) && Number(v) > 0;
    return v.length > 0;
  }

  function valid(q) {
    var a = state.answers[q.id];
    if (q.type === 'text') return true;
    if (q.type === 'scale') return a >= 1 && a <= 5;
    var opt = optionFor(q, a);
    if (!opt) return false;
    return opt.follow ? followValid(opt.follow, state.answers[opt.follow.id]) : true;
  }

  function go(step) {
    clearTimeout(advanceTimer);
    state.step = Math.max(-1, Math.min(TOTAL, step));
    sendError = '';
    save();
    render(true);
  }

  // ---- screens ------------------------------------------------------------------

  function render(moveFocus) {
    app.textContent = '';
    var screen = state.step === -1 ? intro() : state.step >= TOTAL ? done() : question(QUESTIONS[state.step], state.step);
    app.appendChild(screen);
    window.scrollTo(0, 0);
    if (moveFocus) {
      var heading = screen.querySelector('h1, h2');
      if (heading) heading.focus({ preventScroll: true });
    }
  }

  function intro() {
    return h('section', { class: 'screen intro' }, [
      h('div', { class: 'body' }, [
        h('div', null, [
          h('p', { class: 'wordmark', 'aria-label': 'Nudge', text: 'nudge' }),
          h('p', { class: 'tagline', text: 'INTRODUCED. NOT SWIPED.' }),
        ]),
        h('div', null, [
          h('h1', { tabindex: '-1', text: 'Tell us what you think.' }),
          h('p', { class: 'lede', text: TOTAL + ' quick questions. About two minutes.' }),
          h('p', { class: 'lede', text: 'Be blunt. "I wouldn\'t use this" is as useful to us as "I love it".' }),
        ]),
      ]),
      h('div', { class: 'foot' }, [
        h('button', { class: 'btn', type: 'button', text: Object.keys(state.answers).length ? 'Carry on' : 'Start', onclick: function () { go(firstUnanswered()); } }),
        h('a', { class: 'btn ghost', href: PROTOTYPE_URL, target: '_blank', rel: 'noopener', text: "Haven't tried the prototype yet? Open it first" }),
        h('p', { class: 'small', text: 'Your answers go to the Nudge team and nobody else. We do not ask for your name.' }),
      ]),
    ]);
  }

  function firstUnanswered() {
    for (var i = 0; i < TOTAL; i++) {
      var q = QUESTIONS[i];
      if (q.type === 'text') { if (state.answers[q.id] === undefined) return i; }
      else if (!valid(q)) return i;
    }
    return TOTAL - 1;
  }

  function header(index) {
    return h('div', { class: 'top' }, [
      h('button', { class: 'back', type: 'button', 'aria-label': 'Back', onclick: function () { go(index - 1); } }, [h('span', { 'aria-hidden': 'true', text: '‹' })]),
      h('div', { class: 'progress', role: 'progressbar', 'aria-valuemin': '0', 'aria-valuemax': String(TOTAL), 'aria-valuenow': String(index + 1), 'aria-label': 'Progress' }, [
        h('i', { style: 'width:' + Math.round(((index + 1) / TOTAL) * 100) + '%' }),
      ]),
      h('div', { class: 'count', text: index + 1 + ' of ' + TOTAL }),
    ]);
  }

  function question(q, index) {
    var last = index === TOTAL - 1;
    var titleId = 'title-' + q.id;
    var error = h('p', { class: 'error', role: 'alert' });
    var next = h('button', { class: 'btn', type: 'button' });

    function refreshNext() {
      var empty = q.type === 'text' && !String(state.answers[q.id] || '').trim();
      next.textContent = '';
      if (sending) next.appendChild(h('span', { class: 'spinner', 'aria-hidden': 'true' }));
      next.appendChild(document.createTextNode(sending ? 'Sending' : last ? 'Send my answers' : empty ? 'Skip' : 'Next'));
      next.disabled = sending || !valid(q);
    }

    next.addEventListener('click', function () {
      if (!valid(q)) return;
      if (q.type === 'text' && state.answers[q.id] === undefined) state.answers[q.id] = '';
      if (last) submit();
      else go(index + 1);
    });

    var body = h('div', { class: 'body' }, [
      h('h2', { id: titleId, tabindex: '-1', text: q.title }),
      q.note && q.id !== 'q10' ? h('p', { class: 'note', text: q.note }) : null,
    ]);

    if (q.type === 'choice') body.appendChild(choice(q, titleId, refreshNext, index));
    if (q.type === 'scale') body.appendChild(scale(q, titleId, index));
    if (q.type === 'text') {
      var ta = h('textarea', { 'aria-labelledby': titleId, maxlength: String(TEXT_MAX), placeholder: q.placeholder || '', rows: '6' });
      ta.value = state.answers[q.id] || '';
      ta.addEventListener('input', function () {
        state.answers[q.id] = ta.value;
        save();
        refreshNext();
      });
      body.appendChild(ta);
      body.appendChild(h('p', { class: 'small', style: 'margin-top:10px', text: 'Optional. Skip it if nothing comes to mind.' }));
    }
    if (q.note && q.id === 'q10') body.appendChild(h('p', { class: 'small', style: 'margin-top:16px', text: q.note }));

    if (last && sendError) error.textContent = sendError;
    body.appendChild(error);
    refreshNext();

    return h('section', { class: 'screen' }, [header(index), body, h('div', { class: 'foot' }, [next])]);
  }

  function choice(q, titleId, refreshNext, index) {
    var wrap = h('div');
    var group = h('div', { class: 'options', role: 'radiogroup', 'aria-labelledby': titleId });
    var followHost = h('div');

    function drawFollow(focus) {
      followHost.textContent = '';
      var opt = optionFor(q, state.answers[q.id]);
      if (!opt || !opt.follow) return;
      var f = opt.follow;
      var input = h('input', {
        type: f.kind === 'email' ? 'email' : 'text',
        id: f.id,
        inputmode: f.kind === 'amount' ? 'numeric' : f.kind === 'email' ? 'email' : null,
        autocomplete: f.kind === 'email' ? 'email' : 'off',
        autocapitalize: 'none',
        spellcheck: 'false',
        placeholder: f.placeholder || '',
        maxlength: f.kind === 'amount' ? '4' : '200',
      });
      input.value = state.answers[f.id] || '';
      input.addEventListener('input', function () {
        if (f.kind === 'amount') input.value = input.value.replace(/[^\d]/g, '');
        state.answers[f.id] = input.value.trim();
        save();
        refreshNext();
      });
      input.addEventListener('keydown', function (e) {
        if (e.key === 'Enter' && valid(q)) go(index + 1 >= TOTAL ? index : index + 1);
      });
      followHost.appendChild(
        h('div', { class: 'field' }, [
          h('label', { for: f.id, text: f.label }),
          h('div', { class: 'input-wrap' + (f.prefix ? ' has-prefix' : '') }, [f.prefix ? h('span', { class: 'prefix', 'aria-hidden': 'true', text: f.prefix }) : null, input]),
        ]),
      );
      if (focus) input.focus();
    }

    q.options.forEach(function (opt) {
      var btn = h('button', { class: 'option', type: 'button', role: 'radio', 'aria-checked': String(state.answers[q.id] === opt.label), text: opt.label });
      btn.addEventListener('click', function () {
        state.answers[q.id] = opt.label;
        save();
        Array.prototype.forEach.call(group.children, function (b) { b.setAttribute('aria-checked', String(b === btn)); });
        drawFollow(true);
        refreshNext();
        clearTimeout(advanceTimer);
        // Options with nothing more to fill in move on by themselves.
        if (!opt.follow && index < TOTAL - 1) advanceTimer = setTimeout(function () { go(index + 1); }, 260);
      });
      group.appendChild(btn);
    });

    wrap.appendChild(group);
    wrap.appendChild(followHost);
    drawFollow(false);
    return wrap;
  }

  function scale(q, titleId, index) {
    var group = h('div', { class: 'scale', role: 'radiogroup', 'aria-labelledby': titleId });
    [1, 2, 3, 4, 5].forEach(function (n) {
      var label = n === 1 ? '1, ' + q.low : n === 5 ? '5, ' + q.high : String(n);
      var btn = h('button', { type: 'button', role: 'radio', 'aria-checked': String(state.answers[q.id] === n), 'aria-label': label, text: String(n) });
      btn.addEventListener('click', function () {
        state.answers[q.id] = n;
        save();
        Array.prototype.forEach.call(group.children, function (b) { b.setAttribute('aria-checked', String(b === btn)); });
        clearTimeout(advanceTimer);
        advanceTimer = setTimeout(function () { go(index + 1); }, 260);
      });
      group.appendChild(btn);
    });
    return h('div', null, [group, h('div', { class: 'scale-labels', 'aria-hidden': 'true' }, [h('span', { text: '1  ' + q.low }), h('span', { text: q.high + '  5' })])]);
  }

  function done() {
    return h('section', { class: 'screen done' }, [
      h('div', { class: 'body' }, [
        h('div', { class: 'tick', 'aria-hidden': 'true', text: '✓' }),
        h('h1', { tabindex: '-1', text: "Thanks heaps, that's everything :)" }),
        h('p', { class: 'note', style: 'font-size:18px', text: 'Your answers are with the team. Thanks so much for sharing your thoughts.' }),
      ]),
      h('div', { class: 'foot' }, [
        h('a', { class: 'btn secondary', href: PROTOTYPE_URL, text: 'Back to the prototype' }),
        h('p', { class: 'small', style: 'text-align:center', text: 'You can close this page.' }),
      ]),
    ]);
  }

  // ---- submit -------------------------------------------------------------------

  function payload() {
    var out = {};
    QUESTIONS.forEach(function (q) {
      var a = state.answers[q.id];
      out[q.id] = q.type === 'text' ? String(a || '').trim().slice(0, TEXT_MAX) : a;
      if (q.type === 'choice') {
        q.options.forEach(function (o) { if (o.follow) out[o.follow.id] = ''; });
        var opt = optionFor(q, a);
        if (opt && opt.follow) out[opt.follow.id] = String(state.answers[opt.follow.id] || '').trim();
      }
    });
    out.website = (document.getElementById('website') || {}).value || '';
    return out;
  }

  function submit() {
    if (sending) return;
    for (var i = 0; i < TOTAL; i++) {
      if (!valid(QUESTIONS[i])) { go(i); return; }
    }
    sending = true;
    sendError = '';
    render(false);

    fetch('/api/submit', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload()) })
      .then(function (res) {
        return res.json().catch(function () { return {}; }).then(function (data) { return { status: res.status, data: data }; });
      })
      .then(function (r) {
        sending = false;
        if (r.status === 200 && r.data && r.data.ok === true) {
          // Saved. Clear the answers from this tab, including any email address.
          state = { step: TOTAL, answers: {} };
          save();
          render(true);
          return;
        }
        sendError = r.status === 400
          ? 'One of your answers did not go through. Check them and try again.'
          : 'That did not send, so nothing was saved yet. Your answers are still here. Try again in a moment.';
        render(false);
      })
      .catch(function () {
        sending = false;
        sendError = 'No connection, so nothing was saved yet. Your answers are still here. Try again when you are back online.';
        render(false);
      });
  }

  render(false);
})();
