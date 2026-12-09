{
  const f=C.$('f'); let pane='p-s';
  const lg=Math.log10;
  function res(ph, st, extra){
    const h=Math.pow(10,-ph), poh=14-ph, oh=Math.pow(10,-poh);
    const kind = ph<6.995?'acidic':ph>7.005?'alkaline':'neutral';
    C.show('out','<p class="res-label">pH</p><p class="big">'+ph.toFixed(2)+'</p><p class="sub">The solution is <b>'+kind+'</b>.</p>'+(extra||'')+
      '<table><tbody><tr><td>[H⁺]</td><td class="n">'+C.fmt(h,3)+' mol/dm³</td></tr><tr><td>[OH⁻]</td><td class="n">'+C.fmt(oh,3)+' mol/dm³</td></tr><tr><td>pOH</td><td class="n">'+poh.toFixed(2)+'</td></tr></tbody></table>'+C.steps('Working',st));
    C.$('out').appendChild(C.copyBtn('out'));
  }
  function strong(){
    const c=C.num('s-c'), n=Number(C.val('s-n')), acid=C.val('s-t')==='a';
    if(!(c>0)) return C.show('out','<p class="empty">Enter a concentration above zero.</p>');
    const x=c*n;
    if(x<1e-6){
      // water's own ions matter: [ion] = x/2 + sqrt(x²/4 + Kw)
      const e=x/2+Math.sqrt(x*x/4+1e-14), ph = acid ? -lg(e) : 14+lg(e);
      return res(ph,['This solution is so dilute that the H⁺ and OH⁻ from water itself (about 10⁻⁷ mol/dm³) matter.',
        'Exact '+(acid?'[H⁺]':'[OH⁻]')+' = x/2 + √(x²/4 + K<sub>w</sub>), with x = '+C.fmt(x)+', gives '+C.fmt(e)+' mol/dm³',
        '<b>pH = '+ph.toFixed(2)+'</b>'],'<p class="note">The simple method would give pH '+(acid?(-lg(x)).toFixed(2):(14+lg(x)).toFixed(2))+', which is wrong at this dilution.</p>');
    }
    const warn='';
    if(acid){ const ph=-lg(x); res(ph,['A strong acid ionises fully, so [H⁺] = '+(n>1?n+' × ':'')+C.fmt(c)+' = '+C.fmt(x)+' mol/dm³','pH = −log[H⁺] = −log('+C.fmt(x)+')','<b>pH = '+ph.toFixed(2)+'</b>'],warn); }
    else { const poh=-lg(x), ph=14-poh; res(ph,['A strong base dissociates fully, so [OH⁻] = '+(n>1?n+' × ':'')+C.fmt(c)+' = '+C.fmt(x)+' mol/dm³','pOH = −log[OH⁻] = '+poh.toFixed(2),'pH = 14 − pOH = 14 − '+poh.toFixed(2),'<b>pH = '+ph.toFixed(2)+'</b>'],warn); }
  }
  function weak(){
    const c=C.num('w-c'); let ka=C.num('w-k'); const pka=C.num('w-p');
    if(isNaN(ka) && !isNaN(pka)) ka=Math.pow(10,-pka);
    if(!(c>0) || !(ka>0)) return C.show('out','<p class="empty">Enter the concentration and K<sub>a</sub> (or pK<sub>a</sub>).</p>');
    const ha=Math.sqrt(ka*c), exact=(-ka+Math.sqrt(ka*ka+4*ka*c))/2, ph=-lg(ha), phx=-lg(exact), ion=exact/c*100;
    const extra='<p class="sub">Exact (quadratic) answer: pH = '+phx.toFixed(2)+'. The acid is '+ion.toFixed(2)+'% ionised.</p>'+(ion>5?'<p class="note">More than 5% of the acid ionises, so the short method is less accurate here. Use the exact value.</p>':'');
    res(ph,['K<sub>a</sub> = [H⁺]² ÷ [HA], assuming very little of the acid ionises','[H⁺] = √(K<sub>a</sub> × c) = √('+C.fmt(ka,3)+' × '+C.fmt(c)+') = '+C.fmt(ha,3)+' mol/dm³','pH = −log('+C.fmt(ha,3)+') = <b>'+ph.toFixed(2)+'</b>','Exact method: solve x² + K<sub>a</sub>x − K<sub>a</sub>c = 0 for x = [H⁺] = '+C.fmt(exact,3)+', pH = '+phx.toFixed(2)],extra);
  }
  function buf(){
    let pka=C.num('b-p'); const ka=C.num('b-k'), a=C.num('b-a'), s=C.num('b-s');
    if(isNaN(pka) && ka>0) pka=-lg(ka);
    if(isNaN(pka) || !(a>0) || !(s>0)) return C.show('out','<p class="empty">Enter pK<sub>a</sub> (or K<sub>a</sub>) and both amounts.</p>');
    const ph=pka+lg(s/a);
    res(ph,['Henderson–Hasselbalch: pH = pK<sub>a</sub> + log([A⁻] ÷ [HA])','pH = '+C.fmt(pka)+' + log('+C.fmt(s)+' ÷ '+C.fmt(a)+') = '+C.fmt(pka)+' + ('+lg(s/a).toFixed(3)+')','<b>pH = '+ph.toFixed(2)+'</b>','If both are in the same volume, you can use moles instead of concentrations, because the volume cancels.']);
  }
  function conv(){
    const k=C.val('c-k'), v=C.num('c-v');
    if(isNaN(v)) return C.show('out','<p class="empty">Enter a value.</p>');
    let ph, st;
    if(k==='ph'){ ph=v; st=['[H⁺] = 10<sup>−pH</sup> = 10<sup>−'+C.fmt(v)+'</sup>','pOH = 14 − pH']; }
    else if(k==='poh'){ ph=14-v; st=['pH = 14 − pOH = 14 − '+C.fmt(v)+' = '+ph.toFixed(2)]; }
    else if(k==='h'){ if(!(v>0)) return C.error('out','[H⁺] must be above zero.'); ph=-lg(v); st=['pH = −log[H⁺] = −log('+C.fmt(v,3)+') = '+ph.toFixed(2)]; }
    else { if(!(v>0)) return C.error('out','[OH⁻] must be above zero.'); const poh=-lg(v); ph=14-poh; st=['pOH = −log[OH⁻] = '+poh.toFixed(2),'pH = 14 − pOH = '+ph.toFixed(2)]; }
    res(ph, st.concat(['[H⁺] × [OH⁻] = K<sub>w</sub> = 1.00 × 10⁻¹⁴ at 25 °C']));
  }
  const fn={'p-s':strong,'p-w':weak,'p-b':buf,'p-c':conv};
  function run(){ fn[pane](); }
  C.tabs(C.$('tb'), id=>{pane=id; run();});
  C.onEnter(f, run); f.addEventListener('input', run); run();
}
