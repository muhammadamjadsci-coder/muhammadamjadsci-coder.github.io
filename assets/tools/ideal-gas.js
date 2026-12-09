{
  const f=C.$('f'), R=8.314;
  function run(){
    const pu=Number(C.val('Pu')), vu=Number(C.val('Vu')), tc=C.val('Tu')==='C';
    let P=C.num('P')*pu, V=C.num('V')*vu, n=C.num('n'), T=C.num('T');
    if(!isNaN(T) && tc) T+=273.15;
    const miss=[P,V,n,T].filter(isNaN).length;
    if(miss!==1) return C.show('out','<p class="empty">Fill in exactly three of P, V, n and T.</p>');
    if(!isNaN(T) && T<=0) return C.error('out','Temperature must be above absolute zero (0 K, −273.15 °C).');
    const st=['Change everything to SI units: P in Pa, V in m³, T in K. R = 8.314 J K⁻¹ mol⁻¹.'];
    if(!isNaN(P)) st.push('P = '+C.fmt(P)+' Pa');
    if(!isNaN(V)) st.push('V = '+C.fmt(V)+' m³');
    if(!isNaN(T)) st.push('T = '+C.fmt(T,5)+' K'+(tc?' (°C + 273.15)':''));
    let name, shown, unit, si;
    const unitName=id=>C.$(id).selectedOptions[0].textContent;
    if(isNaN(P)){ P=n*R*T/V; si=P; name='Pressure'; shown=P/pu; unit=unitName('Pu'); st.push('P = nRT ÷ V = '+C.fmt(n)+' × 8.314 × '+C.fmt(T,5)+' ÷ '+C.fmt(V)+' = '+C.fmt(P)+' Pa'); }
    else if(isNaN(V)){ V=n*R*T/P; si=V; name='Volume'; shown=V/vu; unit=unitName('Vu'); st.push('V = nRT ÷ P = '+C.fmt(n)+' × 8.314 × '+C.fmt(T,5)+' ÷ '+C.fmt(P)+' = '+C.fmt(V)+' m³'); }
    else if(isNaN(n)){ n=P*V/(R*T); name='Amount of gas'; shown=n; unit='mol'; st.push('n = PV ÷ RT = '+C.fmt(P)+' × '+C.fmt(V)+' ÷ (8.314 × '+C.fmt(T,5)+')'); }
    else { T=P*V/(n*R); name='Temperature'; shown=T; unit='K'; st.push('T = PV ÷ nR = '+C.fmt(P)+' × '+C.fmt(V)+' ÷ ('+C.fmt(n)+' × 8.314)'); }
    st.push('<b>'+name+' = '+C.fmt(shown)+' '+unit+'</b>');
    let sub = name==='Temperature' ? '= '+(T-273.15).toFixed(1)+' °C' : '';
    const gm=C.num('gm');
    if(!isNaN(gm) && n>0){ st.push('Molar mass M = m ÷ n = '+C.fmt(gm)+' ÷ '+C.fmt(n)+' = <b>'+C.fmt(gm/n)+' g/mol</b>'); sub+=(sub?'<br>':'')+'Molar mass of the gas = '+C.fmt(gm/n)+' g/mol'; }
    C.show('out','<p class="res-label">'+name+'</p><p class="big">'+C.fmt(shown)+' <small>'+C.esc(unit)+'</small></p>'+(sub?'<p class="sub">'+sub+'</p>':'')+C.steps('Working (PV = nRT)',st));
    C.$('out').appendChild(C.copyBtn('out'));
  }
  C.onEnter(f, run); f.addEventListener('input', run);
  C.on('clr','click',()=>{ ['P','V','n','T','gm'].forEach(i=>C.$(i).value=''); run(); });
  run();
}
