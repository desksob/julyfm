// covers.js — the July Cover Maker, shared by admin.html (Covers tab) and covergen.html (covergen.july.rip).
// Two styles:
//   Classic: picture full-bleed, two lines of heavy caps top left (Compacta Black Poster), the dog in a box
//            bottom left, LIVE ▶ JULY.RIP bottom right (Helvetica Neue Condensed Bold).
//   New (9 Dec 2026, from the owner's Genre Infocus / Mashujaa Radio examples, 1080 wide): the dog box + ".rip"
//            logo top left, an optional partner logo in the middle (stretched wide, see-through), and bottom left in
//            Helvetica Neue Bold, letter-spacing -0.043em: date line 36px, two title lines 56px, "Stream on july.rip" 36px.
// One picture = a PNG cover. Two or more = a looping MP4 / GIF where the pictures slide left in turn and the last
// one slides up back to the first. Pictures stay in the browser; nothing is uploaded here (the admin page adds
// "Put this cover on a show" on top of this file).
// Fonts come from covergen.july.rip/fonts/ (the july-covergen Worker reads them from KV). The admin page can still
// get the two Classic fonts from julyimages /font with its login token.
var CV_FONT_BASE = (typeof window !== 'undefined' && window.CV_FONT_BASE) || 'https://covergen.july.rip/fonts/';
var CV_FONT = "'JulyCompactaS', 'JulyCompacta', 'Arial Narrow', sans-serif";              // Classic: the two top lines
var CV_FONT_LIVE = "'JulyHelvCondS', 'JulyHelvCond', 'Helvetica Neue', 'Arial Narrow', sans-serif"; // Classic: LIVE / JULY.RIP
var CV_FONT_NEW = "'JulyHelvBoldS', 'JulyHelvBold', 'Helvetica Neue', Helvetica, Arial, sans-serif"; // New style
var CV_FONT_KEY = 'july_cover_font';
var CV_STYLE_KEY = 'july_cover_style';
var cvFontOk = false, cvScaleTop = 1, cvScaleLive = 1;
var CV_HOLD = 1800, CV_MOVE = 450;
var cvPics = [];          // { img, url, auto: {text, box, dog} }
var cvCur = 0;
var cvDog = null;         // dog silhouette canvas (black on transparent)
var cvDogTint = {};
var cvBusy = false, cvGrain = null;
var cvGrainFixed = false;   // GIFs keep one grain pattern (moving grain makes them huge)
var cvGifWorkerUrl = null, cvShowSig = null;
var cvRip = null, cvRipTint = {};   // New style: the dog box + ".rip" logo (white, dog see-through)
var cvPartner = null;               // New style: partner logo, trimmed to its visible part
var CV_RIP_LOGO = 'data:image/png;base64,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';

function cvEl(id) { return document.getElementById(id); }
function cvStyle() { var s = cvEl('cvStyle'); return s && s.value === 'new' ? 'new' : 'classic'; }
function cvSize() { return cvEl('cvSize').value === 'tall' ? [1080, 1440] : [1080, 1080]; }
function cvMsg(type, text) {
  if (typeof showMsg === 'function') { showMsg('cvMsg', type, text); return; }
  var el = cvEl('cvMsg'); if (!el) return;
  el.className = 'msg ' + type; el.textContent = text;
  clearTimeout(cvMsg.t); cvMsg.t = setTimeout(function () { el.className = 'msg'; }, 5000);
}

// ── small picture helpers (same as the admin's story export, kept here so this file stands alone) ──
function cvLoadImage(src, useCors) {
  return new Promise(function (resolve) {
    if (!src) { resolve(null); return; }
    var img = new Image();
    if (useCors) img.crossOrigin = 'anonymous';
    img.onload = function () { resolve(img); };
    img.onerror = function () { resolve(null); };
    img.src = src;
  });
}
function cvMakeGrain() {
  var c = document.createElement('canvas'); c.width = 360; c.height = 640;
  var x = c.getContext('2d'), d = x.createImageData(c.width, c.height);
  for (var i = 0; i < d.data.length; i += 4) {
    var v = 128 + (Math.random() - 0.5) * 150;
    d.data[i] = d.data[i + 1] = d.data[i + 2] = v; d.data[i + 3] = 255;
  }
  x.putImageData(d, 0, 0);
  return c;
}
// Shrink a picture in halving steps at high quality (one big jump leaves jagged edges on the logo).
function cvShrink(src, w, h) {
  var sw = src.naturalWidth || src.width, sh = src.naturalHeight || src.height;
  while (sw / 2 >= w * 1.5) {
    var half = document.createElement('canvas'); half.width = Math.round(sw / 2); half.height = Math.round(sh / 2);
    var hx = half.getContext('2d'); hx.imageSmoothingEnabled = true; hx.imageSmoothingQuality = 'high';
    hx.drawImage(src, 0, 0, half.width, half.height);
    src = half; sw = half.width; sh = half.height;
  }
  var c = document.createElement('canvas'); c.width = w; c.height = h;
  var x = c.getContext('2d'); x.imageSmoothingEnabled = true; x.imageSmoothingQuality = 'high';
  x.drawImage(src, 0, 0, w, h);
  return c;
}

