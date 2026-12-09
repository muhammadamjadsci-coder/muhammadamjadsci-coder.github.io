{
  const f = C.$('f');
  function run(){
    let c1=C.num('c1'), v1=C.num('v1'), c2=C.num('c2'), v2=C.num('v2');
    const cu=C.val('cu'), vu=C.val('vu');
    const miss = [c1,v1,c2,v2].filter(isNaN).length;
    if(miss!==1) return C.show('out','<p class="empty">Fill in exactly three of the four boxes.</p>');
    let name, val, unit, st=['C₁ × V₁ = C₂ × V₂ (the moles of solute do not change when you add water)'];
    if(isNaN(v1)){ v1=c2*v2/c1; name='Volume of stock to take, V₁'; val=v1; unit=vu; st.push('V₁ = C₂ × V₂ ÷ C₁ = '+C.fmt(c2)+' × '+C.fmt(v2)+' ÷ '+C.fmt(c1)); }
    else if(isNaN(c1)){ c1=c2*v2/v1; name='Stock concentration, C₁'; val=c1; unit=cu; st.push('C₁ = C₂ × V₂ ÷ V₁ = '+C.fmt(c2)+' × '+C.fmt(v2)+' ÷ '+C.fmt(v1)); }
    else if(isNaN(c2)){ c2=c1*v1/v2; name='Final concentration, C₂'; val=c2; unit=cu; st.push('C₂ = C₁ × V₁ ÷ V₂ = '+C.fmt(c1)+' × '+C.fmt(v1)+' ÷ '+C.fmt(v2)); }
    else { v2=c1*v1/c2; name='Final total volume, V₂'; val=v2; unit=vu; st.push('V₂ = C₁ × V₁ ÷ C₂ = '+C.fmt(c1)+' × '+C.fmt(v1)+' ÷ '+C.fmt(c2)); }
    st.push('<b>'+name.split(',')[1].trim()+' = '+C.fmt(val)+' '+unit+'</b>');
    const add = v2-v1, df = c1/c2;
    let note = '';
    if(c2>c1) note = '<p class="note">C₂ is bigger than C₁. Adding water can only lower a concentration, so check your numbers.</p>';
    else st.push('Recipe: take '+C.fmt(v1)+' '+vu+' of stock and add '+C.fmt(add)+' '+vu+' of solvent, so the total is '+C.fmt(v2)+' '+vu+'. For accurate work, use a volumetric flask and fill to the mark.');
    C.show('out','<p class="res-label">'+name+'</p><p class="big">'+C.fmt(val)+' <small>'+C.esc(unit)+'</small></p><p class="sub">Dilution factor = '+C.trim(df)+' (a '+C.trim(df)+'-fold dilution)</p>'+note+C.steps('Working', st));
    C.$('out').appendChild(C.copyBtn('out'));
  }
  C.onEnter(f, run); f.addEventListener('input', run);
  C.on('clr','click',()=>{ ['c1','v1','c2','v2'].forEach(i=>C.$(i).value=''); run(); });
  run();
}
