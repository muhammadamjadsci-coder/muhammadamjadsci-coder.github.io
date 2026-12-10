{
  const f=C.$('f'); let pane='p-m';
  C.$('pr').addEventListener('change',()=>{ C.$('ox').hidden = !C.val('pr').startsWith('x'); });
  function prod(){
    let [form,z,ph]=C.val('pr').split('|'); z=Number(z);
    if(form==='x'){ form=C.val('of').trim(); z=C.num('oz'); ph='s'; }
    if(!(z>0)) throw new Error('Enter how many electrons each particle needs.');
    const M=C.molarMass(form).M; return {form,z,ph,M};
  }
  function run(){
    let p; try{ p=prod(); }catch(e){ return C.error('out',e.message); }
    const I=C.num('I'), F=Number(C.val('F')), Vm=Number(C.val('vm'));
    if(!(I>0)) return C.show('out','<p class="empty">Enter the current in amperes.</p>');
    const gas=p.ph==='g';
    if(pane==='p-m'){
      const t=C.num('t')*Number(C.val('tu')); if(!(t>0)) return C.show('out','<p class="empty">Enter the time.</p>');
      const Q=I*t, ne=Q/F, np=ne/p.z, m=np*p.M, V=np*Vm;
      const st=['Change time to seconds: t = '+C.trim(t)+' s','Charge Q = I × t = '+C.trim(I)+' A × '+C.trim(t)+' s = '+C.fmt(Q,4)+' C','Moles of electrons = Q ÷ F = '+C.fmt(Q,4)+' ÷ '+C.trim(F)+' = '+C.fmt(ne,3)+' mol',
        'Each '+C.pretty(p.form)+' needs '+p.z+' electron'+(p.z>1?'s':'')+': moles of '+C.pretty(p.form)+' = '+C.fmt(ne,3)+' ÷ '+p.z+' = '+C.fmt(np,3)+' mol',
        'Mass = moles × M = '+C.fmt(np,3)+' × '+p.M.toFixed(2)+' = <b>'+C.fmt(m,3)+' g</b>'];
      if(gas) st.push('Gas volume = moles × '+Vm+' dm³/mol = <b>'+C.fmt(V,3)+' dm³ = '+C.fmt(V*1000,3)+' cm³</b>');
      C.show('out','<p class="res-label">'+(gas?'Volume of '+C.pretty(p.form)+' gas':'Mass of '+C.pretty(p.form)+' deposited')+'</p><p class="big">'+(gas?C.fmt(V*1000,3)+' <small>cm³</small>':C.fmt(m,3)+' <small>g</small>')+'</p><p class="sub">'+(gas?'= '+C.fmt(m,3)+' g. ':'')+'Charge passed Q = '+C.fmt(Q,4)+' C.</p>'+C.steps('Working',st));
    } else {
      const mt=C.num('mt'); if(!(mt>0)) return C.show('out','<p class="empty">Enter the mass you want.</p>');
      const np=mt/p.M, Q=np*p.z*F, t=Q/I;
      const hms=t>=3600?(t/3600).toFixed(2)+' h':t>=60?(t/60).toFixed(1)+' min':t.toFixed(0)+' s';
      C.show('out','<p class="res-label">Time needed</p><p class="big">'+hms+'</p><p class="sub">= '+C.fmt(t,4)+' s at '+C.trim(I)+' A</p>'+C.steps('Working',['Moles of '+C.pretty(p.form)+' = '+C.trim(mt)+' ÷ '+p.M.toFixed(2)+' = '+C.fmt(np,3)+' mol','Moles of electrons = '+C.fmt(np,3)+' × '+p.z+' = '+C.fmt(np*p.z,3)+' mol','Q = moles of electrons × F = '+C.fmt(Q,4)+' C','t = Q ÷ I = '+C.fmt(Q,4)+' ÷ '+C.trim(I)+' = <b>'+C.fmt(t,4)+' s</b>']));
    }
    C.$('out').appendChild(C.copyBtn('out'));
  }
  C.tabs(C.$('tb'),id=>{pane=id; C.$('p-m').hidden=id!=='p-m'; C.$('p-t').hidden=id!=='p-t'; run();});
  C.onEnter(f,run); f.addEventListener('input',run); run();
}