// ── FONTS ──
var cvGot = {};   // which fonts have loaded (a failed one is tried again on the next drawing)
async function cvFontFrom(family, url, opts) {
  try {
    var fr = await fetch(url, opts);
    if (!fr.ok || !/font|octet/.test(fr.headers.get('Content-Type') || '')) return false;
    var f = new FontFace(family, await fr.arrayBuffer(), { weight: family === 'JulyHelvBoldS' ? '700' : 'normal' });
    await f.load(); document.fonts.add(f);
    return true;
  } catch (e) { return false; }
}
async function cvAdminFont(family, which) {   // the admin page's older route (needs the login token)
  if (typeof adminToken === 'undefined' || !adminToken || typeof WORKER === 'undefined') return false;
  return cvFontFrom(family, WORKER + '/font', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ token: adminToken, which: which }) });
}
async function cvLocalBold() {   // last resort for the New style: Helvetica Neue Bold installed on this computer
  try {
    var f = new FontFace('JulyHelvBold', "local('HelveticaNeue-Bold'), local('Helvetica Neue Bold')", { weight: '700' });
    await f.load(); document.fonts.add(f);
  } catch (e) {}
}
async function cvLoadFont() {
  if (cvFontOk && cvGot.bold) return true;
  var jobs = [];
  cvGot.tries = (cvGot.tries || 0) + 1;
  if (cvGot.tries > 3) { cvFontNote(); return cvFontOk; }   // stop asking after three goes
  if (!cvGot.compacta) jobs.push((async function () {
    cvGot.compacta = await cvFontFrom('JulyCompactaS', CV_FONT_BASE + 'compacta.ttf') || await cvAdminFont('JulyCompactaS', 'compacta');
  })());
  if (!cvGot.cond) jobs.push((async function () {
    cvGot.cond = await cvFontFrom('JulyHelvCondS', CV_FONT_BASE + 'helvcond.ttf') || await cvAdminFont('JulyHelvCondS', 'helvcond');
  })());
  if (!cvGot.bold) jobs.push((async function () {
    cvGot.bold = await cvFontFrom('JulyHelvBoldS', CV_FONT_BASE + 'helvbold.ttf');
    if (!cvGot.bold && !cvGot.local) { cvGot.local = true; await cvLocalBold(); }
  })());
  await Promise.all(jobs);
  cvFontOk = !!cvGot.compacta;
  if (!cvFontOk) {
    // Last resort: the font installed on this computer, or a font file loaded once in this browser.
    try {
      var saved = localStorage.getItem(CV_FONT_KEY);
      if (saved) {
        var bin = atob(saved), buf = new Uint8Array(bin.length);
        for (var i = 0; i < bin.length; i++) buf[i] = bin.charCodeAt(i);
        var ff = new FontFace('JulyCompacta', buf.buffer);
        await ff.load(); document.fonts.add(ff);
      }
    } catch (e) {}
    try { cvFontOk = (await document.fonts.load("40px 'JulyCompacta'")).length > 0; } catch (e) { cvFontOk = false; }
  }
  if (cvFontOk) {
    // Match the sizes on the July covers: the top line "SULTRY NOCTURNALS W/ OKUL" is 625 px wide
    // and "JULY.RIP" is 120 px wide on a 1080 px cover.
    var m = document.createElement('canvas').getContext('2d');
    m.font = "100px " + CV_FONT;
    cvScaleTop = 625 / m.measureText('SULTRY NOCTURNALS W/ OKUL').width * 100 / 52;
  }
  try { await document.fonts.load("40px 'JulyHelvCond'"); } catch (e) {}
  var m2 = document.createElement('canvas').getContext('2d');
  m2.font = "100px " + CV_FONT_LIVE;
  cvScaleLive = 120 / m2.measureText('JULY.RIP').width * 100 / 34;
  cvFontNote();
  return cvFontOk;
}
function cvFontNote() {
  var n = cvEl('cvFontNote');
  if (n) n.style.display = cvFontOk || cvStyle() === 'new' ? 'none' : 'block';
}
async function cvFontFile(file) {
  if (!file) return;
  try {
    var buf = await file.arrayBuffer();
    var ff = new FontFace('JulyCompacta', buf);
    await ff.load(); document.fonts.add(ff);
    var bytes = new Uint8Array(buf), bin = '';
    for (var i = 0; i < bytes.length; i += 8192) bin += String.fromCharCode.apply(null, bytes.subarray(i, i + 8192));
    try { localStorage.setItem(CV_FONT_KEY, btoa(bin)); } catch (e) {}
    cvFontOk = false;
    await cvLoadFont();
    cvMsg('success', 'Font loaded. This browser will remember it.');
    cvRender();
  } catch (e) { cvMsg('error', 'That file is not a font this browser can read. Pick the .ttf or .otf file.'); }
}
async function cvPrepare() {
  await cvLoadFont();
  try { await document.fonts.load("700 40px " + CV_FONT_NEW); } catch (e) {}
  if (!cvGrain) cvGrain = cvMakeGrain();
  if (!cvRip) cvRip = await cvLoadImage(CV_RIP_LOGO, false);
  if (cvDog) return;
  var img = await cvLoadImage('/july-radio-logo-header.png', false);
  if (!img) return;
  var c = document.createElement('canvas'); c.width = img.naturalWidth; c.height = img.naturalHeight;
  var x = c.getContext('2d'); x.drawImage(img, 0, 0);
  var d = x.getImageData(0, 0, c.width, c.height).data, x0 = c.width, y0 = c.height, x1 = 0, y1 = 0;
  for (var y = 0; y < c.height; y++) for (var i = 0; i < c.width; i++) {
    if (d[(y * c.width + i) * 4 + 3] > 128) { if (i < x0) x0 = i; if (i > x1) x1 = i; if (y < y0) y0 = y; if (y > y1) y1 = y; }
  }
  var w = x1 - x0 + 1, h = y1 - y0 + 1;
  cvDog = document.createElement('canvas'); cvDog.width = w; cvDog.height = h;
  // The logo is a box with the dog cut out, so the picture shows through the dog.
  cvDog.getContext('2d').drawImage(c, x0, y0, w, h, 0, 0, w, h);
}
// The logo at its exact size on the cover: a sharp box in the colour, with the dog cut out of it.
// Only the dog shape is shrunk (in halving steps at high quality, see cvShrink), so its edges are smooth
// and the box edges stay crisp. Shrinking the whole logo in one jump left jagged, blobby edges.
var cvDogHole = null;
function cvTintedDog(color, w, h) {
  if (!cvDog) return null;
  var key = color + '|' + w + 'x' + h;
  if (cvDogTint[key]) return cvDogTint[key];
  if (!cvDogHole) {
    cvDogHole = document.createElement('canvas'); cvDogHole.width = cvDog.width; cvDogHole.height = cvDog.height;
    var hx = cvDogHole.getContext('2d');
    hx.fillStyle = '#000'; hx.fillRect(0, 0, cvDogHole.width, cvDogHole.height);
    hx.globalCompositeOperation = 'destination-out'; hx.drawImage(cvDog, 0, 0);   // what is left is the dog
    hx.globalCompositeOperation = 'source-over';   // the dog never touches the box edge; keep the edge solid
    var e = 6, W2 = cvDogHole.width, H2 = cvDogHole.height;
    hx.clearRect(0, 0, W2, e); hx.clearRect(0, H2 - e, W2, e); hx.clearRect(0, 0, e, H2); hx.clearRect(W2 - e, 0, e, H2);
  }
  var c = document.createElement('canvas'); c.width = w; c.height = h;
  var x = c.getContext('2d');
  x.fillStyle = color; x.fillRect(0, 0, w, h);
  x.globalCompositeOperation = 'destination-out';
  x.drawImage(cvShrink(cvDogHole, w, h), 0, 0);
  cvDogTint[key] = c;
  return c;
}

