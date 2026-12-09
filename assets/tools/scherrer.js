{
  const f=C.$('f'), rad=Math.PI/180;
  C.$('lam').addEventListener('change',()=>{ C.$('lamx-w').hidden = C.val('lam')!=='x'; });
  function run(){
    const lam = C.val('lam')==='x' ? C.num('lamx') : Number(C.val('lam')), K=Number(C.val('K')), bi=C.num('bi'), gauss=C.val('corr')==='g';
    const d=C.columns(C.val('peaks'));
    if(!(lam>0)) return C.error('out','Enter the X-ray wavelength in nm.');
    if(!d.x.length) return C.show('out','<p class="empty">Paste at least one peak: 2θ and FWHM, separated by a space.</p>');
    const rows=[]; let warn='';
    for(let i=0;i<d.x.length;i++){
      const tt=d.x[i], fw=d.y[i];
      if(!(tt>0&&tt<180)||!(fw>0)) return C.error('out','Line '+(i+1)+': 2θ must be between 0 and 180°, and FWHM above 0.');
      let b=fw;
      if(bi>0){ if(bi>=fw){ warn='<p class="note">Instrument broadening is as large as a peak width, so that peak cannot be corrected.</p>'; continue; } b = gauss ? Math.sqrt(fw*fw-bi*bi) : fw-bi; }
      const th=tt/2*rad, br=b*rad, D=K*lam/(br*Math.cos(th)), dsp=lam/(2*Math.sin(th))*10;
      rows.push({tt,fw,b,br,th,D,dsp,del:1/Math.pow(D*1e-9,2),eps:br/(4*Math.tan(th))});
    }
    if(!rows.length) return C.show('out', warn||'<p class="empty">No usable peaks.</p>');
    const avg=rows.reduce((s,r)=>s+r.D,0)/rows.length;
    const sd = rows.length>1 ? Math.sqrt(rows.reduce((s,r)=>s+(r.D-avg)*(r.D-avg),0)/(rows.length-1)) : 0;
    if(avg>100) warn+='<p class="note">Sizes above about 100 nm are outside the range where the Scherrer equation is reliable.</p>';
    const r0=rows[0];
    const st=['θ = 2θ ÷ 2 = '+C.fmt(r0.tt/2)+'°, so cos θ = '+Math.cos(r0.th).toFixed(4),
      (bi>0?'Corrected width β = '+r0.b.toFixed(4)+'°. ':'')+'Change β to radians: '+r0.b.toFixed(4)+' × π/180 = '+C.fmt(r0.br,4)+' rad',
      'D = Kλ ÷ (β cos θ) = '+K+' × '+lam+' nm ÷ ('+C.fmt(r0.br,4)+' × '+Math.cos(r0.th).toFixed(4)+')',
      '<b>D = '+r0.D.toFixed(1)+' nm</b> for the first peak. Repeat for each peak and take the average.'];
    let wh='';
    if(rows.length>=3){
      const X=rows.map(r=>4*Math.sin(r.th)), Y=rows.map(r=>r.br*Math.cos(r.th)), L=C.linreg(X,Y);
      const Dwh = L.b>0 ? K*lam/L.b : NaN;
      wh='<div class="steps"><h3>Williamson–Hall check</h3><p style="margin:0">Plotting β cos θ against 4 sin θ separates size from strain. Line: slope (strain) = '+L.m.toExponential(2)+', intercept = '+L.b.toExponential(3)+', R² = '+L.r2.toFixed(3)+'. '+(isFinite(Dwh)?'Size from the intercept: <b>'+Dwh.toFixed(1)+' nm</b>.':'The intercept is not positive, so no size can be taken from it.')+(L.m<0?' A negative slope often means the peak widths have errors or a size spread.':'')+'</p></div><div class="fig"><svg id="wh" role="img" aria-label="Williamson–Hall plot"></svg></div>';
      setTimeout(()=>{ const xs=[Math.min(...X),Math.max(...X)]; C.plot(C.$('wh'),{xlabel:'4 sin θ',ylabel:'β cos θ (rad)',series:[{x:X,y:Y,color:'#0b1f4b',r:5},{type:'line',x:xs,y:xs.map(v=>L.m*v+L.b),color:'#d10f57'}]}); },0);
    }
    const tr=rows.map(r=>'<tr><td class="n">'+r.tt.toFixed(2)+'</td><td class="n">'+r.b.toFixed(3)+'</td><td class="n">'+r.dsp.toFixed(3)+'</td><td class="n"><b>'+r.D.toFixed(1)+'</b></td><td class="n">'+(r.del/1e15).toFixed(2)+'</td><td class="n">'+(r.eps*1e3).toFixed(2)+'</td></tr>').join('');
    C.show('out','<p class="res-label">Average crystallite size'+(rows.length>1?' ('+rows.length+' peaks)':'')+'</p><p class="big">'+avg.toFixed(1)+' <small>nm</small></p><p class="sub">'+(rows.length>1?'Standard deviation ±'+sd.toFixed(1)+' nm. ':'')+'K = '+K+', λ = '+lam+' nm</p>'+warn+
      '<div class="scroll"><table><thead><tr><th class="n">2θ (°)</th><th class="n">β (°)</th><th class="n">d (Å)</th><th class="n">D (nm)</th><th class="n">δ (10¹⁵ m⁻²)</th><th class="n">ε (10⁻³)</th></tr></thead><tbody>'+tr+'</tbody></table></div>'+
      '<p class="hint">δ = dislocation density = 1/D². ε = microstrain = β ÷ (4 tan θ).</p>'+C.steps('Working for the first peak', st)+wh);
    C.$('out').appendChild(C.copyBtn('out'));
  }
  C.onEnter(f, run); f.addEventListener('input', run); run();
}
