{
  const f=C.$('f'); let pane='p-b';
  function pts(id){ const d=C.columns(C.val(id)); return d.x.map((v,i)=>({v,i:Math.abs(d.y[i])})).filter(p=>p.v>0&&p.i>0).sort((a,b)=>a.v-b.v); }
  function bval(){
    const P=pts('b-d'); if(P.length<3) return C.show('out','<p class="empty">Paste at least 3 scan rates with their peak currents.</p>');
    const X=P.map(p=>Math.log10(p.v)), Y=P.map(p=>Math.log10(p.i)), L=C.linreg(X,Y), b=L.m;
    const kind = b<0.6 ? 'mostly diffusion-controlled (battery-like)' : b>0.9 ? 'mostly surface-controlled (capacitive)' : 'a mix of diffusion-controlled and capacitive';
    let warn = (b<0.4||b>1.1) ? '<p class="note">b should lie between 0.5 and 1. A value outside this range often means the peak shifted a lot, or the iR drop is large at high scan rates.</p>' : '';
    C.show('out','<p class="res-label">b-value</p><p class="big">'+b.toFixed(3)+'</p><p class="sub">Charge storage is <b>'+kind+'</b>. R² = '+L.r2.toFixed(4)+'.</p>'+warn+
      '<div class="fig"><svg id="g1" role="img" aria-label="log peak current against log scan rate"></svg></div>'+
      C.steps('Working',['Power law: i<sub>p</sub> = a v<sup>b</sup>, so log i<sub>p</sub> = log a + b log v','Fit a straight line of log i<sub>p</sub> against log v: slope b = '+b.toFixed(3)+', intercept log a = '+L.b.toFixed(3),
        'b ≈ 0.5: diffusion-controlled (like a battery). b ≈ 1: capacitive (surface or pseudocapacitive). Between: both.']));
    C.$('out').appendChild(C.copyBtn('out'));
    const xs=[X[0],X[X.length-1]];
    C.plot(C.$('g1'),{xlabel:'log v (mV/s)',ylabel:'log iₚ (mA)',series:[{x:X,y:Y,color:'#0b1f4b',r:5},{type:'line',x:xs,y:xs.map(x=>L.m*x+L.b),color:'#d10f57'}]});
  }
  function dunn(){
    const P=pts('d-d'); if(P.length<3) return C.show('out','<p class="empty">Paste at least 3 scan rates with the current at one potential.</p>');
    const X=P.map(p=>Math.sqrt(p.v)), Y=P.map(p=>p.i/Math.sqrt(p.v)), L=C.linreg(X,Y), k1=L.m, k2=L.b;
    const rows=P.map(p=>{ const cap=k1*p.v, pc=cap/p.i*100; return {v:p.v,i:p.i,cap,dif:k2*Math.sqrt(p.v),pc}; });
    const neg = k1<0||k2<0;
    C.show('out','<p class="res-label">Capacitive contribution at '+C.trim(rows[rows.length-1].v)+' mV/s</p><p class="big">'+rows[rows.length-1].pc.toFixed(1)+' <small>%</small></p><p class="sub">At '+C.trim(rows[0].v)+' mV/s it is '+rows[0].pc.toFixed(1)+'%. k₁ = '+C.fmt(k1,3)+', k₂ = '+C.fmt(k2,3)+', R² = '+L.r2.toFixed(4)+'.</p>'+
      (neg?'<p class="note">k₁ or k₂ came out negative, which has no physical meaning. Check that all currents were read at the same potential and on the same sweep direction.</p>':'')+
      '<div class="scroll"><table><thead><tr><th class="n">v (mV/s)</th><th class="n">i (mA)</th><th class="n">k₁v (mA)</th><th class="n">k₂v<sup>½</sup> (mA)</th><th class="n">Capacitive</th></tr></thead><tbody>'+
      rows.map(r=>'<tr><td class="n">'+C.trim(r.v)+'</td><td class="n">'+C.trim(r.i)+'</td><td class="n">'+r.cap.toFixed(3)+'</td><td class="n">'+r.dif.toFixed(3)+'</td><td class="n"><b>'+r.pc.toFixed(1)+'%</b></td></tr>').join('')+'</tbody></table></div>'+
      '<div class="fig"><svg id="g2" role="img" aria-label="Capacitive and diffusion contributions at each scan rate"></svg></div>'+
      C.steps('Working (Dunn method)',['i(V) = k₁v + k₂v<sup>½</sup>: k₁v is the capacitive part, k₂v<sup>½</sup> the diffusion-controlled part','Divide by v<sup>½</sup>: i/v<sup>½</sup> = k₁v<sup>½</sup> + k₂. Plot i/v<sup>½</sup> against v<sup>½</sup>','Slope k₁ = '+C.fmt(k1,4)+', intercept k₂ = '+C.fmt(k2,4),
        'Capacitive % at each scan rate = k₁v ÷ i × 100. Repeating this at many potentials gives the shaded capacitive area on a CV curve.']));
    C.$('out').appendChild(C.copyBtn('out'));
    C.plot(C.$('g2'),{xlabel:'Scan rate (mV/s)',ylabel:'Capacitive share (%)',ymin:0,ymax:100,series:[{type:'line',x:rows.map(r=>r.v),y:rows.map(r=>r.pc),color:'#d10f57'},{x:rows.map(r=>r.v),y:rows.map(r=>r.pc),color:'#0b1f4b',r:5}]});
  }
  function run(){ (pane==='p-b'?bval:dunn)(); }
  C.tabs(C.$('tb'),id=>{pane=id;run();});
  C.onEnter(f,run); f.addEventListener('input',run); run();
}
