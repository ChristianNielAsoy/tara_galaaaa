const F = "'Figtree'",
  B = "'Bricolage Grotesque'",
  M = "'IBM Plex Mono'"
const INK = '#22201C',
  MU = '#7A7266',
  FA = '#8F8676',
  LN = '#EAE2D2',
  L2 = '#F1EADB',
  Y = '#F2B21B',
  YS = '#FDF0CC',
  R = '#C8402F',
  BL = '#2A6FBF',
  G = '#2E8B57',
  BG = '#FBF7EE'
const ms = (n, s = 20, c = 'inherit', fill) =>
  '<span class="ms" style="font-size:' +
  s +
  'px;color:' +
  c +
  (fill ? ";font-variation-settings:'FILL' 1" : '') +
  '">' +
  n +
  '</span>'
const av = (t, bg = Y, fg = INK, s = 30) =>
  '<div style="width:' +
  s +
  'px;height:' +
  s +
  'px;flex:none;border-radius:50%;background:' +
  bg +
  ';color:' +
  fg +
  ';font:700 ' +
  Math.round(s / 3.2) +
  'px ' +
  F +
  ';display:flex;align-items:center;justify-content:center">' +
  t +
  '</div>'
const lab = (t, r = '') =>
  '<div style="padding:16px 20px 8px;font:700 11px ' +
  F +
  ';letter-spacing:.06em;text-transform:uppercase;color:' +
  MU +
  ';display:flex;justify-content:space-between;align-items:baseline"><span>' +
  t +
  '</span>' +
  (r
    ? '<span style="text-transform:none;letter-spacing:0;font-weight:600;color:' +
      BL +
      '">' +
      r +
      '</span>'
    : '') +
  '</div>'
const hero = (i, m = '14px 20px 0') =>
  '<div style="margin:' +
  m +
  ';background:#fff;border:1.5px solid ' +
  INK +
  ';border-radius:16px;box-shadow:3px 3px 0 ' +
  Y +
  ';padding:14px;display:flex;flex-direction:column;gap:10px">' +
  i +
  '</div>'
const box = (rows, m = '0 20px') =>
  '<div style="margin:' +
  m +
  ';background:#fff;border:1px solid ' +
  LN +
  ';border-radius:14px;padding:0 12px">' +
  rows
    .map((r, i) =>
      r.replace(
        '{{B}}',
        i < rows.length - 1 ? 'border-bottom:1px solid ' + L2 + ';' : ''
      )
    )
    .join('') +
  '</div>'
const row = (lead, title, sub, right = '') =>
  '<div style="display:flex;gap:10px;align-items:center;padding:10px 0;{{B}}">' +
  lead +
  '<div style="flex:1;min-width:0"><div style="font:600 13px ' +
  F +
  '">' +
  title +
  '</div>' +
  (sub
    ? '<div style="font:500 11px/1.35 ' +
      F +
      ';color:' +
      FA +
      '">' +
      sub +
      '</div>'
    : '') +
  '</div>' +
  right +
  '</div>'
const btn = (t, k = 'red', ex = '') => {
  const s = {
    red: 'background:' + R + ';color:#fff',
    dark: 'background:' + INK + ';color:' + BG,
    ghost: 'background:#fff;border:1px solid #D8CDB6;color:' + INK,
    yel: 'background:' + Y + ';border:1.5px solid ' + INK + ';color:' + INK
  }[k]
  return (
    '<span style="font:700 12px ' +
    F +
    ';padding:8px 12px;border-radius:10px;white-space:nowrap;' +
    s +
    ';' +
    ex +
    '">' +
    t +
    '</span>'
  )
}
const bigBtn = (t, k = 'red') =>
  '<div style="text-align:center;font:700 15px ' +
  F +
  ';padding:15px 0;border-radius:14px;' +
  (k === 'red'
    ? 'background:' + R + ';color:#fff'
    : k === 'dark'
      ? 'background:' + INK + ';color:' + BG
      : k === 'yel'
        ? 'background:' + Y + ';border:1.5px solid ' + INK
        : 'background:#fff;border:1px solid #D8CDB6') +
  '">' +
  t +
  '</div>'
