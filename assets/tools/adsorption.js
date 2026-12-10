{
  const f=C.$('f'); let pane='p-q';
  const tbl=(head,rows)=>'<div class="scroll"><table><thead><tr>'+head.map((h,i)=>'<th'+(i?' class="n"':'')+'>'+h+'</th>').join('')+'</tr></thead><tbody>'+rows.map(r=>'<tr>'+r.map((c,i)=>'<td'+(i?' class="n"':'')+'>'+c+'</td>').join('')+'</tr>').join('')+'</tbody></table></div>';
  function cap(){
    const c0=C.num('q-c0'), ce=C.num('q-ce'), V=C.num('q-v')/1000, m=C.num('q-m')/1000;
    if([c0,ce,V,m].some(isNaN)||!(m>0)) return C.show('out','<p class="empty">Fill in all four boxes.</p>');
    const qe=(c0-ce)*V/m, R=(c0-ce)/c0*100;
    C.show('out','<p class="res-label">Adsorption capacity q<sub>e</sub></p><p class="big">'+qe.toFixed(2)+' <small>mg/g</small></p><p class="sub">Removal = '+R.toFixed(1)+'%. Dose = '+(m/V).toFixed(2)+' g/L.</p>'+(ce>c0?'<p class="note">C<sub>e</sub> is larger than C₀. Check the readings.</p>':'')+
      C.steps('Working',['Change units: V = '+C.trim(V*1000)+' mL = '+C.trim(V)+' L; m = '+C.trim(m*1000)+' mg = '+C.trim(m)+' g','q<sub>e</sub> = (C₀ − C<sub>e</sub>) × V ÷ m = ('+C.trim(c0)+' − '+C.trim(ce)+') × '+C.trim(V)+' ÷ '+C.trim(m),'<b>q<sub>e</sub> = '+qe.toFixed(2)+' mg/g</b>','Removal (%) = (C₀ − C<sub>e</sub>) ÷ C₀ × 100 = '+R.toFixed(1)+'%']));
    C.$('out').appendChild(C.copyBtn('out'));
  }
  function iso(){
    const d=C.columns(C.val('i-d')); const c0=C.num('i-c0');
    const P=d.x.map((x,i)=>({ce:x,qe:d.y[i]})).filter(p=>p.ce>0&&p.qe>0);
    if(P.length<3) return C.show('out','<p class="empty">Paste at least 3 points of C<sub>e</sub> and q<sub>e</sub> (both above zero).</p>');
    const L=C.linreg(P.map(p=>p.ce),P.map(p=>p.ce/p.qe)), qm=1/L.m, KL=L.m/L.b;
    const F=C.linreg(P.map(p=>Math.log(p.ce)),P.map(p=>Math.log(p.qe))), n=1/F.m, KF=Math.exp(F.b);
    const T=C.linreg(P.map(p=>Math.log(p.ce)),P.map(p=>p.qe)), BT=T.m, KT=Math.exp(T.b/T.m);
    const best=[['Langmuir',L.r2],['Freundlich',F.r2],['Temkin',T.r2]].sort((a,b)=>b[1]-a[1])[0][0];
    const RL = c0>0 && KL>0 ? 1/(1+KL*c0) : NaN;
    let note='';
    if(!(qm>0)||!(KL>0)) note+='<p class="note">The Langmuir line gives a negative q<sub>m</sub> or K<sub>L</sub>, so the Langmuir model does not describe these data.</p>';
    const rows=[['Langmuir','q<sub>m</sub> = '+C.fmt(qm,4)+' mg/g; K<sub>L</sub> = '+C.fmt(KL,3)+' L/mg'+(isFinite(RL)?'; R<sub>L</sub> = '+RL.toFixed(3):''),L.r2.toFixed(4)],
      ['Freundlich','K<sub>F</sub> = '+C.fmt(KF,3)+' (mg/g)(L/mg)<sup>1/n</sup>; n = '+n.toFixed(2)+'; 1/n = '+F.m.toFixed(3),F.r2.toFixed(4)],
      ['Temkin','B = '+C.fmt(BT,3)+' mg/g; K<sub>T</sub> = '+C.fmt(KT,3)+' L/mg',T.r2.toFixed(4)]].map(r=>r[0]===best?['<b>'+r[0]+'</b>',r[1],'<b>'+r[2]+'</b>']:r);
    C.show('out','<p class="res-label">Best fit (highest R²): '+best+'</p><p class="big">'+(best==='Langmuir'&&qm>0?C.fmt(qm,4)+' <small>mg/g q<sub>m</sub></small>':best==='Freundlich'?'n = '+n.toFixed(2):'B = '+C.fmt(BT,3))+'</p><p class="sub">'+(isFinite(RL)?'R<sub>L</sub> = '+RL.toFixed(3)+(RL>0&&RL<1?' (between 0 and 1: favourable adsorption)':'')+'. ':'')+(n>1?'n > 1: favourable in the Freundlich model.':'')+'</p>'+note+
      '<div class="scroll"><table><thead><tr><th>Model</th><th>Parameters</th><th class="n">R²</th></tr></thead><tbody>'+rows.map(r=>'<tr><td>'+r[0]+'</td><td>'+r[1]+'</td><td class="n">'+r[2]+'</td></tr>').join('')+'</tbody></table></div>'+
      '<div class="fig"><svg id="g1" role="img" aria-label="Isotherm data with Langmuir and Freundlich curves"></svg></div>'+
      C.steps('Working (linear forms)',['Langmuir: C<sub>e</sub>/q<sub>e</sub> = C<sub>e</sub>/q<sub>m</sub> + 1/(K<sub>L</sub>q<sub>m</sub>). Slope = 1/q<sub>m</sub> = '+C.fmt(L.m,4)+', intercept = '+C.fmt(L.b,4),
        'Freundlich: ln q<sub>e</sub> = ln K<sub>F</sub> + (1/n) ln C<sub>e</sub>. Slope = 1/n = '+F.m.toFixed(4)+', intercept = '+F.b.toFixed(4),
        'Temkin: q<sub>e</sub> = B ln K<sub>T</sub> + B ln C<sub>e</sub>. Slope = B = '+C.fmt(BT,4),
        'R<sub>L</sub> = 1 ÷ (1 + K<sub>L</sub>C₀): between 0 and 1 means favourable, 1 linear, above 1 unfavourable, 0 irreversible.']));
    C.$('out').appendChild(C.copyBtn('out'));
    const xs=[]; const mx=Math.max(...P.map(p=>p.ce)); for(let i=1;i<=60;i++) xs.push(mx*i/60);
    const ser=[{x:P.map(p=>p.ce),y:P.map(p=>p.qe),color:'#0b1f4b',r:5,name:'Data'}];
    if(qm>0&&KL>0) ser.push({type:'line',x:xs,y:xs.map(c=>qm*KL*c/(1+KL*c)),color:'#d10f57',name:'Langmuir'});
    ser.push({type:'line',x:xs,y:xs.map(c=>KF*Math.pow(c,1/n)),color:'#1f9e89',dash:true,name:'Freundlich'});
    C.plot(C.$('g1'),{xlabel:'Cₑ (mg/L)',ylabel:'qₑ (mg/g)',xmin:0,ymin:0,series:ser,legend:true});
  }
  function kin(){
    const d=C.columns(C.val('k-d'));
    const P=d.x.map((x,i)=>({t:x,q:d.y[i]})).filter(p=>p.t>0&&p.q>0).sort((a,b)=>a.t-b.t);
    if(P.length<3) return C.show('out','<p class="empty">Paste at least 3 points of time and q<sub>t</sub>.</p>');
    let qe=C.num('k-qe'); if(isNaN(qe)) qe=P[P.length-1].q;
    const P1=P.filter(p=>p.q<qe);
    const K1 = P1.length>=3 ? C.linreg(P1.map(p=>p.t),P1.map(p=>Math.log(qe-p.q))) : null;
    const k1 = K1 ? -K1.m : NaN, qe1 = K1 ? Math.exp(K1.b) : NaN;
    const K2=C.linreg(P.map(p=>p.t),P.map(p=>p.t/p.q)), qe2=1/K2.m, k2=K2.m*K2.m/K2.b, h=1/K2.b;
    const ID=C.linreg(P.map(p=>Math.sqrt(p.t)),P.map(p=>p.q));
    const best = (K1 && K1.r2>K2.r2) ? 'pseudo-first-order' : 'pseudo-second-order';
    const rows=[['Pseudo-first-order', K1?'k₁ = '+C.fmt(k1,3)+' min⁻¹; q<sub>e,calc</sub> = '+C.fmt(qe1,4)+' mg/g':'needs 3 points below q<sub>e</sub>', K1?K1.r2.toFixed(4):'—'],
      ['Pseudo-second-order','k₂ = '+C.fmt(k2,3)+' g mg⁻¹ min⁻¹; q<sub>e,calc</sub> = '+C.fmt(qe2,4)+' mg/g; h = '+C.fmt(h,3)+' mg g⁻¹ min⁻¹', K2.r2.toFixed(4)],
      ['Intraparticle diffusion','k<sub>id</sub> = '+C.fmt(ID.m,3)+' mg g⁻¹ min⁻½; C = '+C.fmt(ID.b,3)+' mg/g', ID.r2.toFixed(4)]];
    const chk = best==='pseudo-second-order' ? Math.abs(qe2-qe)/qe*100 : Math.abs(qe1-qe)/qe*100;
    C.show('out','<p class="res-label">Best kinetic model (highest R²)</p><p class="big" style="font-size:clamp(26px,3.6vw,38px)">'+(best==='pseudo-second-order'?'Pseudo-second-order':'Pseudo-first-order')+'</p><p class="sub">q<sub>e,calc</sub> differs from q<sub>e,exp</sub> ('+C.fmt(qe,4)+' mg/g) by '+chk.toFixed(1)+'%. A good model has both a high R² and a close q<sub>e</sub>.</p>'+
      '<div class="scroll"><table><thead><tr><th>Model</th><th>Parameters</th><th class="n">R²</th></tr></thead><tbody>'+rows.map(r=>'<tr><td>'+r[0]+'</td><td>'+r[1]+'</td><td class="n">'+r[2]+'</td></tr>').join('')+'</tbody></table></div>'+
      (ID.b>0.5?'<p class="hint">The intraparticle diffusion line does not pass through zero (C = '+C.fmt(ID.b,3)+'), so diffusion inside pores is not the only slow step.</p>':'')+
      '<div class="fig"><svg id="g2" role="img" aria-label="Kinetic data with model curves"></svg></div>'+
      C.steps('Working (linear forms)',['Pseudo-first-order: ln(q<sub>e</sub> − q<sub>t</sub>) = ln q<sub>e</sub> − k₁t, using q<sub>e</sub> = '+C.fmt(qe,4)+' mg/g (points at or above q<sub>e</sub> are left out)',
        'Pseudo-second-order: t/q<sub>t</sub> = 1/(k₂q<sub>e</sub>²) + t/q<sub>e</sub>. Slope = '+C.fmt(K2.m,4)+', intercept = '+C.fmt(K2.b,4),
        'Intraparticle diffusion: q<sub>t</sub> = k<sub>id</sub>t<sup>½</sup> + C']));
    C.$('out').appendChild(C.copyBtn('out'));
    const ts=[]; const mx=P[P.length-1].t; for(let i=0;i<=60;i++) ts.push(mx*i/60);
    const ser=[{x:P.map(p=>p.t),y:P.map(p=>p.q),color:'#0b1f4b',r:5,name:'Data'},{type:'line',x:ts,y:ts.map(t=>k2*qe2*qe2*t/(1+k2*qe2*t)),color:'#d10f57',name:'Pseudo-second-order'}];
    if(K1) ser.push({type:'line',x:ts,y:ts.map(t=>qe1*(1-Math.exp(-k1*t))),color:'#1f9e89',dash:true,name:'Pseudo-first-order'});
    C.plot(C.$('g2'),{xlabel:'Time (min)',ylabel:'qₜ (mg/g)',xmin:0,ymin:0,series:ser,legend:true});
  }
  const fn={'p-q':cap,'p-i':iso,'p-k':kin};
  function run(){ fn[pane](); }
  C.tabs(C.$('tb'),id=>{pane=id;run();});
  C.onEnter(f,run); f.addEventListener('input',run); run();
}
