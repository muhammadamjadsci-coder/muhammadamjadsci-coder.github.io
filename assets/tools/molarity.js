{
  const f = C.$('f'); let pane = 'p-find';
  function getM(fid, mid, pre){
    let M = C.num(mid);
    if(!isNaN(M)) return {M:M};
    const r = C.molarMass(C.val(fid));
    pre.push('M of '+C.pretty(C.val(fid))+' = '+r.M.toFixed(2)+' g/mol');
    return {M:r.M};
  }
  function find(){
    const st = []; let M;
    try { M = getM('a-f','a-M',st).M; } catch(e){ return C.error('out', e.message); }
    const m = C.num('a-m')*C.MASS[C.val('a-mu')], V = C.num('a-v')*C.VOL[C.val('a-vu')];
    if(isNaN(m)||isNaN(V)||V<=0) return C.show('out','<p class="empty">Enter the mass and the volume.</p>');
    const n = m/M, c = n/V;
    st.push('Moles of solute: n = m ÷ M = '+C.fmt(m)+' g ÷ '+M.toFixed(2)+' g/mol = '+C.fmt(n)+' mol');
    st.push('Volume in dm³: '+C.fmt(V)+' dm³');
    st.push('Concentration: c = n ÷ V = '+C.fmt(n)+' ÷ '+C.fmt(V)+' = <b>'+C.fmt(c)+' mol/dm³</b>');
    st.push('Mass concentration = m ÷ V = '+C.fmt(m/V)+' g/dm³');
    C.show('out','<p class="res-label">Molarity</p><p class="big">'+C.fmt(c)+' <small>mol/dm³</small></p><p class="sub">= '+C.fmt(c)+' M = '+C.fmt(m/V)+' g/dm³</p>'+C.steps('Working', st));
    C.$('out').appendChild(C.copyBtn('out'));
  }
  function make(){
    const st = []; let M;
    try { M = getM('b-f','b-M',st).M; } catch(e){ return C.error('out', e.message); }
    const c = C.num('b-c')*C.CONC[C.val('b-cu')], V = C.num('b-v')*C.VOL[C.val('b-vu')];
    if(isNaN(c)||isNaN(V)) return C.show('out','<p class="empty">Enter the concentration and the volume.</p>');
    const n = c*V, m = n*M;
    st.push('Moles needed: n = c × V = '+C.fmt(c)+' mol/dm³ × '+C.fmt(V)+' dm³ = '+C.fmt(n)+' mol');
    st.push('Mass needed: m = n × M = '+C.fmt(n)+' × '+M.toFixed(2)+' = <b>'+C.fmt(m)+' g</b>');
    st.push('Weigh '+C.fmt(m)+' g, dissolve it in less than '+C.fmt(V*1000)+' cm³ of water, pour into a '+C.fmt(V*1000)+' cm³ volumetric flask, rinse in, and fill to the mark.');
    C.show('out','<p class="res-label">Mass to weigh out</p><p class="big">'+C.fmt(m)+' <small>g</small></p><p class="sub">= '+C.fmt(m*1000)+' mg of '+(C.num('b-M')?'solute':C.pretty(C.val('b-f')))+'</p>'+C.steps('Working', st));
    C.$('out').appendChild(C.copyBtn('out'));
  }
  function run(){ (pane==='p-find'?find:make)(); }
  C.tabs(C.$('tb'), id => { pane=id; run(); });
  C.onEnter(f, run); f.addEventListener('input', run); run();
}
