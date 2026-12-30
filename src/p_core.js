/* Prefixes, suffixes and particles: reads the text tables in p_<form>*.js.
   One entry per line, fields separated by ¦ ; a line that starts with a mark adds to the entry above it:
   @ section   % page   # group (heading ¦ filter label)   $ pronoun table, then one line per person
   ? explanation   + what follows it   ! where it differs from English   = a variant (form ¦ when ¦ meaning)
   > example (Hebrew ¦ English ¦ source)   * the ten pronoun endings   ~ grammar terms   & link to the verbs that take it
   In Hebrew, + ends a prefix, | begins a suffix, and [ ] marks the word being shown. */
(function(){
const cut=l=>l.split('¦').map(x=>x.trim());
const PERS=['1cs','2ms','2fs','3ms','3fs','1cp','2mp','2fp','3mp','3fp'];
const SETS={
 '-':['me','you (one man)','you (one woman)','him','her','us','you (several)','you (women)','them','them (women)'],
 self:['myself','yourself (m.)','yourself (f.)','himself','herself','ourselves','yourselves','yourselves (women)','themselves','themselves (women)'],
 mine:['mine','yours (one man)','yours (one woman)','his','hers','ours','yours (several)','yours (women)','theirs','theirs (women)'],
 neg:['I am not','you are not (one man)','you are not (one woman)','he is not','she is not','we are not','you are not (several)','you are not (women)','they are not','they are not (women)'],
 have:['I have','you have (one man)','you have (one woman)','he has','she has','we have','you have (several)','you have (women)','they have','they have (women)']};
const tenEn=(label,i)=>SETS[label]?SETS[label][i]:label+' '+SETS['-'][i];
const exOf=x=>{const i=x.indexOf(' = ');return i<0?null:[x.slice(0,i).trim(),x.slice(i+3).trim()]};
function parse(raw){
 const secs=[],rows=[];let S=null,P=null,G=null,R=null,T=null;
 for(const line of raw.split('\n')){const l=line.trim();if(!l)continue;const c=l[0],rest=l.slice(1).trim();
  if(c==='@'){const[id,title,sub]=cut(rest);S=secs.find(x=>x.id===id);if(!S){S={id,title,sub:sub||'',pages:[]};secs.push(S)}P=G=R=T=null;continue}
  if(c==='%'){const f=cut(rest),ty=['gov','table','verbs','endings'].includes(f[2])?f[2]:'rows';
   P={id:f[0],title:f[1],type:ty,cols:ty==='rows'?f.slice(2,5):ty==='gov'?['English','Hebrew','Word for word']:[],args:f[3]||'',intro:[],groups:[],tables:[]};S.pages.push(P);G=R=T=null;continue}
  if(c==='#'){const[h,k]=cut(rest);G={h,k:k||h,intro:[],rows:[]};P.groups.push(G);R=T=null;continue}
  if(c==='$'){const f=cut(rest);T={h:f[0],cols:f.slice(1),rows:[]};P.tables.push(T);G=R=null;continue}
  if(T&&/^[123][mfc][sp]\s*¦/.test(l)){const f=cut(l);T.rows.push({p:f[0],cells:f.slice(1).map(x=>x==='-'?null:exOf(x)||[x,''])});continue}
  if(c==='?'){(R?R.q:G?G.intro:P.intro).push(rest);continue}
  if(R&&c==='+'){R.nx=rest;continue}
  if(R&&c==='!'){R.no.push(rest);continue}
  if(R&&c==='='){R.fs.push(cut(rest));continue}
  if(R&&c==='>'){R.ex.push(cut(rest));continue}
  if(R&&c==='*'){const[label,fs]=cut(rest);R.ten={label,forms:fs.split(/\s+/).map(x=>x.replace(/_/g,' '))};continue}
  if(R&&c==='~'){R.tm=rest.split(/\s+/);continue}
  if(R&&c==='&'){R.go=rest;continue}
  if(!G){G={h:'',k:'',intro:[],rows:[]};P.groups.push(G)}
  const f=cut(l),gov=P.type==='gov';
  R={i:rows.length,s:S.id,p:P.id,g:G,w:gov?f[1]:f[0],en:gov?f[0]:f[1],c3:f[2]||'',lab:gov?'':f[3]||'',root:gov?f[3]||'':'',q:[],fs:[],nx:'',no:[],ex:[],ten:null,tm:[],go:'',n:f.length};
  if(!gov)R.eg=exOf(R.c3);
  G.rows.push(R);rows.push(R)}
 return{secs,rows}}
window.PTX={parse,PERS,tenEn};
})();
