/* ESTORIA – form thu khách + đo lường, dùng chung cho mọi trang.
   Gắn trước </body> của từng trang:  <script src="/js/estoria-lead.js" defer></script>
   Mã đo lường chỉ tải sau khi khách bấm "Đồng ý". Để trống mã nào thì mã đó không chạy. */
(function () {
  'use strict';
  if (window.__estoriaLead) return;
  window.__estoriaLead = true;

  var CFG = {
    form: 'https://formspree.io/f/xljndwkv', // cùng hộp thư với form trang chủ
    ga4: '',      // Google Analytics, dạng G-XXXXXXXXXX
    ads: '',      // Google Ads remarketing, dạng AW-XXXXXXXXX
    pixel: '',    // Meta (Facebook) Pixel, dãy số
    tiktok: ''    // TikTok Pixel
  };
  var HOTLINE = '0815 937 937';
  var ZALO = 'https://zalo.me/0815937937';
  var POLICY = '/chinh-sach-bao-mat.html';
  var path = location.pathname;

  /* ---------- Lưu trữ an toàn (trình duyệt chặn thì bỏ qua) ---------- */
  function get(s, k) { try { return window[s].getItem(k); } catch (e) { return null; } }
  function put(s, k, v) { try { window[s].setItem(k, v); } catch (e) { /* bỏ qua */ } }

  /* ---------- Nguồn khách: trang đầu tiên và tham số quảng cáo ---------- */
  var src;
  try { src = JSON.parse(get('sessionStorage', 'es_src') || 'null'); } catch (e) { src = null; }
  if (!src) {
    var q = new URLSearchParams(location.search), utm = [];
    ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'utm_term'].forEach(function (k) {
      if (q.get(k)) utm.push(k.slice(4) + '=' + q.get(k).slice(0, 80));
    });
    if (q.has('fbclid')) utm.push('click=facebook');
    if (q.has('gclid')) utm.push('click=google');
    if (q.has('ttclid')) utm.push('click=tiktok');
    var ref = '';
    try { ref = document.referrer ? new URL(document.referrer).hostname : ''; } catch (e) { ref = ''; }
    if (ref === location.hostname) ref = '';
    src = { utm: utm.join(' | '), ref: ref || 'Vào thẳng', vao: path };
    put('sessionStorage', 'es_src', JSON.stringify(src));
  }

  /* ---------- Đo lường và remarketing ---------- */
  var hasTags = !!(CFG.ga4 || CFG.ads || CFG.pixel || CFG.tiktok), loaded = false;
  function addScript(u) { var s = document.createElement('script'); s.async = true; s.src = u; document.head.appendChild(s); }
  function loadTags() {
    if (loaded || !hasTags) return;
    loaded = true;
    if (CFG.ga4 || CFG.ads) {
      window.dataLayer = window.dataLayer || [];
      window.gtag = function () { window.dataLayer.push(arguments); };
      window.gtag('js', new Date());
      if (CFG.ga4) window.gtag('config', CFG.ga4);
      if (CFG.ads) window.gtag('config', CFG.ads);
      addScript('https://www.googletagmanager.com/gtag/js?id=' + (CFG.ga4 || CFG.ads));
    }
    if (CFG.pixel) {
      var n = window.fbq = function () { n.callMethod ? n.callMethod.apply(n, arguments) : n.queue.push(arguments); };
      n.push = n; n.loaded = true; n.version = '2.0'; n.queue = [];
      addScript('https://connect.facebook.net/en_US/fbevents.js');
      window.fbq('init', CFG.pixel);
      window.fbq('track', 'PageView');
    }
    if (CFG.tiktok) {
      var t = window.ttq = window.ttq || [];
      window.TiktokAnalyticsObject = 'ttq';
      t.methods = ['page', 'track', 'identify', 'instances', 'debug', 'on', 'off', 'once', 'ready', 'alias', 'group', 'enableCookie', 'disableCookie'];
      t.setAndDefer = function (o, m) { o[m] = function () { o.push([m].concat([].slice.call(arguments))); }; };
      t.methods.forEach(function (m) { t.setAndDefer(t, m); });
      var base = 'https://analytics.tiktok.com/i18n/pixel/events.js';
      t._i = {}; t._i[CFG.tiktok] = []; t._i[CFG.tiktok]._u = base;
      t._t = {}; t._t[CFG.tiktok] = +new Date(); t._o = {}; t._o[CFG.tiktok] = {};
      addScript(base + '?sdkid=' + CFG.tiktok + '&lib=ttq');
      t.page();
    }
  }
  // Chỉ gửi tên sự kiện và dự án, KHÔNG gửi tên hay số điện thoại của khách.
  function track(kind, project) {
    if (!loaded) return;
    var g = { lead: 'generate_lead', call: 'click_call', zalo: 'click_zalo' }[kind];
    if (window.gtag) window.gtag('event', g, { project: project || '' });
    if (window.fbq) window.fbq('track', kind === 'lead' ? 'Lead' : 'Contact', { content_name: project || '' });
    if (window.ttq) window.ttq.track(kind === 'lead' ? 'SubmitForm' : 'Contact', {});
  }

  /* ---------- Dự án của trang đang xem ---------- */
  var PROJECTS = ['Vinhomes Green Paradise Cần Giờ', 'Vinhomes Saigon Park', 'Vinhomes Hải Vân Bay', 'Vinhomes Kỳ Hòa',
    'The Global City', 'Sala – Sarene, Savila', 'Eco Retreat', 'Blanca City', 'Charmora City', 'Palm River – Palm City', 'Eaton Park', 'Nhà ở xã hội Bà Điểm – Happy Home', 'Dự án khác'];
  var RULES = [[/xa-hoi-ba-diem|happy-home/, 11], [/can-gio|green-paradise|vinh-ngoc|vinh-tien|rung-sac/, 0], [/saigon-park|hoc-mon/, 1], [/hai-van/, 2], [/ky-hoa/, 3],
    [/global-city/, 4], [/sala|sarene|savila/, 5], [/eco-retreat/, 6], [/blanca/, 7], [/charmora/, 8], [/palm-river/, 9], [/eaton/, 10]];
  function detect() {
    for (var i = 0; i < RULES.length; i++) if (RULES[i][0].test(path)) return PROJECTS[RULES[i][1]];
    return '';
  }
  var project = detect();
  // Dự án chưa mở bán: form ghi "đăng ký nhận tin", hỏi thêm loại căn. Khi mở bán, đổi thành false.
  var soon = project === PROJECTS[3];
  // Nhà ở xã hội: chưa nhận hồ sơ, form chỉ ghi nhận tin và hỏi nhóm căn quan tâm.
  var noxh = project === PROJECTS[11];

  /* ---------- Giao diện ---------- */
  var CSS = '.elf{max-width:760px;margin:26px auto 0;padding:clamp(18px,3vw,30px);background:#fff;color:#14202E;border-radius:18px;text-align:left;box-shadow:0 18px 50px rgba(0,0,0,.28)}' +
    '.elf h3{font:600 24px/1.25 "Playfair Display",Georgia,serif;color:#0F2A44;margin:0 0 4px}' +
    '.cta .elf p,.elf p{color:#4A5664;font-size:14px;line-height:1.55;margin:0 0 14px;max-width:none}' +
    '.elf .g{display:grid;grid-template-columns:1fr 1fr;gap:12px}.elf label{display:block;font-size:14px;font-weight:600;color:#14202E}' +
    '.elf .g input,.elf .g select{display:block;width:100%;min-height:48px;margin-top:5px;padding:10px 12px;font:400 16px "Be Vietnam Pro",system-ui,sans-serif;color:#14202E;background:#FBFAF6;border:1px solid #8D97A3;border-radius:10px;box-sizing:border-box}' +
    '.elf [aria-invalid=true]{border-color:#B3261E!important;border-width:2px!important}' +
    '.elf .ck{display:flex;gap:10px;align-items:flex-start;font-weight:400;margin:14px 0 0;line-height:1.5}.elf .ck input{width:20px;height:20px;flex:none;margin:1px 0 0}' +
    '.elf .ck a{color:#0F2A44;text-decoration:underline}' +
    '.elf button{width:100%;min-height:52px;margin-top:16px;border:0;border-radius:999px;background:#C9A96A;color:#0F2A44;font:600 16px "Be Vietnam Pro",system-ui,sans-serif;cursor:pointer}' +
    '.elf button:hover{background:#DCC49A}.elf button:disabled{opacity:.6;cursor:wait}' +
    '.elf .msg{margin:12px 0 0;font-size:15px;font-weight:600;color:#B3261E}.elf .msg.good{color:#1E5B33}.elf .msg:empty{display:none}.elf .msg a{color:inherit}' +
    '.elf .hp{position:absolute;left:-9999px}.elf :focus-visible{outline:3px solid #0F2A44;outline-offset:2px}' +
    '.elb{position:fixed;left:16px;bottom:18px;z-index:39;min-height:48px;display:inline-flex;align-items:center;padding:0 20px;border-radius:999px;background:#C9A96A;color:#0F2A44;font:600 15px "Be Vietnam Pro",system-ui,sans-serif;text-decoration:none;box-shadow:0 8px 24px rgba(0,0,0,.28)}' +
    '.elb[hidden]{display:none}' +
    '.elc{position:fixed;left:16px;right:16px;bottom:16px;z-index:60;max-width:560px;margin:auto;padding:18px 20px;border-radius:16px;background:#0F2A44;color:#F7F4EC;font:400 14px/1.55 "Be Vietnam Pro",system-ui,sans-serif;box-shadow:0 18px 50px rgba(0,0,0,.4)}' +
    '.elc a{color:#DCC49A}.elc div{display:flex;gap:10px;margin-top:12px}.elc button{flex:1;min-height:44px;border-radius:999px;border:1px solid #C9A96A;background:transparent;color:#F7F4EC;font:600 14px "Be Vietnam Pro",system-ui,sans-serif;cursor:pointer}' +
    '@media(max-width:899px){.toc a{color:#0F2A44!important;background:#fff}}' + // mục lục trên điện thoại: chữ đậm, đọc được
    '@media(max-width:600px){.elf .g{grid-template-columns:1fr}.es-form-on .fab{display:none}}';

  function el(html) { var d = document.createElement('div'); d.innerHTML = html; return d.firstElementChild; }

  function buildForm() {
    var opts = PROJECTS.map(function (p) { return '<option' + (p === project ? ' selected' : '') + '>' + p + '</option>'; }).join('');
    if (!project) opts = '<option value="" selected>Chưa chọn</option>' + opts;
    var f = el('<form class="elf" id="dang-ky" novalidate>' +
      '<h3>' + (noxh ? 'Nhận tin nhà ở xã hội Bà Điểm' : soon ? 'Nhận thông tin Vinhomes Kỳ Hòa' : project ? 'Nhận bảng hàng và lịch thanh toán' : 'Nhận tư vấn chọn dự án') + '</h3>' +
      '<p>' + (noxh ? 'Để lại số Zalo, ESTORIA báo khi chủ đầu tư công bố giá và lịch nhận hồ sơ.' : soon ? 'Để lại số Zalo, ESTORIA gửi mặt bằng, bảng giá và lịch giới thiệu dự án khi chủ đầu tư công bố.' : 'Để lại số Zalo, ESTORIA gửi thông tin theo đúng nhu cầu của anh/chị.') + '</p>' +
      '<div class="g">' +
      '<label>Họ tên<input name="ten" autocomplete="name" required></label>' +
      '<label>Số điện thoại / Zalo<input name="sdt" type="tel" inputmode="tel" autocomplete="tel" required></label>' +
      '<label>Dự án<select name="da">' + opts + '</select></label>' +
      '<label>Nhu cầu<select name="nc"><option value="">Chưa chọn</option><option>Mua để ở</option><option>Nghỉ dưỡng</option><option>Đầu tư</option><option>Đặt lịch xem nhà mẫu</option><option>Ký gửi bán / cho thuê</option></select></label>' +
      (noxh ? '<label>Nhóm căn quan tâm<select name="lc"><option value="">Chưa chọn</option><option>Mua nhà ở xã hội</option><option>Thuê nhà ở xã hội</option><option>Căn hộ thương mại</option></select></label>' : '') +
      (soon ? '<label>Loại căn quan tâm<select name="lc"><option value="">Chưa chọn</option><option>Studio</option><option>1 phòng ngủ</option><option>2 phòng ngủ</option><option>3 phòng ngủ trở lên</option><option>Shophouse</option></select></label>' +
        '<label>Ngân sách dự kiến<select name="ns"><option value="">Chưa chọn</option><option>Dưới 7 tỷ</option><option>7 – 10 tỷ</option><option>10 – 15 tỷ</option><option>Trên 15 tỷ</option></select></label>' : '') +
      '</div>' +
      '<label class="ck"><input type="checkbox" name="dy"><span>Tôi đồng ý để ESTORIA dùng thông tin này để liên hệ và tư vấn. <a href="' + POLICY + '" target="_blank" rel="noopener">Chính sách bảo mật</a></span></label>' +
      '<label class="ck"><input type="checkbox" name="tin"><span>Gửi tôi tin mới về giá, chính sách qua Zalo/điện thoại (không bắt buộc, dừng bất cứ lúc nào).</span></label>' +
      '<input class="hp" name="_gotcha" tabindex="-1" autocomplete="off" aria-hidden="true">' +
      '<button type="submit">Gửi cho ESTORIA</button><div class="msg" role="status" aria-live="polite"></div></form>');

    var msg = f.querySelector('.msg'), btn = f.querySelector('button'), e = f.elements;
    function say(t, good) { msg.className = 'msg' + (good ? ' good' : ''); msg.innerHTML = t; }

    f.addEventListener('submit', function (ev) {
      ev.preventDefault();
      if (e._gotcha.value) return;
      var ten = e.ten.value.trim(), sdt = e.sdt.value.trim(), so = sdt.replace(/\D/g, '');
      var okTen = ten.length > 1, okSdt = /^[0-9+ ().-]+$/.test(sdt) && so.length >= 9 && so.length <= 15;
      e.ten.setAttribute('aria-invalid', String(!okTen));
      e.sdt.setAttribute('aria-invalid', String(!okSdt));
      if (!okTen) { say('Anh/chị vui lòng nhập họ tên.'); e.ten.focus(); return; }
      if (!okSdt) { say('Số điện thoại chưa đúng, anh/chị kiểm tra lại giúp ESTORIA.'); e.sdt.focus(); return; }
      if (!e.dy.checked) { say('Anh/chị vui lòng đánh dấu đồng ý để ESTORIA được phép liên hệ.'); e.dy.focus(); return; }
      var da = e.da.value || 'Chưa chọn', nc = e.nc.value || 'Chưa chọn';
      btn.disabled = true; btn.textContent = 'Đang gửi...'; say('');
      var them = noxh ? { 'Nhóm căn': e.lc.value || 'Chưa chọn' } : soon ? { 'Loại căn': e.lc.value || 'Chưa chọn', 'Ngân sách': e.ns.value || 'Chưa chọn' } : {};
      fetch(CFG.form, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify(Object.assign({
          _subject: 'ESTORIA – ' + da + ' – ' + ten,
          'Họ tên': ten, 'SĐT/Zalo': sdt, 'Dự án': da, 'Nhu cầu': nc,
          'Đồng ý nhận tin chăm sóc': e.tin.checked ? 'Có' : 'Không',
          'Trang gửi': location.origin + path, 'Trang vào đầu tiên': src.vao,
          'Nguồn': src.ref, 'Quảng cáo': src.utm || 'Không có'
        }, them))
      }).then(function (r) {
        if (!r.ok) throw new Error(r.status);
        f.reset();
        say('ESTORIA đã nhận thông tin và sẽ liên hệ anh/chị sớm. Cần gấp, gọi <a href="tel:0815937937">' + HOTLINE + '</a>.', true);
        track('lead', da);
      }).catch(function () {
        say('Chưa gửi được. Anh/chị giữ nguyên thông tin và bấm gửi lại, hoặc <a href="' + ZALO + '" target="_blank" rel="noopener">nhắn Zalo ' + HOTLINE + '</a>.');
      }).then(function () { btn.disabled = false; btn.textContent = 'Gửi cho ESTORIA'; });
    });
    return f;
  }

  function consentBar() {
    if (!hasTags) return;
    var c = get('localStorage', 'es_consent');
    if (c === 'yes') { loadTags(); return; }
    if (c === 'no') return;
    var b = el('<div class="elc" role="region" aria-label="Tùy chọn cookie">ESTORIA muốn dùng cookie để đo lượt xem và hiển thị lại nội dung phù hợp trên Facebook, Google, TikTok. <a href="' + POLICY + '">Chi tiết</a>' +
      '<div><button type="button" data-v="no">Từ chối</button><button type="button" data-v="yes">Đồng ý</button></div></div>');
    b.addEventListener('click', function (ev) {
      var v = ev.target.getAttribute && ev.target.getAttribute('data-v');
      if (!v) return;
      put('localStorage', 'es_consent', v);
      b.remove();
      if (v === 'yes') loadTags();
    });
    document.body.appendChild(b);
  }

  function start() {
    var st = document.createElement('style'); st.textContent = CSS; document.head.appendChild(st);

    var old = document.getElementById('f'); // form sẵn có ở trang chủ: giữ nguyên
    var target = old;
    if (!old && path !== POLICY) {
      var box = document.querySelector('#lien-he .wrap');
      if (box) { target = buildForm(); box.appendChild(target); }
    }
    // Nút trong trang con đang dẫn về form trang chủ: dẫn thẳng tới form tại chỗ.
    if (target && !old) {
      Array.prototype.forEach.call(document.querySelectorAll('main a.btn[href$="index.html#ky-gui"],section a.btn[href$="index.html#ky-gui"]'), function (a) {
        a.setAttribute('href', '#dang-ky');
      });
    }
    // Nút nổi, ẩn khi form đã hiện trên màn hình.
    if (target && 'IntersectionObserver' in window) {
      var bar = el('<a class="elb" href="#' + (old ? 'ky-gui' : 'dang-ky') + '">' + (noxh ? 'Nhận tin mở hồ sơ' : soon ? 'Nhận tin Kỳ Hòa' : 'Nhận bảng giá') + '</a>');
      document.body.appendChild(bar);
      new IntersectionObserver(function (es) {
        var on = es[es.length - 1].isIntersecting;
        bar.hidden = on;
        document.body.classList.toggle('es-form-on', on); // điện thoại: không để nút Zalo che nút gửi
      }).observe(target);
    }
    document.addEventListener('click', function (ev) {
      var a = ev.target.closest && ev.target.closest('a[href]');
      if (!a) return;
      var h = a.getAttribute('href');
      if (h.indexOf('tel:') === 0) track('call', project);
      else if (h.indexOf('https://zalo.me/') === 0) track('zalo', project);
    });
    // Form trang chủ: ghi nhận khi thông báo thành công xuất hiện.
    var ok = old && document.getElementById('ok');
    if (ok) new MutationObserver(function () {
      if (ok.textContent.indexOf('đã nhận yêu cầu') > -1) track('lead', (document.getElementById('da') || {}).value);
    }).observe(ok, { childList: true, characterData: true, subtree: true });
    consentBar();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();
