{
  const f=C.$('f'); let pane='p-s';
  function out(title, dH, q, m, c, dT, n, extra, pre){
    const exo = dT>0;
    const st=(pre||[]).concat(['ΔT = '+(dT>0?'+':'')+dT.toFixed(1)+' K (a change in °C is the same size as a change in K)',
      'q = m × c × ΔT = '+C.trim(m)+' g × '+C.trim(c)+' J g⁻¹ K⁻¹ × '+Math.abs(dT).toFixed(1)+' K = '+C.fmt(q,4)+' J = '+(q/1000).toFixed(3)+' kJ',
      'The temperature '+(exo?'rose, so heat was given out: the reaction is <b>exothermic</b> and ΔH is negative.':'fell, so heat was taken in: the reaction is <b>endothermic</b> and ΔH is positive.'),
      'ΔH = '+(exo?'−':'+')+'q ÷ n = '+(exo?'−':'+')+(q/1000).toFixed(3)+' kJ ÷ '+C.fmt(n,3)+' mol = <b>'+(dH>0?'+':'')+dH.toFixed(1)+' kJ mol⁻¹</b>']);
    C.show('out','<p class="res-label">'+title+'</p><p class="big">'+(dH>0?'+':'')+dH.toFixed(1)+' <small>kJ mol⁻¹</small></p><p class="sub">'+(exo?'Exothermic':'Endothermic')+'. Heat transferred q = '+C.fmt(q,4)+' J.</p>'+(extra||'')+C.steps('Working',st));
    C.$('out').appendChild(C.copyBtn('out'));
  }
  function sol(){
    const v1=C.num('s-v1'), v2=C.num('s-v2')||0, t1=C.num('s-t1'), t2=C.num('s-t2'), n=C.num('s-n'), c=C.num('s-c');
    if([v1,t1,t2,n,c].some(isNaN)||!(n>0)) return C.show('out','<p class="empty">Fill in the volumes, temperatures and moles.</p>');
    const m=v1+v2, dT=t2-t1, q=m*c*Math.abs(dT), dH=(dT>0?-1:1)*q/1000/n;
    out('Enthalpy change of reaction, ΔH', dH, q, m, c, dT, n, '', ['Mass of solution = total volume × 1.00 g/cm³ = '+C.trim(m)+' g (use the solution, not the solid or acid alone)']);
  }
  function comb(){
    const m=C.num('c-w'), c=C.num('c-c'), t1=C.num('c-t1'), t2=C.num('c-t2'), m1=C.num('c-m1'), m2=C.num('c-m2');
    if([m,c,t1,t2,m1,m2].some(isNaN)) return C.show('out','<p class="empty">Fill in every box.</p>');
    let M; try{ M=C.molarMass(C.val('c-f')).M; }catch(e){ return C.error('out',e.message); }
    const burned=m1-m2; if(!(burned>0)) return C.error('out','The burner must weigh less after burning.');
    const n=burned/M, dT=t2-t1, q=m*c*Math.abs(dT), dH=-q/1000/n;
    out('Enthalpy change of combustion, ΔcH', dH, q, m, c, dT, n,
      '<p class="note">Experimental ΔcH values are much smaller than data-book values, because a lot of heat escapes to the air and the can, and combustion is often incomplete (soot).</p>',
      ['Mass of fuel burned = '+C.trim(m1)+' − '+C.trim(m2)+' = '+burned.toFixed(3)+' g','Moles of fuel = '+burned.toFixed(3)+' g ÷ '+M.toFixed(2)+' g/mol = '+C.fmt(n,3)+' mol','Use the mass of <b>water</b> (not fuel) in q = mcΔT: m = '+C.trim(m)+' g']);
  }
  function run(){ (pane==='p-s'?sol:comb)(); }
  C.tabs(C.$('tb'),id=>{pane=id;run();});
  C.onEnter(f,run); f.addEventListener('input',run); run();
}
