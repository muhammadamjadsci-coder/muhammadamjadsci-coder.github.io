/* Calculium shared engine: atomic masses, formula parser, number formatting, regression, SVG plots. */
var C = (function(){
'use strict';
// IUPAC conventional standard atomic weights (g/mol). Radioactive elements: mass number of the longest-lived isotope.
var AR = {H:1.008,He:4.0026,Li:6.94,Be:9.0122,B:10.81,C:12.011,N:14.007,O:15.999,F:18.998,Ne:20.180,
Na:22.990,Mg:24.305,Al:26.982,Si:28.085,P:30.974,S:32.06,Cl:35.45,Ar:39.95,K:39.098,Ca:40.078,
Sc:44.956,Ti:47.867,V:50.942,Cr:51.996,Mn:54.938,Fe:55.845,Co:58.933,Ni:58.693,Cu:63.546,Zn:65.38,
Ga:69.723,Ge:72.630,As:74.922,Se:78.971,Br:79.904,Kr:83.798,Rb:85.468,Sr:87.62,Y:88.906,Zr:91.224,
Nb:92.906,Mo:95.95,Tc:98,Ru:101.07,Rh:102.91,Pd:106.42,Ag:107.87,Cd:112.41,In:114.82,Sn:118.71,
Sb:121.76,Te:127.60,I:126.90,Xe:131.29,Cs:132.91,Ba:137.33,La:138.91,Ce:140.12,Pr:140.91,Nd:144.24,
Pm:145,Sm:150.36,Eu:151.96,Gd:157.25,Tb:158.93,Dy:162.50,Ho:164.93,Er:167.26,Tm:168.93,Yb:173.05,
Lu:174.97,Hf:178.49,Ta:180.95,W:183.84,Re:186.21,Os:190.23,Ir:192.22,Pt:195.08,Au:196.97,Hg:200.59,
Tl:204.38,Pb:207.2,Bi:208.98,Po:209,At:210,Rn:222,Fr:223,Ra:226,Ac:227,Th:232.04,Pa:231.04,U:238.03,
Np:237,Pu:244,Am:243,Cm:247,Bk:247,Cf:251,Es:252,Fm:257,Md:258,No:259,Lr:262,Rf:267,Db:268,Sg:269,
Bh:270,Hs:269,Mt:278,Ds:281,Rg:282,Cn:285,Nh:286,Fl:289,Mc:290,Lv:293,Ts:294,Og:294,D:2.014};

function ar(el, exam){ var v = AR[el]; return exam ? Math.round(v*10)/10 : v; }

// Parse formulas like CuSO4·5H2O, Ca(OH)2, [Fe(CN)6]3-, Al2(SO4)3. Returns {counts, order}.
function parseFormula(raw){
  var s = String(raw||'').trim().replace(/\s+/g,'').replace(/[₀-₉]/g,function(d){return String(d.charCodeAt(0)-0x2080);});
  s = s.replace(/\^?\d*[+\-]$/,'');            // drop a trailing charge like 2- or ^3+
  if(!s) throw new Error('Type a formula first, for example H2O.');
  // "0.5" style decimals (Mn0.5Zn0.5Fe2O4) stay numbers; other dots mean hydrate water (CuSO4.5H2O)
  s = s.replace(/(^|[^\d])0\.(\d)/g, '$10\u0001$2');
  var parts = s.split(/[·•.*]/), counts = {}, order = [];
  parts.forEach(function(p){
    p = p.replace(/\u0001/g,'.');
    if(!p) return;
    var m = p.match(/^(\d+(?:\.\d+)?)(.*)$/), mult = 1;
    if(m && /[A-Z(\[]/.test(m[2].charAt(0))){ mult = parseFloat(m[1]); p = m[2]; }
    var c = parseGroup(p);
    Object.keys(c.counts).forEach(function(el){
      if(!(el in counts)){ counts[el]=0; }
      counts[el] += c.counts[el]*mult;
    });
    c.order.forEach(function(el){ if(order.indexOf(el)<0) order.push(el); });
  });
  if(!order.length) throw new Error('No elements found. Start each element with a capital letter, like NaCl.');
  return {counts:counts, order:order};
}
function parseGroup(s){
  var i=0, stack=[{counts:{},order:[]}];
  function add(tgt, el, n){ if(!(el in tgt.counts)){tgt.counts[el]=0; tgt.order.push(el);} tgt.counts[el]+=n; }
  function readNum(){ var m = s.slice(i).match(/^\d+(?:\.\d+)?/); if(m){ i+=m[0].length; return parseFloat(m[0]); } return 1; }
  while(i<s.length){
    var ch = s.charAt(i);
    if(ch==='('||ch==='['||ch==='{'){ stack.push({counts:{},order:[]}); i++; }
    else if(ch===')'||ch===']'||ch==='}'){
      if(stack.length<2) throw new Error('A closing bracket has no opening bracket.');
      i++; var n = readNum(), g = stack.pop(), top = stack[stack.length-1];
      g.order.forEach(function(el){ add(top, el, g.counts[el]*n); });
    }
    else if(/[A-Z]/.test(ch)){
      var el = ch; i++;
      if(/[a-z]/.test(s.charAt(i))){
        var two = el + s.charAt(i);
        if(AR[two]!==undefined){ el = two; i++; }
        else throw new Error('"'+two+'" is not an element symbol. Check the spelling and capitals.');
      }
      if(AR[el]===undefined) throw new Error('"'+el+'" is not an element symbol. Check capitals: Co is cobalt, CO is carbon + oxygen.');
      add(stack[stack.length-1], el, readNum());
    }
    else if(/[a-z]/.test(ch)) throw new Error('Element symbols start with a capital letter. Did you mean "'+ch.toUpperCase()+s.slice(i+1,i+2)+'"?');
    else throw new Error('I could not read "'+ch+'" in the formula.');
  }
  if(stack.length!==1) throw new Error('A bracket is not closed.');
  return stack[0];
}
function molarMass(formula, exam){
  var p = parseFormula(formula), M = 0, rows = [];
  p.order.forEach(function(el){ var a = ar(el,exam), sub = a*p.counts[el]; M += sub; rows.push({el:el, n:p.counts[el], ar:a, sub:sub}); });
  rows.forEach(function(r){ r.pct = r.sub/M*100; });
  return {M:M, rows:rows, counts:p.counts, order:p.order};
}
function pretty(f){ // H2O -> H₂O for display
  var s = esc(String(f).trim()).replace(/(^|[^\d])0\.(\d)/g,'$10\u0001$2').replace(/[.*]/g,'·').replace(/\u0001/g,'.');
  return s.replace(/([A-Za-z\)\]])(\d+(?:\.\d+)?)/g,function(_,a,d){return a+'<sub>'+d+'</sub>';});
}

// ---------- numbers ----------
var SUP = {'-':'⁻','0':'⁰','1':'¹','2':'²','3':'³','4':'⁴','5':'⁵','6':'⁶','7':'⁷','8':'⁸','9':'⁹'};
function fmt(x, sig){
  sig = sig || 3;
  if(x===null || x===undefined || !isFinite(x)) return '—';
  if(x===0) return '0';
  var a = Math.abs(x);
  if(a>=1e6 || a<1e-3){
    var e = x.toExponential(sig-1).split('e'), mant = e[0], ex = parseInt(e[1],10);
    return mant + ' × 10' + String(ex).split('').map(function(c){return SUP[c];}).join('');
  }
  // keep significant zeros (0.250, not 0.25); whole numbers get thousands commas
  if(a >= Math.pow(10, sig)) return Number(x.toPrecision(sig)).toLocaleString('en-US',{maximumFractionDigits:0});
  return x.toPrecision(sig);
}
function trim(x){ return isFinite(x) ? String(Number(Number(x).toPrecision(6))) : '—'; }
function fixed(x, d){ return isFinite(x) ? Number(x).toFixed(d) : '—'; }
function num(id){
  var el = document.getElementById(id); if(!el) return NaN;
  var v = String(el.value).trim().replace(/,/g,'').replace(/×\s*10\^?/,'e').replace(/x10\^?/i,'e');
  if(v==='') return NaN;
  var n = Number(v); return isFinite(n) ? n : NaN;
}
function blank(id){ var el=document.getElementById(id); return !el || String(el.value).trim()===''; }
function val(id){ var el=document.getElementById(id); return el ? el.value : ''; }
function esc(s){ return String(s).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];}); }
function $(id){ return document.getElementById(id); }

