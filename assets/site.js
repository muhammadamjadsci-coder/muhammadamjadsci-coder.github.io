/* Calculium site script: theme menu (all pages) and the home page calculator finder. */
(function(){
  var KEY='calculium-theme', root=document.documentElement;
  function get(){ try{ return localStorage.getItem(KEY)||'auto'; }catch(e){ return 'auto'; } }
  function apply(t){
    if(t==='light'||t==='dark'||t==='sepia') root.setAttribute('data-theme',t); else root.removeAttribute('data-theme');
    try{ if(t==='auto') localStorage.removeItem(KEY); else localStorage.setItem(KEY,t); }catch(e){}
    var m=document.getElementById('theme-menu');
    if(m) m.querySelectorAll('button').forEach(function(b){ b.setAttribute('aria-checked', b.getAttribute('data-t')===t?'true':'false'); });
    var l=document.getElementById('theme-label'); if(l) l.textContent={auto:'Auto',light:'Light',dark:'Dark',sepia:'Sepia'}[t]||'Theme';
  }
  var btn=document.getElementById('theme-btn'), menu=document.getElementById('theme-menu');
  if(btn&&menu){
    apply(get());
    function close(){ menu.hidden=true; btn.setAttribute('aria-expanded','false'); }
    btn.addEventListener('click',function(e){ e.stopPropagation(); var open=menu.hidden; menu.hidden=!open; btn.setAttribute('aria-expanded',open?'true':'false'); if(open){ var c=menu.querySelector('[aria-checked=true]')||menu.querySelector('button'); c.focus(); } });
    menu.addEventListener('click',function(e){ var b=e.target.closest('button'); if(!b) return; apply(b.getAttribute('data-t')); close(); btn.focus(); });
    menu.addEventListener('keydown',function(e){
      var items=[].slice.call(menu.querySelectorAll('button')), i=items.indexOf(document.activeElement);
      if(e.key==='ArrowDown'){ e.preventDefault(); items[(i+1)%items.length].focus(); }
      else if(e.key==='ArrowUp'){ e.preventDefault(); items[(i-1+items.length)%items.length].focus(); }
      else if(e.key==='Escape'){ close(); btn.focus(); }
    });
    document.addEventListener('click',function(e){ if(!menu.hidden && !menu.contains(e.target)) close(); });
  }

  // ----- home page: search box + topic filter for the periodic table of calculators -----
  var find=document.getElementById('find'), table=document.getElementById('ptable');
  if(!find||!table) return;
  var tiles=[].slice.call(table.querySelectorAll('.tile')), blocks=[].slice.call(table.querySelectorAll('.block'));
  var legend=document.getElementById('legend'), count=document.getElementById('count'), nores=document.getElementById('nores');
  var topic='all';
  function norm(s){ return (s||'').toLowerCase().normalize('NFKD').replace(/[̀-ͯ]/g,''); }
  function update(){
    var q=norm(find.value).trim().split(/\s+/).filter(Boolean), n=0;
    tiles.forEach(function(t){
      var hay=norm(t.getAttribute('data-k')+' '+t.textContent);
      var ok=(topic==='all'||t.getAttribute('data-topic')===topic) && q.every(function(w){ return hay.indexOf(w)>=0; });
      t.hidden=!ok; if(ok) n++;
    });
    blocks.forEach(function(b){ b.hidden=!b.querySelector('.tile:not([hidden])'); });
    count.textContent = (q.length||topic!=='all') ? ('Showing '+n+' of '+tiles.length+' calculators') : '';
    nores.classList.toggle('on', n===0);
  }
  find.addEventListener('input',update);
  find.addEventListener('keydown',function(e){
    if(e.key==='Enter'){ var first=tiles.filter(function(t){ return !t.hidden; })[0]; if(first&&find.value.trim()){ e.preventDefault(); location.href=first.getAttribute('href'); } }
  });
  if(legend) legend.addEventListener('click',function(e){
    var b=e.target.closest('button'); if(!b) return;
    topic=b.getAttribute('data-topic');
    legend.querySelectorAll('button').forEach(function(x){ x.setAttribute('aria-pressed', x===b?'true':'false'); });
    update();
  });
  document.querySelectorAll('[data-q]').forEach(function(a){ a.addEventListener('click',function(e){ e.preventDefault(); find.value=a.getAttribute('data-q'); update(); table.scrollIntoView({behavior:'smooth',block:'start'}); }); });
})();
