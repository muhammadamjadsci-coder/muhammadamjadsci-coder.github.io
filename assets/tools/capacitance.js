{
  const f=C.$('f'); let pane='p-g';
  function gcd(){
    const m=C.num('g-m')/1000, dV=C.num('g-v'), dev=C.val('g-cell')==='2', cur=C.val('g-in')==='I';
    const d=C.columns(C.val('g-d'));
    if(!(m>0)||!(dV>0)) return C.show('out','<p class="empty">Enter the mass and the potential window.</p>');
    if(!d.x.length) return C.show('out','<p class="empty">Enter at least one row: current and discharge time.</p>');
    const rows=d.x.map((v,i)=>{ const j=cur? (v/1000)/m : v, t=d.y[i], Cs=j*t/dV, E=0.5*Cs*dV*dV/3.6, P=E*3600/t; return {v,j,t,Cs,E,P,Q:j*t/3.6}; });
    const r0=rows[0], last=rows[rows.length-1], ret=last.Cs/r0.Cs*100;
    const tr=rows.map(r=>'<tr><td class="n">'+C.trim(r.j)+'</td><td class="n">'+C.trim(r.t)+'</td><td class="n"><b>'+r.Cs.toFixed(1)+'</b></td>'+(dev?'<td class="n">'+(4*r.Cs).toFixed(1)+'</td>':'')+'<td class="n">'+r.Q.toFixed(1)+'</td><td class="n">'+r.E.toFixed(2)+'</td><td class="n">'+r.P.toFixed(0)+'</td></tr>').join('');
    const st=[(cur?'Current density j = I ÷ m = '+C.fmt(r0.v)+' mA ÷ '+C.fmt(m*1000)+' mg = '+C.trim(r0.j)+' A/g':'Current density j = '+C.trim(r0.j)+' A/g'),
      'C = (I × Δt) ÷ (m × ΔV) = j × Δt ÷ ΔV = '+C.trim(r0.j)+' × '+C.fmt(r0.t)+' ÷ '+C.fmt(dV)+' = <b>'+r0.Cs.toFixed(1)+' F/g</b>',
      'Energy density E = ½ C ΔV² ÷ 3.6 = 0.5 × '+r0.Cs.toFixed(1)+' × '+C.fmt(dV)+'² ÷ 3.6 = '+r0.E.toFixed(2)+' Wh/kg',
      'Power density P = E × 3600 ÷ Δt = '+r0.P.toFixed(0)+' W/kg',
      'Specific capacity Q = j × Δt ÷ 3.6 = '+r0.Q.toFixed(1)+' mAh/g'];
    if(dev) st.push('For a symmetric device, the capacitance of one electrode is 4 × the cell value (two electrodes in series, each with half the mass).');
    const note = (dev?'':'<p class="note">Energy and power density describe a full device. Values from a three-electrode test are often reported, but reviewers prefer them from a two-electrode cell.</p>');
    C.show('out','<p class="res-label">'+(dev?'Cell specific capacitance':'Specific capacitance')+' at '+C.trim(r0.j)+' A/g</p><p class="big">'+r0.Cs.toFixed(1)+' <small>F/g</small></p>'+
      (rows.length>1?'<p class="sub">Rate capability: '+ret.toFixed(1)+'% of the capacitance is kept from '+C.trim(r0.j)+' to '+C.trim(last.j)+' A/g.</p>':'')+note+
      '<div class="scroll"><table><thead><tr><th class="n">j (A/g)</th><th class="n">Δt (s)</th><th class="n">C (F/g)</th>'+(dev?'<th class="n">C electrode (F/g)</th>':'')+'<th class="n">Q (mAh/g)</th><th class="n">E (Wh/kg)</th><th class="n">P (W/kg)</th></tr></thead><tbody>'+tr+'</tbody></table></div>'+
      '<p class="hint">If the discharge curve is not a straight line (battery-type materials), report specific capacity Q in mAh/g instead of capacitance.</p>'+
      (rows.length>1?'<div class="fig"><svg id="rp" role="img" aria-label="Capacitance against current density"></svg></div>':'')+C.steps('Working for the first row',st));
    C.$('out').appendChild(C.copyBtn('out'));
    if(rows.length>1) C.plot(C.$('rp'),{xlabel:'Current density (A/g)',ylabel:'Capacitance (F/g)',ymin:0,series:[{type:'line',x:rows.map(r=>r.j),y:rows.map(r=>r.Cs),color:'#d10f57',w:2},{x:rows.map(r=>r.j),y:rows.map(r=>r.Cs),color:'#0b1f4b',r:5}]});
  }
  function cv(){
    const A=C.num('c-a'), v=C.num('c-s')/1000, m=C.num('c-m')/1000, dV=C.num('c-v');
    if(!(A>0)||!(v>0)||!(m>0)||!(dV>0)) return C.show('out','<p class="empty">Fill in all four boxes.</p>');
    const Cs=A/(2*m*v*dV);
    C.show('out','<p class="res-label">Specific capacitance at '+C.fmt(v*1000)+' mV/s</p><p class="big">'+Cs.toFixed(1)+' <small>F/g</small></p>'+
      C.steps('Working',['Change units: scan rate v = '+C.fmt(v*1000)+' mV/s = '+C.fmt(v)+' V/s; mass m = '+C.fmt(m*1000)+' mg = '+C.fmt(m)+' g',
      'C = ∫I dV ÷ (2 × m × v × ΔV). The 2 is there because the closed loop counts charging and discharging.',
      'C = '+C.fmt(A)+' ÷ (2 × '+C.fmt(m)+' × '+C.fmt(v)+' × '+C.fmt(dV)+')','<b>C = '+Cs.toFixed(1)+' F/g</b>']));
    C.$('out').appendChild(C.copyBtn('out'));
  }
  function run(){ (pane==='p-g'?gcd:cv)(); }
  C.tabs(C.$('tb'), id=>{pane=id; run();});
  C.onEnter(f, run); f.addEventListener('input', run); run();
}