const chip = (t, on) =>
  '<span style="font:' +
  (on ? 700 : 600) +
  ' 12px ' +
  F +
  ';padding:7px 12px;border-radius:99px;white-space:nowrap;' +
  (on
    ? 'background:' + Y + ';border:1.5px solid ' + INK
    : 'background:#fff;border:1px solid #D8CDB6') +
  '">' +
  t +
  '</span>'
const chips = (a, m = '0 20px') =>
  '<div style="display:flex;flex-wrap:wrap;gap:6px;padding:' +
  m +
  '">' +
  a.join('') +
  '</div>'
const mono = (v, c = INK, s = 13) =>
  '<span style="font:600 ' +
  s +
  'px ' +
  M +
  ';color:' +
  c +
  ';font-variant-numeric:tabular-nums;white-space:nowrap">' +
  v +
  '</span>'
const big = (v, c = INK, s = 30) =>
  '<span style="font:700 ' +
  s +
  'px ' +
  B +
  ';color:' +
  c +
  ';font-variant-numeric:tabular-nums;letter-spacing:-.02em">' +
  v +
  '</span>'
const kick = (t, c = MU) =>
  '<span style="font:700 11px ' +
  F +
  ';letter-spacing:.06em;text-transform:uppercase;color:' +
  c +
  '">' +
  t +
  '</span>'
const sm = (t, c = MU) =>
  '<span style="font:500 12px/1.4 ' + F + ';color:' + c + '">' + t + '</span>'
const bar = (p, c = G, h = 8) =>
  '<div style="height:' +
  h +
  'px;border-radius:99px;background:' +
  L2 +
  ';overflow:hidden"><div style="width:' +
  p +
  '%;height:100%;background:' +
  c +
  '"></div></div>'
const note = (ic, t, bg = L2, m = '12px 20px 0') =>
  '<div style="margin:' +
  m +
  ';padding:10px 12px;border-radius:12px;background:' +
  bg +
  ';display:flex;gap:8px;align-items:center;font:500 12px/1.4 ' +
  F +
  ';color:#4A453D">' +
  ms(ic, 18) +
  '<span>' +
  t +
  '</span></div>'
const top = (title, right = '', left = 'arrow_back') =>
  '<div style="padding:12px 20px 0;display:flex;justify-content:space-between;align-items:center;gap:10px">' +
  ms(left, 24) +
  '<span style="flex:1;font:700 15px ' +
  F +
  '">' +
  title +
  '</span>' +
  right +
  '</div>'
const seg = (a, on, m = '14px 20px 0') =>
  '<div style="display:flex;gap:4px;margin:' +
  m +
  ';background:' +
  L2 +
  ';border-radius:12px;padding:4px">' +
  a
    .map(
      t =>
        '<span style="flex:1;text-align:center;font:' +
        (t === on ? 800 : 600) +
        ' 12px ' +
        F +
        ';padding:8px 0;border-radius:9px;' +
        (t === on
          ? 'background:#fff;box-shadow:0 1px 3px rgba(0,0,0,.1)'
          : 'color:' + MU) +
        '">' +
        t +
        '</span>'
    )
    .join('') +
  '</div>'
const photo = (h, t = 'photo') =>
  '<div style="height:' +
  h +
  'px;border-radius:10px;background:repeating-linear-gradient(135deg,#E7DFCF 0 6px,#F1EADB 6px 12px);display:flex;align-items:center;justify-content:center;font:500 9px ' +
  M +
  ';color:' +
  FA +
  '">' +
  t +
  '</div>'
const tog = on =>
  '<div style="width:38px;height:22px;border-radius:99px;background:' +
  (on ? INK : '#D8CDB6') +
  ';position:relative;flex:none"><div style="position:absolute;' +
  (on ? 'right' : 'left') +
  ':3px;top:3px;width:16px;height:16px;border-radius:50%;background:' +
  (on ? Y : '#fff') +
  '"></div></div>'
