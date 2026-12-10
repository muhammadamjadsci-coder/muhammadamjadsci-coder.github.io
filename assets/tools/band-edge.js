{
  // Absolute (Mulliken) electronegativity of the atoms, eV: (IE + EA)/2, R. G. Pearson, Inorg. Chem. 1988, 27, 734.
  const CHI={H:7.18,Li:3.01,Be:4.9,B:4.29,C:6.27,N:7.30,O:7.54,F:10.41,Na:2.85,Mg:3.75,Al:3.23,Si:4.77,P:5.62,S:6.22,Cl:8.30,
    K:2.42,Ca:2.2,Sc:3.34,Ti:3.45,V:3.6,Cr:3.72,Mn:3.72,Fe:4.06,Co:4.3,Ni:4.40,Cu:4.48,Zn:4.45,Ga:3.2,Ge:4.6,As:5.3,Se:5.89,Br:7.59,
    Rb:2.34,Sr:2.0,Y:3.19,Zr:3.64,Nb:4.0,Mo:3.9,Ru:4.5,Rh:4.30,Pd:4.45,Ag:4.44,Cd:4.33,In:3.1,Sn:4.30,Sb:4.85,Te:5.49,I:6.76,
    Cs:2.18,Ba:2.4,La:3.1,Ta:4.11,W:4.40,Pt:5.6,Au:5.77,Hg:4.91,Tl:3.2,Pb:3.90,Bi:4.69};
  const f=C.$('f'), sg=v=>(v>0?'+':'')+v.toFixed(2);
  const LV=[{v:-0.33,t:'O₂/•O₂⁻ −0.33'},{v:0,t:'H⁺/H₂ 0.00'},{v:1.23,t:'O₂/H₂O +1.23'},{v:1.99,t:'•OH/OH⁻ +1.99'}];
  function mat(fid,gid,xid,Ee,label){
    const form=C.val(fid).trim(), Eg=C.num(gid), xin=C.num(xid);
    if(!form && isNaN(xin)) return null;
    if(!(Eg>0)) throw new Error(label+': enter a band gap above 0 eV.');
    let chi, how;
    if(!isNaN(xin)){ chi=xin; how='χ typed by you = '+xin.toFixed(2)+' eV'; }
    else {
      const p=C.parseFormula(form); let ln=0, N=0; const parts=[];
      for(const el of p.order){ if(CHI[el]===undefined) throw new Error(label+': no electronegativity stored for '+el+'. Type χ for the whole material instead.'); ln+=p.counts[el]*Math.log(CHI[el]); N+=p.counts[el]; parts.push(CHI[el]+(p.counts[el]===1?'':'<sup>'+C.trim(p.counts[el])+'</sup>')); }
      chi=Math.exp(ln/N); how='χ = ('+parts.join(' × ')+')<sup>1/'+C.trim(N)+'</sup> = '+chi.toFixed(2)+' eV';
    }
    const cb=chi-Ee-Eg/2, vb=cb+Eg;
    return {name: form || label, html: form?C.pretty(form):C.esc(label), Eg, chi, cb, vb, how};
  }
  function verdict(m){
    const s=[];
    s.push(m.cb< -0.33 ? 'CB ('+sg(m.cb)+' V) is more negative than −0.33 V, so its electrons <b>can</b> reduce O₂ to •O₂⁻.' : 'CB ('+sg(m.cb)+' V) is not more negative than −0.33 V, so •O₂⁻ is <b>not</b> expected from its electrons.');
    s.push(m.vb>1.99 ? 'VB ('+sg(m.vb)+' V) is more positive than +1.99 V, so its holes <b>can</b> oxidise OH⁻ to •OH.' : 'VB ('+sg(m.vb)+' V) is not more positive than +1.99 V, so its holes cannot make •OH directly.');
    s.push(m.cb<0 && m.vb>1.23 ? 'Its bands straddle both water levels (0 V and +1.23 V), so overall water splitting is possible in principle.' : 'Its bands do not straddle both water levels, so it cannot split water alone.');
    return s;
  }
  function junction(a,b){
    let t;
    if(a.vb<b.cb || b.vb<a.cb) t='<b>Type III (broken gap):</b> the bands do not overlap at all.';
    else if((a.cb>=b.cb && a.vb<=b.vb) || (b.cb>=a.cb && b.vb<=a.vb)){ const o=a.Eg<b.Eg?a:b; t='<b>Type I (straddling):</b> both band edges of '+o.html+' sit inside the gap of the other, so electrons and holes collect in the same material.'; }
    else {
      const hi = a.cb<b.cb ? a : b, lo = hi===a ? b : a;
      t='<b>Type II (staggered):</b> in the usual type-II path, electrons move from the CB of '+hi.html+' ('+sg(hi.cb)+' V) to the CB of '+lo.html+' ('+sg(lo.cb)+' V), and holes move from the VB of '+lo.html+' to the VB of '+hi.html+'. If radical trapping tests show •O₂⁻ and •OH that this path cannot make, a direct Z-scheme (electrons of '+lo.html+' meet holes of '+hi.html+') explains it better.';
    }
    return t;
  }
  function draw(svg, mats){
    function mk(W,H,f){
      const vals=mats.flatMap(m=>[m.cb,m.vb]).concat([-0.33,1.99]), z=n=>Math.round(n*f);
      let lo=Math.floor(Math.min(...vals)*2)/2-0.5, hi=Math.ceil(Math.max(...vals)*2)/2+0.5;
      const T=z(16),B=z(16),L=z(48),R=f>1?z(150):(W<520?96:150), y=v=>T+(v-lo)/(hi-lo)*(H-T-B), sm=f===1&&W<520, bold=f>1?' font-weight="700"':'';
      let h='';
      for(let v=Math.ceil(lo);v<=hi;v+=1){ h+='<text x="'+(L-z(8))+'" y="'+(y(v)+z(4))+'" font-size="'+z(12)+'" text-anchor="end" fill="currentColor"'+(f>1?bold:' opacity=".7"')+'>'+(v>0?'+':'')+v+'</text><line x1="'+L+'" x2="'+(W-R)+'" y1="'+y(v)+'" y2="'+y(v)+'" stroke="currentColor" stroke-opacity=".07"/>'; }
      h+='<text transform="translate('+z(13)+' '+(H/2)+') rotate(-90)" font-size="'+z(12)+'" font-weight="'+(f>1?700:600)+'" text-anchor="middle" fill="currentColor">Potential (V vs NHE)</text>';
      LV.forEach(l=>{ h+='<line x1="'+L+'" x2="'+(W-R+z(6))+'" y1="'+y(l.v)+'" y2="'+y(l.v)+'" stroke="#1f9e89" stroke-dasharray="'+z(5)+' '+z(4)+'" stroke-width="'+(1.5*f)+'"/><text x="'+(W-R+z(10))+'" y="'+(y(l.v)+z(4))+'" font-size="'+(sm?10:z(12))+'" fill="#1f9e89"'+bold+'>'+l.t+'</text>'; });
      const n=mats.length, bw=Math.min(z(120),(W-L-R)/(n*2)), gap=(W-L-R-n*bw)/(n+1);
      mats.forEach((m,i)=>{
        const x=L+gap+(bw+gap)*i, c=i?'#e08a00':'#0b1f4b';
        h+='<rect x="'+x+'" y="'+(y(m.cb)-z(22))+'" width="'+bw+'" height="'+z(22)+'" rx="'+z(4)+'" fill="'+c+'"/><rect x="'+x+'" y="'+y(m.vb)+'" width="'+bw+'" height="'+z(22)+'" rx="'+z(4)+'" fill="'+c+'" fill-opacity=".55"/>';
        h+='<text x="'+(x+bw/2)+'" y="'+(y(m.cb)-z(7))+'" font-size="'+z(12)+'" font-weight="700" text-anchor="middle" fill="#fff">CB '+sg(m.cb)+'</text><text x="'+(x+bw/2)+'" y="'+(y(m.vb)+z(15))+'" font-size="'+z(12)+'" font-weight="700" text-anchor="middle" fill="#fff">VB '+sg(m.vb)+'</text>';
        h+='<line x1="'+(x+bw/2)+'" x2="'+(x+bw/2)+'" y1="'+(y(m.cb)+2)+'" y2="'+(y(m.vb)-2)+'" stroke="'+c+'" stroke-width="'+f+'" stroke-dasharray="'+z(3)+' '+z(3)+'"/><text x="'+(x+bw/2+z(6))+'" y="'+((y(m.cb)+y(m.vb))/2)+'" font-size="'+z(12)+'" fill="currentColor"'+bold+'>'+m.Eg.toFixed(2)+' eV</text>';
        h+='<text x="'+(x+bw/2)+'" y="'+(y(m.vb)+z(40))+'" font-size="'+z(13)+'" font-weight="700" text-anchor="middle" fill="currentColor">'+C.esc(C.subs(m.name))+'</text>';
      });
      return h;
    }
    function d(){ const W=svg.clientWidth, H=svg.clientHeight; if(!W||!H) return; svg.innerHTML=mk(W,H,1); }
    if(svg._ro) svg._ro.disconnect(); const ro=new ResizeObserver(d); ro.observe(svg); svg._ro=ro; d();
    C.downloadBar(svg, ()=>C.wrapSvg(mk(1100,780,1.9),1100,780),
      ()=>['Material,chi (eV),Eg (eV),E_CB (V vs NHE),E_VB (V vs NHE)'].concat(mats.map(m=>'"'+m.name.replace(/"/g,'""')+'",'+m.chi.toFixed(3)+','+m.Eg.toFixed(3)+','+m.cb.toFixed(3)+','+m.vb.toFixed(3))).join('\r\n'));
  }
  function run(){
    const Ee=Number(C.val('ee')); let a,b;
    try{ a=mat('a-f','a-g','a-x',Ee,'Material 1'); b=mat('b-f','b-g','b-x',Ee,'Material 2'); }catch(e){ return C.error('out',e.message); }
    if(!a) return C.show('out','<p class="empty">Enter a formula (or χ) and a band gap.</p>');
    const ms=b?[a,b]:[a];
    const rows=ms.map(m=>'<tr><td>'+m.html+'</td><td class="n">'+m.chi.toFixed(2)+'</td><td class="n">'+m.Eg.toFixed(2)+'</td><td class="n"><b>'+sg(m.cb)+'</b></td><td class="n"><b>'+sg(m.vb)+'</b></td></tr>').join('');
    const st=[a.how, 'E<sub>CB</sub> = χ − E<sub>e</sub> − ½E<sub>g</sub> = '+a.chi.toFixed(2)+' − '+Ee+' − '+(a.Eg/2).toFixed(2)+' = <b>'+sg(a.cb)+' V</b>', 'E<sub>VB</sub> = E<sub>CB</sub> + E<sub>g</sub> = '+sg(a.cb)+' + '+a.Eg.toFixed(2)+' = <b>'+sg(a.vb)+' V</b> (vs NHE)', 'Check: E<sub>g</sub> = E<sub>VB</sub> − E<sub>CB</sub> = '+(a.vb-a.cb).toFixed(2)+' eV. A band gap written as E<sub>CB</sub> − E<sub>VB</sub> would come out negative, which is a common error.'];
    C.show('out','<p class="res-label">Band edges of '+a.html+' (V vs NHE)</p><p class="big">'+sg(a.cb)+' <small>CB</small> · '+sg(a.vb)+' <small>VB</small></p><p class="sub">χ = '+a.chi.toFixed(2)+' eV, E<sub>g</sub> = '+a.Eg.toFixed(2)+' eV</p>'+
      '<div class="fig" style="min-height:360px"><svg id="bd" role="img" aria-label="Band edge diagram with redox potentials"></svg></div>'+
      '<div class="scroll"><table><thead><tr><th>Material</th><th class="n">χ (eV)</th><th class="n">E<sub>g</sub> (eV)</th><th class="n">E<sub>CB</sub> (V)</th><th class="n">E<sub>VB</sub> (V)</th></tr></thead><tbody>'+rows+'</tbody></table></div>'+
      C.steps('What '+a.name+' can do', verdict(a))+(b?C.steps('What '+b.name+' can do', verdict(b))+'<div class="steps"><h3>Heterojunction type</h3><p style="margin:0">'+junction(a,b)+'</p></div>':'')+C.steps('Working for '+a.name, st)+
      '<p class="note">This is an estimate from the Mulliken method. Mott–Schottky or XPS valence-band measurements give experimental values. Edges also shift by about −0.059 V per pH unit.</p>');
    C.$('out').appendChild(C.copyBtn('out'));
    draw(C.$('bd'), ms);
  }
  C.onEnter(f,run); f.addEventListener('input',run); run();
}