// ---------- statistics ----------
function linreg(x, y, throughOrigin){
  var n = x.length, sx=0, sy=0, sxx=0, sxy=0, i;
  for(i=0;i<n;i++){ sx+=x[i]; sy+=y[i]; sxx+=x[i]*x[i]; sxy+=x[i]*y[i]; }
  var m, b;
  if(throughOrigin){ m = sxy/sxx; b = 0; }
  else { m = (n*sxy - sx*sy)/(n*sxx - sx*sx); b = (sy - m*sx)/n; }
  var my = sy/n, ssr=0, sst=0;
  for(i=0;i<n;i++){ var f = m*x[i]+b; ssr += (y[i]-f)*(y[i]-f); sst += (y[i]-my)*(y[i]-my); }
  return {m:m, b:b, r2: sst>0 ? 1-ssr/sst : 1, n:n};
}
// Read two numeric columns pasted from Excel/Origin/CSV. Skips header lines.
function columns(text){
  var x=[], y=[];
  String(text||'').split(/\r?\n/).forEach(function(line){
    var p = line.trim().split(/[\s,;\t]+/).filter(Boolean);
    if(p.length<2) return;
    var a = Number(p[0]), b = Number(p[1]);
    if(isFinite(a) && isFinite(b)){ x.push(a); y.push(b); }
  });
  return {x:x, y:y};
}

