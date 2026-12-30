(function(){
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
  window.awardSpeakingPoints = function(score10){
    var s = parseFloat(score10) || 0;
    if(s < 6.0) return 0;
    var bonus = s >= 8.0 ? 5 : 2;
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
    window.addEventListener('load', function(){
    var lastAwarded = '';
    var obs = new MutationObserver(function(){
      var scoreEl = Array.from(document.querySelectorAll('div,p,span')).find(function(el){
        return el.children.length === 0 && /Điểm của bé:\s*\d+(?:\.\d+)?\s*\/\s*10/.test(el.textContent || '');
      });
      if(!scoreEl) return;
      var m = (scoreEl.textContent || '').match(/Điểm của bé:\s*(\d+(?:\.\d+)?)\s*\/\s*10/);
      if(!m) return;
      var val = parseFloat(m[1]);
      var badge = document.getElementById('sp-bonus-toast');
      if(!badge){
        badge = document.createElement('div');
        badge.id = 'sp-bonus-toast';
        badge.style.cssText = 'margin:8px auto;padding:8px 12px;border-radius:10px;font-weight:bold;font-size:13px;max-width:420px;text-align:center;';
        if(scoreEl.parentElement) scoreEl.parentElement.appendChild(badge);
      }
      if(val < 6.0){
        badge.style.background = '#fef3c7';
        badge.style.color = '#92400e';
        badge.style.border = '1.5px solid #f59e0b';
        badge.textContent = '💪 Bé bấm Nghe mẫu rồi nói lại cho chuẩn hơn nhé! (Đạt ≥ 6.0 sẽ được cộng điểm Đua Top)';
        return;
      }
      var curItem = (typeof curObj === 'function' && curObj()) ? (curObj().en || curObj().q) : '';
      var sig = curItem + '|' + val.toFixed(1);
      if(sig !== lastAwarded){
        lastAwarded = sig;
        var pts = window.awardSpeakingPoints(val);
        badge.style.background = '#dcfce7';
        badge.style.color = '#166534';
        badge.style.border = '1.5px solid #22c55e';
        badge.textContent = '🌟 Tuyệt vời! Bé được cộng +' + pts + ' điểm Đua Top vào hồ sơ!';
      }
    });
    obs.observe(document.body, {childList: true, subtree: true, characterData: true});
  });
})();