(function(){
  // 1. Gop kho tu don, cau giao tiep & hoi dap tu data_speaking_th_extra.js (chay 1 lan duy nhat)
  if(window.SP_TH_EXTRA && typeof SP_TH_DB !== 'undefined'){
    ['1','2','3','4','5'].forEach(function(gr){
      if(!SP_TH_DB[gr] || !window.SP_TH_EXTRA[gr]) return;
      ['words','sentences','roleplay'].forEach(function(m){
        var dst = SP_TH_DB[gr][m] || [];
        var src = window.SP_TH_EXTRA[gr][m] || [];
        var key = (m === 'roleplay') ? 'q' : 'en';
        var seen = {};
        dst.forEach(function(it){ if(it && it[key]) seen[it[key].toLowerCase().trim()] = true; });
        src.forEach(function(it){
          var k = it[key].toLowerCase().trim();
          if(!seen[k]){ dst.push(it); seen[k] = true; }
        });
      });
    });
    if(typeof render === 'function') render();
  }

  // 2. Ham cong diem Dua Top an toan (chi cong khi diem >= 6.0)
  window.awardSpeakingPoints = function(score10){
    var s = parseFloat(score10) || 0;
    if(s < 6.0) return 0;
    var bonus = s >= 8.0 ? 5 : 2;
    var now = Date.now(); if(window._spLastTs && now - window._spLastTs < 2500) return 0; window._spLastTs = now;
    try{
      var curTot = parseInt(localStorage.getItem('tath365_score') || '0', 10) + bonus;
      localStorage.setItem('tath365_score', String(curTot));
      var curUser = localStorage.getItem('tath365_cur_user') || '';
      for(var i = 0; i < localStorage.length; i++){
        var k = localStorage.key(i);
        if(k && k.indexOf('tath365_') === 0 && k.indexOf('profile') !== -1){
          var arr = JSON.parse(localStorage.getItem(k) || '[]');
          if(Array.isArray(arr)){
            var u = arr.find(function(x){ return x.name === curUser; }) || arr[0];
            if(u){ u.score = (u.score || 0) + bonus; localStorage.setItem(k, JSON.stringify(arr)); }
          }
        }
      }
    }catch(e){}
    return bonus;
  };

  // 3. Kiem tra ket qua cham diem nhe nhang (KHONG dung MutationObserver gay treo trinh duyet)
  var lastAwarded = '';
  setInterval(function(){
    var resBox = document.getElementById('res-box') || document.getElementById('result');
    var txt = resBox ? (resBox.textContent || '') : '';
    var m = txt.match(/Điểm của bé:\s*(\d+(?:\.\d+)?)\s*\/\s*10/);
    if(!m) return;
    var val = parseFloat(m[1]);
    var curItem = (typeof curObj === 'function' && curObj()) ? (curObj().en || curObj().q) : '';
    var sig = curItem + '|' + val.toFixed(1);
    if(sig === lastAwarded) return;
    lastAwarded = sig;

    var badge = document.getElementById('sp-bonus-toast');
    if(!badge && resBox){
      badge = document.createElement('div');
      badge.id = 'sp-bonus-toast';
      badge.style.cssText = 'margin:8px auto;padding:8px 12px;border-radius:10px;font-weight:bold;font-size:13px;text-align:center;';
      resBox.appendChild(badge);
    }
    if(!badge) return;
    if(val < 6.0){
      badge.style.background = '#fef3c7'; badge.style.color = '#92400e'; badge.style.border = '1.5px solid #f59e0b';
      badge.textContent = '💪 Bé bấm Nghe mẫu rồi nói lại cho chuẩn nhé! (Đạt ≥ 6.0 sẽ được cộng điểm Đua Top)';
    }else{
      var pts = window.awardSpeakingPoints(val);
      if(window.KidsV4 && pts > 0){ window.KidsV4.onCorrect({ type: 'speak', pts: pts, msg: '🎙️ Phát âm chuẩn quá bé ơi! +' + pts + ' điểm Đua Top!' }); }
      badge.style.background = '#dcfce7'; badge.style.color = '#166534'; badge.style.border = '1.5px solid #22c55e';
      badge.textContent = '🌟 Tuyệt vời! Bé được cộng +' + pts + ' điểm Đua Top vào hồ sơ!';
    }
  }, 800);
})();