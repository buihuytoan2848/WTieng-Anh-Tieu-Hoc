(function() {
  function pickVal(selList, fallback) {
    for (var i = 0; i < selList.length; i++) {
      var el = document.querySelector(selList[i]);
      if (el && el.value && el.value.trim()) return el.value.trim();
    }
    return fallback;
  }
  function shuffleArr(arr) {
    var a = arr.slice();
    for (var i = a.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var t = a[i]; a[i] = a[j]; a[j] = t;
    }
    return a;
  }
  function buildPrimaryExam(book, grade, term) {
    var qs = [];
    var pool = (typeof DB !== 'undefined' && DB[book] && DB[book][grade]) ? DB[book][grade].slice() : [];
    if (term === 'hk1') pool = pool.slice(0, Math.ceil(pool.length / 2));
    else if (term === 'hk2') pool = pool.slice(Math.floor(pool.length / 2));

    var shuf = shuffleArr(pool);
    for (var i = 0; i < Math.min(10, shuf.length); i++) {
      var row = shuf[i];
      var w = row[1], vi = row[2], ex = row[4] || '';
      var dist = shuffleArr(pool.filter(function(r) { return r[1] !== w; })).slice(0, 3).map(function(r) { return r[2]; });
      while (dist.length < 3) dist.push('từ khác');
      var opts = shuffleArr([vi].concat(dist));
      qs.push({
        q: 'Chọn nghĩa tiếng Việt đúng của từ "<b>' + w + '</b>" (' + row[0] + '):',
        opts: opts.map(function(o, idx) { return String.fromCharCode(65 + idx) + '. ' + o; }),
        ans: String.fromCharCode(65 + opts.indexOf(vi)),
        exp: '"' + w + '" nghĩa là "' + vi + '".' + (ex ? (' Ví dụ: ' + ex) : '')
      });
    }
    for (var j = 0; j < Math.min(10, shuf.length); j++) {
      var r2 = shuf[j];
      var w2 = r2[1], vi2 = r2[2];
      var distW = shuffleArr(pool.filter(function(r) { return r[1] !== w2; })).slice(0, 3).map(function(r) { return r[1]; });
      while (distW.length < 3) distW.push('apple');
      var optsW = shuffleArr([w2].concat(distW));
      qs.push({
        q: 'Từ tiếng Anh nào có nghĩa là "<b>' + vi2 + '</b>"?',
        opts: optsW.map(function(o, idx) { return String.fromCharCode(65 + idx) + '. ' + o; }),
        ans: String.fromCharCode(65 + optsW.indexOf(w2)),
        exp: '"' + vi2 + '" trong tiếng Anh là "' + w2 + '".'
      });
    }
    return qs.slice(0, 20);
  }

  window.exportPrimaryWordDoc = function(withKey) {
    var cls = pickVal(['#t-cls', '#teacher-class', 'input[placeholder*="3A"]'], '3A');
    var book = pickVal(['#t-book', '#teacher-book'], 'Global Success');
    var grade = pickVal(['#t-grade', '#teacher-grade'], '3');
    var term = pickVal(['#t-term', '#teacher-term'], 'all');
    var mode = pickVal(['#t-mode', '#teacher-mode'], 'std');
    var num = pickVal(['#t-num', '#teacher-num', 'input[type="number"]'], '1');

    var termTxt = (term === 'hk1') ? 'HỌC KỲ I' : (term === 'hk2' ? 'HỌC KỲ II' : 'CẢ NĂM HỌC');
    var modeTxt = (mode === 'adv') ? 'ĐỀ NÂNG CAO (IOE)' : 'ĐỀ CHUẨN KIẾN THỨC';
    var qs = buildPrimaryExam(book, grade, term);

    var qHtml = qs.map(function(item, idx) {
      var tds = item.opts.map(function(o) { return '<td style="width:25%;padding:3px 6px;">' + o + '</td>'; }).join('');
      return '<p style="margin:8px 0 3px 0;"><b>Câu ' + (idx + 1) + ':</b> ' + item.q + '</p><table style="width:100%;border-collapse:collapse;"><tr>' + tds + '</tr></table>';
    }).join('');

    var keyHtml = '';
    if (withKey) {
      var cells = qs.map(function(it, idx) { return '<td style="border:1px solid #000;padding:4px 6px;text-align:center;"><b>' + (idx + 1) + '.' + it.ans + '</b></td>'; }).join('');
      var exps = qs.map(function(it, idx) { return '<p style="margin:3px 0;font-size:12pt;"><b>Câu ' + (idx + 1) + ' (' + it.ans + '):</b> ' + it.exp + '</p>'; }).join('');
      keyHtml = '<br clear="all" style="page-break-before:always;"/><h3 style="text-align:center;">ĐÁP ÁN &amp; HƯỚNG DẪN CHẤM CHI TIẾT (ĐỀ SỐ ' + num + ')</h3><table style="width:100%;border-collapse:collapse;margin:10px 0;"><tr>' + cells + '</tr></table>' + exps;
    }

    var doc = '<html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:w="urn:schemas-microsoft-com:office:word"><head><meta charset="utf-8"><style>@page{size:A4;margin:1.8cm;}body{font-family:"Times New Roman",serif;font-size:13pt;line-height:1.45;}</style></head><body>' +
      '<table style="width:100%;margin-bottom:10px;"><tr><td style="width:45%;text-align:center;"><b>TRƯỜNG TIỂU HỌC ........................</b><br/><b>TỔ TIẾNG ANH</b></td><td style="width:55%;text-align:center;"><b>BÀI KIỂM TRA TIẾNG ANH LỚP ' + grade + '</b><br/><b>' + termTxt + ' — ' + modeTxt + ' (ĐỀ ' + num + ')</b><br/><i>Sách: ' + book + ' • Thời gian: 35 phút</i></td></tr></table>' +
      '<table style="width:100%;border:1px solid #000;border-collapse:collapse;margin-bottom:12px;"><tr><td style="border:1px solid #000;padding:6px;width:55%;">Họ và tên: ........................................................</td><td style="border:1px solid #000;padding:6px;width:20%;">Lớp: <b>' + cls + '</b></td><td style="border:1px solid #000;padding:6px;width:25%;">Điểm: ...............</td></tr></table>' +
      qHtml + '<p style="text-align:center;margin-top:14px;"><b>--- HẾT ---</b></p>' + keyHtml + '</body></html>';

    var blob = new Blob(['\ufeff', doc], { type: 'application/msword;charset=utf-8' });
    var url = URL.createObjectURL(blob);
    var a = document.createElement('a');
    a.href = url; a.download = 'De_Tieng_Anh_Lop' + grade + '_' + cls + '_De' + num + (withKey ? '_Co_Dap_An.doc' : '_Hoc_Sinh.doc');
    document.body.appendChild(a); a.click();
    setTimeout(function() { document.body.removeChild(a); URL.revokeObjectURL(url); }, 300);
  };

  function mountWordBtns() {
    if (document.getElementById('th365-word-bar')) return;
    var btns = Array.prototype.slice.call(document.querySelectorAll('button'));
    var copyBtn = btns.find(function(b) { return b.innerText && b.innerText.indexOf('Copy Link Zalo') !== -1; });
    if (!copyBtn || !copyBtn.parentElement) return;
    var bar = document.createElement('div');
    bar.id = 'th365-word-bar';
    bar.style.cssText = 'margin-top:10px;padding-top:10px;border-top:1px dashed #cbd5e1;display:flex;flex-wrap:wrap;gap:8px;justify-content:center;';
    bar.innerHTML = '<button type="button" id="btn-th-doc-std" onclick="exportPrimaryWordDoc(false)" style="background:#2563eb;color:#fff;border:none;padding:9px 14px;border-radius:10px;font-weight:700;font-size:13px;cursor:pointer;">📄 Tải File Word Đề Thi (.doc)</button>' +
                    '<button type="button" id="btn-th-doc-key" onclick="exportPrimaryWordDoc(true)" style="background:#7e22ce;color:#fff;border:none;padding:9px 14px;border-radius:10px;font-weight:700;font-size:13px;cursor:pointer;">📑 Tải Word Đề + Đáp Án (.doc)</button>';
    copyBtn.parentElement.parentElement.insertBefore(bar, copyBtn.parentElement.nextSibling);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', mountWordBtns);
  else mountWordBtns();
  setTimeout(mountWordBtns, 600);
})();
