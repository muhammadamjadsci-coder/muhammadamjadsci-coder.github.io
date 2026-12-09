{
  const f=C.$('f'), rad=Math.PI/180; let pane='p-a';
  function head(){ return {lam:Number(C.val('lam')), n:C.num('ord')||1}; }
  function dFrom(tt, lam, n){ return n*lam/(2*Math.sin(tt/2*rad)); }
  function put(label, v, unit, sub, st){ C.show('out','<p class="res-label">'+label+'</p><p class="big">'+v+' <small>'+unit+'</small></p>'+(sub?'<p class="sub">'+sub+'</p>':'')+C.steps('Working',st)); C.$('out').appendChild(C.copyBtn('out')); }
  function lat(){
    const {lam,n}=head(), tt=C.num('a-t'), h=C.num('h'), k=C.num('k'), l=C.num('l');
    if(!(tt>0&&tt<180)) return C.show('out','<p class="empty">Enter 2θ between 0 and 180°.</p>');
    const s=h*h+k*k+l*l; if(!(s>0)) return C.error('out','Enter Miller indices h, k, l (not all zero).');
    const d=dFrom(tt,lam,n), a=d*Math.sqrt(s), V=Math.pow(a,3);
    put('Lattice constant a', a.toFixed(4), 'Å', '= '+(a/10).toFixed(5)+' nm. Unit-cell volume a³ = '+V.toFixed(2)+' Å³', [
      'θ = '+C.fmt(tt/2)+'°, sin θ = '+Math.sin(tt/2*rad).toFixed(5),
      'Bragg\'s law: d = nλ ÷ (2 sin θ) = '+n+' × '+lam+' ÷ (2 × '+Math.sin(tt/2*rad).toFixed(5)+') = '+d.toFixed(4)+' Å',
      'For a cubic cell: a = d × √(h² + k² + l²) = '+d.toFixed(4)+' × √'+s,
      '<b>a = '+a.toFixed(4)+' Å</b>',
      'Tip: average a from several strong peaks, or refine it with Rietveld, for a value you can report.']);
  }
  function dsp(){
    const {lam,n}=head(), tt=C.num('d-t');
    if(!(tt>0&&tt<180)) return C.show('out','<p class="empty">Enter 2θ between 0 and 180°.</p>');
    const d=dFrom(tt,lam,n);
    put('d-spacing', d.toFixed(4), 'Å', '= '+(d/10).toFixed(5)+' nm', ['θ = '+C.fmt(tt/2)+'°','d = nλ ÷ (2 sin θ) = '+n+' × '+lam+' ÷ (2 × '+Math.sin(tt/2*rad).toFixed(5)+')','<b>d = '+d.toFixed(4)+' Å</b>']);
  }
  function two(){
    const {lam,n}=head(), d=C.num('t-d');
    if(!(d>0)) return C.show('out','<p class="empty">Enter a d-spacing in Å.</p>');
    const s=n*lam/(2*d);
    if(s>1) return C.error('out','No peak: nλ/(2d) = '+s.toFixed(3)+' is above 1, so this spacing cannot diffract at this wavelength.');
    const th=Math.asin(s)/rad;
    put('Peak position 2θ', (2*th).toFixed(3), '°', 'θ = '+th.toFixed(3)+'°', ['sin θ = nλ ÷ (2d) = '+n+' × '+lam+' ÷ (2 × '+C.fmt(d)+') = '+s.toFixed(5),'θ = sin⁻¹('+s.toFixed(5)+') = '+th.toFixed(3)+'°','<b>2θ = '+(2*th).toFixed(3)+'°</b>']);
  }
  const fn={'p-a':lat,'p-d':dsp,'p-t':two};
  function run(){ fn[pane](); }
  C.tabs(C.$('tb'), id=>{pane=id; run();});
  C.onEnter(f, run); f.addEventListener('input', run); run();
}
