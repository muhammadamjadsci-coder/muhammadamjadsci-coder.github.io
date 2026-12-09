{
  const f=C.$('f'), HC=1239.84; let pane='p-t';
  function sample(){
    const L=[]; for(let w=250; w<=600; w+=4){ const E=HC/w, A=(E>2.75?4*Math.sqrt(E-2.75)/E:0)+0.03+0.004*Math.sin(w*0.7); L.push(w+'\t'+A.toFixed(4)); }
    return L.join('\n');
  }
  function quick(){
    const w=C.num('edge'); if(!(w>0)) return C.show('out','<p class="empty">Enter a wavelength in nm.</p>');
    const E=HC/w;
    C.show('out','<p class="res-label">Band gap</p><p class="big">'+E.toFixed(2)+' <small>eV</small></p><p class="sub">From an edge at '+C.fmt(w)+' nm. Use a Tauc plot for a value to publish.</p>'+C.steps('Working',['E = hc ÷ λ, and hc = 1239.84 eV·nm','E<sub>g</sub> = 1239.84 ÷ '+C.fmt(w)+' nm','<b>E<sub>g</sub> = '+E.toFixed(2)+' eV</b>']));
    C.$('out').appendChild(C.copyBtn('out'));
  }
  function autoRange(x, y){
    const n=x.length, w=Math.max(5, Math.round(n*0.08)), ymax=Math.max(...y);
    // Candidate straight windows on the rising edge; take the lowest-energy one that is steep
    // (at least 60% of the steepest), so the fit sits on the edge itself, not on the weak tail or the saturated top.
    for(const r2min of [0.99, 0.97, 0.9]){
      const cand=[];
      for(let i=0;i+w<=n;i++){
        const xs=x.slice(i,i+w), ys=y.slice(i,i+w), my=ys.reduce((s,v)=>s+v,0)/w;
        if(my<0.05*ymax || my>0.85*ymax) continue;
        const L=C.linreg(xs,ys); if(L.m<=0 || L.r2<r2min) continue;
        cand.push({i, j:i+w-1, L});
      }
      if(!cand.length) continue;
      const top=Math.max(...cand.map(c=>c.L.m));
      return cand.find(c=>c.L.m>=0.6*top);
    }
    return null;
  }
  function tauc(){
    const d=C.columns(C.val('data')), typ=C.val('typ'), p=Number(C.val('tr'));
    if(d.x.length<8) return C.show('out','<p class="empty">Paste at least 8 data points (wavelength and value).</p>');
    let pts=[];
    for(let i=0;i<d.x.length;i++){
      const wl=d.x[i]; if(!(wl>0)) continue;
      let a=d.y[i];
      if(typ!=='A'){ let R = typ==='Rp' ? a/100 : a; if(!(R>0)) continue; R=Math.min(R,0.9999); a=(1-R)*(1-R)/(2*R); }
      if(a<0) a=0;
      const E=HC/wl; pts.push({E, y:Math.pow(a*E, p)});
    }
    pts.sort((u,v)=>u.E-v.E);
    const X=pts.map(q=>q.E), Y=pts.map(q=>q.y);
    let e1=C.num('e1'), e2=C.num('e2'), L, xs, ys, manual=!isNaN(e1)&&!isNaN(e2);
    if(manual){
      const sel=pts.filter(q=>q.E>=Math.min(e1,e2)&&q.E<=Math.max(e1,e2));
      if(sel.length<3) return C.error('out','Fewer than 3 points fall inside '+e1+' to '+e2+' eV. Widen the range.');
      xs=sel.map(q=>q.E); ys=sel.map(q=>q.y); L=C.linreg(xs,ys);
    } else {
      const b=autoRange(X,Y); if(!b) return C.error('out','No clear straight rising part was found. Type a fit range by hand, or check the transition type.');
      xs=X.slice(b.i,b.j+1); ys=Y.slice(b.i,b.j+1); L=b.L;
      C.$('e1').placeholder=xs[0].toFixed(2); C.$('e2').placeholder=xs[xs.length-1].toFixed(2);
    }
    if(L.m<=0) return C.error('out','The fitted line slopes downwards, so it cannot give a band gap. Pick the rising edge.');
    const Eg=-L.b/L.m, lab={2:'(αhν)²',0.5:'(αhν)^½',0.6667:'(αhν)^⅔',0.3333:'(αhν)^⅓'}[p];
    const fn = typ==='A' ? 'α is taken as proportional to absorbance A' : 'F(R) = (1 − R)² ÷ 2R (Kubelka–Munk) stands in for α';
    let warn = L.r2<0.98 ? '<p class="note">The straight line is not a close fit (R² = '+L.r2.toFixed(3)+'). Try another range or transition type.</p>' : '';
    if(Eg<X[0]||Eg>X[X.length-1]) warn+='<p class="note">The line meets the axis outside your data range. Check the fit range.</p>';
    const ytop=Math.max(...Y)*0.98, xEnd=(ytop-L.b)/L.m;
    C.show('out','<p class="res-label">Band gap from the Tauc plot</p><p class="big">'+Eg.toFixed(2)+' <small>eV</small></p><p class="sub">Fit '+xs[0].toFixed(2)+' to '+xs[xs.length-1].toFixed(2)+' eV ('+xs.length+' points'+(manual?'':', chosen automatically')+'), R² = '+L.r2.toFixed(4)+'. Edge ≈ '+(HC/Eg).toFixed(0)+' nm.</p>'+warn+
      '<div class="fig"><svg id="tp" role="img" aria-label="Tauc plot with fitted line"></svg></div>'+
      C.steps('Working',['Photon energy for each point: hν (eV) = 1239.84 ÷ λ (nm)', fn, 'y = '+lab+' is plotted against hν', 'A straight line is fitted to the steep part: y = '+L.m.toExponential(3)+' × hν '+(L.b<0?'− ':'+ ')+Math.abs(L.b).toExponential(3), 'Where the line meets y = 0: E<sub>g</sub> = −intercept ÷ slope = <b>'+Eg.toFixed(2)+' eV</b>']));
    C.$('out').appendChild(C.copyBtn('out'));
    C.plot(C.$('tp'),{xlabel:'hν (eV)', ylabel:lab+' (a.u.)', ymin:0, series:[{x:X,y:Y,color:'#0b1f4b',r:2.6,op:.75},{x:xs,y:ys,color:'#d10f57',r:3.5},{type:'line',x:[Eg,xEnd],y:[0,ytop],color:'#d10f57',w:2,dash:true}]});
  }
  function run(){ (pane==='p-t'?tauc:quick)(); }
  C.$('data').value=sample();
  C.on('smp','click',()=>{ C.$('data').value=sample(); C.$('typ').value='A'; C.$('tr').value='2'; C.$('e1').value=''; C.$('e2').value=''; run(); });
  C.tabs(C.$('tb'), id=>{pane=id; run();});
  C.onEnter(f, run); f.addEventListener('input', run); run();
}
