/* Weak roots in every pattern.
   WEAK.tpls(lk, lang, b, cls, root) turns the regular templates of pattern b into templates for a root of
   class cls (I-nun, I-yod, hollow, geminate …), then applies the sound rules that depend on the root's own
   letters (gutturals, final א, final ה). The result uses the same template language as the pattern tables:
   1 2 3 = root letters, ~ = dagesh lene if בגדכפת, + ends a prefix, | starts an ending. Returns
   {tense:'t1 t2 …'} or null when roots of this class have no forms in the pattern. */
(function(){
const SH='ְ',HP='ֲ',HS='ֱ',HQ='ֳ',HI='ִ',TS='ֵ',SE='ֶ',PA='ַ',QA='ָ',HO='ֹ',QU='ֻ',DG='ּ';
const VOW=/[ְ-ׇֻ]/,MARK=/[֑-ׇ]/;
const isVowel=c=>/[ְ-ׇֻ]/.test(c)&&c!==DG;
const base=l=>(l||'')[0];
const FAM={nifal:'N',piel:'D',pual:'Dp',hitpael:'Dt',nitpael:'Dt',hifil:'H',hofal:'Hp',itpeel:'Gt',pael:'D',itpaal:'Dt',afel:'H',ittafal:'Hp'};
const TC={perf:'perf',past:'perf',impf:'impf',fut:'impf',wayy:'impf',imv:'imv',inf:'inf',ptc:'ptc',pres:'ptc',prs:'prs',ptp:'ptp'};
const LONG={[HI]:TS,[PA]:QA,[SE]:TS,[QU]:HO};
const FULL={[HS]:SE,[HP]:PA,[HQ]:QA};

function parse(t){let pre='',stem=t,suf=null;const p=stem.lastIndexOf('+');if(p>-1){pre=stem.slice(0,p);stem=stem.slice(p+1)}
 const q=stem.indexOf('|');if(q>-1){suf=stem.slice(q+1);stem=stem.slice(0,q)}
 const S=[];let cur=null;
 for(const c of stem){
  if(c>='1'&&c<='3'){cur={n:c,dg:'',v:'',m:''};S.push(cur);continue}
  if(c==='~'){if(cur)cur.dg='~';continue}
  if(MARK.test(c)){if(!cur)continue;if(cur.m)cur.m+=c;else if(c===DG)cur.dg=DG;else cur.v+=c;continue}
  if(cur&&(c==='י'||c==='ו')&&!cur.m){cur.m=c;continue}
  cur={n:c,dg:'',v:'',m:''};S.push(cur)}
 return{pre,S,suf}}
const ser=T=>(T.pre?T.pre+'+':'')+T.S.map(s=>s.n+(s.dg==='~'?'~':'')+s.v+(s.dg===DG?DG:'')+s.m).join('')+(T.suf!=null?'|'+T.suf:'');
/* last vowel of the prefix, and replacing it (keeps dagesh and shin dots on the letter) */
function preV(pre){for(let i=pre.length-1;i>=0;i--){if(isVowel(pre[i]))return pre[i];if(!MARK.test(pre[i]))break}return''}
function setPreV(pre,v){let i=pre.length-1;while(i>=0&&MARK.test(pre[i]))i--;if(i<0)return pre;
 const head=pre.slice(0,i+1),marks=[...pre.slice(i+1)].filter(c=>!isVowel(c)).join('');return head+marks+v}
const sufVowel=s=>s!=null&&(/^[ְ-ׇֻ]/.test(s)||/^ו[ֹּ]/.test(s));
const sufCons=s=>s!=null&&/^[תנ]/.test(s);
/* drop the dagesh of an ending's ת after a vowel; a bare final תְ becomes ת */
function undag(s){if(!s||s[0]!=='ת')return s;let i=1,m='';while(i<s.length&&MARK.test(s[i])){if(s[i]!==DG)m+=s[i];i++}const r='ת'+m+s.slice(i);return r==='ת'+SH?'ת':r}
const eqs=(a,b)=>a!=null&&a.normalize('NFC')===b.normalize('NFC');
const slot=(T,n)=>T.S.find(s=>s.n===n);

/* ---------- class rules (Hebrew) ---------- */
function rIn(T,c){const s1=T.S[0];if(!['N','H','Hp'].includes(c.fam)||!T.pre||!s1||s1.n!=='1'||s1.v!==SH||s1.dg===DG)return;
 if('אהחער'.includes(base(c.root[1])))return;
 T.S.shift();const s2=T.S[0];s2.dg=DG;if(c.heb&&c.fam==='Hp')T.pre=setPreV(T.pre,QU)}
function rIy(T,c){const s1=T.S[0];if(!['N','H','Hp'].includes(c.fam)||!s1||s1.n!=='1')return;
 if(T.pre&&s1.v===SH&&s1.dg!==DG){T.S.shift();const s2=T.S[0];if(s2&&s2.dg==='~')s2.dg='';T.pre=setPreV(T.pre,c.heb&&c.fam==='Hp'?'וּ':'וֹ');return}
 if(c.fam==='N'&&s1.dg===DG)s1.n='ו'}
function rPolel(T){const s1=slot(T,'1'),s2=slot(T,'2');if(!s1||!s2)return;s1.v='';s1.m='וֹ';s2.n='3';s2.dg=''}
function rKiyyem(T,c){const s2=slot(T,'2');if(!s2)return;s2.n='י';if(c.lk==='ba'&&s2.v===PA&&!s2.m&&c.fam==='Dt')s2.m='י'}
function rHollow(T,c){const[s1,s2,s3]=T.S;if(!s3)return T;const tc=c.tc,suf=T.suf;
 if(c.fam==='D'||c.fam==='Dp'||c.fam==='Dt'){c.heb&&c.lk==='bh'?rPolel(T):rKiyyem(T,c);return T}
 if(c.fam==='Hp'){T.S=[{n:'1',dg:'',v:s2.v,m:s2.m},s3];T.pre=setPreV(T.pre,'וּ');return T}
 if(c.fam==='H'){const n1={n:'1',dg:'',v:s2.v,m:s2.m};T.S=[n1,s3];
  if(c.lk==='ba'){T.pre=setPreV(T.pre,'וֹ');return T}
  if(tc==='ptc'&&suf!=null){T.pre=setPreV(T.pre,SH);n1.v=HI;n1.m='י';if(suf==='ת'&&s3.v===SE){s3.v='';T.suf='ָה'}return T}
  T.pre=setPreV(T.pre,tc==='perf'||tc==='ptc'?TS:QA);
  if(tc==='perf'&&sufCons(suf)){if(c.lk==='bh'){T.pre=setPreV(T.pre,HP);n1.v=HI;n1.m='י';s3.v='';s3.m='וֹ';T.suf=undag(suf)}return T}
  if(suf==='נָה'&&tc==='impf'){if(c.lk==='bh'){T.pre=setPreV(T.pre,SH);n1.v=HI;n1.m='י';s3.v=SE;s3.m='י';return T}return null}
  return T}
 if(c.fam==='N'){
  if(s1.dg===DG){if(suf==='נָה')return null;T.S=[{n:'1',dg:DG,v:'',m:'וֹ'},s3];s3.v='';return T}
  if(tc==='inf')return null;
  /* Mishnaic Hebrew: נִדּוֹן, like the future */
  if(c.lk==='mh'){if(sufCons(suf)&&!(suf==='ת'&&s3.v===SE))return null;T.pre=setPreV(T.pre,HI);T.S=[{n:'1',dg:DG,v:'',m:'וֹ'},s3];if(suf!==null&&!(suf==='ת'&&s3.v===SE))s3.v='';return T}
  const n1={n:'1',dg:s1.dg,v:'',m:'וֹ'};T.S=[n1,s3];
  if(suf==='ת'&&s3.v===SE){T.pre=setPreV(T.pre,SH);s3.v='';T.suf='ָה';return T}
  if(sufCons(suf)){T.pre=setPreV(T.pre,SH);n1.m='וּ';s3.v='';s3.m='וֹ';T.suf=undag(suf);return T}
  if(suf!=null){T.pre=setPreV(T.pre,tc==='ptc'?SH:QA);s3.v='';return T}
  T.pre=setPreV(T.pre,QA);s3.v='';return T}
 return T}
function rGem(T,c){const[s1,s2,s3]=T.S;if(!s3)return T;const tc=c.tc,suf=T.suf;
 if(c.fam==='D'||c.fam==='Dp'||c.fam==='Dt'){if(c.lk==='bh'||c.lk==='mod')rPolel(T);return T}
 if(c.lk==='ba'){if(c.fam==='H')T.S=[{n:'1',dg:'',v:s2.m?s2.v:TS,m:s2.m||'י'},s3];return T}
 const vs=sufVowel(suf)||(suf==='ת'&&s3.v===SE);
 if(suf==='ת'&&s3.v===SE){s3.v='';T.suf='ָה'}
 const suf2=T.suf;
 if(c.fam==='N'){
  if(s1.dg===DG){if(suf==='נָה')return null;T.S=[{n:'1',dg:DG,v:PA,m:''},s3];s3.v='';if(vs)s3.dg=DG;return T}
  if(tc==='inf')return null;
  /* Mishnaic Hebrew: נִקַּל */
  if(c.lk==='mh'){if(sufCons(suf2)||(tc==='ptc'&&suf!=null))return null;T.pre=setPreV(T.pre,HI);T.S=[{n:'1',dg:DG,v:tc==='ptc'?QA:PA,m:''},s3];s3.v='';if(vs)s3.dg=DG;return T}
  const n1={n:'1',dg:s1.dg,v:PA,m:''};T.S=[n1,s3];
  if(sufCons(suf2)){T.pre=setPreV(T.pre,SH);s3.v='';s3.dg=DG;s3.m='וֹ';T.suf=undag(suf);return T}
  if(vs){T.pre=setPreV(T.pre,tc==='ptc'?SH:QA);s3.v='';s3.dg=DG;return T}
  T.pre=setPreV(T.pre,QA);if(tc==='ptc')n1.v=QA;s3.v='';return T}
 if(c.fam==='H'){const n1={n:'1',dg:'',v:TS,m:''};T.S=[n1,s3];
  if(tc==='ptc'&&suf!=null){T.pre=setPreV(T.pre,SH);n1.v=HI;s3.v='';s3.dg=DG;return T}
  T.pre=setPreV(T.pre,tc==='perf'||tc==='ptc'?TS:QA);
  if(tc==='perf'&&sufCons(suf2)){if(c.lk==='bh'){T.pre=setPreV(T.pre,HP);n1.v=HI;s3.v='';s3.dg=DG;s3.m='וֹ';T.suf=undag(suf)}else n1.v=PA;return T}
  if(suf==='נָה')return null;
  if(vs){s3.v='';s3.dg=DG}else s3.v='';return T}
 if(c.fam==='Hp'){const n1={n:'1',dg:'',v:PA,m:''};T.S=[n1,s3];T.pre=setPreV(T.pre,'וּ');
  if(tc==='perf'&&sufCons(suf2)){if(c.lk==='bh'){s3.v='';s3.dg=DG;s3.m='וֹ';T.suf=undag(suf)}return T}
  if(suf==='נָה')return null;
  if(vs){s3.v='';s3.dg=DG;return T}
  if(tc==='ptc')n1.v=QA;s3.v='';return T}
 return T}
/* final ה: endings replace the third letter */
function rIIIh(T,c){const s2=slot(T,'2'),i3=T.S.findIndex(s=>s.n==='3');if(!s2||i3<0)return T;const s3=T.S[i3],suf=T.suf,tc=c.tc;
 const cut=()=>{T.S.splice(i3,1)};
 if(suf==null){cut();
  if(tc==='perf'){s2.v=QA;s2.m='ה'}
  else if(tc==='imv'){s2.v=TS;s2.m='ה'}
  else if(tc==='inf'){if(c.p==='a'){s2.m='ה'}else{s2.v='';s2.m='וֹ';T.S.push({n:'ת',dg:'',v:'',m:''})}}
  else{s2.v=SE;s2.m='ה'}
  return T}
 if(suf==='ת'&&s3.v===SE){cut();s2.v=QA;s2.m='';T.suf='ה';return T}
 if(suf==='ָה'&&tc==='perf'){cut();s2.v=SH;s2.m='';T.suf='תָה';return T}
 if(suf==='נָה'){cut();s2.v=SE;s2.m='י';return T}
 if(sufCons(suf)&&s3.v===SH){cut();
  const hi=c.fam==='D'||(c.fam==='Dt'&&c.lk==='bh')||(c.fam==='H'&&c.lk!=='mod');
  s2.v=hi?HI:TS;s2.m='י';T.suf=undag(suf);return T}
 if(sufVowel(suf)){cut();s2.v='';s2.m='';return T}
 return T}
/* final א: it goes quiet before a consonant */
function rIIIa(T,c){const s2=slot(T,'2'),s3=slot(T,'3');if(!s2||!s3)return T;const suf=T.suf;
 if(sufCons(suf)&&s3.v===SH){s3.v='';if(suf==='נָה')s2.v=SE;else s2.v=TS;s2.m='';T.suf=undag(suf);return T}
 if(suf==='ת'&&s3.v===SE&&s2.v===SE){s2.v=TS;s3.v='';return T}
 if(suf==null&&s2.v===PA&&!s2.m)s2.v=QA;
 if(suf==null&&c.lk==='mh'&&c.fam==='Dt'&&s2.v===TS&&!s2.m)s2.v=QA;
 return T}
/* gutturals */
function rG1(T,c){const s=T.S[0];if(!s||s.n!=='1'||!T.pre)return;const L1=base(c.root[0]);if(!'אהחע'.includes(L1))return;
 if(s.dg===DG){s.dg='';const pv=preV(T.pre);if(LONG[pv])T.pre=setPreV(T.pre,LONG[pv]);return}
 if(s.v!==SH)return;const nx=T.S[1];
 let pv=preV(T.pre);
 if(c.fam==='N'){if(c.r3h){if(L1==='ה')return;pv=PA}else{pv=SE;if(L1==='ח'||L1==='ה'){T.pre=setPreV(T.pre,SE);return}}}
 else if(c.fam==='H'&&pv===HI)pv=SE;
 T.pre=setPreV(T.pre,pv);
 const hat=pv===SE?HS:pv===QA?HQ:HP;
 s.v=nx&&nx.v===SH?FULL[hat]:hat;if(nx&&nx.dg==='~')nx.dg=''}
function rG2(T,c){const i=T.S.findIndex(s=>s.n==='2');if(i<0)return;const s2=T.S[i],L2=base(c.root[1]);if(!'אהחער'.includes(L2))return;
 if(s2.dg===DG){s2.dg='';if('אר'.includes(L2)){const s1=T.S[i-1];if(s1&&s1.n==='1'&&LONG[s1.v])s1.v=LONG[s1.v]}}
 const s3=T.S[i+1];
 if(s2.v===SH&&L2!=='ר'&&s3&&((s3.v===''&&sufVowel(T.suf))||(s3.v&&s3.v!==SH)))s2.v=HP}
function rG3(T,c){const i=T.S.findIndex(s=>s.n==='3');if(i<0||i!==T.S.length-1)return;const s3=T.S[i],s2=T.S[i-1],L3=base(c.root[2]);if(!'חע'.includes(L3)||!s2)return;const suf=T.suf;
 if(suf==null&&s3.v===''){
  if(s2.m&&s2.m!=='ה'||s2.v===HO){s3.v=PA;return}
  if(s2.v===TS){if(c.fam!=='N'&&(c.fam==='Dt'||c.tc==='ptc'||(c.tc==='inf'&&(c.lk!=='bh'||c.p==='a'))))s3.v=PA;else s2.v=PA}
  return}
 if(suf==='ת'&&s3.v===SE&&s2.v===SE){s2.v=PA;s3.v=PA;return}
 if(eqs(suf,'תְּ')&&s3.v===SH){s3.v=PA;return}
 if(suf==='נָה'&&s2.v===TS)s2.v=PA}

/* ---------- Talmudic Aramaic ---------- */
function rBaIa(T,c){if(c.fam!=='Gt')return T;const s1=T.S[0],s2=T.S[1];if(!s1||s1.n!=='1'||!s2)return T;if(s1.v!==SH)return null;
 T.S.shift();T.pre=T.pre.replace(/תְ$/,'תְּ');if(s2.m==='י'){s2.v=PA;s2.m=''}return T}
const BAIIIY={perf:{'3ms':null,'3fs':'-','2ms':'ֵי|ת','2fs':'ֵי|ת','1cs':'ַ|אי','3cp':'|וֹ','2cp':'ֵי|תוּ','1cp':'ֵי|נַן'},
 prs:{'1cs':'ֵי|נָא','2ms':'ֵי|ת','3ms':'ֵי','3fs':'ְי|ָא','1cp':'ֵי|נַן','2cp':'ֵי|תוּ','3cp':'|וּ'},
 ptc:{ms:'ֵי',fs:'ְי|ָא',mp:'|וּ',fp:'ְי|ָן'},
 impf:{'3ms':'ֵי','3fs':'ֵי','2ms':'ֵי','2fs':'ְי|ִי','1cs':'ֵי','3cp':'|וּ','2cp':'|וּ','1cp':'ֵי'},
 imv:{ms:'ִי',fs:'ַ|אי',cp:'|וֹ'}};
function rBaIIIy(T,c){const s2=slot(T,'2'),i3=T.S.findIndex(s=>s.n==='3');if(!s2||i3<0)return T;
 if(c.tc==='inf'){T.S[i3].n='י';return T}
 const tb=BAIIIY[c.tc];if(!tb)return T;let e=tb[c.p];
 if(e===null)e=c.fam==='H'?'ֵי':'ִי';if(e==null||e==='-')return null;
 T.S.splice(i3,1);const[v,sf]=e.split('|');
 let vv=v.replace(/י$/,''),yod=v.endsWith('י');s2.v=vv;s2.m='';
 if(yod){if(vv===SH)T.S.push({n:'י',dg:'',v:'',m:''});else s2.m='י'}
 T.suf=sf===undefined?null:sf;return T}
function rBaGut(T,c){const s3=slot(T,'3'),s2=slot(T,'2');if(s2&&s3&&('חע'.includes(base(c.root[2]))&&(s2.v===TS||s2.v===HI)&&s2.m==='י'&&T.suf==null)){s2.v=PA;s2.m=''}
 /* a guttural first letter takes ḥataf pataḥ where the shva is sounded (אִיתְחֲזִי) */
 const s1=T.S[0];if(s1&&s1.n==='1'&&s1.v===SH&&'אהחע'.includes(base(c.root[0]))&&T.pre&&preV(T.pre)===SH)s1.v=HP}

/* class keys: In Iy Hol Gem; III-y for Talmudic; DW:<root> for the doubly weak roots */
const DW={'mh|היה':{nifal:''},'mod|הלך':{piel:'reg',hitpael:'reg',hifil:'Iy',hofal:'Iy'},'ba|הוי':{}};
function tpls(lk,lang,b,cls,root){
 if(b===lang.binyanim[0])return null;
 const fam=FAM[b.gt];if(!fam)return null;const heb=lk!=='ba';
 if(cls&&cls.startsWith('DW')){const m=DW[lk+'|'+cls.slice(3)];if(!m||!(b.gt in m))return null;cls=m[b.gt]==='reg'?'':m[b.gt]}
 if(lk==='ba'){if(cls==='Hol'&&(fam==='Gt'||fam==='Hp'))return null}
 const out={};let any=false;
 for(const tk in b.t){const ps=(lang.persons[tk]||'').split(' ');const ts=b.t[tk].split(' ');
  out[tk]=ts.map((t,i)=>{if(!t||t==='-')return'-';
   const c={lk,heb,fam,tc:TC[tk]||tk,p:ps[i],root,r3h:base(root[2])==='ה'};
   let T=parse(t);
   if((lk==='bh'||lk==='mh')&&fam==='Dt'&&'טדת'.includes(base(root[0]))&&/תְ$/.test(T.pre)&&T.S[0]&&T.S[0].n==='1'){T.pre=T.pre.replace(/תְ$/,'');T.S[0].dg=DG}
   if(cls==='In')rIn(T,c);else if(cls==='Iy')rIy(T,c);
   else if(cls==='Hol')T=rHollow(T,c);else if(cls==='Gem')T=rGem(T,c);
   if(lk==='ba'&&fam==='Gt'&&root.map(base).join('')==='בעי'&&/תְ$/.test(T.pre)&&T.S[0]&&T.S[0].n==='1'){T.pre=T.pre.replace(/תְ$/,'');T.S[0].dg=DG}
   if(T&&lk==='ba'){if(cls==='Ia'){if(fam==='H'||fam==='Hp')rIy(T,c);else T=rBaIa(T,c)}if(T&&cls==='IIIy')T=rBaIIIy(T,c);if(T)rBaGut(T,c)}
   if(T&&heb){
    if(cls!=='Hol'&&cls!=='Gem'){if(c.r3h)T=rIIIh(T,c);else if(base(root[2])==='א')T=rIIIa(T,c)}
    if(T){rG1(T,c);rG2(T,c);rG3(T,c)}}
   if(!T)return'-';any=true;return ser(T)}).join(' ')}
 return any?out:null}
/* which class rules a paradigm (or a dictionary root that follows it) needs */
function clsOf(lk,w){if(!w)return'';const g=w.gt||'';
 if(g==='penun')return'In';if(g==='peyod')return'Iy';if(g==='hollow')return'Hol';if(g==='geminate')return'Gem';
 if(g==='doubleweak')return'DW:'+w.root.replace(/[֑-ׇ]/g,'');
 if(lk==='ba'){if(g==='pealeph')return'Ia';if(g==='lamedhe')return'IIIy'}
 return''}
window.WEAK={tpls,clsOf,parse,ser};
})();
