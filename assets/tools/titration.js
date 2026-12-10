{
  const f=C.$('f');
  function concordant(t){
    // largest group of titres within 0.10 cm3 of each other; ties: smallest spread
    let best=null;
    for(let mask=1; mask<(1<<t.length); mask++){
      const g=t.filter((_,i)=>mask&(1<<i)); if(g.length<2) continue;
      const sp=Math.max(...g)-Math.min(...g); if(sp>0.1001) continue;
      if(!best||g.length>best.g.length||(g.length===best.g.length&&sp<best.sp)) best={g,sp};
    }
    return best;
  }
  function run(){
    const titres=['t1','t2','t3'].map(C.num).filter(x=>!isNaN(x)&&x>0);
    const cb=C.num('cb'), va=C.num('va'), a=C.num('a'), b=C.num('b'), vt=C.num('vt'), rough=C.num('r');
    if(!titres.length||[cb,va,a,b].some(x=>!(x>0))) return C.show('out','<p class="empty">Enter at least one titre, the burette concentration, the flask volume and the equation ratio.</p>');
    const cc=concordant(titres); let note='';
    const used = cc ? cc.g : titres;
    if(!cc) note='<p class="note">No two titres agree within 0.10 cm³, so the mean below uses all titres. In an exam you would repeat the titration.</p>';
    const left=titres.filter(x=>!used.includes(x));
    const mean=Math.round(used.reduce((s,x)=>s+x,0)/used.length*100+1e-7)/100;
    const nb=cb*mean/1000, na=nb*b/a, ca=na/(va/1000);
    let mass='', st=[
      'Concordant titres (within 0.10 cm³): '+used.map(x=>x.toFixed(2)).join(', ')+(left.length?'. Left out: '+left.map(x=>x.toFixed(2)).join(', '):'')+(isNaN(rough)?'':'. The rough titre ('+rough.toFixed(2)+') is never used.'),
      'Mean titre = '+mean.toFixed(2)+' cm³',
      'Moles in burette solution used = '+C.trim(cb)+' × '+mean.toFixed(2)+' ÷ 1000 = '+C.fmt(nb,3)+' mol',
      'Use the ratio '+C.trim(a)+' : '+C.trim(b)+'. Moles in flask = '+C.fmt(nb,3)+' × '+C.trim(b)+' ÷ '+C.trim(a)+' = '+C.fmt(na,3)+' mol',
      'Concentration in flask = '+C.fmt(na,3)+' ÷ ('+C.trim(va)+' ÷ 1000) = <b>'+C.fmt(ca,3)+' mol/dm³</b>'];
    if(vt>0){ const nt=na*vt/va; st.push('Moles in the whole '+C.trim(vt)+' cm³ = '+C.fmt(na,3)+' × '+C.trim(vt)+' ÷ '+C.trim(va)+' = '+C.fmt(nt,3)+' mol');
      const fl=C.val('fl').trim(); if(fl){ try{ const M=C.molarMass(fl).M; st.push('Mass of '+C.pretty(fl)+' in it = '+C.fmt(nt,3)+' × '+M.toFixed(2)+' = '+C.fmt(nt*M,3)+' g'); mass='Mass in '+C.trim(vt)+' cm³ = '+C.fmt(nt*M,3)+' g. '; }catch(e){ note+='<p class="note">'+C.esc(e.message)+'</p>'; } } }
    const fl=C.val('fl').trim(); let gdm='';
    if(fl){ try{ gdm=' = '+C.fmt(ca*C.molarMass(fl).M,3)+' g/dm³'; }catch(e){} }
    C.show('out','<p class="res-label">Concentration of the flask solution</p><p class="big">'+C.fmt(ca,3)+' <small>mol/dm³</small></p><p class="sub">'+mass+'Mean titre '+mean.toFixed(2)+' cm³'+gdm+'.</p>'+note+C.steps('Working',st));
    C.$('out').appendChild(C.copyBtn('out'));
  }
  C.onEnter(f,run); f.addEventListener('input',run); run();
}
