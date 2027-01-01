(function(){
  var MAP = [
    ['body', '👀'], ['hobby', '🎨'], ['hobbies', '🎨'], ['room', '🏫'], ['school thing', '🎒'],
    ['colour', '🌈'], ['color', '🌈'], ['sport', '⚽'], ['activit', '🏃'], ['family', '👨‍👩‍👧'],
    ['job', '👨‍⚕️'], ['house', '🏠'], ['furniture', '🛋️'], ['animal', '🦁'], ['food', '🍔'],
    ['drink', '🧃'], ['nature', '🌳'], ['home', '🏡'], ['weather', '🌤️'], ['season', '🍂'],
    ['routine', '⏰'], ['time', '⌚'], ['subject', '📚'], ['country', '🌍'], ['national', '🚩'],
    ['health', '🏥'], ['transport', '🚌'], ['holiday', '✈️'], ['festival', '🎉'], ['cloth', '👕'],
    ['number', '🔢'], ['toy', '🧸'], ['pet', '🐶'], ['place', '🗺️'], ['feeling', '😊'], ['personal', '🌟']
  ];
  function pickIcon(label){
    var low = label.toLowerCase();
    for(var i=0; i<MAP.length; i++){ if(low.indexOf(MAP[i][0]) !== -1) return MAP[i][1]; }
    return '📘';
  }
  function enhanceVocabUI(){
    document.querySelectorAll('.topic-bar .t-btn').forEach(function(btn){
      var txt = btn.textContent.trim();
      if(txt.indexOf('📌') !== -1 || txt.indexOf('🚀') !== -1){
        var clean = txt.replace('📌', '').replace('🚀', '').trim();
        btn.textContent = pickIcon(clean) + ' ' + clean;
      }
    });
    if(window.innerWidth <= 1024){
      document.querySelectorAll('#g-bar .btn').forEach(function(btn){
        var m = btn.textContent.match(/Lớp\s*[1-5]/);
        if(m && btn.textContent.trim() !== m[0]) btn.textContent = m[0];
      });
      var autoBtn = Array.from(document.querySelectorAll('button')).find(function(b){ return b.textContent.indexOf('Đọc tự động') !== -1; });
      if(autoBtn && autoBtn.parentElement && !autoBtn.parentElement.classList.contains('vocab-action-row')){
        var sib = autoBtn.nextElementSibling;
        if(sib && (sib.tagName === 'A' || sib.tagName === 'BUTTON')){
          var row = document.createElement('div');
          row.className = 'vocab-action-row';
          autoBtn.parentElement.insertBefore(row, autoBtn);
          row.appendChild(autoBtn);
          row.appendChild(sib);
        }
      }
    }
  }
  window.addEventListener('load', function(){
    enhanceVocabUI();
    var tb = document.querySelector('.topic-bar');
    if(tb){ new MutationObserver(enhanceVocabUI).observe(tb, {childList: true}); }
  });
})();