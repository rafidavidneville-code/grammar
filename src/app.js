{
const $=s=>document.querySelector(s);
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const DAG='ּ',SHVA='ְ',MARKS=/[֑-ׇ]/g;
const BGD='בגדכפת',SOF={'כ':'ך','מ':'ם','נ':'ן','פ':'ף','צ':'ץ'},UNSOF={'ך':'כ','ם':'מ','ן':'נ','ף':'פ','ץ':'צ'};
const isL=c=>c>='א'&&c<='ת';
const L=window.LANGS,G=window.GLOSS,GC=window.GCATS;
const ORDER=['bh','ba','mh','mod'];

/* ---------- engine ---------- */
function parseRoot(s){return (String(s).match(/[א-ת][ׁׂ]?/g)||[]).map(l=>{const b=UNSOF[l[0]]||l[0];return b==='ש'&&l.length===1?'שׁ':b+l.slice(1)}).slice(0,3)}
function finalize(o){let i=o.length-1;while(i>=0&&!isL(o[i]))i--;if(i<0)return o;const c=o[i];
 if(SOF[c]){o=o.slice(0,i)+SOF[c]+o.slice(i+1);if(c==='כ'&&!/[ְ-ׇֻ]/.test(o.slice(i+1)))o=o.slice(0,i+1)+SHVA+o.slice(i+1)}return o}
function fill(t,root){
 if(t==='-')return t;let o='';
 for(let i=0;i<t.length;i++){const c=t[i];
  if(c>='1'&&c<='3'){const R=root[c-1]||'?';o+=R;if(t[i+1]==='~'){i++;if(BGD.includes(R[0]))o+=DAG}}
  else o+=c}
 const r3=root[2];
 if(r3&&'נת'.includes(r3[0])){const q=o.lastIndexOf('|');
  if(q>-1&&o[q+1]===r3[0]&&o.slice(0,q).endsWith(r3+SHVA)){let st=o.slice(0,q-1),rest=o.slice(q+2);const lead=(rest.match(/^[֑-ׇ]*/)||[''])[0];if(!lead.includes(DAG))st+=DAG;o=st+'|'+rest}}
 return finalize(o)}
function parts(s){let pre='',suf='',st=s;const p=st.indexOf('+');if(p>-1){pre=st.slice(0,p);st=st.slice(p+1)}
 const q=st.indexOf('|');if(q>-1){suf=st.slice(q+1);st=st.slice(0,q)}
 const lm=(suf.match(/^[֑-ׇ]*/)||[''])[0];if(lm){st+=lm;suf=suf.slice(lm.length)}
 return{pre,st,suf}}
const HRUN=/[◌֐-׿יִ-ﭏ]+(?:[ ־\-·\/][◌֐-׿יִ-ﭏ]+)*/g;
function bidi(html){return String(html).split(/(<[^>]+>)/).map((p,i)=>i%2?p:p.replace(HRUN,m=>`<span class="hw">${m}</span>`)).join('')}
const plain=s=>s.replace(/[+|]/g,'');
const strip=s=>s.replace(MARKS,'');

/* ---------- labels & glosses ---------- */
const PL={'1cs':'1st sg.','2ms':'2nd m. sg.','2fs':'2nd f. sg.','3ms':'3rd m. sg.','3fs':'3rd f. sg.','1cp':'1st pl.','2mp':'2nd m. pl.','2fp':'2nd f. pl.','2cp':'2nd pl.','3mp':'3rd m. pl.','3fp':'3rd f. pl.','3cp':'3rd pl.',ms:'m. sg.',fs:'f. sg.',mp:'m. pl.',fp:'f. pl.',cp:'pl.',c:'construct',a:'absolute',i:'with לְ'};
const PLONG={'1cs':'first person singular','2ms':'second person masculine singular','2fs':'second person feminine singular','3ms':'third person masculine singular','3fs':'third person feminine singular','1cp':'first person plural','2mp':'second person masculine plural','2fp':'second person feminine plural','2cp':'second person plural (common)','3mp':'third person masculine plural','3fp':'third person feminine plural','3cp':'third person plural (common)',ms:'masculine singular',fs:'feminine singular',mp:'masculine plural',fp:'feminine plural',cp:'plural (common)',c:'infinitive construct',a:'infinitive absolute',i:'infinitive'};
const SUBJ={'1cs':'I','2ms':'you','2fs':'you','3ms':'he','3fs':'she','1cp':'we','2mp':'you all','2fp':'you all','2cp':'you all','3mp':'they','3fp':'they','3cp':'they'};
const SELF={'1cs':'myself','2ms':'yourself','2fs':'yourself','3ms':'himself','3fs':'herself','1cp':'ourselves','2mp':'yourselves','2fp':'yourselves','2cp':'yourselves','3mp':'themselves','3fp':'themselves','3cp':'themselves',ms:'yourself',fs:'yourself',mp:'yourselves',fp:'yourselves',cp:'yourselves'};
const cap=s=>s.charAt(0).toUpperCase()+s.slice(1);
function gloss(g,kind,p){if(!g)return'';
 const sg=p==='1cs'||p==='3ms'||p==='3fs';
 const f=x=>x.replace(/\{was\}/g,sg?'was':'were').replace(/\{self\}/g,SELF[p]||'oneself');
 const S=SUBJ[p]||'';
 switch(kind){
  case'past':return f(`${S} ${g.p}`);
  case'wayy':return f(`and ${S} ${g.p}`);
  case'fut':return f(`${S} will ${g.v}`);
  case'imv':return f(cap(g.v)+'!');
  case'prs':return f(`${S} ${p==='1cs'?'am':sg?'is':'are'} ${g.i}`);
  case'ptc':case'pres':return f(g.i).replace('{self}','oneself');
  case'ptp':return g.n||'';
  case'inf':return p==='a'?f(`${g.i} (emphatic)`):f(`to ${g.v}`).replace('yourself','oneself');
 }return''}

/* ---------- state ---------- */
const st={lang:'bh',view:'verbs',bin:{},weak:{},root:{},nik:true,aff:true,gl:true,sel:null};
try{Object.assign(st,JSON.parse(localStorage.getItem('hva')||'{}'))}catch(e){}
const save=()=>{try{localStorage.setItem('hva',JSON.stringify({nik:st.nik,aff:st.aff,gl:st.gl}))}catch(e){}};
let REG=[];
const VIEWS=[['about','Overview','Overview'],['verbs','Verb patterns','Patterns'],['weak','Irregular roots','Irregular'],['parts','Prefixes & particles','Particles']];
const SHORT={bh:'Biblical',ba:'Talmudic',mh:'Mishnaic',mod:'Modern'};
const seg=v=>`<div class="seg" role="tablist" aria-label="Irregular roots view"><button role="tab" aria-selected="${v==='weak'}" data-view="weak">By class</button><button role="tab" aria-selected="${v==='derived'}" data-view="derived">Across all patterns</button></div>`;

/* ---------- rendering helpers ---------- */
function fmt(s){if(s==='-'||!s)return'<span class="dash">—</span>';const{pre,st:s2,suf}=parts(s);
 const n=x=>st.nik?x:strip(x);
 return `${pre?`<span class="pre">${esc(n(pre))}</span>`:''}${esc(n(s2))}${suf?`<span class="suf">${esc(n(suf))}</span>`:''}`}
function formBtn(s,meta){if(s==='-'||!s)return'<span class="dash">—</span>';REG.push(Object.assign({s},meta));return `<button class="f${st.aff?' aff':''}" data-i="${REG.length-1}">${fmt(s)}</button>`}
const term=(k,txt)=>G[k]?`<button class="term" data-term="${k}">${esc(txt||G[k].t)}</button>`:esc(txt||k);

function tenseCards(lang,forms,meta,gl){
 return '<div class="grid">'+lang.tenses.filter(T=>forms[T.k]).map(T=>{
  const ps=(lang.persons[T.k]||'').split(' ');const fs=forms[T.k].split(' ');
  const rows=ps.map((p,i)=>{const s=fs[i];if(s===undefined)return'';const g=st.gl?gloss(gl,T.kind,p):'';
   return `<tr><td class="p">${esc(PL[p]||p)}<span class="he">${esc(lang.pron[p]||'')}</span></td><td>${formBtn(s,Object.assign({p,T:T.n,kind:T.kind,g},meta))}</td>${st.gl?`<td class="g">${esc(g)}</td>`:''}</tr>`}).join('');
  return `<div class="card"><h3>${term(T.term,T.n)}<small>${esc(T.sub||'')}</small></h3>${T.use?`<p class="use">${bidi(esc(T.use))}</p>`:''}<table><tbody>${rows}</tbody></table></div>`}).join('')+'</div>'}

function detectWeak(r,lang){const w=[];if(r.length<3)return['Enter three root letters.'];
 const b=r.map(x=>x[0]);const gut='אהחע';
 if(gut.includes(b[0]))w.push('first letter is a guttural');if(gut.includes(b[1])||b[1]==='ר')w.push('middle letter is a guttural or ר (cannot take דָּגֵשׁ)');
 if('חע'.includes(b[2]))w.push('last letter is a guttural');if(b[2]==='א')w.push('last letter is א (ל״א)');if(b[2]==='ה'||b[2]==='י')w.push('last letter is ה/י (ל״ה / ל״י)');
 if(b[0]==='נ')w.push('first letter is נ (פ״נ: it assimilates)');if(b[0]==='י'||b[0]==='ו')w.push('first letter is י/ו (פ״י/Waw)');if(b[1]==='ו'||b[1]==='י')w.push('middle letter is ו/י (hollow root)');if(b[1]===b[2])w.push('last two letters are the same (geminate)');
 return w}

/* ---------- views ---------- */
function vAbout(lang){
 return `<section class="blk"><div class="head"><div><h2>${esc(lang.name)}</h2></div><div class="he big">${esc(lang.heb)}</div></div>${bidi(lang.intro)}
 <div class="facts">${lang.facts.map(f=>`<div><b>${esc(f[0])}</b>${bidi(f[1])}</div>`).join('')}</div>
 <h3 style="margin:10px 0">The verb patterns (בִּנְיָנִים) at a glance</h3>${howto('Every verb is a root placed into one of these patterns. Each pattern adds its own kind of meaning. Tap a name to open its full chart.')}
 <div class="scroll"><table class="dtab stack"><thead><tr><th>Pattern</th><th>Code</th><th>Type</th><th>Basic meaning</th><th>Example (${esc(lang.persons[lang.tenses[0].k].split(' ').includes('3ms')?'3rd m. sg., ':'')}${esc(lang.tenses[0].n)})</th></tr></thead><tbody>
 ${lang.binyanim.map((b,i)=>{const root=parseRoot(b.root);const ps=lang.persons[lang.tenses[0].k].split(' ');const j=Math.max(0,ps.indexOf('3ms'));const t=b.t[lang.tenses[0].k];const s=t?fill(t.split(' ')[j],root):'-';
  return `<tr><td><button class="btn" data-gobin="${i}"><span class="he">${esc(b.heb)}</span> ${esc(b.name)}</button></td><td>${codeBadge(b.code)}</td><td>${term(b.termKey||'binyan',b.stem)}</td><td>${bidi(esc(b.short))}</td><td>${formBtn(s,{bin:b.heb,p:ps[j],T:lang.tenses[0].n,kind:lang.tenses[0].kind,g:st.gl?gloss(b.gl,lang.tenses[0].kind,ps[j]):''})}</td></tr>`}).join('')}
 </tbody></table></div></section>`}

function notesCards(html){if(!html)return'';
 const ps=html.replace(/^\s*<p>/,'').replace(/<\/p>\s*$/,'').split(/<\/p>\s*<p>/);
 return `<h3 class="sech">Things to notice</h3><div class="ncards">${ps.map(p=>{let h='Good to know',body=p;const m=p.match(/^<b>([^<]+?)<\/b>\s*:?\s*/);
  if(m&&/[:?]$/.test(m[1].trim())||m&&/^<b>[^<]+<\/b>\s*:/.test(p)){h=m[1].replace(/[:\s]+$/,'');body=p.slice(m[0].length);body=body.charAt(0).toUpperCase()+body.slice(1)}
  return `<div class="ncard"><h4>${bidi(h)}</h4><p>${bidi(body)}</p></div>`}).join('')}</div>`}
const SC=window.STEMCODES||{};
const codeBadge=c=>c?`<button class="code" data-term="stemcodes" title="${esc((SC[c]||[''])[0])}">${esc(c)}</button>`:'';
const codeLine=c=>c&&SC[c]?`<p class="codeline">Scholarly code ${codeBadge(c)} — from ${esc(SC[c][0])}. ${bidi(esc(SC[c][1]))} <button class="term" data-term="stemcodes">How the codes work</button></p>`:'';
function howto(t){return `<p class="howto">${bidi(t)}</p>`}
function infoBlocks(items){return `<div class="iblocks">${items.filter(x=>x[1]).map(([h,b,cls])=>`<div class="iblock ${cls||''}"><h4>${h}</h4><p>${bidi(b)}</p></div>`).join('')}</div>`}
function vVerbs(lang){
 const bi=st.bin[st.lang]||0,b=lang.binyanim[bi];const key=st.lang+bi;
 const rootStr=st.root[key]||b.root;const root=parseRoot(rootStr);const isDef=rootStr===b.root;
 const warn=detectWeak(root);const forms={};for(const k in b.t)forms[k]=b.t[k].split(' ').map(t=>fill(t,root)).join(' ');
 return howto('Choose a verb pattern (בִּנְיָן). Each card below is one tense or form, with a row for each person. <span class="kp">Prefix</span> and <span class="ks">suffix</span> are coloured; “—” means the form doesn’t exist. Tap any form to see how it’s built.')+
 `<div class="chips" role="tablist">${lang.binyanim.map((x,i)=>`<button class="chip" role="tab" aria-selected="${i===bi}" data-bin="${i}"><span class="he">${esc(x.heb)}</span><small>${esc(x.name)}</small></button>`).join('')}</div>
 <div class="head"><div><h2>${esc(b.name)}</h2><p class="kicker">${bidi(esc(b.short))} · ${term(b.gt||'binyan','About this pattern')}</p></div><div class="he big">${esc(b.heb)}</div></div>
 ${codeLine(b.code)}
 ${infoBlocks([['What it does',b.meaning],['How to recognise it',b.spot,'spot']])}
 <div class="rootbox"><label for="rootIn">Root:</label><input id="rootIn" value="${esc(rootStr)}" maxlength="8" aria-label="Root letters" autocomplete="off">
 ${lang.presets.map(r=>`<button class="btn he" data-root="${esc(r)}">${esc(r)}</button>`).join('')}<button class="btn" data-root="${esc(b.root)}">Reset</button>
 <span style="color:var(--mute);font-size:15px">${isDef?`Example root <span class="he">${esc(b.root)}</span> “${esc(b.gl.v.replace(/^be /,''))}”`:'Your root — English meanings hidden'}</span></div>
 ${warn.length&&!isDef?`<p class="warn">Careful: ${bidi(esc(warn.join('; ')))}. This chart shows the regular pattern only — see <button class="term" data-go="weak">Irregular roots</button>.</p>`:''}
 ${tenseCards(lang,forms,{bin:b.heb+(b.code?' · '+b.code:'')},isDef?b.gl:null)}
 ${notesCards(b.notes)}`}

function vWeak(lang){
 const wi=st.weak[st.lang]||0,w=lang.weak[wi];
 return seg('weak')+howto('A <b>weak root</b> has a letter that drops out, merges or turns into a vowel, so its forms look irregular. Each class has its own full table in the simple pattern ('+esc(lang.weakBin)+'), so you can compare it line by line with the regular verb.')+
 `<div class="chips" role="tablist">${lang.weak.map((x,i)=>`<button class="chip" role="tab" aria-selected="${i===wi}" data-weak="${i}"><span class="he">${esc(x.heb)}</span><small>${bidi(esc(x.name))}</small></button>`).join('')}</div>
 <div class="head"><div><h2>${bidi(esc(w.name))}</h2><p class="kicker">${esc(lang.weakBin)} · root <span class="he" style="font-size:20px;color:var(--ink)">${esc(w.root)}</span> “${esc(w.gl.v)}” · ${term(w.gt||'weak','About this class')}</p></div><div class="he big">${esc(w.heb)}</div></div>
 ${infoBlocks([['What’s irregular',w.desc],['How to recognise it',w.spot,'spot']])}
 ${tenseCards(lang,w.t,{bin:lang.weakBin+' · '+w.name},w.gl)}
 ${notesCards(w.notes)}`}

function vDerived(lang){const d=lang.derived;
 return seg('derived')+`<h2>Irregular roots across all patterns</h2>`+howto('<b>Why this table:</b> “By class” shows each weak class only in the simple pattern. This grid gives the three forms you meet first in every other pattern, so you can recognise a weak verb whichever בִּנְיָן it is in. Tap any form for details.')+`<p class="meaning">${bidi(d.intro)}</p>
 <div class="scroll"><table class="dtab"><thead><tr><th>Root class</th>${d.cols.map(c=>{const bb=lang.binyanim.find(x=>x.heb===c);return `<th><span class="he" style="font-size:18px">${esc(c)}</span>${bb&&bb.code?' '+codeBadge(bb.code):''}</th>`}).join('')}</tr></thead><tbody>
 ${d.rows.map(r=>`<tr><th style="text-align:start">${bidi(esc(r[0]))}<br><small class="he" style="font-weight:400">${esc(r[1])}</small></th>${r[2].map((c,ci)=>{if(!c)return`<td class="reg">regular</td>`;const fs=c.split(' ');return `<td>${fs.map((s,k)=>formBtn(s,{bin:d.cols[ci]+' · '+r[0],T:d.labels[k],p:d.lp[k],kind:''})).join('')}</td>`}).join('')}</tr>`).join('')}
 </tbody></table></div><p style="color:var(--mute);font-size:15px">Each cell, top to bottom: ${esc(d.labels.join(' · '))}. “regular” means the root behaves like the regular verb in that pattern.</p>`}

function vParts(lang){
 return howto('The small words and endings that attach to the front and back of words. Learning to spot them lets you peel a word down to its stem — and many are among the most common words in the texts. Tap a dotted heading for its full explanation.')+lang.particles.map(sec=>`<section class="blk"><h2 style="font-size:24px;margin-bottom:6px">${sec.term?term(sec.term,sec.title):esc(sec.title)}</h2>${sec.intro?`<p>${bidi(sec.intro)}</p>`:''}
 <div class="scroll"><table class="ptab stack"><thead><tr><th>Form</th><th>What it is</th><th>English</th></tr></thead><tbody>${sec.rows.map(r=>`<tr><td class="h">${formBtn(r[0],{T:sec.title,p:'',lbl:r[1],g:r[2],kind:'part'})}</td><td class="l">${bidi(esc(r[1]))}</td><td>${bidi(esc(r[2]))}</td></tr>`).join('')}</tbody></table></div></section>`).join('')}

const LNAME={bh:'Biblical',ba:'Talmudic Aramaic',mh:'Mishnaic',mod:'Modern'};
function exHTML(t,only){const ls=only&&only!=='all'?[only]:ORDER;return ls.filter(l=>t.x&&t.x[l]).map(l=>`<div class="hx">${ls.length>1?`<span class="tag">${esc(LNAME[l])}</span>`:''}${t.x[l].map(p=>`<span class="hp"><span class="he">${esc(p[0])}</span> <span class="gl2">${bidi(esc(p[1]))}</span></span>`).join('')}</div>`).join('')}
function termDetail(k,only){const t=G[k];const ex=exHTML(t,only);const more=only&&only!=='all'&&t.x&&Object.keys(t.x).length>1;
 return `<div class="mhd"><div class="he mhe">${esc(t.h)}</div><h2 id="mt">${bidi(esc(t.t))}</h2><div class="mmeta"><span class="cat">${esc(GC[t.c]||'')}</span><span class="used">Used in: ${t.L.map(l=>esc(LNAME[l])).join(' · ')}</span></div></div>
 <p class="brief">${bidi(esc(t.b))}</p>${t.code?codeLine(t.code):''}<p class="def">${bidi(esc(t.d))}</p>${t.tbl?`<div class="scroll"><table class="ctab"><thead><tr><th>Code</th><th>Comes from</th><th>Marks</th><th>Hebrew / Aramaic</th></tr></thead><tbody>${t.tbl.map(r=>`<tr><td><span class="code">${esc(r[0])}</span></td><td>${esc(r[1])}</td><td>${esc(r[2])}</td><td>${bidi(esc(r[3]))}</td></tr>`).join('')}</tbody></table></div>`:''}
 <div class="ex"><b class="lbl">In English</b><ul>${t.en.map(e=>`<li>${bidi(e)}</li>`).join('')}</ul></div>
 ${ex?`<div class="hxs"><b class="lbl">In ${only&&only!=='all'?esc(LNAME[only]):'each form of Hebrew'}</b>${ex}</div>`:''}
 ${t.n?`<p class="note">${bidi(esc(t.n))}</p>`:''}
 <div class="mact">${more?`<button class="btn" data-term="${k}" data-only="all">Examples from every form</button>`:''}${st.lang!=='terms'?`<button class="btn" data-goterm="${k}">Open the dictionary</button>`:''}</div>`}
function termItem(k){const t=G[k];return `<button class="tcard" data-term="${k}" aria-haspopup="dialog"><span class="tt"><b>${bidi(esc(t.t))}${t.code?` <span class="code">${esc(t.code)}</span>`:''}</b><span class="he">${esc(t.h)}</span></span><span class="tb">${bidi(esc(t.b))}</span><span class="tmore">More detail →</span></button>`}
function vTerms(){const q=(st.q||'').toLowerCase(),fl=st.tl||'all',fc=st.tc||'all';
 const ks=Object.keys(G).filter(k=>{const t=G[k];if(fl!=='all'&&!t.L.includes(fl))return false;if(fc!=='all'&&t.c!==fc)return false;if(!q)return true;
  return (t.t+' '+t.h+' '+t.b+' '+t.d+' '+t.en.join(' ')+' '+Object.values(t.x||{}).flat(2).join(' ')).toLowerCase().includes(q)});
 const byCat=Object.keys(GC).filter(c=>fc==='all'||c===fc).map(c=>{const kk=ks.filter(k=>G[k].c===c);return kk.length?`<h3 class="cath">${esc(GC[c])} <small>${kk.length}</small></h3><div class="tgrid">${kk.map(k=>termItem(k)).join('')}</div>`:''}).join('');
 return `<h2>Grammar dictionary</h2><p class="meaning">Every grammar term used on this site, with its Hebrew name and a one-line meaning. Tap a term for the full explanation, English examples and pointed Hebrew and Aramaic examples.</p>
 <div class="dfilt"><input class="search" id="q" type="search" placeholder="Search in English or Hebrew" value="${esc(st.q||'')}" aria-label="Search terms">
 <label class="sel"><span>Form</span><select id="selTl">${['all',...ORDER].map(l=>`<option value="${l}"${fl===l?' selected':''}>${l==='all'?'All forms':esc(LNAME[l])}</option>`).join('')}</select></label>
 <label class="sel"><span>Topic</span><select id="selTc">${['all',...Object.keys(GC)].map(c=>`<option value="${c}"${fc===c?' selected':''}>${c==='all'?'All topics':esc(GC[c])}</option>`).join('')}</select></label></div>
 <p class="count">${ks.length} term${ks.length===1?'':'s'}${fl!=='all'?' used in '+esc(LNAME[fl]):''}</p>
 ${byCat||'<p>No terms match. Try clearing the search or a filter.</p>'}`}

/* ---------- panel ---------- */
function openPanel(html){$('#pbody').innerHTML=html;$('#panel').classList.add('open')}
const PFX={1:{'א':'person prefix: 1st sg. “I”','ת':'person prefix: “you”, or “she”','י':'person prefix: “he / they”','נ':'person prefix: “we” (in Talmudic Aramaic also “he / they”)','ל':'person prefix: “he / they” (Talmudic Aramaic)'}};
const PRE={'ה':'pattern marker: causative (הִפְעִיל), reflexive (הִתְפַּעֵל), or the command/infinitive of נִפְעַל','נ':'pattern marker of נִפְעַל / נִתְפַּעֵל (passive)','ת':'the t of the reflexive / passive patterns (הִתְ־, אִיתְ־, נִתְ־)','מ':'participle marker: “one who …”, “…-ing”','ל':'“to …” — the infinitive prefix','א':'pattern marker of the Aramaic causative (אַפְעֵיל) or of אִיתְ־ (passive)','י':'vowel letter — spelling only, not a separate prefix','ו':'“and” (in Biblical narrative, the consecutive ו)','ש':'“that / which”','ד':'“that / which / of” (Aramaic)'};
function explainPre(pre,kind){const ls=[...strip(pre)];const out=[];let i=0;
 if(ls[0]==='ו'&&kind==='wayy'){out.push('ו — “and”: the consecutive ו that turns this into narrative past');i=1}
 if((kind==='fut'||kind==='wayy')&&PFX[1][ls[i]]){out.push(`${ls[i]} — ${PFX[1][ls[i]]}`);i++}
 for(;i<ls.length;i++){const c=ls[i];out.push(c+' — '+(PRE[c]||'prefix'))}
 return out}
function showForm(o){const{pre,st:s2,suf}=parts(o.s);const full=plain(o.s);
 const bd=[];if(pre)bd.push(`<span class="pre"><b>${esc(pre)}</b><small>prefix</small></span>`);bd.push(`<span><b>${esc(s2)}</b><small>stem</small></span>`);if(suf)bd.push(`<span class="suf"><b>${esc(suf)}</b><small>suffix</small></span>`);
 const notes=[];if(pre&&o.kind!=='part')notes.push(...explainPre(pre,o.kind));
 if(suf&&o.kind!=='part')notes.push(`${strip(suf)||suf} — ending that marks ${PLONG[o.p]||'person, gender and number'}`);
 const sp='speechSynthesis' in window;
 openPanel(`<div class="big he">${esc(st.nik?full:strip(full))}</div>
 <div class="row">${sp?`<button class="btn" data-say="${esc(full)}">▶ Hear it</button>`:''}<button class="btn" data-copy="${esc(full)}">Copy</button></div>
 ${(pre||suf)?`<div class="bd">${bd.join('')}</div>`:''}
 <dl>${o.bin?`<dt>Pattern</dt><dd>${bidi(esc(o.bin))}</dd>`:''}${o.T?`<dt>Form</dt><dd>${esc(o.T)}</dd>`:''}${o.p&&PLONG[o.p]?`<dt>Person</dt><dd>${esc(PLONG[o.p])}</dd>`:''}${o.lbl?`<dt>What</dt><dd>${bidi(esc(o.lbl))}</dd>`:''}${o.g?`<dt>English</dt><dd>${bidi(esc(o.g))}</dd>`:''}<dt>Without vowels</dt><dd class="he" style="font-size:22px">${esc(strip(full))}</dd></dl>
 ${notes.length?`<h3 style="margin:14px 0 4px;font-size:16px">How it’s built</h3><ul style="margin:0;padding-inline-start:20px;font-size:15px">${notes.map(n=>`<li>${bidi(esc(n))}</li>`).join('')}</ul>`:''}
 ${sp?'':''}`)}
let lastFocus=null;
function closeModal(){const m=$('#modal');if(m.hidden)return;m.hidden=true;document.body.style.overflow='';if(lastFocus&&document.contains(lastFocus))lastFocus.focus()}
function showTerm(k,only){const t=G[k];if(!t)return;
 if(!only)only=st.lang==='terms'?(st.tl||'all'):(t.x&&t.x[st.lang]?st.lang:'all');
 const m=$('#modal');if(m.hidden)lastFocus=document.activeElement;
 $('#mbody').innerHTML=termDetail(k,only);m.hidden=false;document.body.style.overflow='hidden';$('#mbody').scrollTop=0;$('.mbox').scrollTop=0;$('#mx').focus()}

/* ---------- main render ---------- */
function render(){REG=[];document.body.dataset.lang=st.lang;const isT=st.lang==='terms';
 $('#langs').innerHTML=ORDER.map(k=>`<button class="lang" aria-pressed="${st.lang===k}" data-lang="${k}" title="${esc(L[k].name)} · ${esc(L[k].heb)}"><span class="dot"></span>${esc(SHORT[k])}</button>`).join('');
 $('#dictb').setAttribute('aria-pressed',isT);$('#disp').hidden=isT;if(isT)$('#disp').open=false;
 if(isT){$('#views').innerHTML='';$('#main').innerHTML=vTerms();return}
 const lang=L[st.lang];
 $('#views').innerHTML=`<span class="vlang he">${esc(lang.heb)}</span>`+VIEWS.map(([k,n,sh])=>`<button role="tab" aria-selected="${st.view===k||(k==='weak'&&st.view==='derived')}" data-view="${k}"><span class="lf">${esc(n)}</span><span class="ls">${esc(sh)}</span></button>`).join('');
 $('#main').innerHTML=({about:vAbout,verbs:vVerbs,weak:vWeak,derived:vDerived,parts:vParts}[st.view]||vVerbs)(lang);
 $('#tNik').checked=st.nik;$('#tAff').checked=st.aff;$('#tGl').checked=st.gl}
function setHash(){const h=st.lang==='terms'?'terms':st.lang+'-'+st.view;if(location.hash.slice(1)!==h)history.replaceState(null,'','#'+h)}
function fromHash(){const h=location.hash.slice(1);if(!h)return;if(h==='terms'){st.lang='terms';return}const[a,b]=h.split('-');if(L[a])st.lang=a;if(b&&(b==='derived'||VIEWS.some(v=>v[0]===b)))st.view=b}
fromHash();

document.addEventListener('click',e=>{const dp=$('#disp');if(dp.open&&!e.target.closest('#disp'))dp.open=false;if(e.target.classList.contains('mbg')){closeModal();return}const t=e.target.closest('button');if(!t)return;
 if(t.id==='mx'){closeModal();return}const d=t.dataset;
 if(d.lang){st.lang=d.lang;$('#pbody').innerHTML=`<p class="empty" style="color:var(--mute)">Tap any Hebrew or Aramaic form to see its parts, its person and its meaning. Tap a dotted-underlined word to see what that grammar term means.</p>`;$('#panel').classList.remove('open');render();setHash();return}
 if(d.view){st.view=d.view;render();setHash();return}
 if(d.bin){st.bin[st.lang]=+d.bin;render();return}
 if(d.gobin){st.bin[st.lang]=+d.gobin;st.view='verbs';render();setHash();scrollTo(0,0);return}
 if(d.weak){st.weak[st.lang]=+d.weak;render();return}
 if(d.go){st.view=d.go;render();setHash();return}
 if(d.root!==undefined){st.root[st.lang+(st.bin[st.lang]||0)]=d.root;render();return}
 if(d.i!==undefined){document.querySelectorAll('.f.on').forEach(x=>x.classList.remove('on'));t.classList.add('on');showForm(REG[+d.i]);return}
 if(d.term){showTerm(d.term,d.only);return}
 if(d.tl){st.tl=d.tl;render();return}
 if(d.tc){st.tc=d.tc;render();return}
 if(d.goterm){closeModal();st.tl=L[st.lang]?st.lang:(st.tl||'all');st.tc='all';st.lang='terms';st.q=G[d.goterm].t;render();setHash();scrollTo(0,0);return}
 if(d.say){try{const u=new SpeechSynthesisUtterance(d.say);u.lang='he-IL';u.rate=.8;speechSynthesis.cancel();speechSynthesis.speak(u)}catch(err){}return}
 if(d.copy){try{navigator.clipboard.writeText(d.copy).then(()=>{t.textContent='Copied'},()=>{})}catch(err){}return}
 if(t.id==='px'){$('#panel').classList.remove('open')}});
document.addEventListener('input',e=>{
 if(e.target.id==='rootIn'){const v=e.target.value;if(parseRoot(v).length===3){st.root[st.lang+(st.bin[st.lang]||0)]=v;const pos=e.target.selectionStart;render();const i=$('#rootIn');if(i){i.focus();try{i.setSelectionRange(pos,pos)}catch(err){}}}}
 if(e.target.id==='q'){st.q=e.target.value;const pos=e.target.selectionStart;render();const i=$('#q');i.focus();try{i.setSelectionRange(pos,pos)}catch(err){}}
 if(e.target.id==='tNik'){st.nik=e.target.checked;save();render()}
 if(e.target.id==='tAff'){st.aff=e.target.checked;save();render()}
 if(e.target.id==='tGl'){st.gl=e.target.checked;save();render()}});
document.addEventListener('keydown',e=>{if(e.key==='Escape'){if($('#disp').open){$('#disp').open=false;$('#disp summary').focus();return}if(!$('#modal').hidden)closeModal();else $('#panel').classList.remove('open')}
 if(e.key==='Tab'&&!$('#modal').hidden){const f=[...$('.mbox').querySelectorAll('button')];if(!f.length)return;const a=f[0],z=f[f.length-1];if(e.shiftKey&&document.activeElement===a){e.preventDefault();z.focus()}else if(!e.shiftKey&&document.activeElement===z){e.preventDefault();a.focus()}}});
document.addEventListener('change',e=>{if(e.target.id==='selTl'){st.tl=e.target.value;render()}if(e.target.id==='selTc'){st.tc=e.target.value;render()}});
addEventListener('hashchange',()=>{fromHash();render()});
render();
window.__engine={fill,parseRoot,parts,plain};
}
