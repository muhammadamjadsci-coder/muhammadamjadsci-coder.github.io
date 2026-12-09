{
  const f = C.$('f'); let pane='p-y';
  function warn(p){ return p>100 ? '<p class="note">Above 100% usually means the product was still wet or impure, or a mass was misread.</p>' : ''; }
  function y(){
    const a=C.num('act'), t=C.num('the');
    if(isNaN(a)||isNaN(t)||t<=0) return C.show('out','<p class="empty">Enter both yields.</p>');
    const p=a/t*100;
    C.show('out','<p class="res-label">Percentage yield</p><p class="big">'+p.toFixed(1)+' <small>%</small></p><p class="sub">'+C.fmt(t-a)+' was lost or not formed.</p>'+warn(p)+
      C.steps('Working',['Percentage yield = (actual yield ÷ theoretical yield) × 100','= ('+C.fmt(a)+' ÷ '+C.fmt(t)+') × 100','<b>= '+p.toFixed(1)+'%</b>']));
    C.$('out').appendChild(C.copyBtn('out'));
  }
  function t(){
    let Mr, Mp;
    try{ Mr=C.molarMass(C.val('rf')).M; Mp=C.molarMass(C.val('pf')).M; }catch(e){ return C.error('out', e.message); }
    const m=C.num('rm'), ra=C.num('ra'), pa=C.num('pa'), a=C.num('act2');
    if(isNaN(m)||isNaN(ra)||isNaN(pa)||ra<=0) return C.show('out','<p class="empty">Enter the reactant mass and the equation ratio.</p>');
    const nr=m/Mr, np=nr*pa/ra, mt=np*Mp;
    const st=['Moles of '+C.pretty(C.val('rf'))+' = '+C.fmt(m)+' g ÷ '+Mr.toFixed(2)+' g/mol = '+C.fmt(nr)+' mol',
      'Use the equation ratio '+C.trim(ra)+' : '+C.trim(pa)+'. Moles of '+C.pretty(C.val('pf'))+' = '+C.fmt(nr)+' × '+C.trim(pa)+' ÷ '+C.trim(ra)+' = '+C.fmt(np)+' mol',
      'Theoretical yield = '+C.fmt(np)+' mol × '+Mp.toFixed(2)+' g/mol = <b>'+C.fmt(mt)+' g</b>'];
    let big='<p class="res-label">Theoretical yield of '+C.pretty(C.val('pf'))+'</p><p class="big">'+C.fmt(mt)+' <small>g</small></p>', extra='';
    if(!isNaN(a)){ const p=a/mt*100; st.push('Percentage yield = '+C.fmt(a)+' ÷ '+C.fmt(mt)+' × 100 = <b>'+p.toFixed(1)+'%</b>'); extra='<p class="sub">Percentage yield = <b>'+p.toFixed(1)+'%</b></p>'+warn(p); }
    C.show('out', big+extra+C.steps('Working', st));
    C.$('out').appendChild(C.copyBtn('out'));
  }
  function run(){ (pane==='p-y'?y:t)(); }
  C.tabs(C.$('tb'), id=>{pane=id; run();});
  C.onEnter(f, run); f.addEventListener('input', run); run();
}