const TT = {
  trip: [
    ['luggage', 'Trip'],
    ['payments', 'Pera'],
    null,
    ['forum', 'Chat'],
    ['map', 'Mapa']
  ],
  root: [
    ['home', 'Home'],
    ['groups', 'Barkada'],
    null,
    ['inbox', 'Inbox'],
    ['person', 'Ako']
  ]
}
const tabbar = (set, a) =>
  '<div style="position:absolute;left:0;right:0;bottom:0;height:74px;background:#FFFDF8;border-top:1px solid ' +
  LN +
  ';display:flex;align-items:center;justify-content:space-around;color:#9A9182;font:600 10px ' +
  F +
  '">' +
  TT[set]
    .map(t =>
      t
        ? '<div style="display:flex;flex-direction:column;align-items:center;gap:3px;' +
          (t[1] === a ? 'color:' + INK : '') +
          '">' +
          ms(t[0], 22, 'inherit', t[1] === a) +
          t[1] +
          '</div>'
        : '<div style="width:50px;height:50px;border-radius:16px;background:' +
          R +
          ';color:#fff;display:flex;align-items:center;justify-content:center;box-shadow:0 4px 10px rgba(200,64,47,.3)">' +
          ms('add', 28) +
          '</div>'
    )
    .join('') +
  '</div>'
const foot = i =>
  '<div style="position:absolute;left:0;right:0;bottom:0;padding:12px 20px 22px;background:linear-gradient(transparent,' +
  BG +
  ' 22%);display:flex;flex-direction:column;gap:8px">' +
  i +
  '</div>'
const phone = s =>
  '<div id="' +
  s.id +
  '" style="display:flex;flex-direction:column;gap:10px;width:356px;scroll-margin-top:16px"><div style="display:flex;align-items:baseline;gap:8px;font:400 11px/1.3 system-ui,sans-serif;color:rgba(0,0,0,.55)"><a href="#' +
  s.id +
  '" style="font:600 10.5px ui-monospace,Menlo,monospace;padding:3px 7px;background:rgba(0,0,0,.08);color:#1a1a1a;border-radius:5px;text-decoration:none">' +
  s.id +
  '</a>' +
  s.label +
  '</div><div style="width:356px;height:740px;background:#111;border-radius:46px;padding:8px;box-sizing:border-box"><div style="width:100%;height:100%;border-radius:38px;overflow:hidden;background:' +
  (s.bg || BG) +
  ';display:flex;flex-direction:column;color:' +
  (s.fg || INK) +
  ';position:relative;font-family:' +
  F +
  '"><div style="display:flex;justify-content:space-between;padding:12px 24px 0;font:600 12px ' +
  F +
  '"><span>' +
  (s.time || '9:41') +
  '</span><span>' +
  (s.sig || '●●● 5G') +
  '</span></div>' +
  s.html +
  (s.tab ? tabbar(s.tab[0], s.tab[1]) : '') +
  (s.foot ? foot(s.foot) : '') +
  '</div></div><div style="font:400 13px/1.5 ' +
  F +
  ';color:#3a342a;text-wrap:pretty">' +
  s.note +
  '</div></div>'
const mapBg = (h, inner) =>
  '<div style="position:relative;height:' +
  h +
  'px;flex:none;background:#EAE6D6;overflow:hidden"><div style="position:absolute;right:-40px;top:-30px;width:220px;height:260px;border-radius:50%;background:#C9DFEA"></div><div style="position:absolute;left:0;right:0;top:46%;height:6px;background:#fff;transform:rotate(-8deg)"></div><div style="position:absolute;top:0;bottom:0;left:38%;width:5px;background:#fff;transform:rotate(12deg)"></div>' +
  inner +
  '<div style="position:absolute;right:6px;bottom:4px;font:500 8px ' +
  F +
  ';color:' +
  MU +
  '">© OpenStreetMap</div></div>'
const pin = (x, y, inner) =>
  '<div style="position:absolute;left:' +
  x +
  '%;top:' +
  y +
  '%;transform:translate(-50%,-50%)">' +
  inner +
  '</div>'
