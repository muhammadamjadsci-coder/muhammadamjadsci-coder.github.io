{
  const f=C.$('f'), COL=['#d10f57','#0b1f4b','#1f9e89','#e08a00','#6c3fc4','#3a86ff'];
  function parse(text){
    let names=null; const rows=[];
    text.split(/\r?\n/).forEach(line=>{
      const p=line.trim().split(/[\t,;]+|\s{1,}/).filter(Boolean); if(!p.length) return;
      const nums=p.map(Number);
      if(nums.every(isFinite)) rows.push(nums); else if(!rows.length) names=p.slice(1);
    });
    const k=rows.length?Math.min(...rows.map(r=>r.length)):0;
    if(k<2) return null;
    const t=rows.map(r=>r[0]), s=[];
    for(let c=1;c<k;c++) s.push({name:(names&&names[c-1])||('Sample '+c), y:rows.map(r=>r[c])});
    return {t,s};
  }
  function run(){
    const D=parse(C.val('d')), tu=C.val('tu'), useMax=C.val('c0')==='max';
    if(!D||D.t.length<3) return C.show('out','<p class="empty">Paste at least 3 rows: time, then the concentration of each sample.</p>');
    const res=[]; let notes='';
    for(const s of D.s){
      const c0 = useMax ? Math.max(...s.y) : s.y[0];
      if(!(c0>0)) return C.error('out', s.name+': C₀ must be above zero.');
      const ok=s.y.map(v=>v>0), x=[], y=[], cc=[];
      s.y.forEach((v,i)=>{ cc.push(v/c0); if(ok[i]){ x.push(D.t[i]); y.push(Math.log(c0/v)); } });
      const L=C.linreg(x,y), z=C.linreg(D.t, s.y.map(v=>c0-v)), sec=C.linreg(x, x.map((_,i)=>1/s.y[D.t.indexOf(x[i])]-1/c0));
      const end=(1-s.y[s.y.length-1]/c0)*100;
      let rise=false; for(let i=1;i<s.y.length;i++) if(s.y[i]>s.y[i-1]*1.05) rise=true;
      if(rise) notes+='<p class="note">'+C.esc(s.name)+': the concentration goes up at some point. Check that row for a typing or reading error.</p>';
      if(L.r2<0.95) notes+='<p class="note">'+C.esc(s.name)+': R² = '+L.r2.toFixed(3)+', so pseudo-first-order is not a good fit. Compare the other orders below.</p>';
      res.push({name:s.name, end, k:L.m, r2:L.r2, b:L.b, th:Math.log(2)/L.m, x, y, cc, z:z.r2, s2:sec.r2});
    }
    // consistency: k ranking should follow % removal ranking
    if(res.length>1){
      const byK=[...res].sort((a,b)=>b.k-a.k).map(r=>r.name).join('|'), byE=[...res].sort((a,b)=>b.end-a.end).map(r=>r.name).join('|');
      if(byK!==byE) notes+='<p class="note">The order of the samples by rate constant k is not the same as their order by % removal. Before you write this up, check the data: one usually has an error.</p>';
    }
    const best=res.reduce((a,b)=>b.end>a.end?b:a);
    const tr=res.map((r,i)=>'<tr><td><span style="color:'+COL[i%6]+'">■</span> '+C.esc(r.name)+'</td><td class="n"><b>'+r.end.toFixed(1)+'%</b></td><td class="n">'+C.fmt(r.k,4)+'</td><td class="n">'+r.r2.toFixed(4)+'</td><td class="n">'+(r.k>0?C.fmt(r.th,3):'—')+'</td></tr>').join('');
    const ord=res.map(r=>'<tr><td>'+C.esc(r.name)+'</td><td class="n">'+r.z.toFixed(3)+'</td><td class="n"><b>'+r.r2.toFixed(3)+'</b></td><td class="n">'+r.s2.toFixed(3)+'</td></tr>').join('');
    const r0=res[0], tEnd=D.t[D.t.length-1];
    C.show('out','<p class="res-label">'+(res.length>1?'Best: '+C.esc(best.name)+', degradation after '+C.trim(tEnd)+' '+tu:'Degradation after '+C.trim(tEnd)+' '+tu)+'</p><p class="big">'+best.end.toFixed(1)+' <small>%</small></p><p class="sub">k = '+C.fmt(best.k,4)+' '+tu+'⁻¹, R² = '+best.r2.toFixed(4)+', t½ = '+C.fmt(best.th,3)+' '+tu+'</p>'+notes+
      '<div class="scroll"><table><thead><tr><th>Sample</th><th class="n">Removal</th><th class="n">k ('+tu+'⁻¹)</th><th class="n">R²</th><th class="n">t½ ('+tu+')</th></tr></thead><tbody>'+tr+'</tbody></table></div>'+
      '<div class="fig"><svg id="g1" role="img" aria-label="ln(C0/C) against time with fitted lines"></svg></div>'+
      '<div class="fig"><svg id="g2" role="img" aria-label="C/C0 against time"></svg></div>'+
      '<div class="steps"><h3>Which kinetic order fits best (R²)</h3><div class="scroll"><table><thead><tr><th>Sample</th><th class="n">Zero order</th><th class="n">First order</th><th class="n">Second order</th></tr></thead><tbody>'+ord+'</tbody></table></div><p class="hint" style="margin:0">Second order uses 1/C − 1/C₀, so it only means something when the column holds real concentrations.</p></div>'+
      C.steps('Working for '+r0.name,['Degradation (%) = (C₀ − C) ÷ C₀ × 100 = <b>'+r0.end.toFixed(1)+'%</b> at '+C.trim(tEnd)+' '+tu,
        'Pseudo-first-order model: ln(C₀/C) = k × t. Calculate ln(C₀/C) for every time.','Fit a straight line of ln(C₀/C) against t. Its slope is k = '+C.fmt(r0.k,4)+' '+tu+'⁻¹ (R² = '+r0.r2.toFixed(4)+', intercept '+r0.b.toFixed(3)+').',
        'Half-life t½ = ln 2 ÷ k = 0.693 ÷ '+C.fmt(r0.k,4)+' = '+C.fmt(r0.th,3)+' '+tu]));
    C.$('out').appendChild(C.copyBtn('out'));
    const s1=[], s2=[];
    res.forEach((r,i)=>{ const c=COL[i%6]; s1.push({x:r.x,y:r.y,color:c,r:4.5,name:r.name}); const xs=[0,Math.max(...r.x)]; s1.push({type:'line',x:xs,y:xs.map(v=>r.k*v+r.b),color:c,w:2}); s2.push({type:'line',x:D.t,y:r.cc,color:c,w:2.5,name:r.name}); s2.push({x:D.t,y:r.cc,color:c,r:4}); });
    C.plot(C.$('g1'),{xlabel:'Time ('+tu+')',ylabel:'ln(C₀/C)',ymin:0,series:s1,legend:true});
    C.plot(C.$('g2'),{xlabel:'Time ('+tu+')',ylabel:'C/C₀',ymin:0,series:s2});
  }
  C.onEnter(f, run); f.addEventListener('input', run); run();
}
