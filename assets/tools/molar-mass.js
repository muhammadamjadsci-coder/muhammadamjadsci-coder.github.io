{
  const f = C.$('f');
  function run(){
    const formula = C.val('formula'), exam = C.val('mode') === 'e', d = exam ? 1 : 3;
    let r;
    try { r = C.molarMass(formula, exam); } catch(e){ C.error('out', e.message); return; }
    const rows = r.rows.map(x => '<tr><td>'+x.el+'</td><td class="n">'+C.trim(x.n)+'</td><td class="n">'+x.ar.toFixed(exam?1:3)+'</td><td class="n">'+x.sub.toFixed(d)+'</td><td class="n">'+x.pct.toFixed(2)+'%</td></tr>').join('');
    const sum = r.rows.map(x => (x.n===1?'':C.trim(x.n)+' × ')+x.ar.toFixed(exam?1:3)).join(' + ');
    C.show('out',
      '<p class="res-label">Molar mass of '+C.pretty(formula)+'</p>'+
      '<p class="big">'+r.M.toFixed(exam?1:2)+' <small>g/mol</small></p>'+
      '<p class="sub">Relative formula mass M<sub>r</sub> = '+r.M.toFixed(exam?1:2)+' (no units)</p>'+
      '<div class="scroll"><table><thead><tr><th>Element</th><th class="n">Atoms</th><th class="n">A<sub>r</sub></th><th class="n">Mass</th><th class="n">% by mass</th></tr></thead><tbody>'+rows+'</tbody></table></div>'+
      C.steps('Working', ['Count the atoms of each element in the formula (numbers after a bracket multiply everything inside it).',
        'Multiply each count by the element\'s relative atomic mass, A<sub>r</sub>.',
        'Add them up: '+sum+' = <b>'+r.M.toFixed(exam?1:2)+' g/mol</b>',
        '% by mass of an element = (its mass ÷ '+r.M.toFixed(exam?1:2)+') × 100']));
    C.$('out').appendChild(C.copyBtn('out'));
  }
  C.onEnter(f, run);
  f.addEventListener('input', run);
  C.$('ex').addEventListener('click', e => { if(e.target.tagName==='BUTTON'){ C.$('formula').value = e.target.textContent; run(); } });
  run();
}
