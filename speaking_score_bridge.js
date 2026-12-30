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
    var target = document.body;
    var lastAwarded = '';
    var obs = new MutationObserver(function(){
      var txt = document.body.innerText || '';
      var m = txt.match(/Điểm của bé:\s*([0-9.]+)\s*\/\s*10/);
      if(m && parseFloat(m[1]) >= 6.0){
        var curItem = (typeof curObj === 'function' && curObj()) ? (curObj().en || curObj().q) : '';
        var sig = curItem + '|' + m[1];
        if(sig !== lastAwarded){
          lastAwarded = sig;
          var pts = window.awardSpeakingPoints(m[1]);
          var badge = document.getElementById('sp-bonus-toast');
          if(!badge){
            badge = document.createElement('div');
            badge.id = 'sp-bonus-toast';
            badge.style.cssText = 'margin:8px auto;padding:8px 14px;background:#dcfce7;color:#166534;border:1.5px solid #22c55e;border-radius:10px;font-weight:bold;max-width:420px;text-align:center;';
            var scoreEl = Array.from(document.querySelectorAll('div,p,span')).find(function(el){ return el.children.length === 0 && el.textContent.indexOf('Điểm của bé:') !== -1; });
            if(scoreEl && scoreEl.parentElement) scoreEl.parentElement.appendChild(badge);
          }
          if(badge) badge.textContent = '🌟 Tuyệt vời! Bé được cộng +' + pts + ' điểm Đua Top vào hồ sơ!';
        }
      }
    });
    obs.observe(target, {childList: true, subtree: true, characterData: true});
  });
})();