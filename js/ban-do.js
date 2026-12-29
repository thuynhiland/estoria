/* Bộ hiển thị bản đồ dùng chung của ESTORIA. Cần nạp Leaflet và ban-do-du-lieu.js trước. */
(function () {
  var EB = window.EB = {};
  EB.map = function (id, view, zoom) {
    var m = L.map(id, { scrollWheelZoom: false, zoomControl: true }).setView(view, zoom);
    L.tileLayer('https://{s}.tile.openstreetmap.fr/hot/{z}/{x}/{y}.png', { maxZoom: 19, subdomains: 'abc', attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors, tiles OSM France' }).addTo(m);
    m.on('click', function () { m.scrollWheelZoom.enable(); });
    m.on('mouseout', function () { m.scrollWheelZoom.disable(); });
    return m;
  };
  EB.src = function (k) { return BD.T2[k] || [BD.T[k]]; };
  /* Bảng tuyến dùng chung: màu, kiểu nét, tên, tình trạng */
  EB.S = {
    m1: ['#1D6FB8', 'run', 'Metro số 1 Bến Thành – Suối Tiên', 'Đang chạy'], m2: ['#C2185B', 'build', 'Metro số 2 Bến Thành – Tham Lương', 'Đang thi công'], m2tt: ['#C2185B', 'build', 'Metro số 2 Bến Thành – Thủ Thiêm', 'Đang thi công'],
    ltdg: ['#2E7D32', 'run', 'Cao tốc TP.HCM – Long Thành – Dầu Giây', 'Đang chạy, đang mở rộng'], bl: ['#00796B', 'run', 'Cao tốc Bến Lức – Long Thành', 'Đang chạy'], bhvt: ['#5E8C1A', 'run', 'Cao tốc Biên Hòa – Vũng Tàu', 'Khai thác tạm'], tl: ['#33691E', 'run', 'Cao tốc TP.HCM – Trung Lương – Mỹ Thuận', 'Đang chạy'],
    mb: ['#D84315', 'build', 'Cao tốc TP.HCM – Mộc Bài', 'Đang thi công'], cth: ['#AD1457', 'build', 'Cao tốc TP.HCM – Thủ Dầu Một – Chơn Thành', 'Đang thi công'],
    v2: ['#6A3FA0', 'run', 'Vành đai 2', 'Phần đang sử dụng'], v2b: ['#6A3FA0', 'build', 'Vành đai 2 phía Thủ Đức', 'Đang thi công'], v2c: ['#6A3FA0', 'plan', 'Vành đai 2 đoạn Quốc lộ 1 – Nguyễn Văn Linh', 'Chưa triển khai'],
    v3r: ['#1557C0', 'run', 'Vành đai 3 phía Đông', 'Đang sử dụng'], v3b: ['#1557C0', 'build', 'Vành đai 3 phía Tây', 'Đang thi công'], v4: ['#C77700', 'plan', 'Vành đai 4', 'Triển khai từng đoạn']
  };
  var CLS = { run: 'ok', build: 'bd', plan: 'pl' };
  EB.toggle = function (map, lay, g, sw, n, s) {
    var l = document.createElement('label'); l.innerHTML = '<input type="checkbox" checked>' + sw + '<span>' + n + (s ? '<small>' + s + '</small>' : '') + '</span>';
    l.firstChild.onchange = function () { this.checked ? g.addTo(map) : map.removeLayer(g); }; lay.appendChild(l);
  };
  /* Vẽ các tuyến theo mã, thêm ô bật tắt; trả về các lớp */
  EB.layers = function (map, lay, keys) {
    var G = {};
    keys.slice().reverse().forEach(function (k) {
      var s = EB.S[k]; G[k] = EB.line(EB.src(k), s[0], s[1], '<b>' + s[2] + '</b><br><span class="mp-badge ' + CLS[s[1]] + '">' + s[3] + '</span>');
      if (BD.G[k]) G[k].addLayer(EB.stations(BD.G[k], s[0], s[2])); G[k].addTo(map);
    });
    keys.forEach(function (k) { var s = EB.S[k]; EB.toggle(map, lay, G[k], '<span class="mp-sw ' + (s[1] === 'run' ? '' : s[1]) + '" style="border-color:' + s[0] + '"></span>', s[2], s[3]); });
    return G;
  };
  /* Trang đường đi tới một dự án */
  EB.route = function (c) {
    var p = BD.P[c.i], map = EB.map('mpmap', [p[0], p[1]], 11), lay = document.getElementById('lay'), box = document.getElementById('from'), way = document.getElementById('way'), cur, nho = innerWidth < 861;
    if (c.l.length) EB.layers(map, lay, c.l);
    EB.pin(p, c.pre, 1).addTo(map).bindTooltip(c.n, { permanent: true, direction: 'top', offset: [0, -40], className: 'eb-lab' });
    function pick(i, scroll) {
      var f = c.f[i]; if (cur) map.removeLayer(cur); cur = L.layerGroup().addTo(map);
      Array.prototype.forEach.call(box.children, function (x, j) { x.setAttribute('aria-pressed', j === i); });
      EB.line(f.g, '#0B57D0', 'run', null, 6).addTo(cur);
      L.circleMarker(f.o, { radius: 9, color: '#fff', weight: 3, fillColor: '#0B57D0', fillOpacity: 1 }).bindTooltip(f.n, { permanent: true, direction: 'bottom', offset: [0, 8], className: 'eb-lab' }).addTo(cur);
      map.fitBounds(L.latLngBounds(f.g), { padding: nho ? [34, 48] : [60, 60] });
      way.innerHTML = '<p><b>' + f.n + ' → ' + c.n + '</b><br>' + f.w + '</p><a class="btn gold" target="_blank" rel="noopener" href="https://www.google.com/maps/dir/?api=1&origin=' + f.o.join(',') + '&destination=' + p[0] + ',' + p[1] + '&travelmode=driving">Xem giờ đi trên Google Maps</a>';
      if (scroll && nho) document.getElementById('mpmap').scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
    c.f.forEach(function (f, i) { var b = document.createElement('button'); b.type = 'button'; b.innerHTML = f.n + '<span>' + f.km + ' km</span><small>' + f.w + '</small>'; b.onclick = function () { pick(i, 1); }; box.appendChild(b); });
    pick(0);
  };
  /* kiểu nét: run = liền, build = gạch, plan = chấm */
  EB.line = function (pts, color, kind, popup, weight) {
    var g = L.layerGroup(), w = weight || (kind === 'plan' ? 4 : 5);
    L.polyline(pts, { color: '#fff', weight: w + 4, opacity: .85, interactive: false }).addTo(g);
    var l = L.polyline(pts, { color: color, weight: w, opacity: kind === 'plan' ? .8 : 1, dashArray: kind === 'build' ? '12 8' : kind === 'plan' ? '2 9' : null }).addTo(g);
    if (popup) l.bindPopup(popup);
    return g;
  };
  EB.stations = function (list, color, line, permanent) {
    return L.layerGroup(list.map(function (s) {
      return L.circleMarker([s[0], s[1]], { radius: 6, color: color, weight: 3, fillColor: '#fff', fillOpacity: 1 })
        .bindTooltip('Ga ' + s[2], { direction: 'top', offset: [0, -6], className: 'eb-tip' })
        .bindPopup('<b>Ga ' + s[2] + '</b><br>' + line + (s[3] ? '<br><small>' + (s[3] === 'n' ? 'Ga ngầm' : 'Ga trên cao') + '</small>' : ''));
    }));
  };
  EB.pin = function (p, prefix, big) {
    return L.marker([p[0], p[1]], { title: p[2], zIndexOffset: big ? 900 : 300, icon: L.divIcon({ className: '', html: '<div class="mp-pin' + (big ? ' big' : '') + '"></div>', iconSize: [30, 30], iconAnchor: [15, 34], popupAnchor: [0, -32] }) })
      .bindPopup('<b>' + p[2] + '</b>' + (p[4] ? '<br><small>Vị trí tham khảo</small>' : '') + '<br><a href="' + prefix + p[3] + '">Xem trang dự án →</a>');
  };
  /* Hình bản đồ thu nhỏ cho các ô chọn: data-thumb="m1:#7FB6E6:run,..."; data-pins="0,3" */
  EB.thumb = function (el) {
    var W = 360, H = 200, pad = 26, ls = [];
    (el.dataset.thumb || '').split(',').filter(Boolean).forEach(function (s) { var a = s.split(':'); EB.src(a[0]).forEach(function (p) { ls.push({ p: p, c: a[1], k: a[2] }); }); });
    var pins = (el.dataset.pins || '').split(',').filter(Boolean).map(function (i) { return BD.P[+i]; });
    var all = []; ls.forEach(function (l) { all = all.concat(l.p); }); pins.forEach(function (p) { all.push([p[0], p[1]]); });
    if (el.dataset.area) { var c = el.dataset.area.split(',').map(Number); all = [[c[0], c[1]], [c[2], c[3]]]; }
    var la = all.map(function (p) { return p[0]; }), lo = all.map(function (p) { return p[1]; });
    var a0 = Math.min.apply(0, la), a1 = Math.max.apply(0, la), o0 = Math.min.apply(0, lo), o1 = Math.max.apply(0, lo);
    var s = Math.min((W - 2 * pad) / Math.max(o1 - o0, .02), (H - 2 * pad) / Math.max(a1 - a0, .02));
    var ox = W / 2 - (o0 + o1) / 2 * s, oy = H / 2 + (a0 + a1) / 2 * s;
    function xy(p) { return (p[1] * s + ox).toFixed(1) + ' ' + (oy - p[0] * s).toFixed(1); }
    var h = '<svg viewBox="0 0 ' + W + ' ' + H + '" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><rect width="' + W + '" height="' + H + '" fill="#12304D"/><g stroke="#1E4364" stroke-width="1">';
    for (var i = -1; i < 10; i++) h += '<path d="M' + (i * 46) + ' 0l60 ' + H + 'M0 ' + (i * 40) + 'l' + W + ' -34"/>';
    h += '</g><g fill="none" stroke-linecap="round" stroke-linejoin="round">';
    ls.forEach(function (l) { h += '<path d="M' + l.p.map(xy).join('L') + '" stroke="' + l.c + '" stroke-width="4.5"' + (l.k === 'build' ? ' stroke-dasharray="11 8"' : l.k === 'plan' ? ' stroke-dasharray="1 8"' : '') + '/>'; });
    h += '</g>';
    pins.forEach(function (p) { var q = xy(p).split(' '); h += '<g transform="translate(' + q[0] + ' ' + q[1] + ')"><path d="M0 0C-9 -11 -10 -15 -10 -19a10 10 0 0 1 20 0C10 -15 9 -11 0 0z" fill="#E4CC92" stroke="#0B2038" stroke-width="2"/><circle cy="-19" r="3.6" fill="#0B2038"/></g>'; });
    el.innerHTML = h + '</svg>';
  };
  EB.fold = function (s) { return s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd').replace(/[^a-z0-9]+/g, ' ').trim(); };
})();
