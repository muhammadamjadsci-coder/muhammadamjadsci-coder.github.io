{
  const f = C.$('f'); let pane = 'p-mass';
  const need = '<p class="empty">Fill in exactly two of the three boxes. Leave the one you want to find empty.</p>';
  function out(label, value, unit, sub, st){
    C.show('out', '<p class="res-label">'+label+'</p><p class="big">'+value+' <small>'+unit+'</small></p>'+(sub?'<p class="sub">'+sub+'</p>':'')+C.steps('Working', st));
    C.$('out').appendChild(C.copyBtn('out'));
  }
  function mass(){
    let n = C.num('m-n'), M = C.num('m-M'), mu = C.MASS[C.val('m-mu')], m = C.num('m-m')*mu, Mf = '';
    if(isNaN(M) && C.val('m-f').trim()){
      try { M = C.molarMass(C.val('m-f')).M; Mf = 'M of '+C.pretty(C.val('m-f'))+' = '+M.toFixed(2)+' g/mol (from the formula)'; }
      catch(e){ return C.error('out', e.message); }
    }
    const known = [!isNaN(n), !isNaN(m), !isNaN(M)].filter(Boolean).length;
    if(known === 3) return C.show('out', '<p class="empty">All three are filled. Empty the one you want to find. To find M, empty both the M box and the formula box.</p>');
    if(known !== 2) return C.show('out', need);
    const pre = Mf ? [Mf] : [];
    if(isNaN(n)){ n = m/M; out('Amount of substance', C.fmt(n), 'mol', '', pre.concat(['n = m ÷ M', 'n = '+C.fmt(m)+' g ÷ '+C.fmt(M,5)+' g/mol', '<b>n = '+C.fmt(n)+' mol</b>'])); }
    else if(isNaN(m)){ m = n*M; out('Mass', C.fmt(m/mu), C.val('m-mu'), C.val('m-mu')!=='g' ? '= '+C.fmt(m)+' g' : '', pre.concat(['m = n × M', 'm = '+C.fmt(n)+' mol × '+C.fmt(M,5)+' g/mol', '<b>m = '+C.fmt(m)+' g</b>'])); }
    else { M = m/n; out('Molar mass', C.fmt(M), 'g/mol', 'Compare this with the M<sub>r</sub> of your suspected compound.', ['M = m ÷ n', 'M = '+C.fmt(m)+' g ÷ '+C.fmt(n)+' mol', '<b>M = '+C.fmt(M)+' g/mol</b>']); }
  }
  function sol(){
    let n = C.num('s-n'), cu = C.CONC[C.val('s-cu')], vu = C.VOL[C.val('s-vu')], c = C.num('s-c')*cu, V = C.num('s-v')*vu;
    const known = [!isNaN(n), !isNaN(c), !isNaN(V)].filter(Boolean).length;
    if(known !== 2) return C.show('out', need);
    const vs = C.val('s-vu')==='cm3' ? [C.fmt(C.num('s-v'))+' cm³ ÷ 1000 = '+C.fmt(V)+' dm³ (always change cm³ to dm³ first)'] : [];
    if(isNaN(n)){ n = c*V; out('Amount of substance', C.fmt(n), 'mol', '= '+C.fmt(n*1000)+' mmol', vs.concat(['n = c × V', 'n = '+C.fmt(c)+' mol/dm³ × '+C.fmt(V)+' dm³', '<b>n = '+C.fmt(n)+' mol</b>'])); }
    else if(isNaN(c)){ c = n/V; out('Concentration', C.fmt(c), 'mol/dm³', '', vs.concat(['c = n ÷ V', 'c = '+C.fmt(n)+' mol ÷ '+C.fmt(V)+' dm³', '<b>c = '+C.fmt(c)+' mol/dm³</b>'])); }
    else { V = n/c; out('Volume', C.fmt(V*1000), 'cm³', '= '+C.fmt(V)+' dm³', ['V = n ÷ c', 'V = '+C.fmt(n)+' mol ÷ '+C.fmt(c)+' mol/dm³', '<b>V = '+C.fmt(V)+' dm³ = '+C.fmt(V*1000)+' cm³</b>']); }
  }
  function gas(){
    let n = C.num('g-n'), vu = C.VOL[C.val('g-vu')], V = C.num('g-v')*vu, Vm = Number(C.val('g-c'));
    const known = [!isNaN(n), !isNaN(V)].filter(Boolean).length;
    if(known !== 1) return C.show('out', '<p class="empty">Fill in either moles or volume, and leave the other empty.</p>');
    const vs = C.val('g-vu')==='cm3' && !isNaN(V) ? [C.fmt(C.num('g-v'))+' cm³ ÷ 1000 = '+C.fmt(V)+' dm³'] : [];
    if(isNaN(n)){ n = V/Vm; out('Amount of gas', C.fmt(n), 'mol', '', vs.concat(['n = V ÷ V<sub>m</sub>, where V<sub>m</sub> = '+Vm+' dm³/mol at these conditions', 'n = '+C.fmt(V)+' dm³ ÷ '+Vm+' dm³/mol', '<b>n = '+C.fmt(n)+' mol</b>'])); }
    else { V = n*Vm; out('Volume of gas', C.fmt(V), 'dm³', '= '+C.fmt(V*1000)+' cm³', ['V = n × V<sub>m</sub>', 'V = '+C.fmt(n)+' mol × '+Vm+' dm³/mol', '<b>V = '+C.fmt(V)+' dm³</b>']); }
  }
  function part(){
    let n = C.num('p-n'), N = C.num('p-N');
    const known = [!isNaN(n), !isNaN(N)].filter(Boolean).length;
    if(known !== 1) return C.show('out', '<p class="empty">Fill in either moles or number of particles, and leave the other empty.</p>');
    if(isNaN(N)){ N = n*C.NA; out('Number of particles', C.fmt(N), '', '', ['N = n × N<sub>A</sub>, where N<sub>A</sub> = 6.022 × 10²³ per mol (Avogadro constant)', 'N = '+C.fmt(n)+' × 6.022 × 10²³', '<b>N = '+C.fmt(N)+'</b>', 'Particles can be atoms, molecules or ions. For atoms inside a molecule, multiply by the atoms per molecule.']); }
    else { n = N/C.NA; out('Amount of substance', C.fmt(n), 'mol', '', ['n = N ÷ N<sub>A</sub>', 'n = '+C.fmt(N)+' ÷ 6.022 × 10²³', '<b>n = '+C.fmt(n)+' mol</b>']); }
  }
  const fn = {'p-mass':mass, 'p-sol':sol, 'p-gas':gas, 'p-part':part};
  function run(){ fn[pane](); }
  C.tabs(C.$('tb'), id => { pane = id; run(); });
  C.onEnter(f, run); f.addEventListener('input', run);
  C.on('clr','click', () => { C.$(pane).querySelectorAll('input').forEach(i => i.value=''); run(); });
  run();
}
