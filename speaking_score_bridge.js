(function(){
  'use strict';
  var CLOUD_API = "https://script.google.com/macros/s/AKfycbwLVzSeyQWLAQJ_o1FXi46_dYnBbquDl9zhaWIAg0F8f9oeHnxcxFi9kbPXUmERy7K6/exec";
  var COOLDOWN_MS = 2500;
  var MAX_DELTA = 60;
  var TS_KEY = 'tath365_last_pts_ts';

  function getDoneKey(){
    var d = new Date();
    var u = (localStorage.getItem('tath365_cur_user') || 'guest').trim() || 'guest';
    return 'tath365_done_' + d.getFullYear() + '_' + (d.getMonth() + 1) + '_' + d.getDate() + '_' + u;
  }
  function loadDoneMap(){
    try{
      var raw = JSON.parse(localStorage.getItem(getDoneKey()) || '{}');
      return (raw && typeof raw === 'object' && !Array.isArray(raw)) ? raw : {};
    }catch(e){ return {}; }
  }
  function saveDoneMap(map){
    try{ localStorage.setItem(getDoneKey(), JSON.stringify(map)); }catch(e){}
  }
  function getDevId(){
    var d = localStorage.getItem('tath365_devid');
    if(!d){ d = 'DEV-' + Math.random().toString(36).slice(2,10) + '-' + Date.now().toString(36); try{ localStorage.setItem('tath365_devid', d); }catch(e){} }
    return d;
  }
  function sendCloudDelta(delta){
    if(!isFinite(delta) || delta <= 0 || delta > MAX_DELTA) return;
    try{
      var list = JSON.parse(localStorage.getItem('tath365_profiles') || '[]');
      var curUser = localStorage.getItem('tath365_cur_user') || '';
      var u = Array.isArray(list) ? (list.find(function(x){ return x.name === curUser; }) || list[0]) : null;
      if(!u || !u.name) return;
      var cb = '_tathSpCb_' + Date.now() + '_' + Math.floor(Math.random()*9999);
      var s = document.createElement('script');
      window[cb] = function(data){
        delete window[cb];
        if(s.parentNode) s.parentNode.removeChild(s);
        if(data && data.ok && typeof data.score === 'number'){
          u.score = data.score;
          try{
            localStorage.setItem('tath365_profiles', JSON.stringify(list));
            localStorage.setItem('tath365_score', String(data.score));
          }catch(e){}
        }
      };
      s.onerror = function(){ delete window[cb]; if(s.parentNode) s.parentNode.removeChild(s); };
      var qs = 'action=add&name=' + encodeURIComponent(u.name) + '&grade=' + encodeURIComponent(u.grade || '3') + '&devId=' + encodeURIComponent(getDevId()) + '&pts=' + encodeURIComponent(delta) + '&callback=' + cb;
      s.src = CLOUD_API + '?' + qs;
      document.body.appendChild(s);
    }catch(e){}
  }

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

  // 2. Ham cong diem Dua Top an toan (khong gioi han diem/ngay, chong lap cau + da tab 2.5s + delta-only)
  // Tra ve: >0 (diem cong), -1 (da nhan diem tu/cau nay hom nay), 0 (khong hop le / dang cooldown)
  window.awardSpeakingPoints = function(score10, itemId){
    var s = parseFloat(score10) || 0;
    if(s < 6.0) return 0;
    var bonus = s >= 8.0 ? 5 : 2;
    if(bonus <= 0 || bonus > MAX_DELTA) return 0;

    // Ke ho 1: Chong cay lap 1 tu/cau luyen noi nhieu lan trong cung ngay
    var cleanId = itemId ? String(itemId).trim() : '';
    if(cleanId){
      var doneMap = loadDoneMap();
      if(doneMap[cleanId]) return -1;
    }

    // Ke ho 2: Chong mo nhieu tab (cooldown 2.5 giay qua localStorage)
    var now = Date.now();
    var lastTs = 0;
    try{ lastTs = parseInt(localStorage.getItem(TS_KEY) || '0', 10) || 0; }catch(e){}
    if(lastTs > 0 && (now - lastTs) < COOLDOWN_MS) return 0;
    try{ localStorage.setItem(TS_KEY, String(now)); }catch(e){}

    if(cleanId){
      var map2 = loadDoneMap();
      map2[cleanId] = 1;
      saveDoneMap(map2);
    }

    try{
      var curTot = parseInt(localStorage.getItem('tath365_score') || '0', 10) + bonus;
      localStorage.setItem('tath365_score', String(curTot));
      var curUser = localStorage.getItem('tath365_cur_user') || '';
      var arr = JSON.parse(localStorage.getItem('tath365_profiles') || '[]');
      if(Array.isArray(arr) && arr.length){
        var u = arr.find(function(x){ return x.name === curUser; }) || arr[0];
        if(u){ u.score = (u.score || 0) + bonus; localStorage.setItem('tath365_profiles', JSON.stringify(arr)); }
      }
      sendCloudDelta(bonus);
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
    var curItem = (typeof curObj === 'function' && curObj()) ? (curObj().en || curObj().q || curObj().hint || '') : '';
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
      var gr = (typeof window.g !== 'undefined') ? String(window.g) : '3';
      var md = (typeof window.m !== 'undefined') ? String(window.m) : 'w';
      var itemKey = 'spk_g' + gr + '_' + md + '_' + String(curItem).toLowerCase().replace(/[^a-z0-9]+/g, '_').slice(0, 60);
      var pts = window.awardSpeakingPoints(val, itemKey);
      if(pts === -1){
        badge.style.background = '#e0f2fe'; badge.style.color = '#0369a1'; badge.style.border = '1.5px solid #38bdf8';
        badge.textContent = '💡 Bé đã nhận điểm câu/từ này hôm nay rồi, hãy chuyển sang câu mới để tích thêm điểm nhé!';
      }else if(pts > 0){
        if(window.KidsV4){ window.KidsV4.onCorrect({ type: 'speak', pts: pts, msg: '🎙️ Phát âm chuẩn quá bé ơi! +' + pts + ' điểm Đua Top!' }); }
        badge.style.background = '#dcfce7'; badge.style.color = '#166534'; badge.style.border = '1.5px solid #22c55e';
        badge.textContent = '🌟 Tuyệt vời! Bé được cộng +' + pts + ' điểm Đua Top vào hồ sơ!';
      }else{
        badge.style.background = '#fef3c7'; badge.style.color = '#92400e'; badge.style.border = '1.5px solid #f59e0b';
        badge.textContent = '⏱️ Bé đợi 2.5 giây rồi luyện tiếp câu mới để được cộng điểm nhé!';
      }
    }
  }, 800);
})();