// Colours from the picture: text black on bright tops, white otherwise; the dog takes
// the picture's main colour (darkened on a white box, brightened on a black box).
function cvRgbToHsl(r, g, b) {
  r /= 255; g /= 255; b /= 255;
  var mx = Math.max(r, g, b), mn = Math.min(r, g, b), l = (mx + mn) / 2, h = 0, s = 0;
  if (mx !== mn) {
    var dd = mx - mn; s = l > 0.5 ? dd / (2 - mx - mn) : dd / (mx + mn);
    h = mx === r ? (g - b) / dd + (g < b ? 6 : 0) : mx === g ? (b - r) / dd + 2 : (r - g) / dd + 4; h /= 6;
  }
  return [h, s, l];
}
function cvHsl(h, s, l) { return 'hsl(' + Math.round(h * 360) + ',' + Math.round(s * 100) + '%,' + Math.round(l * 100) + '%)'; }
function cvAnalyse(img) {
  var n = 48, c = document.createElement('canvas'); c.width = n; c.height = n;
  var x = c.getContext('2d');
  var sc = Math.max(n / img.naturalWidth, n / img.naturalHeight);
  x.drawImage(img, (n - img.naturalWidth * sc) / 2, (n - img.naturalHeight * sc) / 2, img.naturalWidth * sc, img.naturalHeight * sc);
  var d = x.getImageData(0, 0, n, n).data;
  var top = 0, tn = 0, buckets = {};
  for (var y = 0; y < n; y++) for (var i = 0; i < n; i++) {
    var p = (y * n + i) * 4, r = d[p], g = d[p + 1], b = d[p + 2];
    var lum = 0.299 * r + 0.587 * g + 0.114 * b;
    if (y < n * 0.16 && i < n * 0.7) { top += lum; tn++; }
    var hsl = cvRgbToHsl(r, g, b);
    if (hsl[1] > 0.25 && hsl[2] > 0.12 && hsl[2] < 0.9) {
      var k = Math.floor(hsl[0] * 12) % 12, bk = buckets[k] || (buckets[k] = { n: 0, h: 0, s: 0 });
      bk.n++; bk.h += hsl[0]; bk.s += hsl[1];
    }
  }
  var textDark = top / tn > 165, best = null;
  for (var key in buckets) if (!best || buckets[key].n > best.n) best = buckets[key];
  var dog;
  if (best && best.n > n * n * 0.06) {
    var h = best.h / best.n, s = Math.min(0.85, best.s / best.n + 0.1);
    dog = textDark ? cvHsl(h, s, 0.6) : cvHsl(h, s, 0.38);
  } else dog = textDark ? '#d8d8d8' : '#111111';
  return { text: textDark ? '#0a0a0a' : '#ffffff', box: textDark ? '#0a0a0a' : '#ffffff', dog: dog };
}