// ---------- SVG plot ----------
function nice(lo, hi, n){
  var span = hi-lo || Math.abs(hi) || 1, step = Math.pow(10, Math.floor(Math.log10(span/n))), err = span/n/step;
  if(err>=7.5) step*=10; else if(err>=3.5) step*=5; else if(err>=1.5) step*=2;
  var t=[], v = Math.ceil(lo/step)*step;
  for(; v<=hi+step*1e-9; v+=step) t.push(Math.abs(v)<step*1e-9?0:v);
  return t;
}
// Build the plot markup. exp=true gives a journal-style figure for download:
// black text, bold Times New Roman numbers and titles, black frame with outward ticks, no grid.
function plotMarkup(W, H, o, cid, exp){
    var small = !exp && W<520, L = exp?134:(small?48:62), R = exp?34:16, T = exp?30:14, B = exp?96:52;
    if(small) B = 44;
    var ink = exp?'#000':'currentColor', fs = exp?24:12, ft = exp?28:13, fw = exp?'700':'600';
    var xs=[], ys=[];
    o.series.forEach(function(s){ xs=xs.concat(s.x); ys=ys.concat(s.y); });
    var x0 = o.xmin!==undefined?o.xmin:Math.min.apply(null,xs), x1 = o.xmax!==undefined?o.xmax:Math.max.apply(null,xs);
    var y0 = o.ymin!==undefined?o.ymin:Math.min.apply(null,ys), y1 = o.ymax!==undefined?o.ymax:Math.max.apply(null,ys);
    if(x1===x0){x1+=1;} if(y1===y0){y1+=1;}
    var px=(x1-x0)*0.03, py=(y1-y0)*0.06; x0-=px; x1+=px; if(o.ymin===undefined) y0-=py; y1+=py;
    var sx=function(v){return L+(v-x0)/(x1-x0)*(W-L-R);}, sy=function(v){return H-B-(v-y0)/(y1-y0)*(H-T-B);};
    var h = '<rect x="'+L+'" y="'+T+'" width="'+(W-L-R)+'" height="'+(H-T-B)+'" fill="none" stroke="'+ink+'" '+(exp?'stroke-width="2"':'stroke-opacity=".25"')+'/>';
    nice(x0,x1,small?4:7).forEach(function(t){ var X=sx(t);
      h+= exp ? '<line x1="'+X+'" x2="'+X+'" y1="'+(H-B)+'" y2="'+(H-B+10)+'" stroke="#000" stroke-width="2"/>'
              : '<line x1="'+X+'" x2="'+X+'" y1="'+T+'" y2="'+(H-B)+'" stroke="currentColor" stroke-opacity=".08"/>';
      h+='<text x="'+X+'" y="'+(H-B+(exp?38:18))+'" font-size="'+fs+'"'+(exp?' font-weight="700"':' opacity=".75"')+' text-anchor="middle" fill="'+ink+'">'+trim(t)+'</text>'; });
    nice(y0,y1,small?4:6).forEach(function(t){ var Y=sy(t);
      h+= exp ? '<line x1="'+(L-10)+'" x2="'+L+'" y1="'+Y+'" y2="'+Y+'" stroke="#000" stroke-width="2"/>'
              : '<line x1="'+L+'" x2="'+(W-R)+'" y1="'+Y+'" y2="'+Y+'" stroke="currentColor" stroke-opacity=".08"/>';
      h+='<text x="'+(L-(exp?16:6))+'" y="'+(Y+(exp?8:4))+'" font-size="'+fs+'"'+(exp?' font-weight="700"':' opacity=".75"')+' text-anchor="end" fill="'+ink+'">'+trim(t)+'</text>'; });
    if(y0<0 && y1>0) h+='<line x1="'+L+'" x2="'+(W-R)+'" y1="'+sy(0)+'" y2="'+sy(0)+'" stroke="'+ink+'" stroke-opacity=".45"/>';
    h+='<text x="'+((L+W-R)/2)+'" y="'+(H-(exp?16:8))+'" font-size="'+ft+'" font-weight="'+fw+'" text-anchor="middle" fill="'+ink+'">'+esc(o.xlabel||'')+'</text>';
    h+='<text transform="translate('+(exp?30:14)+' '+((T+H-B)/2)+') rotate(-90)" font-size="'+ft+'" font-weight="'+fw+'" text-anchor="middle" fill="'+ink+'">'+esc(o.ylabel||'')+'</text>';
    h+='<clipPath id="'+cid+'"><rect x="'+L+'" y="'+T+'" width="'+(W-L-R)+'" height="'+(H-T-B)+'"/></clipPath><g clip-path="url(#'+cid+')">';
    var k = exp?1.7:1;
    o.series.forEach(function(s){
      if(s.type==='line'){
        h+='<polyline fill="none" stroke="'+s.color+'" stroke-width="'+((s.w||2.5)*k)+'" '+(s.dash?'stroke-dasharray="'+(6*k)+' '+(5*k)+'"':'')+' points="'+s.x.map(function(v,i){return sx(v).toFixed(1)+','+sy(s.y[i]).toFixed(1);}).join(' ')+'"/>';
      } else {
        s.x.forEach(function(v,i){ h+='<circle cx="'+sx(v).toFixed(1)+'" cy="'+sy(s.y[i]).toFixed(1)+'" r="'+((s.r||3.5)*k)+'" fill="'+s.color+'" fill-opacity="'+(s.op||.9)+'"/>'; });
      }
    });
    h+='</g>';
    if(o.legend){ var lx=L+(exp?20:10), ly=T+(exp?34:16), lh=exp?32:18; o.series.forEach(function(s){ if(!s.name) return;
      h+='<rect x="'+lx+'" y="'+(ly-(exp?15:9))+'" width="'+(exp?30:14)+'" height="'+(exp?7:4)+'" fill="'+s.color+'"/><text x="'+(lx+(exp?40:20))+'" y="'+(ly-(exp?4:3))+'" font-size="'+(exp?22:12)+'"'+(exp?' font-weight="700"':'')+' fill="'+ink+'">'+esc(subs(s.name))+'</text>'; ly+=lh; }); }
    return h;
}
function plot(svg, o){
  function draw(){
    var W = svg.clientWidth, H = svg.clientHeight; if(!W||!H) return;
    svg.innerHTML = plotMarkup(W, H, o, svg.id+'c', false);
  }
  if(svg._ro) svg._ro.disconnect();
  var ro = new ResizeObserver(draw); ro.observe(svg); svg._ro = ro; draw();
  downloadBar(svg, function(){ return wrapSvg(plotMarkup(1200, 820, o, svg.id+'x', true), 1200, 820); }, function(){ return plotCsv(o); });
}

