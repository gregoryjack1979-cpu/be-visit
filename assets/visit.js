/* Bathroom Excellence personal appointment page.
   The customer's private token is in the URL fragment (/a/#<token>), so it never
   reaches a web server log. The page reads the current appointment from the portal
   API and renders Jack's page for that service and stage. Buttons call the portal
   and show success only after it answers 200. */
(function () {
  'use strict';
  var C = window.BE_CONFIG, T = window.BE_CONTENT;
  var app = document.getElementById('app');
  var cancelDialog = document.getElementById('cancel-dialog');
  var STAGES = Object.keys(T.stages);
  var TOKEN_RE = /^[A-Za-z0-9_-]{16,256}$/;
  var state = null, token = '', preview = false, busy = false;

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function money(n) { return '$' + Math.round(n).toLocaleString('en-US'); }
  function clean(v, max) { return typeof v === 'string' ? v.replace(/\s+/g, ' ').trim().slice(0, max) : ''; }
  function fill(text, rep) {
    var out = String(text).split('{rep}').join(rep);
    // "our team" / "your manager" at the start of a sentence needs a capital letter.
    return out.replace(/(^|[.!?]\s+)(our team|your manager)/g, function (m, a, w) { return a + w.charAt(0).toUpperCase() + w.slice(1); });
  }
  function prettyPhone(e164) {
    var m = /^\+1(\d{3})(\d{3})(\d{4})$/.exec(e164);
    return m ? '(' + m[1] + ') ' + m[2] + '-' + m[3] : e164;
  }
  // Jack (30 Dec): on the 3-hours page, put the salesperson's face and direct line first.
  function repCard(s, rep, Rep) {
    var realName = s.rep.charAt(0).toUpperCase() + s.rep.slice(1);
    var photo = C.repPhotos && C.repPhotos[realName];
    var title = C.managerWording ? 'Bathroom Excellence' : C.repTitles && C.repTitles[Rep] ? C.repTitles[Rep] : 'Bathroom Excellence';
    return '<section class="rep-card" aria-label="' + esc(Rep) + '’s direct line">' +
      '<p class="rep-banner">' + esc(C.repCardBanner) + '</p>' +
      '<div class="rep-id">' +
        (photo ? '<img class="rep-photo" src="' + esc(photo) + '" alt="' + esc(Rep) + '" width="88" height="88">'
               : '<span class="rep-initial" aria-hidden="true">' + (C.managerWording ? '<svg viewBox="0 0 24 24" width="44" height="44" fill="currentColor"><circle cx="12" cy="8" r="4.2"/><path d="M3.5 21c.6-4.6 4-7.3 8.5-7.3s7.9 2.7 8.5 7.3z"/></svg>' : esc(Rep.charAt(0))) + '</span>') +
        '<div><strong>' + esc(Rep) + '</strong><span>' + esc(title) + '</span></div></div>' +
      '<p class="rep-line">' + esc(Rep) + '’s direct line: <a href="tel:' + esc(s.repPhone) + '">' + esc(prettyPhone(s.repPhone)) + '</a></p>' +
      '<div class="rep-actions"><a class="primary" href="tel:' + esc(s.repPhone) + '">Call ' + esc(rep) + '</a>' +
        '<a class="secondary" href="sms:' + esc(s.repPhone) + '">Text ' + esc(rep) + '</a></div></section>';
  }
  function lowerFirst(s) { return s.charAt(0).toLowerCase() + s.slice(1); }
  function phoneLink() { return '<a href="' + esc(C.officePhoneHref) + '">' + esc(C.officePhone) + '</a>'; }

  var ZONES = { 'America/Chicago': 'Central', 'America/New_York': 'Eastern', 'America/Detroit': 'Eastern',
    'America/Indiana/Indianapolis': 'Eastern', 'America/Denver': 'Mountain', 'America/Phoenix': 'Mountain',
    'America/Los_Angeles': 'Pacific' };
  function when(iso, tz) {
    var d = new Date(iso);
    if (!iso || isNaN(d.getTime())) return null;
    var zone = tz || 'America/Chicago';
    try { new Intl.DateTimeFormat('en-US', { timeZone: zone }); } catch (e) { zone = 'America/Chicago'; }
    var date = new Intl.DateTimeFormat('en-US', { timeZone: zone, weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' }).format(d);
    var time = new Intl.DateTimeFormat('en-US', { timeZone: zone, hour: 'numeric', minute: '2-digit' }).format(d);
    var label = ZONES[zone];
    if (!label) {
      try {
        label = new Intl.DateTimeFormat('en-US', { timeZone: zone, timeZoneName: 'short' }).formatToParts(d)
          .filter(function (p) { return p.type === 'timeZoneName'; })[0].value;
      } catch (e) { label = ''; }
    }
    return { date: date, time: (time + ' ' + label).trim() };
  }

  function safeVideo(url) {
    try { var u = new URL(url); return u.protocol === 'https:' ? u.href : ''; } catch (e) { return ''; }
  }

  // Turn the portal's answer into what the page needs. Service always comes from
  // the portal, never from the link.
  // Portal GET (flat): {state:'ok', revision, confirmed, first_name, rep_first_name, service,
  // address_line, city, price_from, date, time, start, tz}. POST replies wrap it in {appointment}.
  function deriveStatus(a) {
    var st = clean(a.status, 30);
    if (st) return st;
    var state = clean(a.state, 30);
    if (state && state !== 'ok') return state;
    return a.confirmed === true ? 'confirmed' : 'pending';
  }
  function deriveStage(a, status, start) {
    if (STAGES.indexOf(a.stage) >= 0) return a.stage;
    if (status === 'pending') return 'day-1';
    var hours = (new Date(start).getTime() - Date.now()) / 36e5;
    if (hours <= 3) return '3-hours';
    if (hours <= 24) return '24-hours';
    return 'day-2';
  }
  function normalize(a) {
    a = a || {};
    if (a.appointment && typeof a.appointment === 'object') a = a.appointment;
    var status = deriveStatus(a);
    var start = clean(a.appt_start_iso || a.start, 40);
    var stage = deriveStage(a, status, start);
    var price = Number(a.price_from);
    return {
      first: clean(a.first_name, 40),
      service: T.services[a.service] ? a.service : T.defaultService,
      stage: stage,
      start: start,
      dateText: clean(a.date, 60),
      timeText: clean(a.time, 40),
      tz: clean(a.tz, 60),
      rep: clean(a.rep_first_name, 30) || 'our team',
      status: status,
      revision: a.revision,
      repPhone: /^\+[1-9]\d{7,14}$/.test(clean(a.rep_phone, 20)) ? clean(a.rep_phone, 20) : '',
      video: safeVideo(a.video_url) || C.fallbackVideoUrl,
      price: isFinite(price) && price > 0 ? price : null,
      address: clean(a.address_line, 120),
      city: clean(a.city, 80)
    };
  }

  /* ---------- status pages (expired, cancelled, completed, error) ---------- */
  var STATUS_PAGES = {
    expired: ['This link isn’t active anymore.', 'Your appointment may have changed since this link was sent. Check your latest text from us, or give us a call and we’ll help.'],
    cancelled: ['This appointment has been cancelled.', 'If you’d like to book a new time, give us a call and we’ll be glad to help.'],
    completed: ['This visit has already taken place.', 'Thank you for meeting with us. If you have questions about your project, give us a call.'],
    error: ['We couldn’t load your appointment just now.', 'Please check your connection and try again. If it still doesn’t load, give us a call and we’ll help.']
  };
  function statusPage(kind, extra) {
    var p = STATUS_PAGES[kind] || STATUS_PAGES.expired;
    document.title = 'Your appointment | Bathroom Excellence';
    app.className = 'reminder-page status-page';
    app.innerHTML =
      '<section class="status-card"><p class="eyebrow">BATHROOM EXCELLENCE</p><h1 tabindex="-1">' + esc(p[0]) + '</h1>' +
      (extra ? '<p class="status-extra">' + esc(extra) + '</p>' : '') +
      '<p>' + esc(p[1]) + '</p>' +
      '<div class="appointment-actions"><a class="primary" href="' + esc(C.officePhoneHref) + '">Call ' + esc(C.officePhone) + '</a>' +
      (kind === 'error' ? '<button type="button" class="secondary" id="retry">Try again</button>' : '') + '</div></section>';
    var retry = document.getElementById('retry');
    if (retry) retry.addEventListener('click', load);
    app.querySelector('h1').focus();
  }

  /* ---------- the appointment page ---------- */
  function render(message) {
    var s = state, svc = T.services[s.service], st = T.stages[s.stage];
    if (s.status === 'cancelled' || s.status === 'completed' || s.status === 'expired') return statusPage(s.status, message);
    var t = when(s.start, s.tz) || (s.dateText && s.timeText ? { date: s.dateText, time: s.timeText } : null);
    if (!t) return statusPage('error');
    var rep = C.managerWording ? 'your manager' : s.rep, Rep = rep.charAt(0).toUpperCase() + rep.slice(1);
    var day1 = s.stage === 'day-1';
    var pending = s.status === 'pending';
    var confirmed = s.status === 'confirmed';
    var headline = fill(st.headline[s.service], rep);
    var price = s.price || svc.price;
    var presenter = C.videoPresenter;
    var mgr = !!C.managerWording;
    var watchText = mgr ? 'Watch the welcome video' : 'Watch ' + presenter + '’s welcome video';

    document.title = svc.label + ' | Your appointment | Bathroom Excellence';
    document.getElementById('brand-service').textContent = svc.label;
    app.className = 'reminder-page stage-' + s.stage;

    var html = '';
    if (s.stage === '3-hours' && s.repPhone && s.rep !== 'our team') html += repCard(s, rep, Rep);
    html += '<header class="reminder-hero">' +
      // Jack (30 Dec): tell unconfirmed customers to confirm, above the greeting.
      (pending ? '<p class="booked-callout"><strong>' + T.bookedCallout.map(esc).join('<br>') + '</strong><span>' + esc(T.bookedCalloutSub) + '</span></p>' : '') +
      '<p class="eyebrow">' + esc(st.eyebrow) + '</p>' +
      '<h1>' + (s.first ? esc(s.first) + ', ' + esc(lowerFirst(headline)) : esc(headline)) + '</h1>' +
      '<p>' + esc(fill(st.body[s.service], rep)) + '</p>' +
      (svc.scope ? '<p class="custom-scope">' + esc(svc.scope) + '</p>' : '') +
      // Jack (30 Dec): the welcome-video link sits here and again at the bottom.
      '<p class="hero-video-link"><a href="' + esc(C.videoPageUrl) + '" target="_blank" rel="noopener">' + esc(watchText) + '</a></p></header>';

    // Jack (30 Dec): show the service's concept photo on every page, not only Day 1.
    {
      html += '<figure class="project-transformation"><div class="transformation-labels" aria-hidden="true"><span>Before</span><span>After · A fresh, modern look</span></div>' +
        '<img src="' + esc(svc.image) + '" alt="' + esc(svc.imageAlt) + '" width="1200" height="800" fetchpriority="high">' +
        '<figcaption>' + esc(svc.conceptNote) + 'Illustrative design concept · Not a completed customer project.</figcaption></figure>';
    }

    html += '<section class="manager-message"><p>' + esc(fill(svc.managerLine, rep)) + '</p><strong>' + esc(svc.label) +
      '<span>Starting at ' + money(price) + '</span></strong><small>Final price depends on your project and selections.</small></section>';

    if (day1) {
      var sameRep = !mgr && rep === presenter;
      var isMp4 = /\.(mp4|m4v|mov)(\?|#|$)/i.test(s.video);
      var poster = s.video === C.fallbackVideoUrl ? C.fallbackVideoPoster : '';
      // Without a poster, iPhone shows a blank box until play; #t=0.1 makes it paint the first frame.
      var src = poster || s.video.indexOf('#') >= 0 ? s.video : s.video + '#t=0.1';
      html += '<section class="video-section" aria-labelledby="welcome-video-title"><div class="section-heading">' +
        '<p class="eyebrow">' + (mgr ? 'MEET YOUR MANAGER' : sameRep ? 'MEET YOUR SALES MANAGER' : 'MEET OUR SALES MANAGER') + '</p>' +
        '<h2 id="welcome-video-title">' + (mgr ? 'A short welcome video from the manager you’ll be meeting with.' : sameRep ? 'A quick welcome from ' + esc(presenter) + '.' : 'A quick welcome from ' + esc(presenter) + ', our sales manager.') + '</h2>' +
        '<p>' + (sameRep || mgr ? 'Meet the person you’ll be visiting with and hear a little about pricing before you confirm.' : 'Hear a little about pricing before you confirm.') + '</p></div>' +
        (isMp4
          ? '<video controls playsinline preload="metadata"' + (poster ? ' poster="' + esc(poster) + '"' : '') + ' aria-label="' + (mgr ? 'Welcome and pricing video' : esc(presenter) + '’s welcome and pricing video') + '"><source src="' + esc(src) + '" type="video/mp4">Your browser cannot play this video.</video>'
          : '<p><a class="primary" href="' + esc(s.video) + '" target="_blank" rel="noopener">' + esc(watchText) + '</a></p>') +
        '<p class="video-fallback"><a href="' + esc(C.videoPageUrl) + '" target="_blank" rel="noopener">' + (mgr ? 'Open the welcome video' : 'Open ' + esc(presenter) + '’s welcome video') + '</a></p></section>';
    }

    html += '<aside class="fun-fact"><p class="eyebrow">TODAY’S LITTLE FUN FACT</p><p>' + esc(st.fact) + '</p>' +
      (st.source ? '<a class="fact-source" href="' + esc(st.source) + '" target="_blank" rel="noopener">' + esc(st.sourceLabel) + '</a>' : '') + '</aside>';

    html += '<aside class="review-card"><p class="eyebrow">HEAR FROM OUR CUSTOMERS</p><h2>Let their bathrooms do the talking.</h2>' +
      '<p>Read customer stories about their projects, the team and the finished results.</p>' +
      '<a class="primary review-link" href="' + esc(C.reviewsUrl) + '" target="_blank" rel="noopener">Read our latest Google reviews</a>' +
      '<p class="small">Opens our live Google listing. Select Reviews to see current customer feedback.</p></aside>';

    var statusText = pending ? 'Awaiting confirmation' : confirmed ? 'Confirmed' : s.status === 'reschedule_pending' ? 'New time requested' : 'Appointment';
    var title = C.repTitles && C.repTitles[rep] ? ' · ' + C.repTitles[rep] : '';
    var place = s.address || s.city ? esc(s.address) + (s.address && s.city ? '<br>' : '') + esc(s.city) : '';
    html += '<section class="appointment-details" id="visit-details" tabindex="-1"><div class="details-top"><div><p class="eyebrow">YOUR VISIT WITH ' + esc(rep.toUpperCase()) + '</p><h2>Your appointment</h2></div>' +
      '<span class="status" id="booking-status">' + statusText + '</span></div>' +
      '<dl class="detail-list"><div><dt>Date</dt><dd>' + esc(t.date) + '</dd></div><div><dt>Time</dt><dd>' + esc(t.time) + '</dd></div>' +
      (place ? '<div><dt>Location</dt><dd>' + place + '</dd></div>' : '') +
      '<div><dt>Project</dt><dd>' + esc(svc.label) + '</dd></div><div><dt>Meeting with</dt><dd>' + esc(Rep) + esc(title) + '</dd></div></dl>';

    if (pending) {
      html += '<div class="confirmation-note"><p class="confirmation-heading">Let ' + esc(rep) + ' know you’ll be there.</p><p class="confirmation-help">Review your visit details, then tap Confirm my appointment to secure your time.</p></div>' +
        // Jack (30 Dec): Day 1 offers all three choices; confirm stays first.
        '<div class="appointment-actions"><button type="button" class="primary" data-action="confirm">Confirm my appointment</button>' +
        '<button type="button" class="secondary" data-action="reschedule">Pick another time</button>' +
        '<button type="button" class="danger" data-action="cancel">Please cancel my appointment</button></div>' +
        '<p class="action-message" id="appointment-feedback" role="status" hidden></p>' +
        '<p class="details-footnote">Your confirmation is complete after you tap the button and see the confirmation message.</p>';
    } else if (confirmed) {
      html += '<div class="confirmation-note"><p class="confirmation-heading confirmed-text">You’re already confirmed.</p><p class="confirmation-help">You’re all set—there’s nothing else you need to do. We’re looking forward to seeing you!</p></div>' +
        '<div class="appointment-actions"><button type="button" class="secondary" data-action="reschedule">Pick another time</button><button type="button" class="danger" data-action="cancel">Please cancel my appointment</button></div>' +
        '<p class="action-message" id="appointment-feedback" role="status" hidden></p>' +
        '<p class="details-footnote">Only use these options if your plans have changed. Otherwise, we’ll see you at your scheduled time.</p>';
    } else {
      html += '<div class="confirmation-note"><p class="confirmation-heading confirmed-text">We got your request for a new time.</p><p class="confirmation-help">Our team will call you to find a time that works. Questions? Call ' + phoneLink() + '.</p></div>' +
        '<p class="action-message" id="appointment-feedback" role="status" hidden></p>';
    }
    html += '</section>';
    html += '<p class="video-shortcut"><a href="' + esc(C.videoPageUrl) + '" target="_blank" rel="noopener">' + esc(watchText) + '</a></p>';
    app.innerHTML = html;
    if (message) say(message);
  }

  function say(text, isError) {
    var f = document.getElementById('appointment-feedback');
    if (!f) return;
    f.hidden = false;
    f.className = 'action-message' + (isError ? ' is-error' : '');
    f.textContent = text;
    f.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
  }
  function setBusy(on, label) {
    busy = on;
    Array.prototype.forEach.call(app.querySelectorAll('[data-action]'), function (b) {
      b.disabled = on;
      if (on && label && b.dataset.action === label.action) { b.dataset.text = b.textContent; b.textContent = label.text; }
      if (!on && b.dataset.text) { b.textContent = b.dataset.text; delete b.dataset.text; }
    });
  }

  /* ---------- talking to the portal ---------- */
  function api(path, body) {
    var opts = { headers: { Accept: 'application/json' }, credentials: 'omit', cache: 'no-store', referrerPolicy: 'no-referrer' };
    if (body) { opts.method = 'POST'; opts.headers['Content-Type'] = 'application/json'; opts.body = JSON.stringify(body); }
    return fetch(C.apiBase + encodeURIComponent(token) + path, opts).then(function (r) {
      return r.json().catch(function () { return null; }).then(function (data) { return { status: r.status, data: data }; });
    });
  }

  function previewAction(action) {
    return new Promise(function (res) {
      setTimeout(function () {
        var next = { confirm: 'confirmed', 'reschedule-request': 'reschedule_pending', cancel: 'cancelled' }[action];
        res({ status: 200, data: { status: next } });
      }, 500);
    });
  }

  var MESSAGES = {
    confirm: { busy: 'Confirming…', ok: function () { return 'Thanks' + (state.first ? ', ' + state.first : '') + '! You’re confirmed. We’re looking forward to seeing you.'; },
      fail: 'We couldn’t confirm your appointment just now. Please try again, or call ' + C.officePhone + '.' },
    'reschedule-request': { busy: 'Sending…', ok: function () { return 'Thanks! We got your request for a new time. Our team will call you to find a time that works.'; },
      fail: 'We couldn’t send your request just now. Please try again, or call ' + C.officePhone + '.' },
    cancel: { busy: 'Cancelling…', ok: function () { return 'Your appointment has been cancelled, and we’ve let our team know.'; },
      fail: 'We couldn’t cancel your appointment just now. Please try again, or call ' + C.officePhone + '.' }
  };

  function act(action, buttonAction) {
    if (busy) return;
    var m = MESSAGES[action];
    setBusy(true, { action: buttonAction, text: m.busy });
    var body = { revision: state.revision };
    if (action === 'cancel') body.confirm = true; // the portal requires an explicit second confirmation
    var call = preview ? previewAction(action) : api('/' + action, body);
    call.then(function (r) {
      if (r.status === 200) {
        var d = r.data && typeof r.data === 'object' ? r.data : {};
        var ap = d.appointment && typeof d.appointment === 'object' ? d.appointment : d;
        var expected = { confirm: 'confirmed', 'reschedule-request': 'reschedule_pending', cancel: 'cancelled' }[action];
        if (ap.service && (ap.start || ap.appt_start_iso)) state = normalize(ap);
        // A 200 means the portal saved it; never leave the page showing the old state.
        if (state.status === 'pending' || state.status === 'confirmed' && action !== 'confirm') state.status = expected;
        busy = false;
        render(m.ok() + (preview ? ' (Preview: nothing was changed.)' : ''));
        return;
      }
      if (r.status === 404 || r.status === 409 || r.status === 410) {
        // The appointment changed since the page loaded: show the latest state.
        busy = false;
        return load('Your appointment details have changed. Here are the latest details.');
      }
      throw new Error('status ' + r.status);
    }).catch(function () {
      setBusy(false);
      say(m.fail, true);
    });
  }

  /* ---------- clicks ---------- */
  app.addEventListener('click', function (e) {
    var b = e.target.closest('[data-action]');
    if (!b || b.disabled) return;
    if (b.dataset.action === 'confirm') act('confirm', 'confirm');
    else if (b.dataset.action === 'reschedule') act('reschedule-request', 'reschedule');
    else if (b.dataset.action === 'cancel') cancelDialog.showModal();
  });
  document.getElementById('keep-appointment').addEventListener('click', function () { cancelDialog.close(); });
  document.getElementById('finish-cancel').addEventListener('click', function () { cancelDialog.close(); act('cancel', 'cancel'); });

  /* ---------- preview (team review only, no customer data) ---------- */
  function previewState(parts) {
    var d = new Date(); d.setDate(d.getDate() + ((9 - d.getDay()) % 7 || 7));
    var y = d.getFullYear(), mo = d.getMonth(), da = d.getDate();
    // 1:00 PM Central on the next Tuesday (19:00 UTC in winter, 18:00 in summer is close enough for a preview).
    var iso = new Date(Date.UTC(y, mo, da, 19, 0)).toISOString();
    var stage = parts[2] || 'day-1';
    return normalize({ first_name: 'Sam', service: parts[1], stage: stage, appt_start_iso: iso, tz: 'America/Chicago',
      rep_first_name: parts[4] || 'Jack', status: parts[3] || (stage === 'day-1' ? 'pending' : 'confirmed'), revision: 1,
      video_url: C.fallbackVideoUrl, address_line: '123 Example Lane', city: 'St. Charles, MO' });
  }

  /* ---------- start ---------- */
  function load(message) {
    var raw = decodeURIComponent((location.hash || '').slice(1));
    var parts = raw.split('/');
    preview = C.allowPreview && parts[0] === 'preview';
    if (preview) {
      if (!T.services[parts[1]] || (parts[2] && STAGES.indexOf(parts[2]) < 0)) return previewIndex();
      state = previewState(parts);
      return render(typeof message === 'string' ? message : '');
    }
    token = raw;
    if (!TOKEN_RE.test(token)) return statusPage('expired');
    app.innerHTML = '<div class="loading"><p>Loading your appointment…</p></div>';
    return api('').then(function (r) {
      if (r.status === 404 || r.status === 410) return statusPage('expired');
      if (r.status !== 200 || !r.data) throw new Error('status ' + r.status);
      state = normalize(r.data);
      render(typeof message === 'string' ? message : '');
    }).catch(function () { statusPage('error'); });
  }

  function previewIndex() {
    var rows = Object.keys(T.services).map(function (id) {
      return '<section class="review-card"><h2>' + esc(T.services[id].label) + '</h2><ul class="preview-links">' +
        STAGES.map(function (st) { return '<li><a href="#preview/' + id + '/' + st + '">' + esc(st) + '</a></li>'; }).join('') +
        '<li><a href="#preview/' + id + '/day-2/confirmed/Dave">day-2 · booked with Dave</a></li>' +
        '<li><a href="#preview/' + id + '/day-3/reschedule_pending">day-3 · new time requested</a></li>' +
        '<li><a href="#preview/' + id + '/day-1/cancelled">cancelled</a></li></ul></section>';
    }).join('');
    app.className = 'reminder-page';
    app.innerHTML = '<header class="reminder-hero"><p class="eyebrow">TEAM PREVIEW</p><h1>Appointment page previews</h1><p>Sample details only. Customers get a private link instead.</p></header>' + rows +
      '<section class="review-card"><h2>Other screens</h2><ul class="preview-links"><li><a href="#not-a-valid-link">Expired or invalid link</a></li></ul></section>';
  }

  window.addEventListener('hashchange', function () { load(); window.scrollTo(0, 0); });
  load();
})();