// Colours actually used for picture i (auto, or what the person picked).
// The New style is white unless Black is picked (both examples keep white text, even over a white van).
function cvColors(i) {
  var a = (cvPics[i] && cvPics[i].auto) || { text: '#ffffff', box: '#ffffff', dog: '#111111' };
  var t = cvEl('cvText').value;
  if (cvStyle() === 'new') { var c = t === 'black' ? '#0a0a0a' : '#ffffff'; return { text: c, box: c }; }
  var text = t === 'white' ? '#ffffff' : t === 'black' ? '#0a0a0a' : a.text;
  var box = t === 'auto' ? a.box : (text === '#ffffff' ? '#ffffff' : '#0a0a0a');
  return { text: text, box: box };
}

function cvDrawPic(ctx, pic, W, H, dx, dy) {
  if (!pic) { ctx.fillStyle = '#1a1a1a'; ctx.fillRect(dx, dy, W, H); return; }
  var im = pic.img, sc = Math.max(W / im.naturalWidth, H / im.naturalHeight);
  var w = im.naturalWidth * sc, h = im.naturalHeight * sc;
  ctx.drawImage(im, dx + (W - w) / 2, dy + (H - h) / 2, w, h);
}
function cvLine(ctx, text, x, y, maxW, size) {
  ctx.font = size + "px " + CV_FONT;
  try { ctx.fontStretch = 'normal'; ctx.letterSpacing = '0px'; } catch (e) {}
  var s = size;
  while (s > 20 && ctx.measureText(text).width > maxW) { s -= 2; ctx.font = s + "px " + CV_FONT; }
  ctx.fillText(text, x, y);
}

