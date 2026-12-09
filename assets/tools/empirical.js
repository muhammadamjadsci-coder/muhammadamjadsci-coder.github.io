{
  const f = C.$('f'), box = C.$('rows'); let k = 0;
  function addRow(el, v){
    k++; const d = document.createElement('div'); d.className='row'; d.style.gridTemplateColumns='minmax(0,1fr) minmax(0,1fr) 46px';
    d.innerHTML='<div><label for="e'+k+'">Element</label><input id="e'+k+'" class="el" value="'+(el||'')+'" spellcheck="false" autocapitalize="off"></div><div><label for="v'+k+'">Amount</label><input id="v'+k+'" class="v" value="'+(v||'')+'" inputmode="decimal"></div><div style="align-self:end"><button type="button" class="btn ghost" aria-label="Remove row" style="padding:0;width:46px">×</button></div>';
    d.querySelector('button').addEventListener('click',()=>{ d.remove(); run(); });
    box.appendChild(d);
  }
  function sub(n){ return n===1 ? '' : '<sub>'+n+'</sub>'; }
  function run(){
    const data=[];
    for(const r of box.querySelectorAll('.row')){
      const el=r.querySelector('.el').value.trim(), v=Number(r.querySelector('.v').value);
      if(!el && !r.querySelector('.v').value.trim()) continue;
      if(C.AR[el]===undefined) return C.error('out','"'+el+'" is not an element symbol. Use capitals correctly, e.g. Cl, not CL.');
      if(!(v>0)) return C.error('out','Enter a positive amount for '+el+'.');
      data.push({el, v, ar:C.AR[el]});
    }
    if(data.length<2) return C.show('out','<p class="empty">Enter at least two elements.</p>');
    const tot=data.reduce((s,d)=>s+d.v,0);
    data.forEach(d=>d.n=d.v/d.ar);
    const min=Math.min(...data.map(d=>d.n));
    data.forEach(d=>d.r=d.n/min);
    let mult=0;
    for(let m=1;m<=12;m++){ if(data.every(d=>Math.abs(d.r*m-Math.round(d.r*m))<=0.1)){ mult=m; break; } }
    let note='';
    if(!mult){ mult=1; note='<p class="note">The ratios are not close to whole numbers. Check the data: rounding or a missing element (often oxygen) causes this.</p>'; }
    data.forEach(d=>d.w=Math.max(1,Math.round(d.r*mult)));
    const emp=data.map(d=>d.el+sub(d.w)).join('');
    const Me=data.reduce((s,d)=>s+d.w*d.ar,0);
    let mol='', molStep='';
    const Mr=C.num('mr');
    if(!isNaN(Mr)){
      const x=Mr/Me, xr=Math.round(x);
      if(xr>=1 && Math.abs(x-xr)<0.1){ mol=data.map(d=>d.el+sub(d.w*xr)).join(''); molStep='Molecular formula: M ÷ M(empirical) = '+C.fmt(Mr)+' ÷ '+Me.toFixed(2)+' = '+x.toFixed(2)+' ≈ '+xr+', so multiply every number by '+xr+': <b>'+mol+'</b>'; }
      else molStep='The molar mass '+C.fmt(Mr)+' is not a whole-number multiple of '+Me.toFixed(2)+' ('+x.toFixed(2)+'). Check the molar mass.';
    }
    if(C.val('kind')==='pct' && Math.abs(tot-100)>1.5) note+='<p class="note">Your percentages add up to '+C.fmt(tot)+'%, not 100%. If one element is missing (often oxygen), add it as 100 − the rest.</p>';
    const rows=data.map(d=>'<tr><td>'+d.el+'</td><td class="n">'+C.fmt(d.v)+'</td><td class="n">'+d.ar.toFixed(3)+'</td><td class="n">'+d.n.toFixed(4)+'</td><td class="n">'+d.r.toFixed(3)+'</td><td class="n">'+(d.r*mult).toFixed(2)+'</td><td class="n"><b>'+d.w+'</b></td></tr>').join('');
    const st=['Divide each amount by the element\'s A<sub>r</sub> to get moles.','Divide every mole value by the smallest one ('+min.toFixed(4)+').',
      mult>1?'The ratios are not all whole numbers, so multiply all of them by '+mult+'.':'The ratios are already close to whole numbers.','Round to whole numbers: <b>'+emp+'</b>'];
    if(molStep) st.push(molStep);
    C.show('out','<p class="res-label">'+(mol?'Molecular formula':'Empirical formula')+'</p><p class="big">'+(mol||emp)+'</p><p class="sub">'+(mol?'Empirical formula: '+emp+' (M = '+Me.toFixed(2)+' g/mol)':'M of empirical formula = '+Me.toFixed(2)+' g/mol')+'</p>'+note+
      '<div class="scroll"><table><thead><tr><th>El.</th><th class="n">'+(C.val('kind')==='pct'?'%':'g')+'</th><th class="n">A<sub>r</sub></th><th class="n">Moles</th><th class="n">÷ smallest</th><th class="n">× '+mult+'</th><th class="n">Whole</th></tr></thead><tbody>'+rows+'</tbody></table></div>'+C.steps('Working', st));
    C.$('out').appendChild(C.copyBtn('out'));
  }
  [['C','40.0'],['H','6.7'],['O','53.3']].forEach(r=>addRow(r[0],r[1]));
  C.on('add','click',()=>{ addRow('',''); });
  C.onEnter(f, run); f.addEventListener('input', run); run();
}
