{
const $=s=>document.querySelector(s);
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const DAG='ּ',SHVA='ְ',MARKS=/[֑-ׇ]/g;
const BGD='בגדכפת',SOF={'כ':'ך','מ':'ם','נ':'ן','פ':'ף','צ':'ץ'},UNSOF={'ך':'כ','ם':'מ','ן':'נ','ף':'פ','ץ':'צ'};
const isL=c=>c>='א'&&c<='ת';
const L=window.LANGS,G=window.GLOSS,GC=window.GCATS;
const ORDER=['mod','ba','bh','mh'];

/* ---------- engine ---------- */
function parseRoot(s){return (String(s).match(/[א-ת][ׁׂ]?/g)||[]).map(l=>{const b=UNSOF[l[0]]||l[0];return b==='ש'&&l.length===1?'שׁ':b+l.slice(1)}).slice(0,3)}
function finalize(o){let i=o.length-1;while(i>=0&&!isL(o[i]))i--;if(i<0)return o;const c=o[i];
 if(SOF[c]){o=o.slice(0,i)+SOF[c]+o.slice(i+1);if(c==='כ'&&!/[ְ-ׇֻ]/.test(o.slice(i+1)))o=o.slice(0,i+1)+SHVA+o.slice(i+1)}return o}
function fill(t,root){
 if(t==='-')return t;let o='';
 /* reflexive t-stems: a first root letter ס ש swaps places with the ת (הִשְׁתַּמֵּשׁ); צ turns it into ט (הִצְטַלֵּם), ז into ד (הִזְדַּקֵּן) */
 const r1=root[0]&&root[0][0];
 if(r1&&'סשצז'.includes(r1))t=t.replace(/תְ\+1~?([ְ-ׇ]*)/,(m,v)=>'+1'+SHVA+(r1==='צ'?'ט'+v:r1==='ז'?'ד'+v+DAG:'ת'+v+DAG));
 for(let i=0;i<t.length;i++){const c=t[i];
  if(c>='1'&&c<='3'){const R=root[c-1]||'?';o+=R;if(t[i+1]==='~'){i++;if(BGD.includes(R[0]))o+=DAG}}
  else o+=c}
 const r3=root[2];
 if(r3&&'נת'.includes(r3[0])){const q=o.lastIndexOf('|');
  if(q>-1&&o[q+1]===r3[0]&&o.slice(0,q).endsWith(r3+SHVA)&&(r3[0]==='ת'||o.startsWith('וּ',q+2))){let st=o.slice(0,q-1),rest=o.slice(q+2);const lead=(rest.match(/^[֑-ׇ]*/)||[''])[0];if(!lead.includes(DAG))st+=DAG;o=st+'|'+rest}}
 return finalize(o)}
function parts(s){let pre='',suf='',st=s;const p=st.lastIndexOf('+');if(p>-1){pre=st.slice(0,p).replace(/\+/g,'');st=st.slice(p+1)}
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

/* ---------- engine II: roots, irregular comparison, English forms ---------- */
const RT=window.ROOTS||{};
const NFC=x=>plain(x).normalize('NFC');
const baseL=c=>UNSOF[c]||c;
function letters(s){const out=[];for(const c of s){if(isL(c))out.push({c,m:''});else if(/[֑-ׇ]/.test(c)&&out.length)out[out.length-1].m+=c;else out.push({c,m:'',raw:true})}return out}
/* turn a pointed paradigm form into a template with 1 2 3 in place of the paradigm root letters */
function toTpl(form,proot){if(!form||form==='-')return form;
 let pre='',stem=form,suf='';const p=stem.indexOf('+');if(p>-1){pre=stem.slice(0,p);stem=stem.slice(p+1)}const q=stem.indexOf('|');if(q>-1){suf=stem.slice(q);stem=stem.slice(0,q)}
 const P=letters(pre).filter(x=>!x.raw),S=letters(stem);const W=[...P,...S.filter(x=>!x.raw)];
 let out=pre?pre+'+':'',k=0,g=P.length;
 for(const x of S){if(x.raw){out+=x.c;continue}
  let idx=-1;for(let j=k;j<proot.length;j++)if(baseL(x.c)===proot[j]){idx=j;break}
  if(idx>-1){k=idx+1;const hasD=x.m.includes(DAG);const m=x.m.replace(DAG,'').replace(/[ׁׂ]/g,'');
   const pv=W[g-1],pp=W[g-2];const lene=g===0||(!!pv&&pv.m.includes(SHVA)&&g-1!==0&&!pv.m.includes(DAG)&&!!pp&&!pp.m.includes(SHVA)&&g-2<P.length);
   let d='';if(hasD)d=(BGD.includes(baseL(x.c))&&lene)?'~':DAG;else if(!BGD.includes(baseL(x.c))&&lene)d='~';
   out+=(idx+1)+d+m}else out+=x.c+x.m;
  g++}
 return out+suf}
const aVar=t=>t.replace(/2(~?)(וֹ|ֹ)/g,'2$1ַ');
const AV=['impf','wayy','imv','fut'];
function strongForms(lang,b,root,v){const f={};const simple=b===lang.binyanim[0];
 for(const k in b.t)f[k]=b.t[k].split(' ').map(t=>fill(!v||!simple?t:AV.includes(k)?aVar(t):v==='ai'&&k==='inf'?t.replace(/2(~?)ֹ/g,'2$1ַ'):t,root)).join(' ');return f}
const rootOf=e=>parseRoot(e.rp||e.r);
const paradigm=(lang,like)=>lang.weak.find(w=>strip(w.root)===strip(like));
/* full tables of a root of class cls (WEAK.clsOf) in a derived pattern b, built from the regular templates */
const LKOF=lang=>ORDER.find(k=>L[k]===lang);
function weakForms(lang,b,cls,root){const t=window.WEAK&&WEAK.tpls(LKOF(lang),lang,b,cls,root);if(!t)return null;const f={};for(const k in t)f[k]=t[k].split(' ').map(x=>x==='-'?x:fill(x,root)).join(' ');return f}
const clsOfE=(lang,e)=>e.like?WEAK.clsOf(LKOF(lang),paradigm(lang,e.like)):'';
/* forms of a dictionary root in one pattern: {k:'f1 f2…'} or {pp:'a b c'} */
function rootForms(lang,e,bk){const b=lang.binyanim.find(x=>x.gt===bk);if(!b)return null;
 if(b!==lang.binyanim[0]&&window.WEAK){const f=weakForms(lang,b,clsOfE(lang,e),rootOf(e));if(f)return f}
 if(e.pp&&e.pp[bk])return{pp:e.pp[bk]};
 if(e.like&&b===lang.binyanim[0]){const w=paradigm(lang,e.like);if(!w)return null;
  if(strip(w.root)===strip(e.r))return Object.assign({},w.t);
  const pr=parseRoot(w.root).map(l=>l[0]),r=rootOf(e),f={};
  for(const k in w.t)f[k]=w.t[k].split(' ').map(x=>x==='-'?x:fill(toTpl(x,pr),r)).join(' ');return f}
 return strongForms(lang,b,rootOf(e),e.v)}
/* the regular pattern applied blindly — used to spot irregular forms */
function naiveForms(lang,rootStr,v){return strongForms(lang,lang.binyanim[0],parseRoot(rootStr),v)}
/* what the regular pattern would give, to highlight the forms that break it (null for regular roots in the simple pattern) */
function cmpFor(lang,e,b){if(b===lang.binyanim[0])return e.like?naiveForms(lang,e.rp||e.r,e.v):null;return strongForms(lang,b,rootOf(e))}
function diffN(lang,f,cmp){if(!f||!cmp)return 0;let n=0;for(const k in f){if(!cmp[k]||!lang.persons[k]||typeof f[k]!=='string')continue;const a=f[k].split(' '),c=cmp[k].split(' ');a.forEach((x,i)=>{if(x!=='-'&&c[i]&&c[i]!=='-'&&NFC(x)!==NFC(c[i]))n++})}return n}

/* English verb forms for a meaning such as “write”, “be written”, “go out” */
const IRR={be:['was','been'],write:['wrote','written'],keep:['kept','kept'],sit:['sat','sat'],teach:['taught','taught'],meet:['met','met'],wear:['wore','worn'],get:['got','got'],tell:['told','told'],speak:['spoke','spoken'],bring:['brought','brought'],pay:['paid','paid'],repay:['repaid','repaid'],grow:['grew','grown'],break:['broke','broken'],steal:['stole','stolen'],make:['made','made'],give:['gave','given'],take:['took','taken'],go:['went','gone'],come:['came','come'],see:['saw','seen'],do:['did','done'],say:['said','said'],know:['knew','known'],build:['built','built'],buy:['bought','bought'],read:['read','read'],eat:['ate','eaten'],stand:['stood','stood'],fall:['fell','fallen'],hear:['heard','heard'],find:['found','found'],rise:['rose','risen'],arise:['arose','arisen'],put:['put','put'],sing:['sang','sung'],throw:['threw','thrown'],hold:['held','held'],leave:['left','left'],send:['sent','sent'],run:['ran','run'],lead:['led','led'],set:['set','set'],sell:['sold','sold'],bite:['bit','bitten'],feed:['fed','fed'],shut:['shut','shut'],show:['showed','shown'],understand:['understood','understood'],let:['let','let'],cut:['cut','cut'],lie:['lay','lain'],lay:['laid','laid'],ride:['rode','ridden'],draw:['drew','drawn'],dwell:['dwelt','dwelt'],seek:['sought','sought'],hide:['hid','hidden'],bear:['bore','borne'],become:['became','become'],fly:['flew','flown'],forget:['forgot','forgotten'],strike:['struck','struck'],catch:['caught','caught'],spread:['spread','spread'],think:['thought','thought'],weave:['wove','woven'],dig:['dug','dug'],swear:['swore','sworn'],shear:['sheared','shorn'],feel:['felt','felt'],lose:['lost','lost'],choose:['chose','chosen'],forgive:['forgave','forgiven'],hang:['hung','hung'],light:['lit','lit']};
const DBL=['sit','get','put','run','set','shut','cut','let','stop','plan','hit','begin','forget','win','dig','rob','grab','tap','tip','drop','step','chop','trim','skip','swim'];
function engVerb(w){const ir=IRR[w];let p,n,i;
 if(ir){p=ir[0];n=ir[1]}else{p=/e$/.test(w)?w+'d':/[^aeiou]y$/.test(w)?w.slice(0,-1)+'ied':DBL.includes(w)?w+w.slice(-1)+'ed':w+'ed';n=p}
 i=w==='be'?'being':/ie$/.test(w)?w.slice(0,-2)+'ying':/[^e]e$/.test(w)?w.slice(0,-1)+'ing':DBL.includes(w)?w+w.slice(-1)+'ing':w+'ing';return{p,n,i}}
function engl(m){if(!m)return null;m=m.split(/[;,]/)[0].trim().replace(/\boneself\b/,'{self}');
 if(/^be /.test(m)){const r=m.slice(3);return{v:m,p:'{was} '+r,i:'being '+r,n:r}}
 const [w,...rest]=m.split(' ');const R=rest.length?' '+rest.join(' '):'';const e=engVerb(w);return{v:m,p:e.p+R,i:e.i+R,n:e.n+R}}

/* ---------- state ---------- */
const st={lang:ORDER[0],view:'verbs',bin:{},weak:{},root:{},exr:{},nik:true,aff:true,gl:true,sel:null,dtab:'verbs',prefsAt:0};
try{const o=JSON.parse(localStorage.getItem('hva')||'{}');for(const k of ['nik','aff','gl','prefsAt'])if(k in o)st[k]=o[k]}catch(e){}
const saveLocal=()=>{try{localStorage.setItem('hva',JSON.stringify({nik:st.nik,aff:st.aff,gl:st.gl,prefsAt:st.prefsAt}))}catch(e){}};
const save=()=>{st.prefsAt=Date.now();saveLocal();queueSync()};
let REG=[];
const VIEWS=[['about','Overview','Overview'],['verbs','Verb patterns','Patterns'],['weak','Irregular roots','Irregular'],['parts','Prefixes & particles','Particles']];
const SHORT={bh:'Biblical',ba:'Talmudic',mh:'Mishnaic',mod:'Modern'};
const LNAME={bh:'Biblical',ba:'Talmudic Aramaic',mh:'Mishnaic',mod:'Modern'};

/* ---------- rendering helpers ---------- */
function fmt(s){if(s==='-'||!s)return'<span class="dash">—</span>';const{pre,st:s2,suf}=parts(s);
 const n=x=>st.nik?x:strip(x);
 return `${pre?`<span class="pre">${esc(n(pre))}</span>`:''}${esc(n(s2))}${suf?`<span class="suf">${esc(n(suf))}</span>`:''}`}
function formBtn(s,meta,cls){if(s==='-'||!s)return'<span class="dash">—</span>';REG.push(Object.assign({s},meta));return `<button class="f${st.aff?' aff':''}${cls?' '+cls:''}" data-i="${REG.length-1}">${fmt(s)}</button>`}
const term=(k,txt)=>G[k]?`<button class="term" data-term="${k}">${esc(txt||G[k].t)}</button>`:esc(txt||k);


function detectWeak(r,lang){const w=[];if(r.length<3)return['Enter three root letters.'];
 const b=r.map(x=>x[0]);const gut='אהחע';
 if(gut.includes(b[0]))w.push('first letter is a guttural');if(gut.includes(b[1])||b[1]==='ר')w.push('middle letter is a guttural or ר (cannot take דָּגֵשׁ)');
 if('חע'.includes(b[2]))w.push('last letter is a guttural');if(b[2]==='א')w.push('last letter is א (ל״א)');if(b[2]==='ה'||b[2]==='י')w.push('last letter is ה/י (ל״ה / ל״י)');
 if(b[0]==='נ')w.push('first letter is נ (פ״נ: it assimilates)');if(b[0]==='י'||b[0]==='ו')w.push('first letter is י/ו (פ״י/Waw)');if(b[1]==='ו'||b[1]==='י')w.push('middle letter is ו/י (hollow root)');if(b[1]===b[2])w.push('last two letters are the same (geminate)');
 return w}

/* ---------- views ---------- */
function vAbout(lang){const lk=LKOF(lang),pid=PARAP+lk;
 return `<section class="blk"><div class="head"><div><h2>${esc(lang.name)}</h2></div><div class="he big">${esc(lang.heb)}</div></div>${bidi(lang.intro)}
 ${deckBox(pid,{title:esc(paraName(pid)),desc:`One example verb for every pattern and every verb type in ${esc(lang.name)}`})}
 <div class="facts">${lang.facts.map(f=>`<div><b>${esc(f[0])}</b>${bidi(f[1])}</div>`).join('')}</div>
 <h3 style="margin:10px 0">The verb patterns (בִּנְיָנִים) at a glance</h3>${howto('Every verb is a root placed into one of these patterns. Each pattern adds its own kind of meaning. Tap a name to open its full chart.')}
 <div class="scroll"><table class="dtab stack"><thead><tr><th>Pattern</th><th>Code</th><th>Type</th><th>Basic meaning</th><th>Example (${esc(lang.persons[lang.tenses[0].k].split(' ').includes('3ms')?'3rd m. sg., ':'')}${esc(lang.tenses[0].n)})</th></tr></thead><tbody>
 ${lang.binyanim.map((b,i)=>{const root=parseRoot(b.root);const ps=lang.persons[lang.tenses[0].k].split(' ');const j=Math.max(0,ps.indexOf('3ms'));const t=b.t[lang.tenses[0].k];const s=t?fill(t.split(' ')[j],root):'-';
  return `<tr><td><button class="btn" data-gobin="${i}"><span class="he">${esc(b.heb)}</span> ${esc(b.name)}</button></td><td>${codeBadge(b.code)}</td><td>${term(b.termKey||'binyan',b.stem)}</td><td>${bidi(esc(b.short))}</td><td>${formBtn(s,{bin:b.heb,p:ps[j],T:lang.tenses[0].n,kind:lang.tenses[0].kind,g:st.gl?gloss(b.gl,lang.tenses[0].kind,ps[j]):''})}</td></tr>`}).join('')}
 </tbody></table></div>
 <p class="more"><button class="btn" data-goverbs="${st.lang}">Browse the ${(RT[st.lang]||[]).length} roots of ${esc(lang.name)} in the verb dictionary →</button></p></section>`}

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
function exHTML(t,only){const ls=only&&only!=='all'?[only]:ORDER;return ls.filter(l=>t.x&&t.x[l]).map(l=>`<div class="hx">${ls.length>1?`<span class="tag">${esc(LNAME[l])}</span>`:''}${t.x[l].map(p=>`<span class="hp"><span class="he">${esc(p[0])}</span> <span class="gl2">${bidi(esc(p[1]))}</span></span>`).join('')}</div>`).join('')}
function termDetail(k,only){const t=G[k];const ex=exHTML(t,only);const more=only&&only!=='all'&&t.x&&Object.keys(t.x).length>1;
 return `<div class="mhd"><div class="he mhe">${esc(t.h)}</div><h2 id="mt">${bidi(esc(t.t))}</h2><div class="mmeta"><span class="cat">${esc(GC[t.c]||'')}</span><span class="used">Used in: ${t.L.map(l=>esc(LNAME[l])).join(' · ')}</span></div></div>
 <p class="brief">${bidi(esc(t.b))}</p>${t.code?codeLine(t.code):''}<p class="def">${bidi(esc(t.d))}</p>${t.tbl?`<div class="scroll"><table class="ctab"><thead><tr><th>Code</th><th>Comes from</th><th>Marks</th><th>Hebrew / Aramaic</th></tr></thead><tbody>${t.tbl.map(r=>`<tr><td><span class="code">${esc(r[0])}</span></td><td>${esc(r[1])}</td><td>${esc(r[2])}</td><td>${bidi(esc(r[3]))}</td></tr>`).join('')}</tbody></table></div>`:''}
 <div class="ex"><b class="lbl">In English</b><ul>${t.en.map(e=>`<li>${bidi(e)}</li>`).join('')}</ul></div>
 ${ex?`<div class="hxs"><b class="lbl">In ${only&&only!=='all'?esc(LNAME[only]):'each form of Hebrew'}</b>${ex}</div>`:''}
 ${t.n?`<p class="note">${bidi(esc(t.n))}</p>`:''}
 <div class="mact">${addItemBtn({t:'g',k})}${more?`<button class="btn" data-term="${k}" data-only="all">Examples from every form</button>`:''}${st.lang!=='terms'?`<button class="btn" data-goterm="${k}">Open the dictionary</button>`:''}</div>`}
function termItem(k){const t=G[k];return `<div class="tcw"><button class="tcard" data-term="${k}" aria-haspopup="dialog"><span class="tt"><b>${bidi(esc(t.t))}${t.code?` <span class="code">${esc(t.code)}</span>`:''}</b><span class="he">${esc(t.h)}</span></span><span class="tb">${bidi(esc(t.b))}</span><span class="tmore">More detail →</span></button>${addItemBtn({t:'g',k},true)}</div>`}
function vTerms(){const q=(st.q||'').toLowerCase(),fl=st.tl||'all',fc=st.tc||'all';
 const ks=Object.keys(G).filter(k=>{const t=G[k];if(fl!=='all'&&!t.L.includes(fl))return false;if(fc!=='all'&&t.c!==fc)return false;if(!q)return true;
  return (t.t+' '+t.h+' '+t.b+' '+t.d+' '+t.en.join(' ')+' '+Object.values(t.x||{}).flat(2).join(' ')).toLowerCase().includes(q)});
 const byCat=Object.keys(GC).filter(c=>fc==='all'||c===fc).map(c=>{const kk=ks.filter(k=>G[k].c===c);return kk.length?`<h3 class="cath">${esc(GC[c])} <small>${kk.length}</small></h3><div class="tgrid">${kk.map(k=>termItem(k)).join('')}</div>`:''}).join('');
 return `<h2>Grammar dictionary</h2>${addBar()}<p class="meaning">Every grammar term used on this site, with its Hebrew name and a one-line meaning. Tap a term for the full explanation, English examples and pointed Hebrew and Aramaic examples.</p>
 <div class="dfilt"><input class="search" id="q" type="search" placeholder="Search in English or Hebrew" value="${esc(st.q||'')}" aria-label="Search terms">
 <label class="sel"><span>Form</span><select id="selTl">${['all',...ORDER].map(l=>`<option value="${l}"${fl===l?' selected':''}>${l==='all'?'All forms':esc(LNAME[l])}</option>`).join('')}</select></label>
 <label class="sel"><span>Topic</span><select id="selTc">${['all',...Object.keys(GC)].map(c=>`<option value="${c}"${fc===c?' selected':''}>${c==='all'?'All topics':esc(GC[c])}</option>`).join('')}</select></label></div>
 <p class="count">${ks.length} term${ks.length===1?'':'s'}${fl!=='all'?' used in '+esc(LNAME[fl]):''}</p>
 ${byCat||'<p>No terms match. Try clearing the search or a filter.</p>'}`}

const NOFORM={imvP:'No command form: this pattern is passive, and you cannot order someone to “be …-ed”. Where a command is needed, the future / imperfect is used instead.',imv:'No command form is used for this verb.',inf:'This pattern has no infinitive in use.',def:'Not used in this pattern.'};
function tenseCards(lang,forms,meta,gl,opt){opt=opt||{};
 return '<div class="grid">'+lang.tenses.filter(T=>forms[T.k]||T.k==='imv'||T.k==='inf').map(T=>{
  if(!forms[T.k])return `<div class="card nof"><h3>${term(T.term,T.n)}<small>${esc(T.sub||'')}</small></h3><p class="use">${bidi(esc(T.k==='imv'?(meta.pas?NOFORM.imvP:NOFORM.imv):(NOFORM[T.k]||NOFORM.def)))}</p></div>`;
  const ps=(lang.persons[T.k]||'').split(' ');const fs=forms[T.k].split(' ');const cf=opt.cmp&&opt.cmp[T.k]?opt.cmp[T.k].split(' '):null;
  const rows=ps.map((p,i)=>{const s=fs[i];if(s===undefined)return'';const g=st.gl?gloss(gl,T.kind,p):'';
   const irr=!!(cf&&cf[i]&&s!=='-'&&cf[i]!=='-'&&NFC(cf[i])!==NFC(s));const hl=opt.hl&&opt.hl.k===T.k&&opt.hl.p===p;
   return `<tr${hl?' class="hlr"':''}><td class="p">${esc(PL[p]||p)}<span class="he">${esc(lang.pron[p]||'')}</span></td><td>${formBtn(s,Object.assign({p,T:T.n,tk:T.k,kind:T.kind,g},meta,irr?{reg:cf[i]}:{}),irr?'irr':'')}</td>${st.gl?`<td class="g">${esc(g)}</td>`:''}</tr>`}).join('');
  return `<div class="card"><h3>${term(T.term,T.n)}<small>${esc(T.sub||'')}</small></h3>${T.use?`<p class="use">${bidi(esc(T.use))}</p>`:''}<table><tbody>${rows}</tbody></table></div>`}).join('')+'</div>'}
const subSeg=(key,items,cur)=>`<div class="seg sub" role="tablist">${items.map(([v,n])=>`<button role="tab" aria-selected="${v===cur}" data-sub="${key}:${v}">${esc(n)}</button>`).join('')}</div>`;
const irrKey=()=>`<p class="irrkey"><span class="irrdemo">Highlighted</span> forms differ from the regular pattern. Tap one to see what the regular pattern would have given.</p>`;
function anatomy(lang,forms,rootStr){let ex=null,T0=null,p0=null;
 for(const pass of [1,2])for(const T of lang.tenses){if(ex)break;const f=forms[T.k];if(!f)continue;const ps=lang.persons[T.k].split(' '),fs=f.split(' ');
  for(let i=0;i<fs.length;i++){const x=fs[i];if(x!=='-'&&(pass===1?x.includes('+')&&x.includes('|'):x.includes('+')||x.includes('|'))){ex=x;T0=T;p0=ps[i];break}}}
 const pr=ex?parts(ex):null;
 return `<details class="anat"${st.anatOpen?' open':''}><summary>How to read these tables</summary><div class="anat-in">
 ${ex?`<div class="anat-ex"><div class="bd">${pr.pre?`<span class="pre"><b>${esc(pr.pre)}</b><small>prefix · who</small></span>`:''}<span><b>${esc(pr.st)}</b><small>stem · root ${esc(strip(rootStr))} + this pattern</small></span>${pr.suf?`<span class="suf"><b>${esc(pr.suf)}</b><small>suffix · number / gender</small></span>`:''}</div><p class="anat-cap">${esc(T0.n)}, ${esc(PLONG[p0]||p0)}: <span class="he">${esc(plain(ex))}</span></p></div>`:''}
 <ol>
 <li><b>Each card is one tense or form.</b> Its name (dotted underline) opens a full explanation; the grey line under it says when it is used.</li>
 <li><b>Each row is one person.</b> The left column names it — “2nd m. pl.” means “you”, speaking to several men — with the Hebrew pronoun under it. The right column gives the English.</li>
 <li><b>The root never changes.</b> The same root letters (${bidi(esc(strip(rootStr)))}) are in every cell. What changes is the vowels, which mark the pattern, and the prefixes and suffixes, which mark the person.</li>
 <li><b>The colours do the work.</b> A <span class="kp">prefix</span> mostly tells you who in the future / imperfect; a <span class="ks">suffix</span> tells you who in the past, and number and gender elsewhere.</li>
 <li><b>“—”</b> means the form is not used. On the irregular pages, <span class="irrdemo">highlighted</span> forms are the ones that break the regular pattern.</li>
 <li><b>To read a verb in a text:</b> find the root letters → recognise the pattern from the prefix and vowels → read the person from the prefix or suffix.</li></ol></div></details>`}
function diffList(lang,forms,cmp,gl,meta){let total=0;
 const cards=lang.tenses.filter(T=>forms[T.k]&&cmp[T.k]).map(T=>{const ps=lang.persons[T.k].split(' '),fs=forms[T.k].split(' '),cf=cmp[T.k].split(' ');let n=0;
  const rows=ps.map((p,i)=>{const s=fs[i],c=cf[i];if(!s||s==='-'||!c||c==='-'||NFC(s)===NFC(c))return'';n++;
   return `<tr><td class="p">${esc(PL[p]||p)}</td><td><span class="regf he">${esc(plain(c))}</span></td><td class="arr">→</td><td>${formBtn(s,Object.assign({p,T:T.n,kind:T.kind,g:st.gl?gloss(gl,T.kind,p):'',reg:c},meta),'irr')}</td></tr>`}).join('');
  total+=n;return `<div class="card"><h3>${term(T.term,T.n)}<small>${n?n+' of '+ps.length+' differ':'all regular'}</small></h3>${n?`<table class="dl"><thead><tr><th></th><th>Regular pattern</th><th></th><th>Actual</th></tr></thead><tbody>${rows}</tbody></table>`:'<p class="use">Every form here follows the regular pattern.</p>'}</div>`}).join('');
 return howto(`<b>What’s different:</b> each row shows what the regular pattern would produce from these root letters (crossed out) and the real form. ${total} forms differ.`)+`<div class="grid">${cards}</div>`}

/* ---------- views ---------- */
function ppCard(lang,b,f){const d=lang.derived;return `<div class="card" style="max-width:520px"><h3>Main forms<small>irregular in this pattern</small></h3><p class="use">${bidi(`Roots of this class change shape in ${b.heb}. Here are its first forms; Irregular roots shows the whole pattern for this class.`)}</p><table><tbody>${f.pp.split(' ').map((s,i)=>`<tr><td class="p">${esc(d.labels[i])}</td><td>${formBtn(s,{bin:b.heb,T:d.labels[i],p:d.lp[i],kind:''})}</td></tr>`).join('')}</tbody></table></div>`}
/* the roots in the dictionary that are really used in pattern b: regular ones, irregular ones with full tables, and irregular ones with main forms only */
function patRoots(lk,lang,b){const xs=(RT[lk]||[]).filter(e=>e.m[b.gt]).map(e=>({e,f:rootForms(lang,e,b.gt)})).filter(x=>x.f),by=(a,c)=>a.e.r.localeCompare(c.e.r,'he');
 return{reg:xs.filter(x=>!x.e.like&&!x.f.pp).sort(by),irr:xs.filter(x=>x.e.like&&!x.f.pp).sort(by),pp:xs.filter(x=>x.f.pp).sort(by)}}
function vVerbs(lang){
 const bi=st.bin[st.lang]||0,b=lang.binyanim[bi];const key=st.lang+bi;const sub=st.vsub||'tables';
 const head=`<div class="chips" role="tablist">${lang.binyanim.map((x,i)=>`<button class="chip" role="tab" aria-selected="${i===bi}" data-bin="${i}"><span class="he">${esc(x.heb)}</span><small>${esc(x.name)}</small></button>`).join('')}</div>
 <div class="head"><div><h2>${esc(b.name)}</h2><p class="kicker">${bidi(esc(b.short))} · ${codeBadge(b.code)} · ${term(b.gt||'binyan','About this pattern')}</p></div><div class="he big">${esc(b.heb)}</div></div>
 ${subSeg('vsub',[['tables','Tables'],['about','How it works']],sub)}
 ${deckBox(typeId(st.lang,-1),{title:`Regular verbs <small>${esc(lang.name)}</small>`,desc:'Every pattern, all the forms of one regular verb',bin:b,more:`<p class="dbm">For every verb type at once: <button class="linkbtn" data-godeck="${PARAP+st.lang}">${esc(paraName(PARAP+st.lang))} →</button></p>`})}`;
 if(sub==='about')return howto('How this pattern is built and what it means. Switch to “Tables” to see every form.')+head+codeLine(b.code)+infoBlocks([['What it does',b.meaning],['How to recognise it',b.spot,'spot']])+notesCards(b.notes);
 const P=patRoots(st.lang,lang,b),all=[...P.reg,...P.irr,...P.pp],defR=strip(b.root);
 const pick=all.find(x=>x.e.r===st.exr[key])||all.find(x=>x.e.r===defR)||P.reg[0]||all[0];
 const intro=howto('Choose a verb pattern (בִּנְיָן). “Tables” shows every form of a root that is really used in this pattern — pick another from the list. “How it works” explains the pattern. Tap any form to see how it is built.')+head;
 if(!pick)return intro+`<p class="use">No root in the dictionary uses this pattern yet.</p>`;
 const e=pick.e,f=pick.f,gl=engl(e.m[b.gt]),cmp0=f.pp?null:cmpFor(lang,e,b),cmp=diffN(lang,f,cmp0)?cmp0:null;
 const grp=(t,xs)=>xs.length?`<optgroup label="${t}">${xs.map(x=>`<option value="${esc(x.e.r)}"${x===pick?' selected':''}>${esc(x.e.r)} — ${esc(x.e.m[b.gt])}</option>`).join('')}</optgroup>`:'';
 return intro+`<div class="rootbox"><label for="selExRoot">Example root</label><select id="selExRoot">${grp('Regular roots',P.reg)}${grp('Irregular roots',P.irr)}${grp('Irregular — main forms only',P.pp)}</select>
 <span class="rbn">“${esc(e.m[b.gt])}” · ${all.length} root${all.length===1?'':'s'} in the dictionary use <span class="he">${esc(b.heb)}</span></span><button class="linkbtn" data-openroot="${esc(e.r)}">All patterns of <span class="he">${esc(e.r)}</span> →</button></div>
 ${f.pp?ppCard(lang,b,f):`${cmp?`<p class="use">${bidi(esc(`An irregular root (${clsName(lang,e)}): highlighted forms differ from the regular pattern.`))}</p>`:''}${cmp?irrKey():''}${anatomy(lang,f,e.rp||e.r)}
 ${tenseCards(lang,f,{bin:b.heb+(b.code?' · '+b.code:''),pas:/passive/i.test(b.name),cid:{lk:st.lang,r:e.r,bk:b.gt}},gl,{cmp})}`}`}
/* roots that show class w in pattern b: dictionary roots of the class really used in b, then the class's model root */
function weakExamples(lk,lang,w,b){const cls=WEAK.clsOf(lk,w),simple=b===lang.binyanim[0],out=[],seen=new Set();
 const mr0=strip(w.root);for(const e of (RT[lk]||[]).filter(e=>e.like&&strip(e.like)===strip(w.root)&&e.m[b.gt]).sort((a,c)=>(a.r===mr0?-1:c.r===mr0?1:a.r.localeCompare(c.r,'he')))){const f=rootForms(lang,e,b.gt);if(f&&!f.pp){out.push({e,f,att:true});seen.add(e.r)}}
 const mr=strip(w.root);if(!seen.has(mr)){const e=(RT[lk]||[]).find(x=>x.r===mr)||{r:mr,rp:w.rp||w.root,like:w.root,m:{}};
  const f=simple?Object.assign({},w.t):weakForms(lang,b,cls,parseRoot(w.rp||w.root));if(f)out.push({e,f,att:false,model:true})}
 return out}
function vWeak(lang){const lk=st.lang;
 const wi=Math.min(st.weak[lk]||0,lang.weak.length-1),w=lang.weak[wi],cls=WEAK.clsOf(lk,w);
 const bi=Math.min((st.wbin||{})[lk]||0,lang.binyanim.length-1),b=lang.binyanim[bi],simple=bi===0,sub=st.wsub||'table';
 const xs=weakExamples(lk,lang,w,b),key=lk+wi+'|'+bi,pr=primRoot(lk,wi),pick=xs.find(x=>x.e.r===(st.wex||{})[key])||xs.find(x=>x.att&&x.e.r===pr)||xs.find(x=>x.att)||xs[0];
 /* which patterns change this class (judged on the model root) */
 const mroot=parseRoot(w.rp||w.root);
 const irrIn=lang.binyanim.map((x,i)=>{if(i===0)return true;const f=weakForms(lang,x,cls,mroot);if(!f)return null;const r=strongForms(lang,x,mroot);return Object.keys(f).some(k=>f[k]&&r[k]&&NFC(f[k])!==NFC(r[k]))});
 const top=howto('A <b>weak root</b> has a letter that drops out, merges or turns into a vowel, so some of its forms break the regular pattern. Pick a class, then a pattern (בִּנְיָן): you get every form of a root of that class in that pattern, with the forms that break the regular pattern highlighted.')+
 `<div class="chips" role="tablist" aria-label="Root class">${lang.weak.map((x,i)=>`<button class="chip" role="tab" aria-selected="${i===wi}" data-weak="${i}"><span class="he">${esc(x.heb)}</span><small>${bidi(esc(x.name))}</small></button>`).join('')}</div>
 <div class="head"><div><h2>${bidi(esc(w.name))}</h2><p class="kicker">model root <span class="he" style="font-size:20px;color:var(--ink)">${esc(w.root)}</span> · ${term(w.gt||'weak','About this class')}</p></div><div class="he big">${esc(w.heb)}</div></div>
 <p class="wbl">Pattern</p><div class="chips wbins" role="tablist" aria-label="Pattern">${lang.binyanim.map((x,i)=>`<button class="chip" role="tab" aria-selected="${i===bi}" data-wbin="${i}"><span class="he">${esc(x.heb)}</span><small>${irrIn[i]===null?'not used':i===0?esc(x.name):irrIn[i]?'changes':'regular'}</small></button>`).join('')}</div>
 ${deckBox(typeId(lk,wi),{title:`${bidi(esc(w.name))} <small>${esc(lang.name)}</small>`,desc:'Every pattern of this verb type, all the forms of one example verb',bin:b})}
 ${subSeg('wsub',[['table','Tables'],['diff','What’s different'],['notes','Notes']],sub)}`;
 if(sub==='notes')return top+infoBlocks([['What’s irregular',w.desc],['How to recognise it',w.spot,'spot']])+notesCards(w.notes);
 if(!pick)return top+`<div class="card nof"><h3>${esc(b.heb)} · ${esc(b.name)}</h3><p class="use">${bidi(esc(`Roots of this class are not used in ${b.heb}.`))}</p></div>`;
 const e=pick.e,f=pick.f,root=rootOf(e),gl=e.m[b.gt]?engl(e.m[b.gt]):(simple?w.gl:null);
 const cmp=simple?naiveForms(lang,e.rp||e.r,e.v):strongForms(lang,b,root);
 const meta={bin:b.heb+(b.code?' · '+b.code:'')+' · '+w.name,pas:/passive/i.test(b.name),cid:pick.att?{lk,r:e.r,bk:b.gt}:null};
 const grp=(t,ys)=>ys.length?`<optgroup label="${t}">${ys.map(x=>`<option value="${esc(x.e.r)}"${x===pick?' selected':''}>${esc(x.e.r)}${x.e.m[b.gt]?' — '+esc(x.e.m[b.gt]):''}</option>`).join('')}</optgroup>`:'';
 const att=xs.filter(x=>x.att),mod=xs.filter(x=>!x.att);
 const box=`<div class="rootbox"><label for="selWkRoot">Example root</label><select id="selWkRoot">${grp('Used in '+b.heb,att)}${grp('Model root',mod)}</select>
 <span class="rbn">${pick.att?`“${esc(e.m[b.gt])}”`:`<span class="he">${esc(e.r)}</span> is the model root of this class: these forms show the pattern, but this root itself is not used in <span class="he">${esc(b.heb)}</span>.`}${att.length?` · ${att.length} root${att.length===1?'':'s'} of this class in the dictionary use <span class="he">${esc(b.heb)}</span>`:''}</span>${RT[lk]&&RT[lk].some(x=>x.r===e.r)?`<button class="linkbtn" data-openroot="${esc(e.r)}">All patterns of <span class="he">${esc(e.r)}</span> →</button>`:''}</div>`;
 const nDiff=diffN(lang,f,cmp);
 const note=nDiff?'':`<p class="use regnote">${bidi(esc(`In ${b.heb} this root behaves like a regular root: every form follows the regular pattern.`))}</p>`;
 if(sub==='diff')return top+box+diffList(lang,f,cmp,gl,meta);
 return top+box+note+(nDiff?irrKey():'')+tenseCards(lang,f,meta,gl,{cmp})}

/* prefixes, suffixes and particles. PTX.parse (p_core.js) reads the text tables in p_<form>.js: sections → pages →
   groups → entries. Every entry is one row of a table, and the whole row is a button that opens its detail panel. */
const PTC={},ptOf=lk=>PTC[lk]||(PTC[lk]=PTX.parse((window.PT||{})[lk]||''));
const FINAL={'ך':'כ','ם':'מ','ן':'נ','ף':'פ','ץ':'צ'};
const bare=x=>strip(String(x)).replace(/[+|\[\]־◌\s…]/g,'').replace(/[ךםןףץ]/g,c=>FINAL[c]);
const skel=x=>{const b=bare(x);return b.slice(0,1)+b.slice(1).replace(/[וי]/g,'')};
const rich=t=>bidi(esc(String(t)));
const mk=(x,m)=>esc(st.nik?x:strip(x)).replace(/\[([^\]]+)\]/g,m?'<mark>$1</mark>':'<span class="pre">$1</span>');
/* a table word: alternatives are separated by commas; [ ] or + colours a prefix, | a suffix */
const fw=x=>String(x).split(/(, |; | … )/).map((y,i)=>i%2?y:y.includes('[')?mk(y):y.split(' ').map(fmt).join(' ')).join('');
const PTAG=/formal|spoken|literary|written|everyday|slang/;
const ptSec=lk=>{const D=ptOf(lk);return D.secs.find(x=>x.id===(st.ps||{})[lk])||D.secs[0]};
const ptPage=(lk,S)=>S.pages.find(x=>x.id===(st.pp||{})[lk+'|'+S.id])||S.pages[0];
const pfKey=(lk,S,P)=>lk+'|'+S.id+'|'+P.id;
const pageOf=(lk,r)=>ptOf(lk).secs.find(x=>x.id===r.s).pages.find(x=>x.id===r.p);
const isGov=r=>r.s==='gov';
function ptThird(r){if(isGov(r))return r.c3?`“${rich(r.c3)}”`:'';
 if(r.eg)return `<span class="he">${fw(r.eg[0])}</span>${rich(r.eg[1])}`;
 if(r.s==='prep')return r.c3?`<span class="he">${fw(r.c3)}</span>`:'<span class="dash">—</span>';
 return rich(r.c3)}
function ptRow(lk,r,ctx){const w=`<span class="pw he">${fw(r.w)}</span>`,m=`<span class="pm">${rich(r.en)}${r.lab&&PTAG.test(r.lab)&&r.s!=='pre'&&r.s!=='suf'?`<small>${rich(r.lab)}</small>`:''}${ctx?`<small>${rich(ctx)}</small>`:''}</span>`;
 return `<button class="ptr${isGov(r)?' gv':''}" data-pt="${lk}|${r.i}">${isGov(r)?m+w:w+m}<span class="px">${ptThird(r)}</span><span class="chev" aria-hidden="true">›</span></button>`}
const ptHead=(cols,gov)=>`<div class="pth${gov?' gv':''}" aria-hidden="true">${cols.map(c=>`<span>${esc(c)}</span>`).join('')}</div>`;
const ptTable=(lk,cols,rows,ctx)=>`<div class="ptb">${ptHead(cols,rows[0]&&isGov(rows[0]))}${rows.map(r=>ptRow(lk,r,ctx&&ctx(r))).join('')}</div>`;
const PSUB=['I, me, my','you (one man)','you (one woman)','he, him, his','she, her','we, us, our','you (several)','you (women)','they, them','they (women)'];
const persName=(lang,p)=>`${esc(PLONG[p]||p)}`;
/* tables of the ten persons: one column per kind of word; every form can be tapped */
function persTable(T,topic){return `<h3 class="pgh">${rich(T.h)}</h3><div class="scroll"><table class="ppt"><thead><tr><th></th>${T.cols.map(c=>`<th>${rich(c)}</th>`).join('')}</tr></thead><tbody>${T.rows.map(r=>`<tr><td class="p">${esc(PSUB[PTX.PERS.indexOf(r.p)]||r.p)}</td>${r.cells.map((c,j)=>c?`<td>${formBtn(c[0],{kind:'part',T:topic+' · '+T.cols[j],p:r.p,g:c[1]})}${st.gl&&c[1]?`<small>${rich(c[1])}</small>`:''}</td>`:'<td><span class="dash">—</span></td>').join('')}</tr>`).join('')}</tbody></table></div>`}
function tenTable(r){return `<table class="ppt ten"><tbody>${r.ten.forms.map((f,i)=>f==='-'?'':`<tr><td>${formBtn(f,{kind:'part',T:plain(r.w).replace(/[\[\]]/g,'')+' with an ending',p:PTX.PERS[i],g:PTX.tenEn(r.ten.label,i)})}</td><td>${esc(PTX.tenEn(r.ten.label,i))}</td></tr>`).join('')}</tbody></table>`}
function ptBody(lk,lang,S,P){const intro=P.intro.map(t=>`<p class="pint">${rich(t)}</p>`).join('');
 if(P.type==='table')return intro+P.tables.map(T=>persTable(T,P.title)).join('');
 if(P.type==='verbs'){const ks=P.args.split(/\s+/),b=lang.binyanim[0],l2=Object.assign({},lang,{tenses:lang.tenses.filter(T=>ks.includes(T.k))});
  return intro+tenseCards(l2,strongForms(lang,b,parseRoot(b.root)),{bin:b.heb},b.gl)+`<p class="more"><button class="btn" data-pverbs="1">Every pattern and every verb form →</button></p>`}
 if(P.type==='endings'){const rs=ptOf(lk).rows.filter(r=>r.s==='prep'&&r.ten),cur=rs.find(r=>r.i===(st.pe||{})[lk])||rs[0];
  return intro+`<div class="chips ptc" role="tablist" aria-label="Preposition">${rs.map(r=>`<button class="chip" role="tab" aria-selected="${r===cur}" data-pe="${r.i}"><span class="he">${fw(r.w.split(', ')[0])}</span><small>${rich(r.en.split(/[,;]/)[0])}</small></button>`).join('')}</div>${cur?tenTable(cur):''}`}
 const fi=(st.pf||{})[pfKey(lk,S,P)],on=P.groups[fi]?+fi:-1,gs=on<0?P.groups:[P.groups[on]];
 const pills=P.groups.length>2?`<div class="lfilt pfl" role="group" aria-label="Show"><button class="lfb${on<0?' on':''}" data-pf="-1" aria-pressed="${on<0}">All</button>${P.groups.map((g,i)=>`<button class="lfb${on===i?' on':''}" data-pf="${i}" aria-pressed="${on===i}">${rich(g.k)}</button>`).join('')}</div>`:'';
 return intro+pills+gs.map(g=>`<section class="pgs">${g.h?`<h3 class="pgh">${rich(g.h)}</h3>`:''}${g.intro.map(t=>`<p class="pint">${rich(t)}</p>`).join('')}${ptTable(lk,P.cols,g.rows)}</section>`).join('')}
/* abbreviations written with ״ : the letters, then what they stand for */
const ABBR=Object.fromEntries(Object.entries({
 ba:'אנ אי נמי|לש לא שנא|ממ מכל מקום|אפה אפילו הכי|משה משום הכי|אה אי הכי|אכ אם כן|אאכ אלא אם כן|אעג אף על גב|אעפ אף על פי|כש כל שכן|מט מאי טעמא|מנהמ מנא הני מילי|הד היכי דמי|קמל קא משמע לן|לל למה לי|מש מאי שנא|נמ נפקא מינה|נפמ נפקא מינה|לק לא קשיא|לצ לא צריכא|מהד מהו דתימא|הא הוה אמינא|המ הני מילי|הק הכי קאמר|אבא איבעית אימא|הנ הכי נמי|תש תא שמע|שמ שמע מינה|תר תנו רבנן|תק תנא קמא|מד מאן דאמר|מס מר סבר|כע כולי עלמא|דכע דכולי עלמא|אד איכא דאמרי|אל אמר ל|חו חס ושלום|סוס סוף סוף',
 mh:'אעפ אף על פי ש|אעפכ אף על פי כן|אאכ אלא אם כן|אכ אם כן|בדא במה דברים אמורים|תל תלמוד לומר|דא דבר אחר|קו קל וחמר|עאכו על אחת כמה וכמה|עמ על מנת|עי על ידי|כיוב כיוצא בו|אחכ אחר כך',
 mod:'אעפ אף על פי ש|אעפכ אף על פי כן|אאכ אלא אם כן|אכ אם כן|אחכ אחר כך|בדכ בדרך כלל|זא זאת אומרת|ככ כל כך|עי על ידי|עפ על פי|עפי על פי|עמ על מנת|סוס סוף סוף'
}).map(([k,v])=>[k,v.split('|').map(x=>{const i=x.indexOf(' ');return[x.slice(0,i),x.slice(i+1)]})]));
const abOf=k=>k.slice(0,-1)+'״'+k.slice(-1);
/* search every table of this form, by Hebrew letters (vowels and full or short spelling ignored) or by English */
function pFind(lk,lang,q0){const he=/[א-ת]/.test(q0),ab=/["״“”„'׳]/.test(q0)&&he?(ABBR[lk]||[]).find(x=>x[0]===bare(q0.replace(/[^א-ת]/g,''))):null,q=ab?ab[1]:he?q0.replace(/["״“”„'׳]/g,''):q0;
 const n=he?bare(q):q.toLowerCase().trim(),D=ptOf(lk);if(!n)return'';
 const k=he?skel(q):'',re=he?null:new RegExp('(^|[^a-z])'+n.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')),hits=[];
 for(const r of D.rows){let sc=0;
  if(he){for(const y of r.w.split(/, |; | … /)){const f=bare(y),kf=skel(y);sc=Math.max(sc,f===n?6:kf===k&&k.length>1?5:f.startsWith(n)?4:n.length>1&&(f.includes(n)||k.length>2&&kf.includes(k))?3:0)}
   if(!sc&&n.length>1&&[r.eg&&r.eg[0],...r.fs.map(f=>f[0]),...(r.ten?r.ten.forms:[])].some(f=>f&&bare(f)===n))sc=2;
   if(!sc&&n.length>2&&r.ex.some(e=>bare(e[0]).includes(n)))sc=1}
  else{const en=r.en.toLowerCase();sc=en.split(/[;,]/).some(x=>x.trim().replace(/ …$/,'')===n)?6:re.test(en)?4:re.test((r.c3+' '+r.lab).toLowerCase())?2:n.length>2&&r.ex.some(e=>re.test((e[1]||'').toLowerCase()))?1:0}
  if(sc)hits.push([sc,r])}
 hits.sort((a,b)=>b[0]-a[0]||a[1].i-b[1].i);const top=hits.slice(0,60);
 if(!top.length)return `<p class="use">Nothing matches “${esc(q0)}” in ${esc(lang.name)}. Try fewer letters, or one English word such as “because” or “watch”.</p>`;
 const secs=[...new Set(top.map(h=>h[1].s))];
 return (ab?`<p class="use"><span class="he">${abOf(ab[0])}</span> stands for <span class="he">${esc(ab[1])}</span>.</p>`:'')+`<p class="count">${hits.length} match${hits.length===1?'':'es'}${hits.length>60?', first 60 shown':''}</p>`+secs.map(id=>{const S=D.secs.find(x=>x.id===id),rs=top.filter(h=>h[1].s===id).map(h=>h[1]),cols=pageOf(lk,rs[0]).cols;return `<section class="pgs"><h3 class="pgh">${rich(S.title)}</h3>${ptTable(lk,cols,rs)}</section>`}).join('')}
function vParts(lang){const lk=LKOF(lang),D=ptOf(lk),S=ptSec(lk),P=ptPage(lk,S),q=(st.pq||{})[lk]||'';
 return `<div class="pfind"><input id="pq" type="search" autocomplete="off" placeholder="Search in Hebrew or English" aria-label="Search prefixes, suffixes and particles" value="${esc(q)}"></div>
 <div class="psecs" role="tablist" aria-label="Kind of word">${D.secs.map(x=>`<button role="tab" aria-selected="${x===S&&!q}" data-ps="${x.id}">${rich(x.title)}</button>`).join('')}</div>
 <div id="pres">${q?pFind(lk,lang,q):''}</div>
 <div id="pbrowse"${q?' hidden':''}><div class="phd"><h2>${rich(S.title)}</h2><button class="linkbtn upb" data-up="1"><span aria-hidden="true">↑</span> Sections</button></div>
 ${S.pages.length>1?`<div class="ptabs" role="tablist">${S.pages.map(x=>`<button role="tab" aria-selected="${x===P}" data-pp="${x.id}">${rich(x.title)}</button>`).join('')}</div>`:''}
 ${ptBody(lk,lang,S,P)}</div>`}
/* the verbs of a root that need a preposition, for its page in the verb dictionary */
const govRows=(lk,r)=>ptOf(lk).rows.filter(x=>x.s==='gov'&&x.p==='verbs'&&x.root.split('.')[0]===r);
/* the detail panel of one entry */
function showEntry(lk,i,from){const D=ptOf(lk),r=D.rows[i];if(!r)return;const S=D.secs.find(x=>x.id===r.s),P=pageOf(lk,r),gov=isGov(r),lang=L[lk];
 const say=plain(r.w).replace(/[\[\]־◌]/g,'').split(/, |; | … /)[0].trim(),canSay='speechSynthesis' in window&&say.length>1&&!/^[א-ת][\u05B0-\u05C7]*$/.test(say);
 const fs=r.fs.length?r.fs:r.eg?[[r.eg[0],'',r.eg[1]]]:[],c3=P.cols[2]||'';
 const dl=[];if(gov&&r.c3)dl.push(['Word for word',`“${rich(r.c3)}”`]);
 if(r.lab)dl.push([PTAG.test(r.lab)&&!/·|ending|prefix|marks/.test(r.lab)?'Style':'Grammar',rich(r.lab)]);
 const abs=gov?[]:(ABBR[lk]||[]).filter(([,x])=>x.length>4&&r.w.split(/, |; | … /).some(y=>{const a=bare(y),b=bare(x);return a===b||(/^[דש]$/.test(a.slice(b.length))&&a.startsWith(b))}));
 if(abs.length)dl.push(['Short form',`<span class="he">${abs.map(x=>abOf(x[0])).join(', ')}</span>`]);
 if(r.nx)dl.push(['Followed by',rich(r.nx)]);else if(!gov&&!r.eg&&r.s!=='prep'&&r.c3)dl.push([c3,rich(r.c3)]);
 const gi=r.go?(()=>{const g=D.secs.find(x=>x.id==='gov');const p=g&&g.pages[0],k=p?p.groups.findIndex(x=>x.k===r.go):-1;return k<0?null:{k,n:p.groups[k].rows.length}})():null;
 const root=gov?r.root.split('.')[0]:'',hasR=root&&(RT[lk]||[]).some(e=>e.r===root);
 const near=j=>D.rows[j]&&D.rows[j].s===r.s&&D.rows[j].p===r.p?D.rows[j]:null,pv=near(i-1),nx=near(i+1);
 /* a verb with a preposition links to that preposition's own entry, and that entry back to the verb */
 const pr=gov&&r.g.k?D.rows.find(x=>x.s==='prep'&&x.go===r.g.k&&x.ten):null,fr=from!=null&&D.rows[from];
 openPanel(`<div class="pe">${fr?`<button class="backto pbk" data-pt="${lk}|${from}"><span aria-hidden="true">←</span> Back to <span class="he">${fw(fr.w.split(', ')[0])}</span></button>`:''}<p class="pek">${esc(SHORT[lk])} · ${rich(S.title)}</p><div class="big he">${fw(r.w)}</div><p class="pen">${rich(r.en)}</p>
 <div class="row">${canSay?`<button class="btn" data-say="${esc(say)}">▶ Hear it</button>`:''}<button class="btn" data-copy="${esc(plain(r.w).replace(/[\[\]]/g,''))}">Copy</button></div>
 ${dl.length?`<dl>${dl.map(([a,b])=>`<dt>${esc(a)}</dt><dd>${b}</dd>`).join('')}</dl>`:''}
 ${r.q.map(t=>`<p class="pq">${rich(t)}</p>`).join('')}
 ${r.no.length?`<div class="pno"><h4>Not like English</h4>${r.no.map(t=>`<p>${rich(t)}</p>`).join('')}</div>`:''}
 ${fs.length?`<h4>${r.s==='pre'?'Its forms':'More examples'}</h4><div class="pfs">${fs.map(f=>`<div><span class="he">${fw(f[0])}</span><span>${f[2]?`<b>${rich(f[2])}</b>`:''}${f[1]?`<small>${rich(f[1])}</small>`:''}</span></div>`).join('')}</div>`:''}
 ${r.ex.length?`<h4>In a sentence</h4>${r.ex.map(e=>`<figure class="pxx"><blockquote class="he" lang="he">${mk(e[0],1)}</blockquote><figcaption>${rich(e[1]||'')}${e[2]?` <cite>${rich(e[2])}</cite>`:''}</figcaption></figure>`).join('')}`:''}
 ${r.ten?`<h4>${r.ten.label==='-'||!/^[a-z]/.test(r.ten.label)?'With each person':'With me, you, him …'}</h4>${tenTable(r)}`:''}
 ${pr?`<p><button class="btn" data-pt="${lk}|${pr.i}" data-from="${i}"><span class="he">${esc(r.g.k)}</span> with every ending: me, you, him →</button></p>`:''}
 ${gi?`<p><button class="btn" data-pgo="${lk}|gov|verbs|${gi.k}">The ${gi.n} verbs that take <span class="he">${esc(r.go)}</span> →</button></p>`:''}
 ${hasR?`<p><button class="btn" data-openroot="${esc(root)}" data-of="${lk}">Conjugate <span class="he">${esc(root)}</span> →</button></p>`:''}
 ${r.tm.length?`<p class="ptm">Grammar terms: ${r.tm.filter(k=>G[k]).map(k=>term(k)).join(' · ')}</p>`:''}
 <div class="pnx2">${pv?`<button class="btn" data-pt="${lk}|${pv.i}"><span aria-hidden="true">‹</span> <span class="he">${fw(pv.w.split(', ')[0])}</span></button>`:'<span></span>'}${nx?`<button class="btn" data-pt="${lk}|${nx.i}"><span class="he">${fw(nx.w.split(', ')[0])}</span> <span aria-hidden="true">›</span></button>`:''}</div></div>`,true)}

/* ---------- root dictionary ---------- */
const clsName=(lang,e)=>{const w=e.like&&paradigm(lang,e.like);return w?w.name:'regular'};
let RIDX=null,LASTV=[];
function rootIndex(){if(RIDX)return RIDX;const m=new Map();
 for(const lk of ORDER)for(const e of RT[lk]||[]){if(!m.has(e.r))m.set(e.r,{r:e.r,by:{}});m.get(e.r).by[lk]=e}
 return RIDX=[...m.values()].sort((a,b)=>a.r.localeCompare(b.r,'he'))}
const curForm=x=>{const fs=ORDER.filter(l=>x.by[l]);return st.vf&&x.by[st.vf]?st.vf:(st.vfl&&x.by[st.vfl]?st.vfl:fs[0])};
function vVerbDict(){
 if(st.vr){const x=rootIndex().find(y=>y.r===st.vr);if(x){const lk=curForm(x);return rootPage(L[lk],x.by[lk],lk,x)}}
 const fl=L[st.vfl]?st.vfl:'all',q=(st.vq||'').trim().toLowerCase(),all=rootIndex();
 const classes=fl==='all'?[]:L[fl].weak.filter(w=>(RT[fl]||[]).some(e=>e.like&&strip(e.like)===strip(w.root))).map(w=>[strip(w.root),w.name]);
 let ty=st.vty||'all';if(!['all','strong','weak'].includes(ty)&&!classes.some(c=>c[0]===ty))ty='all';
 const types=[['all','All roots'],['strong','Regular roots'],['weak','Irregular roots'],...classes.map(([v,n])=>[v,'— '+n])];
 const qr=strip(q);
 const items=all.filter(x=>{const es=fl==='all'?Object.values(x.by):(x.by[fl]?[x.by[fl]]:[]);if(!es.length)return false;
  if(ty==='strong'&&!es.some(e=>!e.like))return false;if(ty==='weak'&&!es.some(e=>e.like))return false;
  if(!['all','strong','weak'].includes(ty)&&!es.some(e=>e.like&&strip(e.like)===ty))return false;
  return !q||(qr&&x.r.includes(qr))||es.some(e=>Object.values(e.m).join(' ').toLowerCase().includes(q))});
 const total=fl==='all'?all.length:all.filter(x=>x.by[fl]).length;
 const card=x=>{const lk=fl==='all'?ORDER.find(l=>x.by[l]):fl,e=x.by[lk];const irr=ORDER.filter(l=>x.by[l]&&x.by[l].like&&(fl==='all'||l===fl));
  const cls=fl!=='all'?clsName(L[fl],e):irr.length?'irregular · '+clsName(L[irr[0]],x.by[irr[0]]):'regular';
  return `<div class="rcw"><button class="rcard" data-vr="${esc(x.r)}"><span class="rtop"><span class="he rr">${esc(x.r)}</span><span class="rdots" aria-label="Found in: ${ORDER.filter(l=>x.by[l]).map(l=>SHORT[l]).join(', ')}">${ORDER.map(l=>x.by[l]?`<span class="ldot" data-l="${l}" title="${esc(L[l].name)}"></span>`:'<span class="ldot off"></span>').join('')}</span></span><span class="rm">${esc(Object.values(e.m).slice(0,2).join(' · '))}</span><span class="rc">${bidi(esc(cls))}</span></button>${addRootBtn(x.r,true,fl==='all'?null:[fl])}</div>`};
LASTV=items.map(x=>x.r);
 return `<h2>Verb dictionary</h2>`+addBar()+howto('Every verb root on the site, written without vowels the way roots are listed. The coloured dots show which forms of Hebrew use it. Tap a root to see it conjugated in every pattern — past, future, present, command and infinitive — with the words built from it, and to practise it with flashcards.')+
 `<div class="seg ffilt" role="tablist" aria-label="Form of Hebrew"><button role="tab" aria-selected="${fl==='all'}" data-vfl="all">All forms</button>${ORDER.map(l=>`<button role="tab" aria-selected="${fl===l}" data-vfl="${l}"><span class="ldot" data-l="${l}"></span> ${esc(SHORT[l])}</button>`).join('')}</div>
 <div class="dfilt"><input class="search" id="vq" type="search" placeholder="Search a root or an English meaning" value="${esc(st.vq||'')}" aria-label="Search verbs">
 <label class="sel"><span>Type</span><select id="selVt">${types.map(([v,n])=>`<option value="${esc(v)}"${ty===v?' selected':''}>${esc(n)}</option>`).join('')}</select></label></div>
 <div class="vbar"><p class="count">${items.length} of ${total} roots${fl!=='all'?' in '+esc(L[fl].name):' across all four forms'}</p>${items.length?`<button class="btn" data-bulkadd="1">＋ Add ${items.length===1?'this':'all '+items.length}${fl!=='all'?' '+esc(SHORT[fl]):''} to ${esc(tName())}</button>`:''}</div>
 <div class="rgrid">${items.map(card).join('')||'<p>No roots match.</p>'}</div>`}
function otherWords(x,lk){const seen=new Set((x.by[lk].w||[]).map(w=>unify(w[0]))),out=[];
 for(const l of ORDER){if(l===lk||!x.by[l])continue;for(const w of x.by[l].w||[]){const k=unify(w[0]);if(seen.has(k))continue;seen.add(k);out.push([l,w])}}
 return out.length?`<h4 class="psub">From the same root in other forms</h4><div class="wlist">${out.map(([l,w])=>`<div class="wi"><span class="he">${esc(w[0])}</span><span>${bidi(esc(w[1]))}<small class="wf"><span class="ldot" data-l="${l}"></span>${esc(SHORT[l])}</small></span>${addItemBtn({t:'w',lk:l,r:x.r,he:w[0],en:w[1]},true)}</div>`).join('')}</div>`:''}
function rootPage(lang,e,lk,x){const keys=Object.keys(e.m).filter(k=>lang.binyanim.some(b=>b.gt===k));const bk=st.rbin&&keys.includes(st.rbin)?st.rbin:keys[0];
 const b=lang.binyanim.find(x=>x.gt===bk);const f=rootForms(lang,e,bk);const w=e.like?paradigm(lang,e.like):null;
 const forms=ORDER.filter(l=>x.by[l]),nForms=forms.length;
 let body;
 if(f&&f.pp)body=ppCard(lang,b,f);
 else if(f){const cmp0=cmpFor(lang,e,b),cmp=diffN(lang,f,cmp0)?cmp0:null;body=(cmp?irrKey():'')+`<p class="use addhint">Tap a form to see how it’s built — and to add just that form to <b>${esc(tName())}</b>.</p>`+tenseCards(lang,f,{bin:b.heb+(b.code?' · '+b.code:''),pas:/passive/i.test(b.name),cid:{lk,r:e.r,bk}},engl(e.m[bk]),{cmp})}
 else body='<p>No table available.</p>';
 return `<button class="back" data-vr="">← All verbs</button>${addBar()}
 <div class="fsw"><span class="fswl">${nForms>1?'Show this root in':'Found only in'}</span>${nForms>1?`<div class="seg" role="tablist" aria-label="Form of Hebrew">${forms.map(l=>`<button role="tab" aria-selected="${l===lk}" data-vf="${l}"><span class="ldot" data-l="${l}"></span> ${esc(SHORT[l])}</button>`).join('')}</div>`:`<span class="fsone"><span class="ldot" data-l="${lk}"></span> ${esc(L[lk].name)}</span>`}</div>
 <div class="rhead"><div><span class="he rbig">${esc(e.r)}</span><p class="kicker">${e.like?`Irregular · ${bidi(esc(w?w.name:''))} · conjugates like <span class="he">${esc(strip(e.like))}</span> · ${term(w&&w.gt||'weak','About this class')}`:`Regular root · ${term('strong','What “regular” means')}`}</p></div>
 <div class="ract"><button class="btn" data-practise="one">Practise this root</button>${nForms>1?`<button class="btn" data-practise="all">Practise it in all ${nForms} forms</button>`:''}</div>${rootAddRow(e.r)}</div>
 ${(()=>{const wi=e.like?lang.weak.indexOf(w):-1;return deckBox(typeId(lk,wi<0&&e.like?-1:wi),{title:`${e.like?bidi(esc(w.name)):'Regular verbs'} <small>${esc(lang.name)}</small>`,desc:`<span class="he">${esc(e.r)}</span> is ${e.like?'of this verb type':'a regular verb'}: practise the type in every pattern`,bin:b})})()}
 <div class="rcols"><div><h3 class="sech">Meanings</h3><ul class="mlist">${keys.map(k=>{const bb=lang.binyanim.find(x=>x.gt===k);return `<li><button class="mbtn" data-rbin="${k}"${k===bk?' aria-current="true"':''}><span class="he">${esc(bb.heb)}</span> ${codeBadge(bb.code)}</button> ${esc(e.m[k])}</li>`}).join('')}</ul>${(()=>{const g=govRows(lk,e.r);return g.length?`<h3 class="sech">Takes a preposition</h3>${ptTable(lk,['English','Hebrew','Word for word'],g)}`:''})()}</div>
 <div><h3 class="sech">Words from this root</h3><div class="wlist">${(e.w||[]).map(w=>`<div class="wi"><span class="he">${esc(w[0])}</span><span>${bidi(esc(w[1]))}</span>${addItemBtn({t:'w',lk,r:e.r,he:w[0],en:w[1]},true)}</div>`).join('')||'<p class="use">None listed yet.</p>'}</div>${otherWords(x,lk)}</div></div>
 <h3 class="sech">Conjugation in <span class="he">${esc(b.heb)}</span> — “${esc(e.m[bk])}”</h3>
 <div class="seg" role="tablist">${keys.map(k=>{const bb=lang.binyanim.find(x=>x.gt===k);return `<button role="tab" aria-selected="${k===bk}" data-rbin="${k}"><span class="he" style="font-size:18px">${esc(bb.heb)}</span></button>`}).join('')}</div>
 ${body}`}

/* ---------- flashcards: spaced repetition ---------- */
const SRS_KEY='hva-srs';
/* ---------- study decks ----------
   deck = {id, name, roots:[unpointed root…], items:[…]}
   items: {t:'f',id:'lk|root|pattern|tense|person'}  one verb form
          {t:'w',lk,r,he,en}                         a word from a root's word list
          {t:'g',k}                                  a grammar term
          {t:'c',id,f,b}                             a card the learner wrote
   A root gives all its conjugation cards (filtered by the study settings); every other item is one card. */
const VID=/^(bh|ba|mh|mod)\|[^|]{2,10}\|[a-z]{2,10}\|[a-z]{2,6}\|[^|]{1,8}$/;
const S_=(v,n)=>typeof v==='string'?v.slice(0,n):'';
function cleanItem(i){if(!i||typeof i!=='object')return null;
 if(i.t==='f'&&typeof i.id==='string'&&VID.test(i.id))return{t:'f',id:i.id};
 if(i.t==='w'&&typeof i.he==='string'&&i.he&&i.r&&ORDER.includes(i.lk))return{t:'w',lk:i.lk,r:S_(i.r,10),he:S_(i.he,60),en:S_(i.en,160)};
 if(i.t==='g'&&typeof i.k==='string'&&G[i.k])return{t:'g',k:i.k};
 if(i.t==='c'&&typeof i.id==='string'&&(i.f||i.b))return{t:'c',id:S_(i.id,24),f:S_(i.f,300),b:S_(i.b,600)};
 return null}
const itemKey=i=>i.t==='f'?i.id:i.t==='w'?'w|'+i.lk+'|'+i.he:i.t==='g'?'g|'+i.k:'c|'+i.id;
const cleanDecks=a=>Array.isArray(a)?a.filter(d=>d&&typeof d.id==='string'&&typeof d.name==='string').slice(0,50).map(d=>{const seen=new Set(),items=[];
 for(const x of Array.isArray(d.items)?d.items:[]){const c=cleanItem(x);if(c&&!seen.has(itemKey(c))){seen.add(itemKey(c));items.push(c)}}
 return{id:d.id.slice(0,40),name:d.name.slice(0,40),roots:[...new Set((Array.isArray(d.roots)?d.roots:[]).filter(r=>typeof r==='string'&&r.length<12))].slice(0,500),items:items.slice(0,1500)}}):[];
/* ---------- study log, for other sites on the same account ----------
   Each card you rate is noted with its two sides (English and Hebrew), so that the Zmanim site's daily checklist can
   list the day's cards and its Shabbat sheet can revise every card seen that week (Sunday to Shabbat).
   log.text: card id → "English<TAB>Hebrew" (the newest 4000); log.seen: week (its Sunday, YYYY-MM-DD) → card id →
   "first seen that week (minutes since 1970),last rating 1–4,times rated"; the last four weeks are kept. (Strings, not
   arrays, keep Firestore's per-document index entries low.)
   Saved in the account as users/<uid>/data/log (seen + today's numbers) and users/<uid>/data/cardtext. */
const cleanLog=x=>{const o={text:{},seen:{}};if(x&&typeof x==='object'){if(x.text&&typeof x.text==='object')o.text=x.text;if(x.seen&&typeof x.seen==='object')o.seen=x.seen}return o};
const isoDay=d=>d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
const weekOf=d=>{const s=new Date(d.getFullYear(),d.getMonth(),d.getDate()-d.getDay());return isoDay(s)};
function sides(c){let ex;try{ex=face(c).export}catch(e){return null}if(!ex||ex.length<2)return null;
 const[a,b]=ex.map(x=>String(x||'').slice(0,300));return isHeb(a)&&!isHeb(b)?[b,a]:[a,b]}
function trimLog(){const ws=Object.keys(srs.log.seen).sort();for(const w of ws.slice(0,Math.max(0,ws.length-4)))delete srs.log.seen[w];
 const ids=Object.keys(srs.log.text);if(ids.length>4000)for(const id of ids.slice(0,ids.length-4000))delete srs.log.text[id]}
const seenOf=v=>{const a=String(v||'').split(',').map(Number);return a.length===3&&a.every(isFinite)?a:null};
function logSeen(c,r){if(!c||!c.id)return;const sd=sides(c);if(sd){delete srs.log.text[c.id];srs.log.text[c.id]=sd.join('\t')}
 const w=weekOf(new Date()),wk=srs.log.seen[w]||(srs.log.seen[w]={}),prev=seenOf(wk[c.id]);
 wk[c.id]=[prev?prev[0]:Math.round(Date.now()/6e4),r,(prev?prev[2]:0)+1].join(',');trimLog()}
function mergeLog(rl,rt){if(rt&&rt.text&&typeof rt.text==='object')for(const id in rt.text)if(!srs.log.text[id]&&typeof rt.text[id]==='string')srs.log.text[id]=rt.text[id];
 if(rl&&rl.seen&&typeof rl.seen==='object')for(const w in rl.seen){const a=srs.log.seen[w]||(srs.log.seen[w]={}),b=rl.seen[w]||{};
  for(const id in b){const x=seenOf(a[id]),y=seenOf(b[id]);if(!y)continue;a[id]=(!x?y:[Math.min(x[0],y[0]),x[2]>=y[2]?x[1]:y[1],Math.max(x[2],y[2])]).join(',')}}
 trimLog()}
/* today's numbers, for the checklist: cards ready to study now, and how many were rated today */
function todayInfo(){let q;try{q=queue()}catch(e){return null}const w=srs.log.seen[weekOf(new Date())]||{},start=new Date();start.setHours(0,0,0,0);
 let studied=0;for(const id in srs.cards){const c=srs.cards[id];if((c.t||0)>=start.getTime())studied++}
 return{day:isoDay(new Date()),ready:readyN(q),learn:q.learn.length,due:q.due.length,fresh:q.fresh.length,studied,week:Object.keys(w).length,newPerDay:srs.set.newPerDay}}
const srs=(()=>{const o={log:cleanLog(null),cards:{},day:'',newDone:0,set:{forms:[...ORDER],tk:['past','future','present','imperative','infinitive'],scope:'all',root:'',deck:'',target:'',newPerDay:15,typing:false},decks:[]};
 try{const x=JSON.parse(localStorage.getItem(SRS_KEY)||'null');if(x){o.cards=x.cards||{};o.day=x.day||'';o.newDone=x.newDone||0;o.extra=x.extra||0;o.resetAt=x.resetAt||0;o.owner=x.owner||'';o.log=cleanLog(x.log);o.decks=cleanDecks(x.decks);Object.assign(o.set,x.set||{})}}catch(e){}o.set.forms=['bh','ba','mh','mod'];if(!o.set.lf||typeof o.set.lf!=='object')o.set.lf={};if(o.set.deck==='__para')o.set.deck='';delete o.set.lf.__para;if(!Array.isArray(o.set.cur))o.set.cur=[];return o})();
const saveSrsLocal=()=>{try{localStorage.setItem(SRS_KEY,JSON.stringify(srs))}catch(e){}};
const saveSrs=()=>{saveSrsLocal();queueSync()};
const saveSet=()=>{st.prefsAt=Date.now();saveLocal();saveSrs()};
const TCAT={perf:'past',past:'past',wayy:'narrative',impf:'future',fut:'future',ptc:'present',pres:'present',prs:'present',imv:'imperative',inf:'infinitive',ptp:'participle'};
const TCN={past:'Past / perfect',future:'Future / imperfect',present:'Present / participle',imperative:'Imperative',infinitive:'Infinitive',narrative:'Biblical narrative past',participle:'Passive participle'};
let cur=null;const CC=new Map();
const decks=()=>srs.decks||(srs.decks=[]);
const deckById=id=>decks().find(d=>d.id===id);
const newId=p=>p+Date.now().toString(36)+Math.floor(Math.random()*46656).toString(36);
function makeDeck(name){const d={id:newId('d'),name:String(name||'').trim().slice(0,40)||(decks().length?'Deck '+(decks().length+1):'My Hebrew'),roots:[],items:[]};decks().push(d);return d}
const targetDeck=()=>deckById(srs.set.target)||decks()[0]||null;
function ensureTarget(){const d=targetDeck()||makeDeck('My Hebrew');srs.set.target=d.id;return d}
const tName=()=>{const t=targetDeck();return t?t.name:'My Hebrew'};
const touched=()=>{saveSet();CC.clear()};
const entryCount=d=>d.roots.length+d.items.length;
/* deck roots: 'lk|root' = that form of Hebrew only; a bare 'root' (older decks) = every form chosen in Study settings */
const formsOf=r=>{const x=rootIndex().find(y=>y.r===r);return x?ORDER.filter(l=>x.by[l]):[]};
const rk=(lk,r)=>lk+'|'+r;
const rootIn=(d,r,lk)=>!!d&&(d.roots.includes(r)||d.roots.includes(rk(lk,r)));
const hasRoot=(d,r,lks)=>!!d&&(lks||formsOf(r)).every(l=>rootIn(d,r,l));
function setRootForms(d,r,lks,on){let ch=false;
 if(d.roots.includes(r)){d.roots=d.roots.filter(x=>x!==r);for(const l of formsOf(r))if(!d.roots.includes(rk(l,r)))d.roots.push(rk(l,r));ch=true}
 for(const l of lks){const k=rk(l,r),has=d.roots.includes(k);if(on&&!has){d.roots.push(k);ch=true}else if(!on&&has){d.roots=d.roots.filter(x=>x!==k);ch=true}}
 if(ch)touched();return ch}
const hasItem=(d,it)=>!!d&&d.items.some(x=>itemKey(x)===itemKey(it));
function deckSet(id,rs,on){const d=deckById(id);if(!d)return 0;let n=0;for(const r of rs){const has=d.roots.includes(r);if(on&&!has){d.roots.push(r);n++}else if(!on&&has){d.roots=d.roots.filter(x=>x!==r);n++}}if(n)touched();return n}
function itemToggle(d,it,on){const k=itemKey(it),i=d.items.findIndex(x=>itemKey(x)===k);if(on&&i<0)d.items.push(it);else if(!on&&i>-1)d.items.splice(i,1);else return false;touched();return true}
const firstMeaning=r=>{const x=rootIndex().find(y=>y.r===r);if(!x)return'';const e=x.by[ORDER.find(l=>x.by[l])];return Object.values(e.m)[0]||''};
let toastT=null;
function toast(msg){const t=$('#toast');if(!t)return;t.textContent=msg;t.hidden=false;requestAnimationFrame(()=>t.classList.add('on'));clearTimeout(toastT);toastT=setTimeout(()=>{t.classList.remove('on');setTimeout(()=>{if(!t.classList.contains('on'))t.hidden=true},300)},2600)}
/* add-to-deck controls used across the dictionary */
function addBar(){const ds=decks(),t=targetDeck();
 return `<div class="addbar"><span class="abl">Adding to</span>${ds.length?`<select id="selTarget" aria-label="Deck that cards you add go into">${ds.map(d=>`<option value="${esc(d.id)}"${t&&t.id===d.id?' selected':''}>${esc(d.name)} (${entryCount(d)})</option>`).join('')}<option value="__new">New deck…</option></select>`:`<b>My Hebrew</b><small>made when you add your first card</small>`}
 ${st.newTarget?`<span class="abnew"><input id="newTargetName" data-enter="newTargetOk" placeholder="New deck name" maxlength="40" aria-label="New deck name"><button class="btn" id="newTargetOk">Create</button></span>`:''}${t?`<button class="linkbtn" data-fv="deck" data-deck="${esc(t.id)}">Open deck</button>`:''}</div>`}
function addRootBtn(r,small,lks){const fs=lks||formsOf(r),on=hasRoot(targetDeck(),r,fs),w=(fs.length===1?SHORT[fs[0]]+' ':'')+r,lbl=(on?'Remove '+w+' from ':'Add '+w+' to ')+tName();
 return small?`<button class="addb${on?' on':''}" data-qadd="${esc(r)}" data-lks="${fs.join(',')}" aria-pressed="${on}" aria-label="${esc(lbl)}" title="${esc(lbl)}">${on?'✓':'＋'}</button>`
 :`<button class="btn addt${on?' on':''}" data-qadd="${esc(r)}" data-lks="${fs.join(',')}" aria-pressed="${on}">${on?'✓ In '+esc(tName()):'＋ Add to '+esc(tName())}</button>`}
function rootAddRow(r){const fs=formsOf(r),d=targetDeck(),all=hasRoot(d,r,fs);
 return `<div class="addforms"><span class="afl">Flashcards — add to <b>${esc(tName())}</b>:</span>${fs.map(l=>{const on=rootIn(d,r,l);return `<button class="fadd${on?' on':''}" data-qadd="${esc(r)}" data-lks="${l}" aria-pressed="${on}" title="${on?'Remove':'Add'} the ${esc(L[l].name)} conjugation"><span class="ldot" data-l="${l}"></span>${esc(SHORT[l])}<b>${on?'✓':'＋'}</b></button>`}).join('')}${fs.length>1?`<button class="linkbtn" data-qadd="${esc(r)}" data-lks="${fs.join(',')}">${all?'Remove all':'All '+fs.length+' forms'}</button>`:''}</div>`}
function addItemBtn(it,small){const on=hasItem(targetDeck(),it),lbl=(on?'Remove from ':'Add to ')+tName(),j=esc(JSON.stringify(it));
 return small?`<button class="addb${on?' on':''}" data-additem="${j}" aria-pressed="${on}" aria-label="${esc(lbl)}" title="${esc(lbl)}">${on?'✓':'＋'}</button>`
 :`<button class="btn addt${on?' on':''}" data-additem="${j}" aria-pressed="${on}">${on?'✓ In '+esc(tName()):'＋ Add to '+esc(tName())}</button>`}
/* ---------- cards ---------- */
function fnv(s){let h=2166136261;for(let i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619)}return h>>>0}
const verbCard=(lk,e,bk,T,p,s)=>({id:`${lk}|${e.r}|${bk}|${T.k}|${p}`,kind:'v',lk,e,bk,T,p,s});
/* the paradigm deck also uses model roots that are not themselves used in a pattern */
function paraEntry(lk,r,bk){const lang=L[lk],b=lang&&lang.binyanim.find(x=>x.gt===bk);if(!b)return null;const e=(RT[lk]||[]).find(x=>x.r===r);
 const w=lang.weak.find(x=>strip(x.root)===r);if(w)return e&&e.like?e:{r,rp:w.rp||w.root,like:w.root,m:{}};
 if(strip(b.root)===r)return e&&!e.like?e:{r,m:{}};return null}
function cardFromId(id){const[lk,r,bk,tk,p]=id.split('|');const lang=L[lk];if(!lang)return null;let e=(RT[lk]||[]).find(x=>x.r===r);if(!e||!e.m[bk])e=paraEntry(lk,r,bk);if(!e)return null;
 const T=lang.tenses.find(t=>t.k===tk);if(!T||!lang.persons[tk])return null;const f=rootForms(lang,e,bk);if(!f||f.pp||!f[tk])return null;
 const i=lang.persons[tk].split(' ').indexOf(p),s=f[tk].split(' ')[i];return i<0||!s||s==='-'?null:verbCard(lk,e,bk,T,p,s)}
function itemCard(it){if(it.t==='f')return cardFromId(it.id);if(it.t==='g'&&!G[it.k])return null;return{id:itemKey(it),kind:it.t,it}}
function srcCards(src){const S=srs.set,out=[],seen=new Set(),push=c=>{if(c&&!seen.has(c.id)){seen.add(c.id);out.push(c)}};
 const dk=src.deck?deckById(src.deck):null,leg=dk?new Set(dk.roots.filter(x=>!x.includes('|'))):null,exp=dk?new Set(dk.roots.filter(x=>x.includes('|'))):null;
 const use=(lk,r)=>src.root?r===src.root&&S.forms.includes(lk):dk?exp.has(lk+'|'+r)||(leg.has(r)&&S.forms.includes(lk)):S.forms.includes(lk);
 if(!dk||dk.roots.length)for(const lk of ORDER){const lang=L[lk];if(!lang)continue;for(const e of RT[lk]||[]){if(!use(lk,e.r))continue;
  for(const bk of Object.keys(e.m)){const b=lang.binyanim.find(x=>x.gt===bk);if(!b||(S.scope==='simple'&&b!==lang.binyanim[0]))continue;
   const f=rootForms(lang,e,bk);if(!f||f.pp)continue;
   for(const T of lang.tenses){if(!f[T.k]||!S.tk.includes(TCAT[T.k]))continue;const ps=lang.persons[T.k].split(' '),fs=f[T.k].split(' ');
    ps.forEach((p,i)=>{if(fs[i]&&fs[i]!=='-')push(verbCard(lk,e,bk,T,p,fs[i]))})}}}}
 out.sort((a,b)=>fnv(a.id)-fnv(b.id));
 /* single cards the learner picked come first, in the order they were added; then each root's conjugation in hash order */
 if(dk){const one=[];for(const it of dk.items){const c=itemCard(it);if(c){const i=out.findIndex(x=>x.id===c.id);if(i>-1)out.splice(i,1);if(!one.some(x=>x.id===c.id))one.push(c)}}return one.concat(out)}
 return out}
/* ready-made decks. Paradigms: __para_<lk> (every pattern × every verb type). Verb types: __type_<lk>_<reg|class index>
   (every pattern of one verb type). Each pattern of a verb type uses one verb that is really used in it, preferring
   one root for the whole type: the root of that type used in the most patterns. */
const PARAP='__para_',TYPEP='__type_',isPara=id=>typeof id==='string'&&id.startsWith(PARAP)&&!!L[id.slice(PARAP.length)],paraLk=id=>id.slice(PARAP.length),paraName=id=>L[paraLk(id)].name+' paradigms';
const typeId=(lk,wi)=>TYPEP+lk+'_'+(wi<0?'reg':wi);
function typeOf(id){const m=typeof id==='string'&&id.match(/^__type_(bh|ba|mh|mod)_(reg|\d+)$/);if(!m)return null;const lk=m[1],wi=m[2]==='reg'?-1:+m[2];if(wi>=0&&!L[lk].weak[wi])return null;return{lk,wi}}
const typeName=(lk,wi)=>wi<0?'Regular verbs':L[lk].weak[wi].name;
function autoInfo(id){if(id===CURD)return{kind:'cur',fv:'home',id,lk:'',name:'my current decks'};if(isPara(id)){const lk=paraLk(id);return{kind:'para',fv:'para',id,lk,name:paraName(id)}}
 const t=typeOf(id);return t?{kind:'type',fv:'type',id,lk:t.lk,wi:t.wi,name:typeName(t.lk,t.wi)+' · '+SHORT[t.lk]}:null}
const isAuto=id=>!!autoInfo(id);
/* “Currently studying”: srs.set.cur lists deck ids: your own, ready-made ones, or 'all' (every verb).
   CURD is the deck made of all of them together: a card from each deck in turn, each deck with its own filters. */
const CURD='__cur';
const curIds=()=>{const a=Array.isArray(srs.set.cur)?srs.set.cur:[];return a.filter((x,i)=>typeof x==='string'&&x!==CURD&&a.indexOf(x)===i&&(x==='all'||isAuto(x)||!!deckById(x)))};
function curCards(){const ls=curIds().map(id=>cardsFor(id==='all'?{}:{deck:id})),out=[],seen=new Set(),m=ls.reduce((n,l)=>Math.max(n,l.length),0);
 for(let i=0;i<m;i++)for(const l of ls){const c=l[i];if(c&&!seen.has(c.id)){seen.add(c.id);out.push(c)}}
 return out}
function curBtn(id){const on=curIds().includes(id);return `<button class="btn curb${on?' on':''}" data-cur="${esc(id)}" aria-pressed="${on}"${on?' title="Take it off the list"':''}>${on?'✓ Currently studying <span class="cux" aria-hidden="true">✕</span>':'＋ Add to currently studying'}</button>`}
let PRIM={};
function primRoot(lk,wi){const k=lk+wi;if(k in PRIM)return PRIM[k];const lang=L[lk],w=lang.weak[wi],mr=w?strip(w.root):'';
 const xs=(RT[lk]||[]).filter(e=>wi<0?!e.like:e.like&&strip(e.like)===mr);
 xs.sort((a,b)=>Object.keys(b.m).length-Object.keys(a.m).length||(a.r===mr?-1:b.r===mr?1:a.r.localeCompare(b.r,'he')));
 return PRIM[k]=xs.length?xs[0].r:''}
/* the one example of verb type wi in pattern b (null when no verb of that type is used in it) */
function typeEx(lk,wi,b){const lang=L[lk],pr=primRoot(lk,wi);
 if(wi<0){const P=patRoots(lk,lang,b),rx=P.reg.find(x=>x.e.r===pr)||P.reg.find(x=>x.e.r===strip(b.root))||P.reg[0];return rx?{e:rx.e,f:rx.f}:null}
 const xs=weakExamples(lk,lang,lang.weak[wi],b).filter(y=>y.att);return xs.find(y=>y.e.r===pr)||xs[0]||null}
function typeList(lk,wi){const out=[];L[lk].binyanim.forEach((b,bi)=>{const x=typeEx(lk,wi,b);if(x)out.push({lk,b,bi,wi,w:wi<0?null:L[lk].weak[wi],e:x.e,f:x.f})});return out}
function paraList(lk){const lang=L[lk],out=[];
 lang.binyanim.forEach((b,bi)=>{for(let wi=-1;wi<lang.weak.length;wi++){const x=typeEx(lk,wi,b);if(x)out.push({lk,b,bi,wi,w:wi<0?null:lang.weak[wi],e:x.e,f:x.f})}});
 return out}
function listCards(lk,list){const S=srs.set,lang=L[lk],out=[],seen=new Set();
 for(const x of list){if(S.scope==='simple'&&x.bi)continue;
  for(const T of lang.tenses){const fs=x.f[T.k];if(!fs||!S.tk.includes(TCAT[T.k]))continue;const ps=lang.persons[T.k].split(' '),xs=fs.split(' ');
   ps.forEach((p,i)=>{if(xs[i]&&xs[i]!=='-'){const c=verbCard(lk,x.e,x.b.gt,T,p,xs[i]);if(!seen.has(c.id)){seen.add(c.id);out.push(c)}}})}}
 return out.sort((a,b)=>fnv(a.id)-fnv(b.id))}
/* the flashcard box on the verb pages: one clear way into a ready-made deck */
const AUTON=new Map();const autoN=id=>{const k=id+JSON.stringify([srs.set.tk,srs.set.scope]);if(!AUTON.has(k))AUTON.set(k,autoCards(id));return AUTON.get(k)};
function deckBox(id,o){const a=autoInfo(id);if(!a)return'';const l=autoN(id),r=readyN(queue(l)),b=o.bin,fam=b&&FAM[b.gt];
 const n=a.kind==='type'?typeList(a.lk,a.wi):null,has=!fam||!n||n.some(x=>FAM[x.b.gt]===fam);
 return `<section class="deckbox" aria-label="Flashcards"><div class="dbh"><span class="dbi" aria-hidden="true"></span><div><p class="dbk">Flashcards</p><b>${o.title}</b><span>${o.desc} · ${l.length} cards · ${r} ready</span></div></div>
 <div class="dtb"><button class="btn pri" data-studydeck="${id}|"${l.length?'':' disabled'}>${fam?'Study all patterns':'Study'}</button>${fam&&has?`<button class="btn" data-studydeck="${id}|${fam}">Study only <span class="he">${esc(b.heb)}</span></button>`:''}<button class="btn" data-godeck="${id}">Open the deck</button>${curBtn(id)}</div>${o.more||''}</section>`}
function autoCards(id){const a=autoInfo(id);return a.kind==='para'?listCards(a.lk,paraList(a.lk)):listCards(a.lk,typeList(a.lk,a.wi))}
/* pattern filter: families of patterns that match across the forms of Hebrew */
const FAM={qal:'G',peal:'G',nifal:'N',itpeel:'Gt',piel:'D',pael:'D',pual:'Dp',hitpael:'Dt',nitpael:'Dt',itpaal:'Dt',hifil:'H',afel:'H',hofal:'Hp',ittafal:'Hp'};
const FAMS=['G','N','Gt','D','Dp','Dt','H','Hp'];
const bfKey=src=>src.root?'':(src.deck||'all');
const bfOf=src=>{const k=bfKey(src),m=srs.set.bf||{};return k&&Array.isArray(m[k])?m[k].filter(f=>FAMS.includes(f)):[]};
function deckLks(src){const a=src.deck&&autoInfo(src.deck);if(a)return[a.lk];const f=lfOf(src);if(f)return[f];
 const dk=src.deck&&deckById(src.deck);if(!dk)return ORDER;const s=new Set();
 for(const r of dk.roots||[]){const i=r.indexOf('|');if(i>0)s.add(r.slice(0,i));else ORDER.forEach(l=>s.add(l))}
 for(const it of dk.items||[]){if(it.t==='f')s.add(it.id.split('|')[0]);else if(it.t==='w')s.add(it.lk)}
 return ORDER.filter(l=>s.has(l))}
function bfChips(src){const key=bfKey(src);if(!key||key===CURD)return'';const on=bfOf(src),lks=deckLks(src);if(!lks.length)return'';
 const fams=FAMS.map(f=>{const hs=[];for(const lk of lks)for(const b of L[lk].binyanim)if(FAM[b.gt]===f&&!hs.includes(b.heb))hs.push(b.heb);return[f,hs]}).filter(x=>x[1].length);
 return `<div class="lfilt bfilt" role="group" aria-label="Patterns to study"><span class="lfl">Patterns</span><button class="lfb${on.length?'':' on'}" data-bf="${esc(key)}|" aria-pressed="${!on.length}">All</button>${fams.map(([f,hs])=>`<button class="lfb${on.includes(f)?' on':''}" data-bf="${esc(key)}|${f}" aria-pressed="${on.includes(f)}"><span class="he">${esc(hs.join(' · '))}</span></button>`).join('')}</div>${on.length?'<p class="use bfnote">Only verb forms in the chosen patterns are shown; words, grammar terms and your own cards are hidden until you choose “All”.</p>':''}`}
/* per-deck filter: one form of Hebrew, or all */
const lfKey=src=>src.root||isAuto(src.deck)?'':(src.deck||'all');
const lfOf=src=>{const k=lfKey(src),m=srs.set.lf||{};return k&&L[m[k]]?m[k]:''};
const cardLk=c=>c.kind==='v'?c.lk:c.kind==='w'?c.it.lk:c.kind==='g'?(G[c.it.k]&&G[c.it.k].x?Object.keys(G[c.it.k].x):null):null;
function cardsFor(src){if(src.deck===CURD)return curCards();const S=srs.set,dk=src.deck&&!isAuto(src.deck)?deckById(src.deck):null,f=lfOf(src),bf=bfOf(src);
 const key=JSON.stringify([src.root||'',src.deck||'',S.tk,S.scope,dk&&dk.roots,dk&&dk.items,f,bf]);
 if(CC.has(key))return CC.get(key);if(CC.size>300)CC.clear();
 let l=isAuto(src.deck)?autoCards(src.deck):srcCards(src);
 if(f)l=l.filter(c=>{const x=cardLk(c);return x==null||x===f||(Array.isArray(x)&&x.includes(f))});
 if(bf.length)l=l.filter(c=>c.kind==='v'&&bf.includes(FAM[c.bk]));
 CC.set(key,l);return l}
function lfChips(key){const m=srs.set.lf||{},cur=L[m[key]]?m[key]:'';
 return `<div class="lfilt" role="group" aria-label="Show cards from"><span class="lfl">Show</span>${[['','All forms'],...ORDER.map(l=>[l,SHORT[l]])].map(([l,n])=>`<button class="lfb${cur===l?' on':''}" data-lf="${esc(key)}|${l}" aria-pressed="${cur===l}">${l?`<span class="ldot" data-l="${l}"></span>`:''}${esc(n)}</button>`).join('')}</div>`}
const curSrc=()=>({root:srs.set.root||'',deck:srs.set.root?'':(srs.set.deck||'')});
const allCards=()=>cardsFor(curSrc());
const today=()=>{const d=new Date();return d.getFullYear()+'-'+(d.getMonth()+1)+'-'+d.getDate()};
function queue(list){if(srs.day!==today()){srs.day=today();srs.newDone=0;srs.extra=0;saveSrs()}const now=Date.now(),learn=[],due=[],fresh=[];
 for(const c of list||allCards()){const s=srs.cards[c.id];if(!s)fresh.push(c);else if(s.due<=now)(s.step!=null?learn:due).push(c)}
 const by=(a,b)=>srs.cards[a.id].due-srs.cards[b.id].due;learn.sort(by);due.sort(by);
 return{learn,due,fresh:fresh.slice(0,Math.max(0,srs.set.newPerDay+(srs.extra||0)-srs.newDone)),freshAll:fresh.length}}
const readyN=q=>q.learn.length+q.due.length+q.fresh.length;
const MIN=6e4,DAY=864e5;
function sched(s0,r){const now=Date.now(),s=s0?Object.assign({},s0):{ease:2.5,ivl:0,reps:0,lapses:0,step:0};s.t=now;
 if(s.step!=null){if(r===1){s.step=0;s.due=now+MIN}else if(r===2)s.due=now+(s.step===0?6:10)*MIN;
  else if(r===3){if(s.step===0){s.step=1;s.due=now+10*MIN}else{s.step=null;s.ivl=Math.max(1,s.ivl||1);s.reps++;s.due=now+s.ivl*DAY}}
  else{s.step=null;s.ivl=Math.max(4,s.ivl||0);s.reps++;s.due=now+s.ivl*DAY}}
 else if(r===1){s.lapses++;s.ease=Math.max(1.3,s.ease-.2);s.ivl=Math.max(1,Math.round(s.ivl*.5));s.step=0;s.due=now+10*MIN}
 else{if(r===2){s.ease=Math.max(1.3,s.ease-.15);s.ivl=Math.max(s.ivl+1,Math.round(s.ivl*1.2))}else if(r===3)s.ivl=Math.max(s.ivl+1,Math.round(s.ivl*s.ease));else{s.ease+=.15;s.ivl=Math.max(s.ivl+1,Math.round(s.ivl*s.ease*1.3))}s.reps++;s.due=now+s.ivl*DAY}
 return s}
const ivlTxt=ms=>ms<36e5?Math.max(1,Math.round(ms/MIN))+' min':ms<DAY?Math.round(ms/36e5)+' h':ms<30*DAY?Math.round(ms/DAY)+' d':(ms/(30*DAY)).toFixed(1)+' mo';
const focusAns=()=>{if(!srs.set.typing||st.fv!=='study')return;const i=$('#fcin');if(i)try{i.focus({preventScroll:true})}catch(e){}};
function pickCard(){const q=queue();const c=q.learn[0]||q.due[0]||q.fresh[0]||null;cur=c?{c,shown:false,typed:''}:null}
function rateCur(r){const id=cur&&cur.c.id;if(!id)return;if(!srs.cards[id])srs.newDone++;srs.cards[id]=sched(srs.cards[id],r);logSeen(cur.c,r);saveSrs();pickCard();render();focusAns()}
const unify=x=>strip(plain(x)).replace(/[ךםןףץ]/g,c=>UNSOF[c]).replace(/[^א-ת]/g,'');
const isHeb=x=>/[א-ת]/.test(x||'');
const normEn=x=>String(x||'').toLowerCase().replace(/\([^)]*\)/g,' ').replace(/[^a-z0-9\s'-]/g,' ').replace(/\s+/g,' ').trim().replace(/^(to|a|an|the) /,'');
function checkTyped(typed,answer){if(!typed||!typed.trim())return null;if(isHeb(answer)&&isHeb(typed))return unify(typed)===unify(answer);
 const t=normEn(typed);return !!t&&String(answer).split(/[;,/]|\bor\b/).some(v=>normEn(v)===t)}
const verbPrompt=c=>c.e.m[c.bk]?gloss(engl(c.e.m[c.bk]),c.T.kind,c.p)||c.e.m[c.bk]:'';
/* ---------- hints on the cards ----------
   What a card says beside the English. srs.set.hide lists the ones that are turned off: those stay off the front of every
   card and come with the answer; “Show hints” brings them up for one card (cur.hint). 'keys' is the line about the keyboard. */
const HINTS=[['lang','Form of Hebrew'],['root','Root'],['bin','Pattern'],['tense','Tense'],['pers','Person'],['pron','Pronoun'],['keys','Keyboard keys']];
const hidden=()=>{const a=srs.set.hide;return Array.isArray(a)?HINTS.map(h=>h[0]).filter(k=>a.includes(k)):[]};
const hintsOn=()=>{const h=hidden();return HINTS.filter(([k])=>k!=='keys'&&!h.includes(k)).length};
/* other verb forms that the English fits just as well, as far as the hints left on the card tell: “you will write” to a man or
   to a woman. wide: in other roots, patterns and forms of Hebrew too, where the card doesn't name them (for a typed answer) */
function twins(c,hid,wide){const en=c.kind==='v'&&verbPrompt(c),out=[];if(!en||!hid.length)return out;
 const off=k=>hid.includes(k),v0=engl(c.e.m[c.bk]).v,pr=L[c.lk].pron[c.p]||'',seen=new Set([NFC(c.s)]);
 const lks=wide&&off('lang')?[...new Set([c.lk,...(srs.set.root||srs.set.deck===CURD?ORDER:deckLks(curSrc()))])]:[c.lk];
 for(const lk of lks){const lang=L[lk];if(!lang)continue;
  for(const e of new Set([...(lk===c.lk?[c.e]:[]),...(wide?RT[lk]||[]:[])])){if(e!==c.e&&e.r!==c.e.r&&!off('root'))continue;
   for(const bk of Object.keys(e.m)){if(!(e===c.e&&bk===c.bk)){if(!wide||(!off('bin')&&FAM[bk]!==FAM[c.bk]))continue;const g=engl(e.m[bk]);if(!g||g.v!==v0)continue}
    const f=rootForms(lang,e,bk);if(!f||f.pp)continue;
    for(const T of lang.tenses){if(!f[T.k]||!lang.persons[T.k]||(!off('tense')&&(lk===c.lk?T.k!==c.T.k:TCAT[T.k]!==TCAT[c.T.k])))continue;const fs=f[T.k].split(' ');
     lang.persons[T.k].split(' ').forEach((p,i)=>{const s=fs[i];if(!s||s==='-'||(!off('pers')&&p!==c.p)||(!off('pron')&&(lang.pron[p]||'')!==pr))return;
      const x=verbCard(lk,e,bk,T,p,s);if(seen.has(NFC(s))||verbPrompt(x)!==en)return;seen.add(NFC(s));out.push(x)})}}}}
 return out}
/* how another form differs from the card's own: “second person masculine singular” */
const differs=(x,c)=>[x.lk!==c.lk&&esc(L[x.lk].name),x.e.r!==c.e.r&&`root <span class="he">${esc(x.e.r)}</span>`,x.bk!==c.bk&&`<span class="he">${esc(L[x.lk].binyanim.find(b=>b.gt===x.bk).heb)}</span>`,(x.lk!==c.lk||x.T.k!==c.T.k)&&esc(x.T.n),x.p!==c.p&&esc(PLONG[x.p]||x.p)].filter(Boolean).join(' · ');
const heForm=s=>`<span class="he">${esc(st.nik?plain(s):strip(plain(s)))}</span>`;
const hintSwitch=([k,n],on)=>`<label class="tgl${k==='keys'?' hkeys':''}"><input type="checkbox" role="switch" data-hint="${k}"${on?' checked':''}><span class="track" aria-hidden="true"></span><span>${esc(n)}</span></label>`;
/* the button and what it opens, on the study and multiple-choice pages */
const hintsBtn=()=>{const n=hintsOn();return `<button class="btn hintb" id="hintBtn" aria-expanded="${!!st.hintOpen}" aria-controls="hintbox">Hints: <b>${n===6?'on':n?'some':'off'}</b> <span aria-hidden="true">${st.hintOpen?'▴':'▾'}</span></button>`};
const hintsBox=()=>{if(!st.hintOpen)return'';const h=hidden();
 return `<div class="hintbox" id="hintbox" role="group" aria-label="Hints on the cards"><div class="hbh"><b>Hints on the cards</b><button class="btn" id="hintAll">${hintsOn()?'Hide all':'Show all'}</button></div>
 <div class="hbg">${HINTS.map(x=>hintSwitch(x,!h.includes(x[0]))).join('')}</div>
 <p class="use">A hint you turn off stays off the card until you see the answer. If you get stuck, “Show hints” on the card brings them up for that card.</p></div>`};
function showHints(){const quiz=st.fv==='quiz',y=scrollY;if(quiz)st.quiz.hint=true;else{const i=$('#fcin');if(i)cur.typed=i.value;cur.hint=true}render();scrollTo(0,y);
 const b=quiz?$('[data-qpick="0"]'):srs.set.typing?null:$('#fcshow');if(b)b.focus({preventScroll:true});else focusAns()}
function setHints(list){srs.set.hide=HINTS.map(h=>h[0]).filter(k=>list.includes(k));if(cur){cur.hint=false;const i=$('#fcin');if(i)cur.typed=i.value}
 const z=st.quiz;if(z&&z.qs){z.hint=false;const l=cardsFor({deck:z.deck});z.qs=z.qs.map((o,i)=>i<z.i||(i===z.i&&z.pick!=null)?o:quizQ(o.c,l)||o)}
 saveSet();const y=scrollY;render();scrollTo(0,y)}
/* what a card says besides its question; hid: the hints to leave out */
function face(c,hid){const on=k=>!hid||!hid.includes(k),join=a=>a.filter(Boolean).join(' · '),bare=hid&&HINTS.every(([k])=>k==='keys'||hid.includes(k));
 if(c.kind==='v'){const lang=L[c.lk],b=lang.binyanim.find(x=>x.gt===c.bk);
  const vp=verbPrompt(c);
  return{meta:join([on('lang')&&`<span class="ldot" data-l="${c.lk}"></span>${esc(lang.name)}`,(on('root')||!vp)&&`root <span class="he">${esc(c.e.r)}</span>${vp?'':' (model root)'}`,on('bin')&&`<span class="he">${esc(b.heb)}</span> ${codeBadge(b.code)}`]),
   q:`How do you say <b>“${esc(vp||c.e.r)}”</b>?`,en:vp?`“${esc(vp)}”`:'',sub:join([on('tense')&&esc(c.T.n),on('pers')&&esc(PLONG[c.p]||c.p),on('pron')&&lang.pron[c.p]&&`<span class="he">${esc(lang.pron[c.p])}</span>`]),he:true,answer:plain(c.s),export:[`${vp||c.e.r+' in '+b.heb} (${lang.name}; ${c.T.n}; ${PLONG[c.p]||c.p})`,plain(c.s)]}}
 if(c.kind==='w'){const it=c.it,wl=on('lang'),wr=it.r&&on('root');return{meta:wl||wr?join([wl&&`<span class="ldot" data-l="${it.lk}"></span>${esc(L[it.lk].name)}`,`${wl?'word':'Word'}${wr?` from <span class="he">${esc(it.r)}</span>`:''}`]):'',
  q:`How do you say <b>“${bidi(esc(it.en))}”</b>?`,he:true,answer:plain(it.he),say:plain(it.he),ans:`<p class="fcen he fche">${esc(st.nik?it.he:strip(it.he))}</p>`,en:`“${bidi(esc(it.en))}”`,
  extra:it.r?`<button class="btn" data-openroot="${esc(it.r)}">The root <span class="he">${esc(it.r)}</span> in the dictionary →</button>`:'',export:[it.en,it.he]}}
 if(c.kind==='g'){const t=G[c.it.k];return{meta:bare?'':'Grammar term',q:`What is <b>“${bidi(esc(t.t))}”</b> in Hebrew?`,he:true,answer:plain(t.h),say:plain(t.h),
  ans:`<p class="fcen he fche">${esc(t.h)}</p>`,en:`<b>${bidi(esc(t.t))}</b> — ${bidi(esc(t.b))}`,extra:`<button class="btn" data-term="${esc(c.it.k)}">Full explanation</button>`,export:[t.t+' — '+t.b,t.h]}}
 const it=c.it,sw=isHeb(it.f)&&!isHeb(it.b),fr=sw?it.b:it.f,bk=sw?it.f:it.b,hb=isHeb(bk),br=x=>bidi(esc(x)).replace(/\n/g,'<br>');
 return{meta:bare?'':'My card',q:`<span class="cfront${isHeb(fr)?' he':''}">${br(fr)}</span>`,he:hb,answer:bk,
  ans:`<p class="fcen${hb?' he fche':''}">${br(bk)}</p>`,en:isHeb(fr)?'':br(fr),say:hb?bk:'',export:[fr,bk]}}
const frontHTML=f=>`${f.meta?`<div class="fcmeta">${f.meta}</div>`:''}<p class="fcq">${f.q}</p>${f.sub?`<p class="fcg">${f.sub}</p>`:''}`;
function cardHTML(){const{c,shown}=cur,ty=srs.set.typing,hid=cur.hint?[]:hidden(),f=face(c,hid),full=face(c),lost=c.kind!=='g'&&c.kind!=='c'&&(f.meta!==full.meta||f.sub!==full.sub),keys=!hidden().includes('keys');
 const front=frontHTML(f);
 if(!shown)return `<div class="fc">${front}${ty?`<input id="fcin" class="fcin" ${f.he?'dir="rtl" lang="he"':'dir="ltr" lang="en"'} placeholder="Type your answer" value="${esc(cur.typed)}" autocomplete="off" autocapitalize="off" spellcheck="false" aria-label="Your answer">`:''}<div class="fcbtns"><button class="btn pri" id="fcshow">Show answer</button>${lost?'<button class="btn" id="fchint">Show hints</button>':''}</div>${keys?`<p class="kbd">${ty?'Enter shows the answer':`Space or Enter shows the answer${lost?' · H shows the hints':''}`} · 1 2 3 4 rate it</p>`:''}</div>`;
 const ok=ty?checkTyped(cur.typed,f.answer):null,s0=srs.cards[c.id],also=lost?twins(c,hid):[],typed=ok===false&&lost&&isHeb(cur.typed)?twins(c,hid,true).find(x=>unify(x.s)===unify(cur.typed)):null;
 const rates=[[1,'Again'],[2,'Hard'],[3,'Good'],[4,'Easy']].map(([r,n])=>`<button class="rate r${r}" data-rate="${r}"><b>${n}</b><small>${ivlTxt(sched(s0,r).due-Date.now())}</small></button>`).join('');
 const chk=ok===null?'':typed?`<p class="chk ok">✓ That’s right too: <span class="he">${esc(cur.typed)}</span> is the ${differs(typed,c)}</p>`:`<p class="chk ${ok?'ok':'no'}">${ok?(f.he?'✓ Your letters match':'✓ That matches'):'✗ You typed'} <span${isHeb(cur.typed)?' class="he"':''}>${esc(cur.typed)}</span></p>`;
 const below=f.en?`<p class="fcbelow">${f.en}${lost?` <small class="fcm">${full.meta}</small>`:''}</p>`:'';
 const more=also.filter(x=>!typed||x.id!==typed.id);
 if(c.kind!=='v')return `<div class="fc">${front}<div class="fcans">${f.ans}${below}${f.say&&'speechSynthesis' in window?`<button class="btn" data-say="${esc(f.say)}">▶ Hear it</button>`:''}${chk}</div><div class="rates">${rates}</div>${f.extra?`<div class="fcx">${f.extra}</div>`:''}</div>`;
 const lang=L[c.lk],b=lang.binyanim.find(x=>x.gt===c.bk),g=engl(c.e.m[c.bk]);
 return `<div class="fc">${front}<div class="fcans"><button class="f big${st.aff?' aff':''}" data-say-form="${esc(plain(c.s))}">${fmt(c.s)}</button>${f.en?`<p class="fcbelow">${f.en} <small>${full.sub}</small>${f.meta!==full.meta?`<small class="fcm">${full.meta}</small>`:''}</p>`:''}${chk}${more.length?`<div class="fcalso"><b>Also right for this English</b>${more.slice(0,6).map(x=>`<span>${heForm(x.s)} <small>${differs(x,c)}</small></span>`).join('')}</div>`:''}</div>
 <div class="rates">${rates}</div></div>
 <h3 class="sech">The whole table — <span class="he">${esc(c.e.r)}</span> in <span class="he">${esc(b.heb)}</span></h3>
 ${tenseCards(lang,rootForms(lang,c.e,c.bk),{bin:b.heb+(b.code?' · '+b.code:''),pas:/passive/i.test(b.name)},g,{hl:{k:c.T.k,p:c.p},cmp:cmpFor(lang,c.e,b)})}
 ${(c.e.w||[]).length?`<h3 class="sech">Words from this root</h3><div class="wlist">${c.e.w.map(x=>`<div class="wi"><span class="he">${esc(x[0])}</span><span>${bidi(esc(x[1]))}</span>${addItemBtn({t:'w',lk:c.lk,r:c.e.r,he:x[0],en:x[1]},true)}</div>`).join('')}</div>`:''}`}
/* ---------- flashcard pages: decks → deck → study / multiple choice ---------- */
function settingsHTML(){const S=srs.set;
 return `<details class="deckset" id="studyset"${st.deckOpen?' open':''}><summary>Study settings</summary><div class="dsin">
 <p class="use">These choose which conjugation cards you get from whole roots and from the ready-made decks. Single verb forms, words, grammar terms and your own cards are always included. To study one form of Hebrew only, use the “Show” buttons on a deck.</p>
 <fieldset><legend>Verb forms</legend>${Object.keys(TCN).map(t=>`<label><input type="checkbox" data-stk="${t}"${S.tk.includes(t)?' checked':''}> ${esc(TCN[t])}</label>`).join('')}</fieldset>
 <fieldset><legend>Scope</legend><label class="sel"><span>Patterns</span><select id="selScope"><option value="all"${S.scope==='all'?' selected':''}>All patterns</option><option value="simple"${S.scope==='simple'?' selected':''}>Simple pattern only</option></select></label>
  <label class="sel"><span>New cards a day</span><input type="number" id="newPer" min="0" max="500" value="${S.newPerDay}"></label></fieldset>
 <fieldset class="hintset"><legend>Hints on the cards</legend>${HINTS.map(x=>`<label${x[0]==='keys'?' class="hkeys"':''}><input type="checkbox" data-hint="${x[0]}"${hidden().includes(x[0])?'':' checked'}> ${esc(x[1])}</label>`).join('')}</fieldset>
 <p class="count">${Object.keys(srs.cards).length} cards studied so far.</p><button class="btn" id="resetSrs">${st.resetAsk?'Tap again to erase all progress':'Reset progress'}</button></div></details>`}
function deckTile(src,name,sub,dk,q){const l=cardsFor(src),r=readyN(queue(l)),tg=dk&&targetDeck()===dk,f=lfOf(src),au=src.deck&&autoInfo(src.deck),para=!!au,bf=bfOf(src);
 return `<div class="dtile${tg?' tgt':''}"${q?` data-q="${esc(q)}"${st.deckq&&!q.includes(nq(st.deckq))?' hidden':''}`:''}><div class="dtn"><b>${name}</b>${tg?'<span class="tgtb" title="Cards you add from the dictionary go here">＋ adding here</span>':''}</div>
 <p class="dts">${sub} · ${l.length} card${l.length===1?'':'s'} · <b>${r}</b> ready${f?` · <span class="ldot" data-l="${f}"></span>${esc(SHORT[f])} only`:''}${bf.length?` · ${bf.length} pattern${bf.length===1?'':'s'}`:''}</p>
 <div class="dtb"><button class="btn pri" data-study="${dk?'d:'+esc(dk.id):para?'d:'+src.deck:'all'}"${l.length?'':' disabled'}>Study</button>${dk?`<button class="btn" data-fv="deck" data-deck="${esc(dk.id)}">Open</button>`:para?`<button class="btn" data-fv="${au.fv}" data-deck="${esc(src.deck)}">Open</button>`:`<button class="btn" data-fv="allv">Open</button>`}${curBtn(dk?dk.id:src.deck||'all')}</div></div>`}
const entriesTxt=n=>`${n} entr${n===1?'y':'ies'}`;
const paraTile=lk=>deckTile({deck:PARAP+lk},`<span class="ldot" data-l="${lk}"></span> ${esc(paraName(PARAP+lk))}`,`every pattern × every verb type`,null);
function typeTile(lk,wi){const n=typeList(lk,wi);return n.length?deckTile({deck:typeId(lk,wi)},`<span class="ldot" data-l="${lk}"></span> ${bidi(esc(typeName(lk,wi)))}`,`${esc(SHORT[lk])} · ${n.length} pattern${n.length===1?'':'s'} · <span class="he">${esc([...new Set(n.map(x=>x.e.r))].join(' · '))}</span>`,null):''}
const allTile=()=>deckTile({},'All verbs',`${rootIndex().length} roots`,null);
const myTile=(d,q)=>deckTile({deck:d.id},esc(d.name),entriesTxt(entryCount(d)),d,q);
function curTile(id){if(id==='all')return allTile();const a=autoInfo(id);if(a)return a.kind==='para'?paraTile(a.lk):typeTile(a.lk,a.wi);const d=deckById(id);return d?myTile(d):''}
function curHome(){const ids=curIds(),n=ids.length,l=n>1?curCards():[],r=n>1?readyN(queue(l)):0;
 return `<h3 class="sech">Currently studying</h3>${n?'':'<p class="use curhint">Tap “＋ Add to currently studying” on any deck, your own or a ready-made one, and it stays here at the top.</p>'}
 ${n>1?`<div class="curall"><button class="btn pri" data-study="d:${CURD}"${l.length?'':' disabled'}>Study all ${n} together</button><span>${l.length} cards · <b>${r}</b> ready</span></div>`:''}
 ${n?`<div class="dgrid" id="curd">${ids.map(curTile).join('')}</div>`:''}`}
function readyTiles(){const rf=st.rf||(st.rf={lk:'',ty:''}),lks=rf.lk?[rf.lk]:ORDER,out=[];
 if(!rf.ty||rf.ty==='para')for(const lk of lks)out.push(paraTile(lk));
 if(!rf.ty||rf.ty==='type')for(const lk of lks)for(let wi=-1;wi<L[lk].weak.length;wi++){const t=typeTile(lk,wi);if(t)out.push(t)}
 if(!rf.ty||rf.ty==='all')out.push(allTile());
 const chip=(k,v,n,dot)=>`<button class="lfb${rf[k]===v?' on':''}" data-rf="${k}|${v}" aria-pressed="${rf[k]===v}">${dot?`<span class="ldot" data-l="${v}"></span>`:''}${esc(n)}</button>`;
 return `<div class="lfilt" role="group" aria-label="Form of Hebrew"><span class="lfl">Form</span>${chip('lk','','All')}${ORDER.map(l=>chip('lk',l,SHORT[l],true)).join('')}</div>
 <div class="lfilt" role="group" aria-label="Kind of deck"><span class="lfl">Kind</span>${chip('ty','','All')}${chip('ty','para','Paradigms')}${chip('ty','type','Verb types')}${chip('ty','all','All verbs')}</div>
 <div class="dgrid">${out.join('')||'<p class="use">No ready-made decks match.</p>'}</div>`}
const nq=x=>String(x||'').replace(/[֑-ׇ]/g,'').toLowerCase().trim();
const deckQ=d=>nq([d.name,...(d.roots||[]).map(r=>r.split('|').pop()),...(d.items||[]).map(i=>i.t==='w'?i.he+' '+i.en:i.t==='c'?i.f+' '+i.b:i.t==='g'&&G[i.k]?G[i.k].t:'')].join(' '));
function vHome(){const ds=decks();
 return `<div class="fchead"><h2>Flashcards</h2></div>${howto('Make decks from the dictionary, or write your own cards. Cards you find hard come back within minutes; the ones you know come back after days, then weeks. Keep the decks you are working on now under “Currently studying”: they stay at the top and can be studied together.')}
 <p class="savewhere" id="savewhere">${esc(saveWhere())}</p>
 ${curHome()}
 <h3 class="sech">My decks</h3>
 ${ds.length?'':`<div class="empty-state"><b>Your first deck is waiting.</b><p>Create one below, or tap <span class="addb demo" aria-hidden="true">＋</span> next to any root, verb form, word or grammar term in the dictionary and it goes into a new deck called “My Hebrew”.</p><div class="dtb"><button class="btn" data-lang="verbs">Explore the verb dictionary</button><button class="btn" data-lang="terms">Browse grammar terms</button></div></div>`}
 ${ds.length>1?`<input id="deckq" class="deckq" type="search" placeholder="Search my decks — a name, a root or a word" aria-label="Search my decks" value="${esc(st.deckq||'')}">`:''}
 <div class="dgrid" id="mydecks">${ds.map(d=>myTile(d,deckQ(d))).join('')}
 <div class="dtile new"><b>Create a deck</b><div class="dknew"><input id="newDeckName2" data-enter="newDeckCreate" placeholder="Name, e.g. Genesis verbs" maxlength="40" aria-label="New deck name"><button class="btn" id="newDeckCreate">Create</button></div></div></div>
 <h3 class="sech">Ready-made</h3><div id="readyd">${readyTiles()}</div>
 ${settingsHTML()}`}
function cardFormHTML(dk){const ed=st.editCard?dk.items.find(i=>i.t==='c'&&i.id===st.editCard):null;
 return `<div class="cform" id="cform"><h3>${ed?'Edit card':'Create a card'}</h3>
 <label for="cfF">Front</label><textarea id="cfF" rows="2" maxlength="300" dir="auto" placeholder="A word, phrase or question — e.g. שָׁלוֹם">${ed?esc(ed.f):''}</textarea>
 <label for="cfB">Back</label><textarea id="cfB" rows="3" maxlength="600" dir="auto" placeholder="The answer — e.g. peace; hello; goodbye">${ed?esc(ed.b):''}</textarea>
 <p class="use">Hebrew, Aramaic or English, with or without vowel points.</p>
 <div class="cfb"><button class="btn pri" id="cfSave" data-deck="${esc(dk.id)}">${ed?'Save card':'Add card'}</button><button class="btn" id="cfCancel">${ed?'Cancel':'Done'}</button></div></div>`}
const rmBtn=(dk,key,what)=>`<button class="x" data-rmitem="${esc(dk.id)}" data-key="${esc(key)}" aria-label="Remove ${esc(what)}">×</button>`;
function vDeck(dk){const l=cardsFor({deck:dk.id}),r=readyN(queue(l)),isT=targetDeck()===dk,id=esc(dk.id),n=entryCount(dk),all=rootIndex().map(x=>x.r);
 const fs=dk.items.filter(i=>i.t==='f'),ws=dk.items.filter(i=>i.t==='w'),gs=dk.items.filter(i=>i.t==='g'),cs=dk.items.filter(i=>i.t==='c');
 const sec=(t,k,body,note)=>`<section class="dsec"><h3 class="sech">${t} <small>${k}</small></h3>${note?`<p class="use">${note}</p>`:''}${body}</section>`;
 const fRow=it=>{const c=cardFromId(it.id);if(!c)return'';return `<div class="erow"><span class="he ehe">${esc(st.nik?plain(c.s):strip(plain(c.s)))}</span><span class="een">${esc(verbPrompt(c))}<small>${esc(SHORT[c.lk])} · ${esc(c.T.n)}</small></span>${rmBtn(dk,it.id,plain(c.s))}</div>`};
 return `<button class="back" data-fv="home">← All decks</button>
 <div class="dkhead">${st.renDeck===dk.id?`<div class="dknew"><input id="renIn" data-enter="renSave" value="${esc(dk.name)}" maxlength="40" aria-label="Deck name"><button class="btn" id="renSave" data-rensave="${id}">Save</button></div>`:`<h2>${esc(dk.name)}</h2>`}
 <p class="dstats">${entriesTxt(n)} · ${l.length} study card${l.length===1?'':'s'} · <b>${r}</b> ready to review</p></div>
 ${lfChips(dk.id)}${bfChips({deck:dk.id})}
 <div class="dkact"><button class="btn pri" data-study="d:${id}"${l.length?'':' disabled'}>Study deck</button><button class="btn" data-quiz="${id}"${l.length>=4?'':' disabled'}>Multiple choice</button><button class="btn" data-newcard="${id}">Create card</button><button class="btn" data-export="${id}"${l.length?'':' disabled'}>Export TSV</button>
 ${curBtn(dk.id)}<button class="btn" data-rendeck="${id}">Rename</button><button class="btn" data-deldeck="${id}">${st.delAsk===dk.id?'Tap again to delete':'Delete deck'}</button></div>
 <p class="tgtline">${isT?'＋ Cards you add from the dictionary go into this deck.':`<button class="linkbtn" data-settarget="${id}">Add cards from the dictionary to this deck</button>`}</p>
 ${st.cardForm===dk.id?cardFormHTML(dk):''}
 ${n?'':`<div class="empty-state"><b>Your first card is waiting.</b><p>Tap <span class="addb demo" aria-hidden="true">＋</span> next to a root, a verb form, a word or a grammar term in the dictionary, or create your own card.</p><div class="dtb"><button class="btn" data-settarget="${id}" data-thenlang="verbs">Add from the verb dictionary</button><button class="btn" data-settarget="${id}" data-thenlang="terms">Add grammar terms</button></div></div>`}
 ${sec('Verb roots',dk.roots.length,`<div class="rchips">${dk.roots.map(x=>{const[l,r]=x.includes('|')?x.split('|'):['',x];return `<span class="rchip"><button class="he" data-openroot="${esc(r)}"${l?` data-of="${l}"`:''} title="Open in the verb dictionary">${esc(r)}</button><span class="rcf">${l?`<span class="ldot" data-l="${l}"></span>${esc(SHORT[l])}`:'all forms'}</span><button class="x" data-rmroot="${id}" data-r="${esc(x)}" aria-label="Remove ${esc(l?SHORT[l]+' ':'')}${esc(r)}">×</button></span>`}).join('')}
  <select class="addroot" data-addroot="${id}" aria-label="Add a root to ${esc(dk.name)}"><option value="">＋ Add a root…</option>${ORDER.map(l=>{const rs=(RT[l]||[]).filter(e=>!rootIn(dk,e.r,l)).sort((a,c)=>a.r.localeCompare(c.r,'he'));return rs.length?`<optgroup label="${esc(L[l].name)}">${rs.map(e=>`<option value="${l}|${esc(e.r)}">${esc(e.r)} — ${esc(Object.values(e.m)[0])}</option>`).join('')}</optgroup>`:''}).join('')}</select></div>`,'Each root gives you its whole conjugation in the form of Hebrew shown, for the verb forms chosen in Study settings. Add the same root again to study it in another form.')}
 ${fs.length?sec('Verb forms',fs.length,`<div class="elist">${fs.map(fRow).join('')}</div>`):''}
 ${ws.length?sec('Words',ws.length,`<div class="elist">${ws.map(it=>`<div class="erow"><span class="he ehe">${esc(st.nik?it.he:strip(it.he))}</span><span class="een">${bidi(esc(it.en))}<small>${esc(SHORT[it.lk])}${it.r?' · root '+esc(it.r):''}</small></span>${rmBtn(dk,itemKey(it),it.he)}</div>`).join('')}</div>`):''}
 ${gs.length?sec('Grammar terms',gs.length,`<div class="elist">${gs.map(it=>{const t=G[it.k];return `<div class="erow"><span class="he ehe">${esc(t.h)}</span><span class="een"><button class="linkbtn" data-term="${esc(it.k)}">${bidi(esc(t.t))}</button></span>${rmBtn(dk,itemKey(it),t.t)}</div>`}).join('')}</div>`):''}
 ${cs.length?sec('My cards',cs.length,`<div class="elist">${cs.map(it=>`<div class="erow"><span class="${isHeb(it.f)?'he ehe':'een'}">${bidi(esc(it.f))}</span><span class="een${isHeb(it.b)?' he':''}">${bidi(esc(it.b))}</span><span class="eact"><button class="linkbtn" data-editcard="${esc(it.id)}" data-deck="${id}">Edit</button>${rmBtn(dk,itemKey(it),'card')}</span></div>`).join('')}</div>`):''}`}
function vStudy(){const all=allCards();if(!cur||!all.some(x=>x.id===cur.c.id))pickCard();const q=queue(all),S=srs.set,au=!S.root&&autoInfo(S.deck),para=!!au,dk=!S.root&&S.deck&&!para?deckById(S.deck):null;
 const title=S.root?`root <span class="he">${esc(S.root)}</span>`:dk?esc(dk.name):para?esc(au.name):'All verbs';
 let body;
 if(cur)body=cardHTML();
 else{const now=Date.now();let next=Infinity;for(const c of all){const s=srs.cards[c.id];if(s&&s.due>now)next=Math.min(next,s.due)}
  body=`<div class="fc done"><h3>${all.length?'All done for now':'Nothing to study yet'}</h3><p>${all.length?(next<Infinity?'The next card is due in '+ivlTxt(next-now)+'. ':'')+(q.freshAll?'You can take more new cards today.':''):dk&&!entryCount(dk)?`“${esc(dk.name)}” is empty. Add cards from the dictionary or create your own.`:'No cards match: check the filters above and the verb forms in Study settings.'}</p>
  <div class="dtb">${all.length&&q.freshAll?'<button class="btn" data-more="1">Add 10 more new cards today</button>':''}${(dk||para)&&all.length>=4?`<button class="btn" data-quiz="${esc(dk?dk.id:S.deck)}">Multiple choice</button>`:''}${dk?`<button class="btn" data-fv="deck" data-deck="${esc(dk.id)}">Back to the deck</button>`:para?`<button class="btn" data-fv="${au.fv}" data-deck="${esc(S.deck)}">${S.deck===CURD?'All decks':'Back to the deck'}</button>`:'<button class="btn" data-fv="home">All decks</button>'}</div></div>`}
 return `<button class="back" data-fv="${dk?'deck':para?au.fv:'home'}"${dk||para?` data-deck="${esc(S.deck)}"`:''}>← ${dk?esc(dk.name):para&&S.deck!==CURD?esc(au.name):'All decks'}</button>
 <div class="fchead"><h2>Studying ${title}</h2><div class="fctools"><label class="tgl"><input type="checkbox" role="switch" id="tType"${S.typing?' checked':''}><span class="track" aria-hidden="true"></span><span>Type my answers</span></label>${hintsBtn()}</div></div>
 ${hintsBox()}
 ${S.root||para?'':lfChips(lfKey(curSrc()))}${S.root?'':bfChips(curSrc())}
 <div class="counts"><span class="cn new">${q.fresh.length} new</span><span class="cn lrn">${q.learn.length} learning</span><span class="cn due">${q.due.length} due</span><span class="cn tot">${all.length} cards</span></div>
 ${body}`}
/* multiple choice: practice only, doesn't change the schedule */
const shuffle=a=>{for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
let WORDPOOL=null;const wordPoolHe=()=>WORDPOOL||(WORDPOOL=ORDER.flatMap(l=>(RT[l]||[]).flatMap(e=>(e.w||[]).map(x=>plain(x[0])))));
function quizQ(c,l){const f=face(c);let pool=[],key;const tw=twins(c,hidden());
 if(c.kind==='v'){const lang=L[c.lk],fm=rootForms(lang,c.e,c.bk);for(const k in fm)if(lang.persons[k]&&typeof fm[k]==='string')fm[k].split(' ').forEach(x=>{if(x&&x!=='-')pool.push(plain(x))});key=x=>NFC(x)}
 else if(c.kind==='w'){pool=l.filter(x=>x.kind==='w').map(x=>plain(x.it.he)).concat(shuffle(wordPoolHe().slice()).slice(0,30));key=unify}
 else if(c.kind==='g'){pool=Object.keys(G).map(k=>plain(G[k].h));key=unify}
 else{pool=l.filter(x=>x.kind==='c').map(x=>face(x).answer);key=x=>isHeb(x)?unify(x):normEn(x)}
 const seen=new Set([key(f.answer),...tw.map(x=>key(plain(x.s)))]),ds=[];for(const x of shuffle(pool)){const k=key(x);if(!k||seen.has(k))continue;seen.add(k);ds.push(x);if(ds.length===3)break}
 if(ds.length<3)return null;const opts=shuffle([f.answer,...ds]);return{c,opts,ans:opts.indexOf(f.answer),he:isHeb(f.answer)}}
function buildQuiz(id){const l=cardsFor({deck:id}),q=queue(l),first=[...q.learn,...q.due],rest=shuffle(l.filter(c=>!first.includes(c))),qs=[];
 for(const c of [...first,...rest]){if(qs.length>=10)break;const o=quizQ(c,l);if(o)qs.push(o)}return{deck:id,qs:shuffle(qs),i:0,pick:null,score:0}}
function vQuiz(){const z=st.quiz,au=autoInfo(z.deck),para=!!au,dk=para?null:deckById(z.deck);const back=`<button class="back" data-fv="${para?au.fv:'deck'}" data-deck="${esc(z.deck)}">← ${dk?esc(dk.name):z.deck===CURD?'All decks':para?esc(au.name):'Deck'}</button>`;
 if(!z.qs.length)return back+`<div class="fc done"><h3>Not enough cards for multiple choice</h3><p>Add a few more cards of the same kind — verb forms, words or your own cards — so there are wrong answers to choose from.</p></div>`;
 if(z.i>=z.qs.length)return back+`<div class="fc done"><h3>You got ${z.score} of ${z.qs.length}</h3><p>${z.score===z.qs.length?'Perfect!':z.score>=z.qs.length*.7?'Nicely done.':'Keep going — the spaced-repetition deck will bring the hard ones back.'}</p><div class="dtb"><button class="btn pri" data-quiz="${esc(z.deck)}">Another round</button><button class="btn" data-study="d:${esc(z.deck)}">${z.deck===CURD?'Study the decks':'Study the deck'}</button></div></div>`;
 const o=z.qs[z.i],f=face(o.c,z.hint?[]:hidden()),full=face(o.c),lost=o.c.kind!=='g'&&o.c.kind!=='c'&&(f.meta!==full.meta||f.sub!==full.sub),picked=z.pick!=null;
 return back+`<div class="fchead"><h2>Multiple choice</h2><span class="qprog">${z.i+1} / ${z.qs.length} · ${z.score} right</span></div><p class="use">Practice only: this doesn’t change when cards are due.</p>
 <div class="fctools qtools">${hintsBtn()}</div>${hintsBox()}
 <div class="fc">${frontHTML(f)}
 <div class="qopts">${o.opts.map((x,j)=>`<button class="qopt${picked?(j===o.ans?' ok':j===z.pick?' no':''):''}" data-qpick="${j}"${picked?' disabled':''}><span class="qn">${j+1}</span><span class="${o.he?'he qhe':''}">${o.he?esc(x):bidi(esc(x))}</span></button>`).join('')}</div>
 ${picked?`<p class="chk ${z.pick===o.ans?'ok':'no'}">${z.pick===o.ans?'✓ Right':'✗ Not quite — the answer is highlighted'}</p>${lost?`<p class="fcbelow"><small>${full.sub}</small><small class="fcm">${full.meta}</small></p>`:''}<div class="fcbtns"><button class="btn pri" id="qNext">${z.i+1<z.qs.length?'Next':'See my score'}</button></div>`:`${lost?'<div class="fcbtns"><button class="btn" id="fchint">Show hints</button></div>':''}${hidden().includes('keys')?'':`<p class="kbd">Press 1–4 to answer${lost?' · H shows the hints':''}</p>`}`}</div>`}
async function exportDeck(dk){const l=cardsFor({deck:dk.id}),rows=l.map(c=>face(c).export.map(x=>String(x).replace(/[\t\r\n]+/g,' ')).join('\t')),text=rows.join('\n')+'\n',base=dk.name.replace(/[\\/:*?"<>|]+/g,'').trim()||'deck',done=()=>toast(`Exported ${rows.length} cards — front⇥back, ready for Anki`);
 /* inside claude.ai the page can't download directly; the platform's save dialog takes tab-separated text as .txt */
 if(window.claude&&typeof window.claude.use==='function'){let dl=null;try{dl=await window.claude.use('downloads')}catch(e){}
  if(dl){try{await dl.save({filename:base+'.txt',data:text});done()}catch(e){const c=e&&e.code;if(c!=='declined')toast(c==='host_unavailable'?'This app can’t save files — open the page in a browser to export':'The export didn’t work here')}return}}
 try{const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([text],{type:'text/tab-separated-values;charset=utf-8'}));a.download=base+'.tsv';document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},1500);done()}catch(e){toast('This browser blocked the download')}}
function vPara(){const id=isPara(st.openDeck)?st.openDeck:PARAP+'bh',lk=paraLk(id),lang=L[lk],src={deck:id},l=cardsFor(src),r=readyN(queue(l)),ps=paraList(lk);
 return `<button class="back" data-fv="home">← All decks</button>
 <div class="dkhead"><h2><span class="ldot" data-l="${lk}"></span> ${esc(paraName(id))}</h2><p class="dstats">${ps.length} paradigms · ${l.length} study card${l.length===1?'':'s'} · <b>${r}</b> ready to review</p></div>
 ${howto(`One example verb for every pattern (בִּנְיָן) and every root class — regular and irregular — in ${esc(lang.name)}, with all its forms. Each card gives the English and asks for the form. Every example is a verb that is really used in that pattern; where no such verb is in the dictionary, the paradigm is left out here, but its tables are still on the Irregular roots pages. The verb forms chosen in Study settings apply. Tap a paradigm to see its tables.`)}
 ${bfChips(src)}
 <div class="dkact"><button class="btn pri" data-study="d:${id}"${l.length?'':' disabled'}>Study</button><button class="btn" data-quiz="${id}"${l.length>=4?'':' disabled'}>Multiple choice</button>${curBtn(id)}</div>
 <div class="pglist">${lang.binyanim.map((b,bi)=>{const xs=ps.filter(x=>x.bi===bi);return xs.length?`<div class="pgrow"><span class="pgb"><span class="he">${esc(b.heb)}</span><small>${esc(b.name)}</small></span><div class="pgl">${xs.map(x=>`<button class="pgc" data-gopara="${lk}|${bi}|${x.wi}|${esc(x.e.r)}"><span class="pgn">${bidi(esc(x.wi<0?'Regular':x.w.name))}</span><span class="he">${esc(x.e.r)}</span></button>`).join('')}</div></div>`:''}).join('')}</div>`}
function vType(){const t=typeOf(st.openDeck)||{lk:'bh',wi:-1},id=typeId(t.lk,t.wi),lk=t.lk,lang=L[lk],src={deck:id},l=cardsFor(src),r=readyN(queue(l)),ps=typeList(lk,t.wi),w=t.wi<0?null:lang.weak[t.wi];
 return `<button class="back" data-fv="home">← All decks</button>
 <div class="dkhead"><h2><span class="ldot" data-l="${lk}"></span> ${bidi(esc(typeName(lk,t.wi)))} <small>${esc(lang.name)}</small></h2><p class="dstats">${ps.length} pattern${ps.length===1?'':'s'} · ${l.length} study card${l.length===1?'':'s'} · <b>${r}</b> ready to review</p></div>
 ${howto(`Every pattern (בִּנְיָן) of ${w?'this verb type':'regular verbs'} in ${esc(lang.name)}, each with all the forms of one example verb. Where one root of this type is used in several patterns, the deck uses that root throughout; a pattern where no verb of this type is used is left out. Each card gives the English and asks for the form.`)}
 ${bfChips(src)}
 <div class="dkact"><button class="btn pri" data-study="d:${id}"${l.length?'':' disabled'}>Study</button><button class="btn" data-quiz="${id}"${l.length>=4?'':' disabled'}>Multiple choice</button><button class="btn" data-gopara="${lk}|0|${t.wi}|${esc(ps[0]?ps[0].e.r:'')}">${w?'The tables of this verb type':'The verb patterns'} →</button>${curBtn(id)}</div>
 <div class="pglist">${ps.map(x=>`<div class="pgrow"><span class="pgb"><span class="he">${esc(x.b.heb)}</span><small>${esc(x.b.name)}</small></span><div class="pgl"><button class="pgc" data-gopara="${lk}|${x.bi}|${x.wi}|${esc(x.e.r)}"><span class="he">${esc(x.e.r)}</span><span class="pgn">${bidi(esc(x.e.m[x.b.gt]||''))}</span></button></div></div>`).join('')}</div>`}
function vAllV(){const src={},l=cardsFor(src),r=readyN(queue(l));
 return `<button class="back" data-fv="home">← All decks</button>
 <div class="dkhead"><h2>All verbs</h2><p class="dstats">${rootIndex().length} roots · ${l.length} study card${l.length===1?'':'s'} · <b>${r}</b> ready to review</p></div>
 ${howto('Every root in the verb dictionary, with every form in every pattern it is used in.')}
 ${lfChips('all')}${bfChips({})}
 <div class="dkact"><button class="btn pri" data-study="all"${l.length?'':' disabled'}>Study</button><button class="btn" data-lang="verbs">Browse the verb dictionary</button>${curBtn('all')}</div>`}
function vCards(){if(st.fv==='study')return vStudy();if(st.fv==='para')return vPara();if(st.fv==='type')return vType();if(st.fv==='allv')return vAllV();if(st.fv==='quiz'&&st.quiz)return vQuiz();const dk=st.fv==='deck'&&deckById(st.openDeck);return dk?vDeck(dk):vHome()}

/* ---------- account: one email-and-password account for the Tanach Reader, the Verb Atlas and the Zmanim site ----------
   The three sites are on one web address (rafidavidneville-code.github.io), so they share the sign-in that the
   Tanach Reader keeps in localStorage under 'tanach:acct': signing in or out on one of them does it on all three.
   Signed in, progress lives in Firestore (project accounts-for-ai-websites) at users/<uid>/grammar/<doc>, each
   document holding its JSON as one string; the security rules let only that user read or write it. If the rules
   only open users/<uid>/tanach, the documents go there instead, named grammar-<doc>. Firebase is reached over its
   REST API, so no SDK is loaded. Signed out, on another host, or before Firebase is configured, everything stays in
   localStorage. Progress in the Verb Atlas's own, older account (project verb-atlas-9d820) can be brought over.  */
const FB_CFG=window.FIREBASE_CONFIG||null,OLD_FB=window.OLD_FIREBASE_CONFIG||null;
const AKEY='tanach:acct',MOVED_KEY='va:moved';
const SITE_URL='https://rafidavidneville-code.github.io/grammar/';
const SITE_HOSTS=['rafidavidneville-code.github.io','localhost','127.0.0.1'];
const ACC={state:'local',name:'',email:'',photo:'',uid:null,store:null,coll:null,old:null,last:0,msg:'',note:'',oldErr:'',written:{},flushing:false,again:false,hiddenAt:0,retry:null};
const fbE=(code,msg)=>Object.assign(new Error(msg||code),{code});
const readAcct=()=>{try{const a=JSON.parse(localStorage.getItem(AKEY)||'null');return a&&a.uid&&a.refreshToken?a:null}catch(e){return null}};
const writeAcct=a=>{try{if(a)localStorage.setItem(AKEY,JSON.stringify(a));else localStorage.removeItem(AKEY)}catch(e){}};
const AUTH_CODES={EMAIL_EXISTS:'email-already-in-use',EMAIL_NOT_FOUND:'invalid-credential',INVALID_PASSWORD:'invalid-credential',INVALID_LOGIN_CREDENTIALS:'invalid-credential',MISSING_PASSWORD:'invalid-credential',WEAK_PASSWORD:'weak-password',INVALID_EMAIL:'invalid-email',MISSING_EMAIL:'missing-email',OPERATION_NOT_ALLOWED:'operation-not-allowed',PASSWORD_LOGIN_DISABLED:'operation-not-allowed',TOO_MANY_ATTEMPTS_TRY_LATER:'too-many-requests',USER_DISABLED:'user-disabled',QUOTA_EXCEEDED:'quota-exceeded',RESET_PASSWORD_EXCEED_LIMIT:'quota-exceeded'};
const blockedSite=m=>/API key|API_KEY|referer/i.test(m);
async function fbPost(url,body,form){let r,j={};
 try{r=await fetch(url,{method:'POST',headers:{'Content-Type':form?'application/x-www-form-urlencoded':'application/json'},body:form?body:JSON.stringify(body)})}catch(e){throw fbE('network',String((e&&e.message)||e))}
 try{j=await r.json()}catch(e){}
 if(!r.ok){const m=String((j.error&&j.error.message)||('HTTP '+r.status)),k=m.split(/[\s:]/)[0];throw fbE(AUTH_CODES[k]||(blockedSite(m)?'blocked-site':k.toLowerCase().replace(/_/g,'-')),m)}
 return j}
const authCall=(cfg,path,body)=>fbPost(`https://identitytoolkit.googleapis.com/v1/accounts:${path}?key=${cfg.apiKey}`,body);
const refreshCall=(cfg,rt)=>fbPost(`https://securetoken.googleapis.com/v1/token?key=${cfg.apiKey}`,'grant_type=refresh_token&refresh_token='+encodeURIComponent(rt),true);
const signInRecord=(j,em)=>({email:j.email||em,uid:j.localId,idToken:j.idToken,refreshToken:j.refreshToken,exp:Date.now()+(+j.expiresIn||3600)*1000});
/* the shared sign-in's ID token, refreshed when it is about to expire and written back for the other two sites */
async function token(){const a=readAcct();if(!a||a.uid!==ACC.uid){if(ACC.uid)signedOut('');throw fbE('signed-out')}
 if(a.idToken&&a.exp>Date.now()+60000)return a.idToken;
 let j;try{j=await refreshCall(FB_CFG,a.refreshToken)}
 catch(e){if(/TOKEN_EXPIRED|USER_DISABLED|USER_NOT_FOUND|INVALID_REFRESH_TOKEN/.test(e.message)){const b=readAcct();if(b&&b.uid===a.uid)writeAcct(null);signedOut('You were signed out. Sign in again to keep saving to your account.')}
  throw e.code==='network'||e.code==='blocked-site'?e:fbE('unauthenticated',e.message)}
 const b=readAcct();if(!b||b.uid!==a.uid){signedOut('');throw fbE('signed-out')}
 Object.assign(b,{idToken:j.id_token,refreshToken:j.refresh_token||b.refreshToken,exp:Date.now()+(+j.expires_in||3600)*1000});writeAcct(b);return b.idToken}
const fsBase=(cfg,uid)=>`https://firestore.googleapis.com/v1/projects/${cfg.projectId}/databases/(default)/documents/users/${uid}/`;
async function fsFetch(url,opt){let r,j={};
 try{r=await fetch(url,opt)}catch(e){throw fbE('network',String((e&&e.message)||e))}
 try{j=await r.json()}catch(e){}
 if(!r.ok){const er=j.error||{},m=String(er.message||('HTTP '+r.status));
  throw fbE(blockedSite(m)?'blocked-site':er.status?String(er.status).toLowerCase().replace(/_/g,'-'):r.status===403?'permission-denied':r.status===401?'unauthenticated':r.status===404?'not-found':r.status===429?'resource-exhausted':r.status>=500?'unavailable':'unknown',m)}
 return j}
async function listDocs(cfg,uid,coll,tok){const out={};let pt='';
 do{const j=await fsFetch(fsBase(cfg,uid)+coll+'?pageSize=100'+(pt?'&pageToken='+encodeURIComponent(pt):''),{headers:{Authorization:'Bearer '+tok}});
  for(const d of j.documents||[])out[d.name.split('/').pop()]=d.fields||{};pt=j.nextPageToken||''}while(pt);
 return out}
async function pullShared(){const tok=await token(),uid=ACC.uid,rem={};
 const take=(docs,pre)=>{for(const k in docs){if(pre&&!k.startsWith(pre))continue;const f=docs[k].json;if(!f||typeof f.stringValue!=='string')continue;try{rem[pre?k.slice(pre.length):k]=JSON.parse(f.stringValue)}catch(e){}}};
 if(ACC.coll!=='tanach'){try{take(await listDocs(FB_CFG,uid,'grammar',tok));ACC.coll='grammar';return rem}catch(e){if(e.code!=='permission-denied')throw e;ACC.coll='tanach'}}
 take(await listDocs(FB_CFG,uid,'tanach',tok),'grammar-');return rem}
async function putDoc(n,body){const tok=await token(),path=ACC.coll==='tanach'?'tanach/grammar-'+n:'grammar/'+n;
 await fsFetch(fsBase(FB_CFG,ACC.uid)+path+'?updateMask.fieldPaths=json',{method:'PATCH',headers:{Authorization:'Bearer '+tok,'Content-Type':'application/json'},body:JSON.stringify({fields:{json:{stringValue:JSON.stringify(body)}}})})}
/* the Verb Atlas's old account: the Firebase SDK kept its sign-in in this browser's IndexedDB, and its documents
   at users/<uid>/data/<doc> in typed Firestore fields */
const fsVal=v=>!v||typeof v!=='object'?null:'stringValue' in v?v.stringValue:'integerValue' in v?Number(v.integerValue):'doubleValue' in v?Number(v.doubleValue):'booleanValue' in v?v.booleanValue:'mapValue' in v?fsMap(v.mapValue.fields||{}):'arrayValue' in v?(v.arrayValue.values||[]).map(fsVal):'timestampValue' in v?v.timestampValue:null;
const fsMap=f=>{const o={};for(const k in f)o[k]=fsVal(f[k]);return o};
function oldSignIn(){return new Promise(res=>{if(!OLD_FB||!window.indexedDB)return res(null);let q;try{q=indexedDB.open('firebaseLocalStorageDb')}catch(e){return res(null)}
 q.onupgradeneeded=()=>{try{q.transaction.abort()}catch(e){}};   // it isn't there: don't create it
 q.onerror=q.onblocked=()=>res(null);
 q.onsuccess=()=>{const db=q.result,done=v=>{try{db.close()}catch(e){}res(v)};
  try{const g=db.transaction('firebaseLocalStorage','readonly').objectStore('firebaseLocalStorage').get(`firebase:authUser:${OLD_FB.apiKey}:[DEFAULT]`);
   g.onsuccess=()=>{const u=g.result&&(g.result.value||g.result),tm=u&&u.stsTokenManager;done(u&&u.uid&&tm&&tm.refreshToken?{uid:u.uid,email:u.email||'',idToken:tm.accessToken||'',refreshToken:tm.refreshToken,exp:tm.expirationTime||0}:null)};
   g.onerror=()=>done(null)}catch(e){done(null)}}})}
async function pullOld(o){if(!(o.idToken&&o.exp>Date.now()+60000)){const j=await refreshCall(OLD_FB,o.refreshToken);Object.assign(o,{idToken:j.id_token,refreshToken:j.refresh_token||o.refreshToken,exp:Date.now()+(+j.expires_in||3600)*1000})}
 const docs=await listDocs(OLD_FB,o.uid,'data',o.idToken),rem={};for(const k in docs)rem[k]=fsMap(docs[k]);return rem}
const movedAll=()=>{try{return JSON.parse(localStorage.getItem(MOVED_KEY)||'{}')||{}}catch(e){return{}}};
const moved=()=>(ACC.uid&&movedAll()[ACC.uid])||null;
/* merge the old account's progress into this browser; the next save sends it to the shared account */
async function bringOver(o){const uid=ACC.uid;if(!uid)return null;const rem=await withTimeout(pullOld(o),15000);if(ACC.uid!==uid)return null;
 let n=0;for(const k in rem)if(/^cards-/.test(k)&&rem[k]&&rem[k].c&&typeof rem[k].c==='object')n+=Object.keys(rem[k].c).length;
 applyRemote(rem);const m=movedAll();m[uid]={from:o.email||'',n,at:Date.now()};try{localStorage.setItem(MOVED_KEY,JSON.stringify(m))}catch(e){}
 if(ACC.old&&ACC.old.uid===o.uid)ACC.old.done=true;return n}
const oldMsg=e=>{const c=String((e&&e.code)||''),m=String((e&&e.message)||'');
 return c==='invalid-credential'?'That email and password don’t match an account on the old Verb Atlas.':/TOKEN_EXPIRED|INVALID_REFRESH_TOKEN|USER_NOT_FOUND|USER_DISABLED/.test(m)?'The old sign-in in this browser has expired. Enter the email and password of your old Verb Atlas account instead.':c==='permission-denied'?'The old Verb Atlas database refused to share its progress.':c==='network'||c==='deadline-exceeded'?'No connection — try again when you’re online.':c==='too-many-requests'?'Too many attempts. Wait a few minutes and try again.':'Couldn’t bring over the old progress. Please try again.'};
/* an old sign-in that has expired can't be used: ask for the old account's email and password instead */
function oldFail(e){ACC.oldErr=oldMsg(e);if(ACC.old&&/TOKEN_EXPIRED|INVALID_REFRESH_TOKEN|USER_NOT_FOUND|USER_DISABLED/.test(String((e&&e.message)||''))){ACC.old.dead=true;ACC.oldOpen=true}}
const broughtNote=n=>`✓ Brought over your progress from the old Verb Atlas account (${n} card${n===1?'':'s'}).`;
const SHARDS=4;
const shardNames=()=>[...ORDER,'x'].flatMap(l=>Array.from({length:SHARDS},(_,i)=>`cards-${l}-${i}`));
const packS=s=>[Math.round((s.ease||2.5)*100),s.ivl||0,s.reps||0,s.lapses||0,s.step==null?-1:s.step,Math.round((s.due||0)/6e4),Math.round((s.t||0)/6e4)].join(',');
const unpackS=v=>{const a=Array.isArray(v)?v:String(v).split(',').map(Number);if(a.length<7||a.some(x=>!isFinite(x)))return null;return{ease:a[0]/100,ivl:a[1],reps:a[2],lapses:a[3],step:a[4]<0?null:a[4],due:a[5]*6e4,t:a[6]*6e4}};
function bodies(){const b={log:{v:1,seen:srs.log.seen,today:todayInfo()},cardtext:{v:1,text:srs.log.text},prefs:{v:2,nik:st.nik,aff:st.aff,gl:st.gl,prefsAt:st.prefsAt||0,set:srs.set,decks:decks(),day:srs.day,newDone:srs.newDone,extra:srs.extra||0,resetAt:srs.resetAt||0}};
 for(const n of shardNames())b[n]={v:2,c:{}};
 for(const id in srs.cards){const lk=id.slice(0,id.indexOf('|'));if(L[lk])b[`cards-${lk}-${fnv(id)%SHARDS}`].c[id.slice(lk.length+1)]=packS(srs.cards[id]);else if(/^[wgc]\|/.test(id))b[`cards-x-${fnv(id)%SHARDS}`].c[id]=packS(srs.cards[id])}
 return b}
const newer=(a,b)=>{const ta=a.t||0,tb=b.t||0;if(ta!==tb)return ta>tb?a:b;const ra=(a.reps||0)+(a.lapses||0),rb=(b.reps||0)+(b.lapses||0);if(ra!==rb)return ra>rb?a:b;return (a.due||0)>=(b.due||0)?a:b};
function mergeRemote(rem){const p=rem.prefs;mergeLog(rem.log,rem.cardtext);
 const resetAt=Math.max(srs.resetAt||0,(p&&p.resetAt)||0);srs.resetAt=resetAt;
 if(p&&(p.prefsAt||0)>(st.prefsAt||0)){for(const k of ['nik','aff','gl'])if(typeof p[k]==='boolean')st[k]=p[k];if(p.set&&typeof p.set==='object'){Object.assign(srs.set,p.set);srs.set.forms=[...ORDER];if(!Array.isArray(srs.set.cur))srs.set.cur=[];if(!srs.set.lf||typeof srs.set.lf!=='object')srs.set.lf={};if(srs.set.deck==='__para')srs.set.deck='';delete srs.set.lf.__para}if(Array.isArray(p.decks))srs.decks=cleanDecks(p.decks);st.prefsAt=p.prefsAt}
 if(p&&p.day){if(p.day===srs.day){srs.newDone=Math.max(srs.newDone||0,p.newDone||0);srs.extra=Math.max(srs.extra||0,p.extra||0)}else if(p.day===today()){srs.day=p.day;srs.newDone=p.newDone||0;srs.extra=p.extra||0}}
 const cards={};for(const id in srs.cards){const c=srs.cards[id];if(!resetAt||(c.t||0)>=resetAt)cards[id]=c}
 for(const n of shardNames()){const d=rem[n];if(!d||!d.c||typeof d.c!=='object')continue;const lk=n.split('-')[1];
  for(const k in d.c){const r=unpackS(d.c[k]);if(!r||(resetAt&&r.t<resetAt))continue;const id=lk==='x'?k:lk+'|'+k;cards[id]=cards[id]?newer(cards[id],r):r}}
 srs.cards=cards;saveLocal();saveSrsLocal();CC.clear()}
function setAcc(state,msg){ACC.state=state;ACC.msg=msg||'';if(state!=='error')ACC.detail='';updateAcct()}
const onSite=()=>SITE_HOSTS.includes(location.hostname);
const synced=()=>ACC.state==='synced'||ACC.state==='saving';
function saveWhere(){return synced()?'Your progress is saved to your account, so it follows you to any device where you sign in.':ACC.state==='connecting'?'Checking your account…':'Your progress is saved in this browser on this device.'+(ACC.state==='out'?' Sign in (top right) to keep it on any device.':'')}
const agoTxt=t=>{const d=Date.now()-t;return d<6e4?'just now':d<36e5?Math.round(d/6e4)+' min ago':Math.round(d/36e5)+' h ago'};
function updateAcct(){const sum=$('#acctsum'),menu=$('#amenu');if(!sum||!menu)return;const keep={};menu.querySelectorAll('input[id]').forEach(i=>keep[i.id]={v:i.value,f:document.activeElement===i});const S=ACC.state,init=(ACC.name||ACC.email||'').trim().charAt(0).toUpperCase();
 sum.dataset.state=S;const av=$('#av');av.textContent='';av.classList.toggle('hasi',!!(ACC.uid&&(init||ACC.photo)));
 if(ACC.uid&&/^https:\/\/[^\s"'<>()]+$/.test(ACC.photo)){const im=document.createElement('img');im.src=ACC.photo;im.alt='';im.referrerPolicy='no-referrer';im.onerror=()=>{im.remove();av.textContent=init};av.appendChild(im)}else if(ACC.uid)av.textContent=init;
 $('#acctl').textContent=ACC.uid?(ACC.name?ACC.name.split(/\s+/)[0]:(ACC.email||'').split('@')[0].slice(0,14)||'Account'):'Account';
 const who='<p class="aname"></p><p class="amail"></p>';let h='';
 if(S==='synced'||S==='saving')h=who+`<p class="astat ok">${S==='saving'?'Saving…':'✓ Saved to your account'+(ACC.last?' · '+agoTxt(ACC.last):'')}</p><p>Your flashcard progress, deck settings and display settings are kept in your account, so they follow you to any device where you sign in. Only you can see them.</p><p class="anote">This is the same account as the Tanach Reader and the Zmanim site. Signing in or out here does the same on them, on this device.</p><div class="abtns"><button class="btn" id="syncNow">Sync now</button><button class="btn" id="gOut">Sign out</button></div>${oldBox()}`;
 else if(S==='connecting')h=`<p class="astat">Checking your account…</p><p>Until then, progress is saved in this browser.</p>`;
 else if(S==='error')h=who+`<p class="astat warn">${esc(ACC.msg||'Couldn’t reach your account')}</p>${ACC.detail?'<p class="adetail">Details: <span class="adet"></span></p>':''}<p>Your progress is still being saved in this browser, and will be sent to your account when it can be reached.</p><div class="abtns"><button class="btn" id="syncNow">Try again</button><button class="btn" id="gOut">Sign out</button></div>`;
 else if(S==='out'){const up=ACC.amode==='up',warn=ACC.msg?`<p class="astat warn" role="alert">${esc(ACC.msg)}</p>`:'',note=ACC.note?`<p class="astat ok" role="status">${esc(ACC.note)}</p>`:'';
  h=`<p class="astat">Not signed in</p><p>Your progress and settings are saved in this browser on this device. ${up?'Create an account':'Sign in'} to keep them and use them on any device. It’s one account for the Tanach Reader, the Verb Atlas and the Zmanim site.</p>${ACC.old&&!ACC.old.done?'<p class="anote">The Verb Atlas no longer has an account of its own. Sign in with the shared account, or create it with the email of your old Verb Atlas account (<span class="oldm"></span>), and your progress comes with you.</p>':''}
  <div class="seg atabs" role="tablist" aria-label="Account"><button type="button" role="tab" aria-selected="${!up}" data-amode="in">Sign in</button><button type="button" role="tab" aria-selected="${up}" data-amode="up">Create account</button></div>
  <form id="aform" class="aform" novalidate><label for="aEmail">Email</label><input id="aEmail" name="email" type="email" autocomplete="${up?'email':'username'}" inputmode="email" placeholder="you@example.com" required>
  <label for="aPass">Password</label><input id="aPass" name="password" type="password" autocomplete="${up?'new-password':'current-password'}" placeholder="${up?'At least 6 characters':''}" minlength="6" required>
  ${warn}${note}<button class="btn pri" id="aSubmit" type="submit"${ACC.busy?' disabled':''}>${ACC.busy?(up?'Creating…':'Signing in…'):(up?'Create account':'Sign in')}</button>
  ${up?'':'<button type="button" class="linkbtn" id="aForgot">Forgot your password?</button>'}</form>`}
 else if(S==='elsewhere')h=`<p class="astat">Saved on this device</p><p>Your progress and settings are saved in this browser. To sign in with your email address and keep them on any device, use the website.</p><p><a class="btn" href="${SITE_URL}" target="_blank" rel="noopener">Open the website ↗</a></p>`;
 else h=`<p class="astat">Saved on this device</p><p>Your progress and settings are saved in this browser on this device.</p>`;
 menu.innerHTML=h;const an=menu.querySelector('.aname');if(an)an.textContent=ACC.name||ACC.email||'Signed in';const ad=menu.querySelector('.adet');if(ad)ad.textContent=ACC.detail||'';const am=menu.querySelector('.amail');if(am)am.textContent=ACC.name?ACC.email||'':'';menu.querySelectorAll('.oldm').forEach(x=>x.textContent=(ACC.old&&ACC.old.email)||'');
 for(const id in keep){const i=$('#'+id);if(i){i.value=keep[id].v;if(keep[id].f)i.focus()}}
 const ae=$('#aEmail');if(ae&&!ae.value&&ACC.old&&!ACC.old.done&&ACC.old.email)ae.value=ACC.old.email;
 const sw=$('#savewhere');if(sw)sw.textContent=saveWhere()}
/* bringing over the progress of the Verb Atlas's old account, in the signed-in menu */
function oldBox(){if(!OLD_FB)return'';const busy=ACC.obusy,note=ACC.note?`<p class="astat ok" role="status">${esc(ACC.note)}</p>`:'',err=ACC.oldErr?`<p class="astat warn" role="alert">${esc(ACC.oldErr)}</p>`:'',mv=moved();
 if(ACC.old&&!ACC.old.done&&!ACC.old.dead&&!mv)return`<div class="aold"><p>This browser is still signed in to the Verb Atlas’s old account (<span class="oldm"></span>).</p>${err}<button class="btn pri" id="oldBring"${busy?' disabled':''}>${busy?'Bringing it over…':'Bring its progress into this account'}</button></div>`;
 if(note||(mv&&!ACC.oldOpen))return`<div class="aold">${note||`<p class="anote">Your progress from the old Verb Atlas account was brought over.</p>`}</div>`;
 if(!ACC.oldOpen)return`<div class="aold"><button type="button" class="linkbtn" id="oldOpen">Used the Verb Atlas’s old account? Bring its progress over</button></div>`;
 return`<div class="aold"><p>Enter the email and password of your old Verb Atlas account. Its flashcard progress, decks and settings are added to this account; nothing is deleted.</p>
  <form id="oldform" class="aform" novalidate><label for="oEmail">Old account’s email</label><input id="oEmail" type="email" autocomplete="off" inputmode="email" required>
  <label for="oPass">Old account’s password</label><input id="oPass" type="password" autocomplete="off" required>${err}
  <button class="btn pri" type="submit"${busy?' disabled':''}>${busy?'Bringing it over…':'Bring it over'}</button></form></div>`}
function accErr(e){const c=String((e&&e.code)||'').replace(/^firestore\//,'');if(c==='signed-out')return;ACC.detail=String((e&&(e.message||e.code))||'').slice(0,300);try{console.error('Account sync:',e)}catch(x){}
 if(c==='blocked-site'){setAcc('error','The account service doesn’t accept requests from this web address yet (its API key is limited to other sites).');return}
 if(c==='permission-denied'){setAcc('error','The database said “permission denied”. Its security rules don’t allow this yet.');return}
 if(c==='unauthenticated'){setAcc('error','Your sign-in has expired. Sign out, then sign in again.');return}
 if(c==='not-found'){setAcc('error','The database hasn’t been created yet.');return}
 if(c==='resource-exhausted'){setAcc('error','Today’s storage limit was reached — saving in this browser for now');return}
 if(c==='invalid-argument'){setAcc('error','The save was rejected as too large');return}
 setAcc('error','Couldn’t reach your account');clearTimeout(ACC.retry);ACC.retry=setTimeout(()=>{if(ACC.state==='error')queueSync()},30000)}
let syncT=null;
function queueSync(){if(!ACC.store)return;clearTimeout(syncT);syncT=setTimeout(flush,1500)}
const transient=e=>/unavailable|deadline-exceeded|aborted|network/.test(String((e&&e.code)||''));
async function writeDoc(store,n,body){try{await store.set(n,body)}catch(e){if(transient(e)){await new Promise(r=>setTimeout(r,800+Math.random()*1200));return store.set(n,body)}throw e}}
async function flush(){if(!ACC.store)return;if(ACC.flushing){ACC.again=true;return}ACC.flushing=true;let failed=false;const uid=ACC.uid,store=ACC.store;
 try{const b=bodies();for(const n in b){const js=JSON.stringify(b[n]);if(ACC.written[n]===js)continue;
   if(ACC.state!=='saving')setAcc('saving');try{await writeDoc(store,n,b[n]);if(ACC.uid!==uid)return;ACC.written[n]=js}catch(e){failed=true;if(ACC.uid===uid)accErr(e);break}}}
 finally{ACC.flushing=false}
 if(!failed&&ACC.store&&ACC.uid===uid){ACC.last=Date.now();setAcc('synced')}
 if(ACC.again){ACC.again=false;queueSync()}}
const withTimeout=(p,ms)=>Promise.race([p,new Promise((_,rej)=>setTimeout(()=>rej({code:'deadline-exceeded'}),ms))]);
function applyRemote(rem){const before=JSON.stringify([srs.cards,srs.set,srs.decks,st.nik,st.aff,st.gl]);mergeRemote(rem);
 if(JSON.stringify([srs.cards,srs.set,srs.decks,st.nik,st.aff,st.gl])!==before){if(st.lang==='cards'&&!(cur&&cur.shown))cur=null;render()}}
async function pull(){const names=['prefs','log','cardtext',...shardNames()],uid=ACC.uid;
 const rem=await withTimeout(pullShared(),15000);if(ACC.uid!==uid)return;
 for(const n of names){if(rem[n])ACC.written[n]=JSON.stringify(rem[n]);else if(n!=='prefs'&&!(n in ACC.written))ACC.written[n]=JSON.stringify({v:2,c:{}})}
 applyRemote(rem)}
async function signedIn(a){const uid=a.uid;
 clearTimeout(syncT);ACC.uid=uid;ACC.email=a.email||'';ACC.name=ACC.photo='';ACC.written={};ACC.coll=null;ACC.busy=false;ACC.note=ACC.oldErr='';ACC.oldOpen=false;
 ACC.store={set:putDoc};
 const o=ACC.old,same=!!(o&&!o.done&&!o.dead&&!moved()&&o.email&&ACC.email&&o.email.toLowerCase()===ACC.email.toLowerCase());
 // Progress in this browser that belongs to a different account is not merged into this one. Progress from the
 // Verb Atlas's old account (saved before the move to the shared account) is kept, unless this browser's old
 // sign-in shows it belongs to someone with another email; that can still be brought over from the menu.
 const fromOld=srs.owner&&srs.ownerProj!==FB_CFG.projectId;
 if(srs.owner&&srs.owner!==uid&&!(fromOld&&(same||!o||o.uid!==srs.owner))){srs.cards={};srs.newDone=0;srs.extra=0;srs.resetAt=0;st.prefsAt=0;srs.log=cleanLog(null)}
 setAcc('connecting');
 try{await pull()}catch(e){if(ACC.uid===uid)accErr(e);return}
 if(ACC.uid!==uid)return;
 if(same){try{const n=await bringOver(o);if(n!=null)ACC.note=broughtNote(n)}catch(e){oldFail(e)}}
 if(ACC.uid!==uid)return;
 srs.owner=uid;srs.ownerProj=FB_CFG.projectId;saveSrsLocal();if(st.lang==='cards'&&!(cur&&cur.shown))cur=null;render();setAcc('synced');flush()}
function signedOut(msg){clearTimeout(syncT);ACC.busy=ACC.obusy=false;ACC.uid=null;ACC.store=null;ACC.coll=null;ACC.name=ACC.email=ACC.photo='';ACC.note=ACC.oldErr='';ACC.written={};setAcc('out',msg)}
async function initAccount(){
 if(!FB_CFG){setAcc('local');return}
 if(!onSite()){setAcc('elsewhere');return}
 setAcc('connecting');
 ACC.old=await withTimeout(oldSignIn(),3000).catch(()=>null);
 const a=readAcct();if(a)signedIn(a);else signedOut('')}
/* signing in or out on the Tanach Reader or the Zmanim site, in another tab */
function acctMoved(){if(!FB_CFG||!onSite()||ACC.state==='local'||ACC.state==='elsewhere')return false;const a=readAcct();
 if(a&&a.uid!==ACC.uid){signedIn(a);return true}if(!a&&ACC.uid){signedOut('');return true}return false}
window.addEventListener('storage',e=>{if(e.key===AKEY||e.key===null)acctMoved()});
const okEmail=v=>/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v);
const authMsg=c=>/blocked-site/.test(c)?'The account service doesn’t accept sign-ins from this web address yet.':/invalid-credential|wrong-password|user-not-found|invalid-login/.test(c)?'That email and password don’t match an account. Check them, or create an account.':/email-already-in-use/.test(c)?'There’s already an account with that email. Sign in instead.':/weak-password|password-does-not-meet/.test(c)?'Choose a password of at least 6 characters.':/invalid-email|missing-email/.test(c)?'That email address doesn’t look right.':/operation-not-allowed/.test(c)?'Email sign-in isn’t switched on for this site yet.':/too-many-requests/.test(c)?'Too many attempts. Wait a few minutes and try again.':/user-disabled/.test(c)?'This account has been turned off.':/quota-exceeded/.test(c)?'Today’s limit of emails has been reached. Please try again tomorrow.':/unauthorized-continue-uri|unauthorized-domain/.test(c)?'Sign-in isn’t enabled for this web address yet.':/network/.test(c)?'No connection — try again when you’re online.':'That didn’t work. Please try again.';
function accSubmit(){if(!FB_CFG||ACC.busy)return;const em=($('#aEmail')||{}).value||'',pw=($('#aPass')||{}).value||'',up=ACC.amode==='up';
 ACC.note='';if(!okEmail(em.trim())){ACC.msg='Enter your email address, like name@example.com.';updateAcct();$('#aEmail').focus();return}
 if(!pw||(up&&pw.length<6)){ACC.msg=up?'Choose a password of at least 6 characters.':'Enter your password.';updateAcct();$('#aPass').focus();return}
 ACC.msg='';ACC.busy=true;updateAcct();
 authCall(FB_CFG,up?'signUp':'signInWithPassword',{email:em.trim(),password:pw,returnSecureToken:true})
  .then(j=>{ACC.busy=false;ACC.amode='in';const a=signInRecord(j,em.trim());writeAcct(a);signedIn(a)})
  .catch(e=>{ACC.busy=false;setAcc('out',authMsg((e&&e.code)||''));const p=$('#aPass');if(p){p.value='';p.focus()}})}
function accForgot(){if(!FB_CFG)return;const em=(($('#aEmail')||{}).value||'').trim();ACC.note='';
 if(!okEmail(em)){ACC.msg='Type your email address above, then tap “Forgot your password?” again.';updateAcct();$('#aEmail').focus();return}
 authCall(FB_CFG,'sendOobCode',{requestType:'PASSWORD_RESET',email:em})
  .then(()=>{ACC.msg='';ACC.note=`If there’s an account for ${em}, a link to choose a new password is on its way. Check your spam folder too.`;updateAcct()})
  .catch(e=>{const c=(e&&e.code)||'';if(c!=='invalid-credential'){setAcc('out',authMsg(c));return}ACC.msg='';ACC.note=`If there’s an account for ${em}, a link to choose a new password is on its way. Check your spam folder too.`;updateAcct()})}
function oldDone(p){ACC.obusy=true;ACC.note=ACC.oldErr='';updateAcct();
 p.then(n=>{ACC.obusy=false;if(n!=null){ACC.note=broughtNote(n);ACC.oldOpen=false;queueSync()}updateAcct()})
  .catch(e=>{ACC.obusy=false;oldFail(e);updateAcct()})}
function oldSubmit(){if(!OLD_FB||ACC.obusy||!ACC.uid)return;const em=(($('#oEmail')||{}).value||'').trim(),pw=($('#oPass')||{}).value||'';
 if(!okEmail(em)){ACC.note='';ACC.oldErr='Enter the email address of your old Verb Atlas account.';updateAcct();$('#oEmail').focus();return}
 if(!pw){ACC.note='';ACC.oldErr='Enter the password of your old Verb Atlas account.';updateAcct();$('#oPass').focus();return}
 oldDone(authCall(OLD_FB,'signInWithPassword',{email:em,password:pw,returnSecureToken:true}).then(j=>bringOver(signInRecord(j,em))))}
document.addEventListener('visibilitychange',()=>{if(document.hidden){ACC.hiddenAt=Date.now();if(ACC.store)flush();return}
 if(acctMoved())return;
 if(ACC.store&&ACC.hiddenAt&&Date.now()-ACC.hiddenAt>60000&&!ACC.flushing)pull().catch(()=>{})});

/* ---------- panel ---------- */
function openPanel(html,tall){$('#pbody').innerHTML=html;const p=$('#panel');p.classList.toggle('tall',!!tall);p.classList.add('open');p.scrollTop=0}
const PFX={1:{'א':'person prefix: 1st sg. “I”','ת':'person prefix: “you”, or “she”','י':'person prefix: “he / they”','נ':'person prefix: “we” (in Talmudic Aramaic also “he / they”)','ל':'person prefix: “he / they” (Talmudic Aramaic)'}};
const PRE={'ה':'pattern marker: causative (הִפְעִיל), reflexive (הִתְפַּעֵל), or the command/infinitive of נִפְעַל','נ':'pattern marker of נִפְעַל / נִתְפַּעֵל (passive)','ת':'the t of the reflexive / passive patterns (הִתְ־, אִיתְ־, נִתְ־)','מ':'participle marker: “one who …”, “…-ing”','ל':'“to …” — the infinitive prefix','א':'pattern marker of the Aramaic causative (אַפְעֵיל) or of אִיתְ־ (passive)','י':'vowel letter — spelling only, not a separate prefix','ו':'“and” (in Biblical narrative, the consecutive ו)','ש':'“that / which”','ד':'“that / which / of” (Aramaic)'};
function explainPre(pre,kind){const ls=[...strip(pre)];const out=[];let i=0;
 if(ls[0]==='ו'&&kind==='wayy'){out.push('ו — “and”: the consecutive ו that turns this into narrative past');i=1}
 if((kind==='fut'||kind==='wayy')&&PFX[1][ls[i]]){out.push(`${ls[i]} — ${PFX[1][ls[i]]}`);i++}
 for(;i<ls.length;i++){const c=ls[i];out.push(c+' — '+(PRE[c]||'prefix'))}
 return out}
function showForm(o){const{pre,st:s2,suf}=parts(o.s);const full=plain(o.s);
 const bd=[];if(pre)bd.push(`<span class="pre"><b>${esc(pre)}</b><small>prefix</small></span>`);const pt=o.kind==='part';bd.push(`<span><b>${esc(s2)}</b><small>${pt?'word':'stem'}</small></span>`);if(suf)bd.push(`<span class="suf"><b>${esc(suf)}</b><small>${pt?'ending':'suffix'}</small></span>`);
 const notes=[];if(pre&&o.kind!=='part')notes.push(...explainPre(pre,o.kind));
 if(suf&&o.kind!=='part')notes.push(`${strip(suf)||suf} — ending that marks ${PLONG[o.p]||'person, gender and number'}`);
 const sp='speechSynthesis' in window;
 openPanel(`<div class="big he">${esc(st.nik?full:strip(full))}</div>
 <div class="row">${sp?`<button class="btn" data-say="${esc(full)}">▶ Hear it</button>`:''}<button class="btn" data-copy="${esc(full)}">Copy</button>${o.cid&&o.tk&&o.p&&VID.test(`${o.cid.lk}|${o.cid.r}|${o.cid.bk}|${o.tk}|${o.p}`)?addItemBtn({t:'f',id:`${o.cid.lk}|${o.cid.r}|${o.cid.bk}|${o.tk}|${o.p}`}):''}</div>
 ${(pre||suf)?`<div class="bd">${bd.join('')}</div>`:''}
 <dl>${o.bin?`<dt>Pattern</dt><dd>${bidi(esc(o.bin))}</dd>`:''}${o.T?`<dt>${o.kind==='part'?'Topic':'Form'}</dt><dd>${esc(o.T)}</dd>`:''}${o.p&&PLONG[o.p]?`<dt>Person</dt><dd>${esc(PLONG[o.p])}</dd>`:''}${o.reg?`<dt>Regular pattern</dt><dd>would give <span class="he regf">${esc(plain(o.reg))}</span> — this form breaks the pattern</dd>`:''}${o.lbl?`<dt>${o.kind==='part'?'Grammar':'What'}</dt><dd>${bidi(esc(o.lbl))}</dd>`:''}${o.g?`<dt>English</dt><dd>${bidi(esc(o.g))}</dd>`:''}${o.nx?`<dt>Followed by</dt><dd>${rich(o.nx)}</dd>`:''}<dt>Without vowels</dt><dd class="he" style="font-size:22px">${esc(strip(full))}</dd></dl>
 ${notes.length?`<h3 style="margin:14px 0 4px;font-size:16px">How it’s built</h3><ul style="margin:0;padding-inline-start:20px;font-size:15px">${notes.map(n=>`<li>${bidi(esc(n))}</li>`).join('')}</ul>`:''}
 ${sp?'':''}`)}
let lastFocus=null;
const panelHint=()=>st.lang in L&&st.view==='parts'?'Tap a row to see examples, what comes after the word, and where it differs from English.':'Tap any Hebrew or Aramaic form to see its parts, its person and its meaning. Tap a dotted-underlined word to see what that grammar term means.';
function resetPanel(){$('#pbody').innerHTML=`<p class="empty" style="color:var(--mute)">${panelHint()}</p>`;$('#panel').classList.remove('open')}
function closeModal(){const m=$('#modal');if(m.hidden)return;m.hidden=true;document.body.style.overflow='';if(lastFocus&&document.contains(lastFocus))lastFocus.focus()}
function showTerm(k,only){const t=G[k];if(!t)return;
 if(!only)only=st.lang==='terms'?(st.tl||'all'):(t.x&&t.x[st.lang]?st.lang:'all');
 const m=$('#modal');if(m.hidden)lastFocus=document.activeElement;
 $('#mbody').innerHTML=termDetail(k,only);m.hidden=false;document.body.style.overflow='hidden';$('#mbody').scrollTop=0;$('.mbox').scrollTop=0;$('#mx').focus()}

/* ---------- main render ---------- */
/* going back after a link jumps to another part of the site: the page you came from is remembered
   and a “Back to …” button returns to it (same tab, same choices, same scroll position) */
const NAVK=['lang','view','fv','openDeck','vr','vf','dtab','rbin','weak','wbin','wsub','wex','bin','vsub','exr','ps','pp','pf','pe','pq','q','vq','rf','deckq','quiz','root'];
const BACK=[];let PEND=null;
const navSnap=()=>{const o={};for(const k of NAVK)if(st[k]!==undefined)o[k]=JSON.parse(JSON.stringify(st[k]));return o};
const partKey=()=>{if(!(st.lang in L)||st.view!=='parts')return'';const S=ptSec(st.lang),P=ptPage(st.lang,S);return pfKey(st.lang,S,P)+'|'+((st.pf||{})[pfKey(st.lang,S,P)]??-1)};
const navKey=()=>JSON.stringify([st.lang,st.lang in L?st.view:'',partKey(),st.lang==='cards'?st.fv:'',st.lang==='cards'?st.openDeck:'',st.lang==='verbs'?st.vr:'',st.dtab]);
function hereLabel(){const l=st.lang;
 if(L[l]){const lang=L[l],v=st.view;
  if(v==='verbs'){const b=lang.binyanim[st.bin[l]||0];return 'Verb patterns · '+b.heb}
  if(v==='weak'){const w=lang.weak[st.weak[l]||0],b=lang.binyanim[(st.wbin||{})[l]||0];return w.name+' · '+b.heb}
  if(v==='parts')return ptSec(l).title;
  return lang.name+' overview'}
 if(l==='verbs')return st.vr?'the root '+st.vr:'the verb dictionary';
 if(l==='terms')return 'Grammar terms';
 if(l==='cards'){const fv=st.fv;if(fv==='study')return 'studying';if(fv==='quiz')return 'multiple choice';
  if(fv==='deck'){const dk=deckById(st.openDeck);return dk?dk.name:'the deck'}if(fv==='para'||fv==='type'){const a=autoInfo(st.openDeck);return a?a.name:'the deck'}if(fv==='allv')return 'All verbs';return 'Flashcards'}
 return 'the previous page'}
function navTrack(t,d){
 if(t.closest('header.top,#views')){BACK.length=0;PEND=null;return}
 if(d.goback)return;
 const jump=d.openroot||d.gopara||d.godeck||d.studydeck||d.goverbs||d.goterm||d.practise||d.thenlang||d.pgo||d.pverbs||(d.study&&st.lang!=='cards')||d.lang;
 PEND=jump?{st:navSnap(),y:scrollY,label:hereLabel(),key:navKey()}:null}
const backBar=()=>{const b=BACK[BACK.length-1];return b?`<div class="backbar"><button class="backto" data-goback="1"><span aria-hidden="true">←</span> Back to ${bidi(esc(b.label))}</button></div>`:''};
function render(){REG=[];const eh=$('#pbody>.empty');if(eh)eh.textContent=panelHint();if(PEND){if(navKey()!==PEND.key){BACK.push(PEND);if(BACK.length>20)BACK.shift()}PEND=null}const isT=st.lang==='terms',isV=st.lang==='verbs',isD=isT||isV,isC=st.lang==='cards';
 let bl=st.lang;if(isV&&st.vr){const x=rootIndex().find(y=>y.r===st.vr);if(x)bl=curForm(x)}document.body.dataset.lang=bl;document.body.dataset.page=isD?'dict':isC?'cards':'lang';if(isT||(isV&&!st.vr)||(isC&&st.fv!=='study'))document.body.dataset.wide='';else delete document.body.dataset.wide;
 $('#langs').innerHTML=ORDER.map(k=>`<button class="lang" aria-pressed="${st.lang===k}" data-lang="${k}" title="${esc(L[k].name)} · ${esc(L[k].heb)}"><span class="dot"></span>${esc(SHORT[k])}</button>`).join('');
 $('#dictb').setAttribute('aria-pressed',isD);$('#cardsb').setAttribute('aria-pressed',isC);$('#disp').hidden=isT;if(isT)$('#disp').open=false;
 if(isD||isC){$('#views').innerHTML=isD?`<span class="vlang">Dictionary</span><button role="tab" aria-selected="${isV}" data-lang="verbs"><span class="lf">Verbs</span><span class="ls">Verbs</span></button><button role="tab" aria-selected="${isT}" data-lang="terms"><span class="lf">Grammar terms</span><span class="ls">Grammar terms</span></button>`:'';$('#main').innerHTML=backBar()+(isT?vTerms():isV?vVerbDict():vCards());updateAcct();$('#tNik').checked=st.nik;$('#tAff').checked=st.aff;$('#tGl').checked=st.gl;return}
 const lang=L[st.lang];
 $('#views').innerHTML=`<span class="vlang he">${esc(lang.heb)}</span>`+VIEWS.map(([k,n,sh])=>`<button role="tab" aria-selected="${st.view===k}" data-view="${k}"><span class="lf">${esc(n)}</span><span class="ls">${esc(sh)}</span></button>`).join('');
 $('#main').innerHTML=backBar()+({about:vAbout,verbs:vVerbs,weak:vWeak,parts:vParts}[st.view]||vVerbs)(lang);
 $('#tNik').checked=st.nik;$('#tAff').checked=st.aff;$('#tGl').checked=st.gl}
const TOP=['terms','verbs','cards'];
function setHash(){const h=TOP.includes(st.lang)?st.lang:st.lang+'-'+st.view+(st.view==='parts'&&(st.ps||{})[st.lang]?'-'+st.ps[st.lang]:'');try{if(location.hash.slice(1)!==h)history.replaceState(null,'','#'+h)}catch(e){}}
function fromHash(){const h=location.hash.slice(1);if(!h)return;if(TOP.includes(h)){st.lang=h;if(h!=='cards')st.dtab=h;return}const[a,b,c]=h.split('-');if(L[a]&&b==='parts'&&c&&ptOf(a).secs.some(x=>x.id===c))(st.ps||(st.ps={}))[a]=c;
 if(b==='roots'&&L[a]){st.lang='verbs';st.dtab='verbs';st.vfl=a;st.vr=null;return}if(L[a])st.lang=a;if(b==='derived')st.view='weak';else if(b&&VIEWS.some(v=>v[0]===b))st.view=b}
fromHash();

function cardClick(t,d){const S=srs.set,val=id=>{const i=$('#'+id);return i?i.value:''},
  go=(fv,deck)=>{resetPanel();st.lang='cards';st.fv=fv;if(deck)st.openDeck=deck;st.delAsk=null;st.renDeck=null;if(fv!=='deck'){st.cardForm=null;st.editCard=null}render();setHash();scrollTo(0,0)};
 if(d.qadd){const dk=ensureTarget(),r=d.qadd,lks=(d.lks?d.lks.split(','):formsOf(r)).filter(l=>L[l]),on=!hasRoot(dk,r,lks),w=(lks.length===1?SHORT[lks[0]]+' ':'')+r;setRootForms(dk,r,lks,on);toast(on?`Added ${w} to “${dk.name}”`:`Removed ${w} from “${dk.name}”`);refreshAdd(t);return true}
 if(d.additem){let it=null;try{it=cleanItem(JSON.parse(d.additem))}catch(e){}if(!it)return true;const dk=ensureTarget(),on=!hasItem(dk,it);itemToggle(dk,it,on);toast(on?`Added to “${dk.name}”`:`Removed from “${dk.name}”`);refreshAdd(t);return true}
 if(d.bulkadd){const dk=ensureTarget(),fl=L[st.vfl]?st.vfl:null;let n=0;for(const r of LASTV)if(setRootForms(dk,r,fl?[fl]:formsOf(r),true))n++;if(!n)saveSet();toast(n?`Added ${n} root${n===1?'':'s'} to “${dk.name}”`:`They’re all in “${dk.name}” already`);render();return true}
 if(d.cur){const id=d.cur,a=curIds(),on=!a.includes(id),y0=t.getBoundingClientRect().top,box=t.closest('#curd,#mydecks,#readyd'),q=(box?'#'+box.id+' ':'#main ')+`[data-cur="${CSS.escape(id)}"]`;
  S.cur=on?[...a,id]:a.filter(x=>x!==id);saveSet();if(S.deck===CURD&&!S.root)cur=null;const y=scrollY;render();const b=document.querySelector(q);scrollTo(0,y);
  if(b){scrollBy(0,b.getBoundingClientRect().top-y0);b.focus({preventScroll:true})}toast(on?'Added to “Currently studying”':'Taken off “Currently studying”');return true}
 if(d.fv){go(d.fv,d.deck);return true}
 if(d.lf!==undefined){const i=d.lf.lastIndexOf('|'),k=d.lf.slice(0,i),l=d.lf.slice(i+1);if(!S.lf||typeof S.lf!=='object')S.lf={};if(L[l])S.lf[k]=l;else delete S.lf[k];saveSet();CC.clear();cur=null;render();return true}
 if(d.bf!==undefined){const i=d.bf.lastIndexOf('|'),k=d.bf.slice(0,i),f=d.bf.slice(i+1);if(!S.bf||typeof S.bf!=='object')S.bf={};let a=Array.isArray(S.bf[k])?S.bf[k].slice():[];
  if(!f)a=[];else a=a.includes(f)?a.filter(x=>x!==f):[...a,f];if(a.length)S.bf[k]=a;else delete S.bf[k];saveSet();CC.clear();cur=null;render();return true}
 if(d.rf!==undefined){const[k,v]=d.rf.split('|');(st.rf||(st.rf={lk:'',ty:''}))[k]=v;const el=$('#readyd');if(el)el.innerHTML=readyTiles();else render();return true}
 if(d.studydeck){const i=d.studydeck.lastIndexOf('|'),id=d.studydeck.slice(0,i),f=d.studydeck.slice(i+1);if(isAuto(id)){if(!S.bf||typeof S.bf!=='object')S.bf={};if(FAMS.includes(f))S.bf[id]=[f];else delete S.bf[id];S.deck=id;S.root='';saveSet();CC.clear();cur=null;go('study');focusAns();return true}}
 if(d.godeck){const a=autoInfo(d.godeck);if(a){go(a.fv,a.id);return true}}
 if(d.gopara){const[lk,bi,wi,r]=d.gopara.split('|');resetPanel();st.lang=lk;if(+wi<0){st.view='verbs';st.bin[lk]=+bi;st.vsub='tables';st.exr[lk+(+bi)]=r}else{st.view='weak';st.weak[lk]=+wi;(st.wbin||(st.wbin={}))[lk]=+bi;st.wsub='table';(st.wex||(st.wex={}))[lk+(+wi)+'|'+(+bi)]=r}render();setHash();scrollTo(0,0);return true}
 if(d.study){if(d.study==='all'){S.deck='';S.root=''}else{S.deck=d.study.slice(2);S.root=''}saveSet();cur=null;go('study');focusAns();return true}
 if(d.quiz){st.quiz=buildQuiz(d.quiz);go('quiz');st.openDeck=d.quiz;return true}
 if(d.qpick!==undefined){const z=st.quiz;if(z&&z.pick==null&&z.qs[z.i]){z.pick=+d.qpick;if(z.pick===z.qs[z.i].ans)z.score++;render();const b=$('#qNext');if(b)b.focus({preventScroll:true})}return true}
 if(t.id==='hintBtn'){st.hintOpen=!st.hintOpen;const i=$('#fcin');if(i&&cur)cur.typed=i.value;const y=scrollY;render();scrollTo(0,y);const b=$('#hintBtn');if(b)b.focus({preventScroll:true});return true}
 if(t.id==='hintAll'){const on=hintsOn();setHints(on?HINTS.map(h=>h[0]):[]);const b=$('#hintAll');if(b)b.focus({preventScroll:true});return true}
 if(t.id==='fchint'){showHints();return true}
 if(t.id==='qNext'){const z=st.quiz;if(z){z.i++;z.pick=null;z.hint=false;render();const b=$('[data-qpick="0"]');if(b)b.focus({preventScroll:true})}return true}
 if(d.newcard||d.editcard){st.cardForm=d.newcard||d.deck;st.editCard=d.editcard||null;render();const f=$('#cfF');if(f){f.focus({preventScroll:true});f.scrollIntoView({block:'center'})}return true}
 if(t.id==='cfSave'){const dk=deckById(d.deck);if(!dk)return true;const f=val('cfF').trim(),b=val('cfB').trim();if(!f||!b){toast('Write something on both sides of the card');return true}
  if(st.editCard){const it=dk.items.find(i=>i.t==='c'&&i.id===st.editCard);if(it){it.f=f.slice(0,300);it.b=b.slice(0,600);touched()}st.editCard=null;st.cardForm=null;toast('Card saved');render();return true}
  dk.items.push({t:'c',id:newId('c'),f:f.slice(0,300),b:b.slice(0,600)});touched();toast('Card added — write another, or tap Done');render();const ff=$('#cfF');if(ff)ff.focus({preventScroll:true});return true}
 if(t.id==='cfCancel'){st.cardForm=null;st.editCard=null;render();return true}
 if(d.export){const dk=deckById(d.export);if(dk)exportDeck(dk);return true}
 if(d.settarget){S.target=d.settarget;saveSet();const dk=deckById(d.settarget);toast(`Cards you add now go into “${dk?dk.name:''}”`);if(d.thenlang){resetPanel();st.lang=d.thenlang;st.dtab=d.thenlang;render();setHash();scrollTo(0,0)}else render();return true}
 if(t.id==='newTargetOk'){const dk=makeDeck(val('newTargetName'));S.target=dk.id;st.newTarget=false;touched();toast(`Cards you add now go into “${dk.name}”`);render();return true}
 if(t.id==='newDeckCreate'){const dk=makeDeck(val('newDeckName2'));S.target=dk.id;touched();go('deck',dk.id);return true}
 if(d.rendeck){st.renDeck=d.rendeck;st.delAsk=null;render();const i=$('#renIn');if(i){i.focus();i.select()}return true}
 if(d.rensave){const dk=deckById(d.rensave),v=val('renIn').trim();if(dk&&v){dk.name=v.slice(0,40);saveSet()}st.renDeck=null;render();return true}
 if(d.deldeck){if(st.delAsk===d.deldeck){srs.decks=decks().filter(x=>x.id!==d.deldeck);if(S.deck===d.deldeck)S.deck='';if(S.target===d.deldeck)S.target='';S.cur=curIds().filter(x=>x!==d.deldeck);touched();cur=null;go('home')}else{st.delAsk=d.deldeck;render()}return true}
 if(d.rmroot){deckSet(d.rmroot,[d.r],false);render();return true}
 if(d.rmitem){const dk=deckById(d.rmitem);if(dk){const i=dk.items.findIndex(x=>itemKey(x)===d.key);if(i>-1){dk.items.splice(i,1);touched()}}render();return true}
 if(d.openroot){resetPanel();closeModal();st.lang='verbs';st.dtab='verbs';st.vr=d.openroot;st.vf=d.of||null;st.rbin=null;render();setHash();scrollTo(0,0);return true}
 return false}
function refreshAdd(t){const small=t.classList.contains('addb'),q=t.dataset.qadd,ai=t.dataset.additem;
 if(t.closest('#main')){const lk=t.dataset.lks||'';render();const b=document.querySelector(q?`#main [data-qadd="${CSS.escape(q)}"][data-lks="${CSS.escape(lk)}"]`:`#main [data-additem="${CSS.escape(ai)}"]`);if(b)b.focus({preventScroll:true});return}
 let h='';if(q)h=addRootBtn(q,small,(t.dataset.lks||'').split(',').filter(l=>L[l]));else{try{const it=cleanItem(JSON.parse(ai));if(it)h=addItemBtn(it,small)}catch(e){}}
 if(h){const w=document.createElement('div');w.innerHTML=h;const nb=w.firstChild;t.replaceWith(nb);nb.focus({preventScroll:true})}render()}
document.addEventListener('click',e=>{const dp=$('#disp'),ac=$('#acct');if(dp.open&&!e.target.closest('#disp'))dp.open=false;if(ac.open&&!e.target.closest('#acct'))ac.open=false;document.querySelectorAll('details.deckadd[open]').forEach(x=>{if(!x.contains(e.target))x.open=false});if(e.target.classList.contains('mbg')){closeModal();return}const t=e.target.closest('button');if(!t)return;
 if(t.id==='mx'){closeModal();return}const d=t.dataset;navTrack(t,d);
 if(d.goback){const b=BACK.pop();if(b){Object.assign(st,b.st);resetPanel();closeModal();render();setHash();scrollTo(0,b.y||0)}return}
 if(d.lang){st.resetAsk=false;let l=d.lang;if(l==='cards'&&(st.lang==='cards'||!st.fv))st.fv='home';if(l==='dict'){if(st.lang==='verbs')st.vr=null;l=st.lang==='verbs'||st.lang==='terms'?st.lang:st.dtab||'verbs'}if(l==='verbs'||l==='terms')st.dtab=l;st.lang=l;resetPanel();render();setHash();return}
 if(d.view){resetPanel();if(d.view==='parts'&&st.view==='parts'&&st.pq)st.pq[st.lang]='';st.view=d.view;render();setHash();return}
 if(d.bin){resetPanel();st.bin[st.lang]=+d.bin;render();return}
 if(d.gobin){st.bin[st.lang]=+d.gobin;st.view='verbs';render();setHash();scrollTo(0,0);return}
 if(d.weak){resetPanel();st.weak[st.lang]=+d.weak;render();return}
 if(d.wbin!==undefined){resetPanel();(st.wbin||(st.wbin={}))[st.lang]=+d.wbin;render();return}
 if(d.go){st.view=d.go;render();setHash();return}
 if(d.root!==undefined){st.root[st.lang+(st.bin[st.lang]||0)]=d.root;render();return}
 if(d.i!==undefined){document.querySelectorAll('.f.on').forEach(x=>x.classList.remove('on'));t.classList.add('on');showForm(REG[+d.i]);return}
 if(d.term){showTerm(d.term,d.only);return}
 if(d.sub){const[k,v]=d.sub.split(':');st[k]=v;render();return}
 if(d.pt){document.querySelectorAll('.ptr.on,.f.on').forEach(x=>x.classList.remove('on'));const[lk,i]=d.pt.split('|');const row=$(`#main .ptr[data-pt="${CSS.escape(d.pt)}"]`);if(row){row.classList.add('on');if(t.closest('#panel')&&innerWidth>1000)row.scrollIntoView({block:'nearest'})}showEntry(lk,+i,d.from===undefined?null:+d.from);return}
 if(d.ps){resetPanel();(st.ps||(st.ps={}))[st.lang]=d.ps;if(st.pq)st.pq[st.lang]='';render();setHash();const h=$('.phd');if(h){const top=h.getBoundingClientRect().top,bar=$('#views').offsetHeight;if(innerWidth<=600||top<bar||top>innerHeight*.6)scrollBy(0,top-bar-6)}return}
 if(d.up){const h=$('.psecs');if(h)scrollBy(0,h.getBoundingClientRect().top-$('#views').offsetHeight-10);return}
 if(d.pp){resetPanel();(st.pp||(st.pp={}))[st.lang+'|'+ptSec(st.lang).id]=d.pp;render();return}
 if(d.pf!==undefined){resetPanel();const S=ptSec(st.lang);(st.pf||(st.pf={}))[pfKey(st.lang,S,ptPage(st.lang,S))]=+d.pf;const y=scrollY;render();scrollTo(0,y);const k=$(`#main [data-pf="${d.pf}"]`);if(k)k.focus({preventScroll:true});return}
 if(d.pe){resetPanel();(st.pe||(st.pe={}))[st.lang]=+d.pe;const y=scrollY;render();scrollTo(0,y);return}
 if(d.pgo){const[lk,s2,p2,k]=d.pgo.split('|');resetPanel();closeModal();st.lang=lk;st.view='parts';(st.ps||(st.ps={}))[lk]=s2;(st.pp||(st.pp={}))[lk+'|'+s2]=p2;(st.pf||(st.pf={}))[lk+'|'+s2+'|'+p2]=+k;if(st.pq)st.pq[lk]='';render();setHash();scrollTo(0,0);return}
 if(d.pverbs){resetPanel();st.view='verbs';render();setHash();scrollTo(0,0);return}
 if(d.vr!==undefined){resetPanel();st.vr=d.vr||null;st.vf=null;st.rbin=null;render();scrollTo(0,0);return}
 if(d.vf){resetPanel();st.vf=d.vf;render();return}
 if(d.vfl){st.vfl=d.vfl==='all'?null:d.vfl;render();return}
 if(d.goverbs){resetPanel();st.vfl=d.goverbs;st.vr=null;st.lang='verbs';st.dtab='verbs';render();setHash();scrollTo(0,0);return}
 if(d.rbin){st.rbin=d.rbin;render();return}
 if(d.practise){resetPanel();const x=rootIndex().find(y=>y.r===st.vr);if(!x)return;const lk=curForm(x);srs.set.root=x.r;srs.set.deck='';srs.set.forms=d.practise==='all'?ORDER.filter(l=>x.by[l]):[lk];saveSet();cur=null;st.lang='cards';st.fv='study';render();setHash();scrollTo(0,0);return}
 if(d.rate){resetPanel();rateCur(+d.rate);scrollTo(0,0);return}
 if(d.more){srs.extra=(srs.extra||0)+10;saveSrs();cur=null;render();return}
 if(d.sayForm){try{const u=new SpeechSynthesisUtterance(d.sayForm);u.lang='he-IL';u.rate=.8;speechSynthesis.cancel();speechSynthesis.speak(u)}catch(err){}return}
 if(t.id==='fcshow'){cur.typed=($('#fcin')||{}).value||'';cur.shown=true;render();return}
 if(cardClick(t,d))return;
 if(t.id==='syncNow'){if(ACC.store){setAcc('saving');pull().then(flush,accErr)}return}
 if(d.amode){ACC.amode=d.amode;ACC.msg='';ACC.note='';updateAcct();const i=$('#aEmail');if(i)i.focus();return}
 if(t.id==='aForgot'){accForgot();return}
 if(t.id==='gOut'){$('#acct').open=false;if(ACC.uid){const uid=ACC.uid;clearTimeout(syncT);(async()=>{try{await flush()}catch(e){}const a=readAcct();if(a&&a.uid===uid)writeAcct(null);if(ACC.uid===uid)signedOut('')})()}return}
 if(t.id==='oldBring'){if(ACC.old&&!ACC.obusy)oldDone(bringOver(ACC.old));return}
 if(t.id==='oldOpen'){ACC.oldOpen=true;ACC.note=ACC.oldErr='';updateAcct();const i=$('#oEmail');if(i)i.focus();return}
 if(t.id==='resetSrs'){if(st.resetAsk){srs.cards={};srs.newDone=0;srs.resetAt=Date.now();srs.log=cleanLog(null);saveSrs();st.resetAsk=false;cur=null}else st.resetAsk=true;render();return}
 if(d.tl){st.tl=d.tl;render();return}
 if(d.tc){st.tc=d.tc;render();return}
 if(d.goterm){closeModal();st.tl=L[st.lang]?st.lang:(st.tl||'all');st.tc='all';st.lang='terms';st.dtab='terms';st.q=G[d.goterm].t;render();setHash();scrollTo(0,0);return}
 if(d.say){try{const u=new SpeechSynthesisUtterance(d.say);u.lang='he-IL';u.rate=.8;speechSynthesis.cancel();speechSynthesis.speak(u)}catch(err){}return}
 if(d.copy){try{navigator.clipboard.writeText(d.copy).then(()=>{t.textContent='Copied'},()=>{})}catch(err){}return}
 if(t.id==='px'){$('#panel').classList.remove('open')}});
document.addEventListener('input',e=>{
 if(e.target.id==='rootIn'){const v=e.target.value;if(parseRoot(v).length===3){st.root[st.lang+(st.bin[st.lang]||0)]=v;const pos=e.target.selectionStart;render();const i=$('#rootIn');if(i){i.focus();try{i.setSelectionRange(pos,pos)}catch(err){}}}}
 if(e.target.id==='vq'){st.vq=e.target.value;const pos=e.target.selectionStart;render();const i=$('#vq');if(i){i.focus();try{i.setSelectionRange(pos,pos)}catch(err){}}}
 if(e.target.id==='fcin'&&cur){cur.typed=e.target.value}
 if(e.target.id==='pq'){st.pq=st.pq||{};const q=st.pq[st.lang]=e.target.value;$('#pres').innerHTML=q?pFind(st.lang,L[st.lang],q):'';document.querySelectorAll('.psecs [data-ps]').forEach(b=>b.setAttribute('aria-selected',!q&&b.dataset.ps===ptSec(st.lang).id));$('#pbrowse').hidden=!!q;return}
 if(e.target.id==='deckq'){st.deckq=e.target.value;const v=nq(st.deckq);document.querySelectorAll('#mydecks .dtile[data-q]').forEach(t=>{t.hidden=!!v&&!t.dataset.q.includes(v)})}
 if(e.target.id==='q'){st.q=e.target.value;const pos=e.target.selectionStart;render();const i=$('#q');i.focus();try{i.setSelectionRange(pos,pos)}catch(err){}}
 if(e.target.id==='tType'){srs.set.typing=e.target.checked;saveSet();render();focusAns()}
 if(e.target.id==='tNik'){st.nik=e.target.checked;save();render()}
 if(e.target.id==='tAff'){st.aff=e.target.checked;save();render()}
 if(e.target.id==='tGl'){st.gl=e.target.checked;save();render()}});
document.addEventListener('keydown',e=>{
 if((e.code==='KeyH'||/^h$/i.test(e.key))&&st.lang==='cards'&&$('#fchint')&&$('#modal').hidden&&!e.metaKey&&!e.ctrlKey&&!e.altKey&&!/INPUT|SELECT|TEXTAREA/.test(e.target.tagName)){e.preventDefault();showHints();return}
 if(e.key==='Enter'&&e.target.dataset&&e.target.dataset.enter){e.preventDefault();const b=document.getElementById(e.target.dataset.enter);if(b)b.click();return}
 if(st.lang==='cards'&&st.fv==='quiz'&&st.quiz&&$('#modal').hidden&&!e.metaKey&&!e.ctrlKey&&!e.altKey&&!/INPUT|SELECT|TEXTAREA/.test(e.target.tagName)){const z=st.quiz;
  if(/^[1-4]$/.test(e.key)&&z.pick==null){const b=document.querySelector(`[data-qpick="${+e.key-1}"]`);if(b){e.preventDefault();b.click()}return}
  if(e.key==='Enter'&&z.pick!=null&&e.target.tagName!=='BUTTON'){const b=$('#qNext');if(b){e.preventDefault();b.click()}return}}
 if(st.lang==='cards'&&st.fv==='study'&&cur&&$('#modal').hidden&&!e.metaKey&&!e.ctrlKey&&!e.altKey){const inInput=e.target.id==='fcin',other=/INPUT|SELECT|TEXTAREA/.test(e.target.tagName)&&!inInput;
  if(!cur.shown&&!other&&(e.key==='Enter'||(e.key===' '&&!inInput))){e.preventDefault();cur.typed=($('#fcin')||{}).value||cur.typed;cur.shown=true;render();return}
  if(cur.shown&&!/INPUT|SELECT|TEXTAREA/.test(e.target.tagName)&&/^[1-4]$/.test(e.key)){e.preventDefault();rateCur(+e.key);return}}if(e.key==='Escape'){if($('#disp').open){$('#disp').open=false;$('#disp summary').focus();return}if($('#acct').open){$('#acct').open=false;$('#acctsum').focus();return}if(!$('#modal').hidden)closeModal();else $('#panel').classList.remove('open')}
 if(e.key==='Tab'&&!$('#modal').hidden){const f=[...$('.mbox').querySelectorAll('button')];if(!f.length)return;const a=f[0],z=f[f.length-1];if(e.shiftKey&&document.activeElement===a){e.preventDefault();z.focus()}else if(!e.shiftKey&&document.activeElement===z){e.preventDefault();a.focus()}}});
document.addEventListener('submit',e=>{if(e.target.id==='aform'){e.preventDefault();accSubmit()}if(e.target.id==='oldform'){e.preventDefault();oldSubmit()}});
document.addEventListener('change',e=>{const tg=e.target,S=srs.set;
 
 if(tg.id==='selWkRoot'){const lk=st.lang;(st.wex||(st.wex={}))[lk+(st.weak[lk]||0)+'|'+((st.wbin||{})[lk]||0)]=tg.value;resetPanel();render();return}
 if(tg.id==='selExRoot'){st.exr[st.lang+(st.bin[st.lang]||0)]=tg.value;resetPanel();render();return}
 if(tg.dataset.addroot!==undefined&&tg.value){deckSet(tg.dataset.addroot,[tg.value],true);toast('Root added');render();return}
 if(tg.id==='selTarget'){if(tg.value==='__new'){st.newTarget=true;render();const i=$('#newTargetName');if(i)i.focus()}else{S.target=tg.value;st.newTarget=false;saveSet();render();toast(`Cards you add now go into “${tName()}”`)}return}
 if(tg.id==='selVt'){st.vty=tg.value;render();return}
 if(tg.dataset.sf){S.forms=ORDER.filter(l=>l===tg.dataset.sf?tg.checked:S.forms.includes(l));saveSet();cur=null;render();return}
 if(tg.dataset.stk){const k=tg.dataset.stk;S.tk=tg.checked?[...new Set([...S.tk,k])]:S.tk.filter(x=>x!==k);saveSet();cur=null;render();return}
 if(tg.dataset.hint){const k=tg.dataset.hint,box=tg.closest('.hintbox')?'.hintbox ':'.hintset ';setHints(tg.checked?hidden().filter(x=>x!==k):[...hidden(),k]);const i=document.querySelector(`${box}[data-hint="${k}"]`);if(i)i.focus({preventScroll:true});return}
 if(tg.id==='selScope'){S.scope=tg.value;saveSet();cur=null;render();return}
 if(tg.id==='newPer'){S.newPerDay=Math.max(0,Math.min(500,+tg.value||0));saveSet();cur=null;render();return}
if(e.target.id==='selTl'){st.tl=e.target.value;render()}if(e.target.id==='selTc'){st.tc=e.target.value;render()}});
document.addEventListener('toggle',e=>{const t=e.target;if(!t.classList)return;if(t.classList.contains('deckset'))st.deckOpen=t.open;if(t.classList.contains('anat'))st.anatOpen=t.open},true);
addEventListener('hashchange',()=>{fromHash();render();setHash()});
render();setHash();
updateAcct();initAccount();
window.__engine={fill,parseRoot,parts,plain};
}