// ── NEW STYLE ──
// Text with letter-spacing. Browsers with ctx.letterSpacing (Chrome, Edge, Firefox, Safari 18) use it;
// older ones place each letter by hand (measuring the text up to that letter keeps the kerning).
var CV_TRACK = -0.043;   // letter-spacing in em, matched to the examples in Chrome
var cvHasLS = (function () { try { var c = document.createElement('canvas').getContext('2d'); return 'letterSpacing' in c; } catch (e) { return false; } })();
function cvSetNewFont(ctx, size) {
  ctx.font = '700 ' + size + 'px ' + CV_FONT_NEW;
  if (cvHasLS) ctx.letterSpacing = (CV_TRACK * size).toFixed(2) + 'px';
}
function cvNewWidth(ctx, text, size) {
  cvSetNewFont(ctx, size);
  var w = ctx.measureText(text).width;
  return cvHasLS ? w : w + CV_TRACK * size * text.length;
}
// Draws text so its ink starts exactly at x (as in the examples, where every line starts 41 px from the edge).
function cvNewText(ctx, text, x, y, size) {
  cvSetNewFont(ctx, size);
  var m = ctx.measureText(text), ox = x + (m.actualBoundingBoxLeft || 0);
  if (cvHasLS) { ctx.fillText(text, ox, y); return; }
  for (var i = 0; i < text.length; i++) ctx.fillText(text[i], ox + ctx.measureText(text.slice(0, i)).width + CV_TRACK * size * i, y);
}
// "|" in Helvetica Neue hangs below the line; on the examples the divider stands on the line like a capital I.
function cvNewClean(t) { return (t || '').replace(/\s+/g, ' ').trim().replace(/\|/g, 'I'); }
function cvFitSize(ctx, text, size, maxW) {
  var s = size;
  while (s > 18 && cvNewWidth(ctx, text, s) > maxW) s -= 1;
  return s;
}
var CV_DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
var CV_MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
function cvOrdinal(n) { var v = n % 100; return n + ((v >= 11 && v <= 13) ? 'th' : ['th', 'st', 'nd', 'rd'][n % 10] || 'th'); }
// Date and Time boxes -> "Wed 9th Dec | 20:00 eat" in the Date line box (which can still be typed over).
function cvFillDate(quiet) {
  var d = cvEl('cvDate').value, t = cvEl('cvTime').value;
  if (!d) return;
  var p = d.split('-').map(Number), dt = new Date(p[0], p[1] - 1, p[2]);
  cvEl('cvDateLine').value = CV_DAYS[dt.getDay()] + ' ' + cvOrdinal(dt.getDate()) + ' ' + CV_MONTHS[dt.getMonth()] + (t ? ' | ' + t + ' eat' : '');
  if (!quiet) cvRender();
}
function cvRipTinted(color, w, h) {
  var key = color + '|' + w;
  if (cvRipTint[key]) return cvRipTint[key];
  var c = cvShrink(cvRip, w, h);
  if (color !== '#ffffff') {
    var x = c.getContext('2d'); x.globalCompositeOperation = 'source-in'; x.fillStyle = color; x.fillRect(0, 0, w, h);
  }
  return (cvRipTint[key] = c);
}
// Partner logo: trimmed to what is visible, so size and centre do not depend on empty space around it.
async function cvPartnerFile(file) {
  if (!file || !/^image\//.test(file.type)) return;
  var url = URL.createObjectURL(file), img = await cvLoadImage(url, false);
  URL.revokeObjectURL(url);
  if (!img) { cvMsg('error', 'That picture could not be opened. Try a PNG.'); return; }
  var c = document.createElement('canvas'); c.width = img.naturalWidth; c.height = img.naturalHeight;
  var x = c.getContext('2d'); x.drawImage(img, 0, 0);
  var d = x.getImageData(0, 0, c.width, c.height).data, x0 = c.width, y0 = c.height, x1 = -1, y1 = -1;
  for (var y = 0; y < c.height; y++) for (var i = 0; i < c.width; i++) {
    if (d[(y * c.width + i) * 4 + 3] > 8) { if (i < x0) x0 = i; if (i > x1) x1 = i; if (y < y0) y0 = y; if (y > y1) y1 = y; }
  }
  if (x1 < 0) { cvMsg('error', 'That logo is completely see-through.'); return; }
  var t = document.createElement('canvas'); t.width = x1 - x0 + 1; t.height = y1 - y0 + 1;
  t.getContext('2d').drawImage(c, x0, y0, t.width, t.height, 0, 0, t.width, t.height);
  cvPartner = t;
  cvPartnerUi(); cvRender();
}
function cvPartnerRemove() { cvPartner = null; cvPartnerUi(); cvRender(); }
function cvPartnerUi() {
  var on = !!cvPartner;
  cvEl('cvPartnerOpts').style.display = on ? 'block' : 'none';
  cvEl('cvPartnerAdd').textContent = on ? 'Change partner logo' : '+ Add partner logo';
  cvEl('cvPartnerDel').style.display = on ? 'inline-block' : 'none';
}
function cvRange(id, def) { var el = cvEl(id); var v = el ? parseFloat(el.value) : NaN; return isNaN(v) ? def : v; }

// Partner logo: on the Mashujaa Radio example it sits in the middle (centre 540, 667 on 1440 tall),
// 640 px wide, 360 px tall (its own shape is 1.38 : 1, so it is stretched about 1.3 times wider) at 75%.
function cvDrawPartner(ctx, W, H, S) {
  if (!cvPartner) return;
  var size = cvRange('cvPartnerSize', 100) / 100, stretch = cvRange('cvPartnerStretch', 130) / 100;
  var op = cvRange('cvPartnerOpacity', 75) / 100;
  var aspect = cvPartner.width / cvPartner.height;
  var w = 640 * S * size, h = w / (aspect * stretch);
  if (h > H * 0.7) { h = H * 0.7; w = h * aspect * stretch; }
  var cx = W / 2, cy = H > W ? 667 * S : H * 0.463;
  ctx.globalAlpha = op;
  ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(cvPartner, cx - w / 2, cy - h / 2, w, h);
  ctx.globalAlpha = 1;
}
// Logo, date line, title lines and "Stream on july.rip". Measured on the 1080 x 1440 examples:
// logo left 56, top 132, 180 wide; text starts 41 from the left; baselines 294 (date), 227 and 159 (titles)
// and 107 (Stream on july.rip) above the bottom edge.
function cvDrawNew(ctx, W, H, S, col) {
  if (cvRip) {
    var lw = Math.round(180 * S), lh = Math.round(lw * cvRip.naturalHeight / cvRip.naturalWidth);
    ctx.drawImage(cvRipTinted(col.box, lw, lh), Math.round(56 * S), Math.round(132 * S));
  }
  ctx.fillStyle = col.text; ctx.textBaseline = 'alphabetic'; ctx.textAlign = 'left';
  var x = 41 * S, maxW = W - 82 * S;
  var date = cvNewClean(cvEl('cvDateLine').value);
  var t1 = cvNewClean(cvEl('cvLine1').value), t2 = cvNewClean(cvEl('cvLine2').value);
  var titles = [t1, t2].filter(Boolean);
  var big = 56 * S, small = 36 * S;
  titles.forEach(function (t) { big = Math.min(big, cvFitSize(ctx, t, 56 * S, maxW)); });
  var rows = [{ t: 'Stream on july.rip', s: small, up: 107 }];
  if (titles.length === 2) rows.push({ t: titles[1], s: big, up: 159 }, { t: titles[0], s: big, up: 227 });
  else if (titles.length === 1) rows.push({ t: titles[0], s: big, up: 159 });
  if (date) rows.push({ t: date, s: cvFitSize(ctx, date, small, maxW), up: titles.length === 2 ? 294 : titles.length ? 226 : 159 });
  rows.forEach(function (r) { cvNewText(ctx, r.t, x, H - r.up * S, r.s); });
  if (cvHasLS) ctx.letterSpacing = '0px';
}

// Nothing added yet: no picture, no text, no partner logo. The preview then stays a plain blank canvas.
function cvIsBlank() {
  if (cvPics.length) return false;
  var ids = ['cvLine1', 'cvLine2'];
  if (cvStyle() === 'new') { if (cvPartner) return false; ids.push('cvDateLine'); }
  return ids.every(function (id) { return !cvEl(id) || !cvEl(id).value.trim(); });
}
// t = ms into the slideshow (null = still of picture cvCur).
function cvDraw(ctx, t) {
  var sz = cvSize(), W = sz[0], H = sz[1], S = W / 1080, n = cvPics.length;
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
  if (cvIsBlank()) { ctx.fillStyle = '#1a1a1a'; ctx.fillRect(0, 0, W, H); return; }
  if (cvHasLS) ctx.letterSpacing = '0px';
  var a = cvCur, b = cvCur, k = 0, up = false;
  if (t !== null && t !== undefined && n > 1) {
    var seg = CV_HOLD + CV_MOVE, i = Math.floor(t / seg) % n, lt = t - Math.floor(t / seg) * seg;
    a = i; b = (i + 1) % n; up = i === n - 1;
    if (lt > CV_HOLD) { var q = (lt - CV_HOLD) / CV_MOVE; k = q < 0.5 ? 4 * q * q * q : 1 - Math.pow(-2 * q + 2, 3) / 2; }
  }
  if (k === 0) cvDrawPic(ctx, cvPics[a], W, H, 0, 0);
  else if (up) { cvDrawPic(ctx, cvPics[a], W, H, 0, -k * H); cvDrawPic(ctx, cvPics[b], W, H, 0, (1 - k) * H); }
  else { cvDrawPic(ctx, cvPics[a], W, H, -k * W, 0); cvDrawPic(ctx, cvPics[b], W, H, (1 - k) * W, 0); }

  var isNew = cvStyle() === 'new';
  if (isNew) cvDrawPartner(ctx, W, H, S);

  var g = parseInt(cvEl('cvGrain').value, 10) || 0;
  if (g && cvGrain) {
    ctx.globalCompositeOperation = 'overlay'; ctx.globalAlpha = g / 100 * 0.6;
    var ox = cvGrainFixed ? 150 : Math.floor(Math.random() * 300), oy = cvGrainFixed ? 150 : Math.floor(Math.random() * 300);
    ctx.drawImage(cvGrain, -ox, -oy, W + 300, H + 300);
    ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 1;
  }

  var col = cvColors(k < 0.5 ? a : b);
  if (isNew) { cvDrawNew(ctx, W, H, S, col); return; }
  ctx.fillStyle = col.text; ctx.textBaseline = 'alphabetic'; ctx.textAlign = 'left';
  var l1 = cvEl('cvLine1').value.trim().toUpperCase();
  var l2 = cvEl('cvLine2').value.trim().toUpperCase();
  var size = Math.round(52 * S * cvScaleTop), x0 = Math.round(33 * S);
  if (l1) cvLine(ctx, l1, x0, Math.round(82 * S), W - 2 * x0, size);
  if (l2) cvLine(ctx, l2, x0, Math.round((l1 ? 133 : 82) * S), W - 2 * x0, size);

  // Bottom row
  var lift = H > W ? Math.round(24 * S) : 0;
  var bx = Math.round(27 * S), bw = Math.round(158 * S), bh = Math.round(108 * S), by = H - Math.round(136 * S) - lift;
  var logo = cvTintedDog(col.box, bw, bh);
  if (logo) ctx.drawImage(logo, bx, by);
  ctx.fillStyle = col.text; ctx.textAlign = 'right';
  var right = W - Math.round(40 * S), fs = Math.round(34 * S * cvScaleLive);
  ctx.font = fs + "px " + CV_FONT_LIVE;
  try { ctx.fontStretch = 'normal'; ctx.letterSpacing = '0px'; } catch (e) {}
  ctx.fillText('JULY.RIP', right, by + Math.round(93 * S));
  // Play icon: a stepped (pixel) triangle as tall as the capitals of LIVE, sitting on the same line.
  var ty = by + Math.round(48 * S);
  var cap = ctx.measureText('LIVE').actualBoundingBoxAscent || fs * 0.72;
  var rows = 9, step = cap / rows, triW = Math.round(cap * 0.62);
  var tx = right - Math.round(4 * S) - triW;
  for (var r = 0; r < rows; r++) {
    var mid = (rows - 1) / 2, w = triW * (1 - Math.abs(r - mid) / (mid + 1));
    ctx.fillRect(Math.round(tx), Math.round(ty - cap + r * step), Math.round(w), Math.ceil(step));
  }
  ctx.fillText('LIVE', tx - Math.round(6 * S), ty);
  ctx.textAlign = 'left';
}

// Style picker: shows the boxes each style uses and remembers the choice in this browser.
function cvStyleChanged() {
  try { localStorage.setItem(CV_STYLE_KEY, cvStyle()); } catch (e) {}
  cvStyleUi();
  cvRender();
}
function cvStyleUi() {
  var isNew = cvStyle() === 'new';
  document.querySelectorAll('.cv-new-only').forEach(function (el) { el.style.display = isNew ? '' : 'none'; });
  cvEl('cvLine1').placeholder = isNew ? 'e.g. Genre Infocus' : 'e.g. GENRE INFOCUS';
  cvEl('cvLine2').placeholder = isNew ? 'e.g. Bell Curve Rock w/ Okul' : 'e.g. SULTRY NOCTURNALS W/ OKUL';
  var auto = cvEl('cvText').querySelector('option[value="auto"]');
  if (auto) auto.textContent = isNew ? 'Auto (white)' : 'Auto (from the picture)';
  cvFontNote();
}
// Sets up the boxes only; the admin page draws when the Covers tab opens, covergen.html right away.
function cvInit() {
  try {
    var s = localStorage.getItem(CV_STYLE_KEY);
    if (s && cvEl('cvStyle')) cvEl('cvStyle').value = s === 'new' ? 'new' : 'classic';
  } catch (e) {}
  // Always start blank (owner, 9 Dec 2026): nothing filled in, even if the browser kept old values on reload.
  ['cvDate', 'cvTime', 'cvDateLine', 'cvLine1', 'cvLine2'].forEach(function (id) { if (cvEl(id)) cvEl(id).value = ''; });
  if (cvEl('cvPartnerOpts')) cvPartnerUi();
  cvStyleUi();
  if (window.CV_AUTORENDER) cvRender();
}

async function cvRender() {
  if (cvBusy) return;
  await cvPrepare();
  var c = cvEl('cvCanvas'), sz = cvSize();
  if (c.width !== sz[0] || c.height !== sz[1]) { c.width = sz[0]; c.height = sz[1]; }
  cvDraw(c.getContext('2d'), null);
  var n = cvPics.length;
  cvEl('cvVideoBtn').style.display = n > 1 ? 'inline-block' : 'none';
  cvEl('cvGifBtn').style.display = n > 1 ? 'inline-block' : 'none';
  if (typeof cvFillShowPick === 'function') cvFillShowPick();
  cvEl('cvHint').textContent = n > 1
    ? n + ' pictures: Save as Video makes a ' + Math.round(n * (CV_HOLD + CV_MOVE) / 100) / 10 + ' s loop. Save as Image saves the picture shown.'
    : 'One picture makes a cover image. Add two or more for a sliding video, like New This Week.';
}
function cvRenderThumbs() {
  var box = cvEl('cvThumbs');
  box.textContent = '';
  cvPics.forEach(function (p, i) {
    var t = document.createElement('div'); t.className = 'cv-thumb' + (i === cvCur ? ' on' : '');
    var im = document.createElement('img'); im.src = p.url; im.alt = ''; t.appendChild(im);
    var no = document.createElement('span'); no.textContent = i + 1; t.appendChild(no);
    var x = document.createElement('button'); x.textContent = '✕'; x.title = 'Remove';
    x.onclick = function (e) { e.stopPropagation(); URL.revokeObjectURL(p.url); cvPics.splice(i, 1); cvCur = Math.min(cvCur, Math.max(0, cvPics.length - 1)); cvRenderThumbs(); cvRender(); };
    t.appendChild(x);
    if (i > 0) {
      var l = document.createElement('button'); l.className = 'cv-left'; l.textContent = '◀'; l.title = 'Move earlier';
      l.onclick = function (e) { e.stopPropagation(); var m = cvPics.splice(i, 1)[0]; cvPics.splice(i - 1, 0, m); cvCur = i - 1; cvRenderThumbs(); cvRender(); };
      t.appendChild(l);
    }
    t.onclick = function () { cvCur = i; cvRenderThumbs(); cvRender(); };
    box.appendChild(t);
  });
}
async function cvAddFiles(files) {
  var list = Array.prototype.filter.call(files || [], function (f) { return /^image\//.test(f.type); });
  for (var i = 0; i < list.length; i++) {
    var url = URL.createObjectURL(list[i]);
    var img = await cvLoadImage(url, false);
    if (img) cvPics.push({ img: img, url: url, auto: cvAnalyse(img) });
  }
  if (list.length) cvCur = cvPics.length - 1;
  cvRenderThumbs(); cvRender();
}
function cvFileName(ext) {
  var base = (cvEl('cvLine1').value + ' ' + cvEl('cvLine2').value).trim().toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'cover';
  return 'july-' + base.slice(0, 50) + '-' + cvEl('cvSize').value + '.' + ext;
}
function cvSaveBlob(blob, name) {
  var a = cvEl('cvDownload');
  a.href = URL.createObjectURL(blob); a.download = name; a.click();
}
async function cvSaveImage() {
  if (!cvPics.length) { cvMsg('error', 'Add a picture first'); return; }
  await cvRender();
  cvEl('cvCanvas').toBlob(function (b) {
    if (!b) { cvMsg('error', 'Could not save the image'); return; }
    cvSaveBlob(b, cvFileName('png'));
    cvMsg('success', 'Image saved — check your Downloads');
  }, 'image/png');
}
async function cvSaveVideo() {
  if (cvBusy || cvPics.length < 2) return;
  var mime = '';
  ['video/mp4;codecs=avc1.640028', 'video/mp4;codecs=avc1.42E01E', 'video/mp4', 'video/webm'].some(function (m) {
    if (window.MediaRecorder && MediaRecorder.isTypeSupported(m)) { mime = m; return true; } return false;
  });
  var c = cvEl('cvCanvas');
  if (!mime || !c.captureStream) { cvMsg('error', "This browser can't record video. Open this page in Chrome."); return; }
  await cvRender();
  cvBusy = true;
  var btn = cvEl('cvVideoBtn'), st = cvEl('cvStatus');
  btn.disabled = true;
  var ctx = c.getContext('2d'), total = cvPics.length * (CV_HOLD + CV_MOVE), chunks = [];
  cvDraw(ctx, 0);
  var rec = new MediaRecorder(c.captureStream(30), { mimeType: mime, videoBitsPerSecond: 10000000 });
  rec.ondataavailable = function (e) { if (e.data && e.data.size) chunks.push(e.data); };
  rec.onstop = function () {
    cvBusy = false; btn.disabled = false; st.textContent = '';
    var mp4 = mime.indexOf('mp4') >= 0;
    cvSaveBlob(new Blob(chunks, { type: mime.split(';')[0] }), cvFileName(mp4 ? 'mp4' : 'webm'));
    cvMsg(mp4 ? 'success' : 'error', mp4 ? 'Video saved (MP4) — check your Downloads' : 'Saved as .webm, which Instagram does not take. Use an up-to-date Chrome.');
    cvRender();
  };
  rec.start();
  var start = performance.now();
  (function frame(now) {
    var el = Math.max(0, now - start);
    cvDraw(ctx, Math.min(el, total - 1));
    st.textContent = 'Recording… ' + Math.floor(el / 1000) + 's / ' + Math.round(total / 1000) + 's (keep this tab open)';
    if (el < total) requestAnimationFrame(frame); else rec.stop();
  })(start);
}

// ── GIF (the sliding cover as an animated GIF, made in the browser with gif.js from cdnjs) ──
async function cvLoadGifLib() {
  if (!window.GIF) await new Promise(function (ok, bad) {
    var sc = document.createElement('script');
    sc.src = 'https://cdnjs.cloudflare.com/ajax/libs/gif.js/0.2.0/gif.js';
    sc.onload = ok; sc.onerror = function () { bad(new Error('Could not load the GIF maker. Check the internet and try again.')); };
    document.head.appendChild(sc);
  });
  if (!cvGifWorkerUrl) {
    var r = await fetch('https://cdnjs.cloudflare.com/ajax/libs/gif.js/0.2.0/gif.worker.js');
    if (!r.ok) throw new Error('Could not load the GIF maker. Check the internet and try again.');
    cvGifWorkerUrl = URL.createObjectURL(new Blob([await r.text()], { type: 'application/javascript' }));
  }
}
// Same timing as the video: each picture holds, then slides (20 frames a second while moving).
async function cvMakeGif(st) {
  await cvLoadGifLib();
  await cvPrepare();
  var sz = cvSize(), c = document.createElement('canvas');
  c.width = sz[0]; c.height = sz[1];
  var ctx = c.getContext('2d', { willReadFrequently: true });
  var gif = new GIF({ workers: Math.min(4, navigator.hardwareConcurrency || 2), quality: 10, width: sz[0], height: sz[1], workerScript: cvGifWorkerUrl, repeat: 0 });
  var n = cvPics.length, seg = CV_HOLD + CV_MOVE, step = 50;
  cvGrainFixed = true;
  try {
    for (var i = 0; i < n; i++) {
      st.textContent = 'Making GIF… drawing picture ' + (i + 1) + ' of ' + n;
      cvDraw(ctx, i * seg);
      gif.addFrame(ctx, { copy: true, delay: CV_HOLD + step });
      for (var j = 1; j < CV_MOVE / step; j++) {
        cvDraw(ctx, i * seg + CV_HOLD + j * step);
        gif.addFrame(ctx, { copy: true, delay: step });
      }
      await new Promise(function (ok) { setTimeout(ok, 0); });
    }
  } finally { cvGrainFixed = false; }
  return new Promise(function (ok, bad) {
    gif.on('progress', function (p) { st.textContent = 'Making GIF… ' + Math.round(p * 100) + '% (keep this tab open)'; });
    gif.on('finished', function (blob) { ok(blob); });
    gif.on('abort', function () { bad(new Error('The GIF was stopped')); });
    gif.render();
  });
}
function cvButtons(on) {
  ['cvVideoBtn', 'cvGifBtn', 'cvShowBtn'].forEach(function (id) { var b = cvEl(id); if (b) b.disabled = !on; });
}
async function cvSaveGif() {
  if (cvBusy || cvPics.length < 2) return;
  await cvRender();
  var st = cvEl('cvStatus');
  cvBusy = true; cvButtons(false);
  try {
    var blob = await cvMakeGif(st);
    cvSaveBlob(blob, cvFileName('gif'));
    cvMsg('success', 'GIF saved (' + (Math.round(blob.size / 100000) / 10) + ' MB) — check your Downloads');
  } catch (e) { cvMsg('error', e.message || 'Could not make the GIF'); }
  cvBusy = false; cvButtons(true); st.textContent = '';
  cvRender();
}
document.addEventListener('dragover', function (e) { if (e.target.closest && e.target.closest('#cvDrop')) e.preventDefault(); });
document.addEventListener('drop', function (e) {
  if (!e.target.closest || !e.target.closest('#cvDrop')) return;
  e.preventDefault();
  if (e.dataTransfer) cvAddFiles(e.dataTransfer.files);
});
if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', cvInit); else cvInit();