// ---------- figure downloads ----------
// MnFe2O4 -> MnFe₂O₄ (digits straight after a letter or bracket become subscripts)
function subs(t){ return String(t).replace(/([A-Za-z)\]])(\d+(?:\.\d+)?)/g, function(m,a,d){ return a+d.replace(/[0-9.]/g,function(c){return c==='.'?'.':'₀₁₂₃₄₅₆₇₈₉'[c];}); }); }
function wrapSvg(inner, W, H){
  return '<svg xmlns="http://www.w3.org/2000/svg" width="'+W+'" height="'+H+'" viewBox="0 0 '+W+' '+H+'" font-family="\'Times New Roman\', Times, serif">'+
    '<rect width="100%" height="100%" fill="#fff"/>'+inner.replace(/currentColor/g,'#000')+'</svg>';
}
function plotCsv(o){
  var cols=[], n=0;
  o.series.forEach(function(s,i){
    var prev = i>0 ? o.series[i-1] : null, nm = s.name || (s.type==='line' ? ((prev&&prev.name&&prev.type!=='line') ? prev.name+' fit' : 'fit line') : 'data');
    if(!s.name && !(prev&&prev.name)){ var dup = o.series.filter(function(t,j){ return j<i && !t.name && (t.type==='line')===(s.type==='line'); }).length; if(dup) nm += ' '+(dup+1); }
    cols.push({h:(o.xlabel||'x')+' ['+nm+']', v:s.x}); cols.push({h:(o.ylabel||'y')+' ['+nm+']', v:s.y}); n=Math.max(n,s.x.length);
  });
  var q=function(t){ t=String(t); return /[",\n]/.test(t) ? '"'+t.replace(/"/g,'""')+'"' : t; };
  var lines=[cols.map(function(c){return q(c.h);}).join(',')];
  for(var r=0;r<n;r++) lines.push(cols.map(function(c){ var v=c.v[r]; return v===undefined||v===null||!isFinite(v) ? '' : +Number(v).toPrecision(8); }).join(','));
  return lines.join('\r\n');
}
function saveBlob(blob, name){
  var a=document.createElement('a'), u=URL.createObjectURL(blob); a.href=u; a.download=name;
  document.body.appendChild(a); a.click(); setTimeout(function(){ URL.revokeObjectURL(u); a.remove(); }, 1500);
}
function figName(svg){
  var page=(location.pathname.split('/').pop()||'calculium').replace(/\.html$/,'').replace(/-calculator$/,'') || 'calculium';
  var all=[].slice.call(document.querySelectorAll('.fig > svg')), i=all.indexOf(svg);
  return 'calculium-'+page+(all.length>1?'-figure-'+(i+1):'-figure');
}
// Adds "PNG", "SVG" and (if getCsv) "Data CSV" buttons under a figure. Safe to call again on redraw.
function downloadBar(svg, getSvg, getCsv){
  svg._getSvg=getSvg; svg._getCsv=getCsv;
  if(svg._dl) return;
  var fig = svg.parentNode, bar=document.createElement('div'); bar.className='dl';
  bar.innerHTML='<span class="dl-l">Download:</span>'+
    '<button type="button" class="btn ghost sm" data-k="png" title="High-resolution picture for Word, PowerPoint or a paper">PNG</button>'+
    '<button type="button" class="btn ghost sm" data-k="svg" title="Vector file you can edit in Inkscape, Illustrator or PowerPoint">SVG</button>'+
    (getCsv?'<button type="button" class="btn ghost sm" data-k="csv" title="The plotted numbers, to open in Excel or Origin">Data (CSV)</button>':'');
  bar.addEventListener('click', function(e){
    var b=e.target.closest('button'); if(!b) return; var k=b.getAttribute('data-k'), name=figName(svg), s=svg._getSvg();
    if(k==='svg') return saveBlob(new Blob([s],{type:'image/svg+xml;charset=utf-8'}), name+'.svg');
    if(k==='csv') return saveBlob(new Blob(['﻿'+svg._getCsv()],{type:'text/csv;charset=utf-8'}), name+'-data.csv');
    var m=s.match(/width="(\d+)" height="(\d+)"/), W=+m[1], H=+m[2], sc=2.5, img=new Image(), u=URL.createObjectURL(new Blob([s],{type:'image/svg+xml;charset=utf-8'}));
    var old=b.textContent; b.textContent='Preparing…';
    img.onload=function(){
      var c=document.createElement('canvas'); c.width=W*sc; c.height=H*sc; var x=c.getContext('2d');
      x.fillStyle='#fff'; x.fillRect(0,0,c.width,c.height); x.drawImage(img,0,0,c.width,c.height); URL.revokeObjectURL(u);
      try{ c.toBlob(function(bl){ b.textContent=old; if(bl) saveBlob(bl, name+'.png'); else b.textContent='Try SVG instead'; }, 'image/png'); }
      catch(err){ b.textContent='Try SVG instead'; }
    };
    img.onerror=function(){ b.textContent='Try SVG instead'; URL.revokeObjectURL(u); };
    img.src=u;
  });
  fig.parentNode.insertBefore(bar, fig.nextSibling); svg._dl=bar;
}

// ---------- UI helpers ----------
function tabs(root, onChange){
  var btns = root.querySelectorAll('[role=tab]');
  btns.forEach(function(b){ b.addEventListener('click', function(){
    btns.forEach(function(x){ x.setAttribute('aria-selected', x===b?'true':'false'); var p=$(x.getAttribute('aria-controls')); if(p) p.hidden = x!==b; });
    if(onChange) onChange(b.getAttribute('aria-controls'));
  }); });
}
function steps(title, list){ return '<div class="steps"><h3>'+esc(title)+'</h3><ol>'+list.map(function(s){return '<li>'+s+'</li>';}).join('')+'</ol></div>'; }
function show(id, html){ $(id).innerHTML = html; }
function error(id, msg){ $(id).innerHTML = '<p class="err">'+esc(msg)+'</p>'; }
function copyBtn(outId){
  var b = document.createElement('button'); b.className='btn ghost copy'; b.type='button'; b.textContent='Copy result';
  b.addEventListener('click', function(){
    var hid=[].slice.call($(outId).querySelectorAll('.dl,.copy')); hid.forEach(function(e){e.style.display='none';});
    var t = $(outId).innerText; hid.forEach(function(e){e.style.display='';});
    try{ navigator.clipboard.writeText(t).then(function(){ b.textContent='Copied'; setTimeout(function(){b.textContent='Copy result';},1500); }, function(){ b.textContent='Select and copy the text above'; }); }
    catch(e){ b.textContent='Select and copy the text above'; }
  });
  return b;
}
function onEnter(form, fn){ form.addEventListener('submit', function(e){ e.preventDefault(); fn(); }); }
function on(id, ev, fn){ var e=$(id); if(e) e.addEventListener(ev, fn); }

var VOL = {cm3:0.001, mL:0.001, dm3:1, L:1, m3:1000, uL:1e-6};       // to dm3
var MASS = {g:1, mg:0.001, kg:1000, ug:1e-6};                         // to g
var CONC = {M:1, mM:0.001, uM:1e-6};                                  // to mol/dm3
var NA = 6.02214076e23;

return {AR:AR, ar:ar, parseFormula:parseFormula, molarMass:molarMass, pretty:pretty, fmt:fmt, trim:trim, fixed:fixed, num:num, blank:blank, val:val,
  esc:esc, $:$, linreg:linreg, columns:columns, plot:plot, tabs:tabs, steps:steps, show:show, error:error, copyBtn:copyBtn, downloadBar:downloadBar, subs:subs, wrapSvg:wrapSvg,
  onEnter:onEnter, on:on, VOL:VOL, MASS:MASS, CONC:CONC, NA:NA};
})();
