/* Second layer of particle data: full paradigms, many more topics, categories, and the two letter indexes.
   Runs after d_parts.js and re-orders each form's topic list by category. Row format is the same:
   [form, grammar description, English, what follows it (optional)]; ['§', heading] starts a group. */
(function(){
if(!window.LANGS)return;

window.PCATS=[['front','Letters added to the front','joined to the next word'],['end','Endings added to a word','joined to the end'],
 ['verb','Letters added to verbs','who does it, and when'],['prep','Prepositions','to, on, with, before …'],
 ['pron','Pronouns and pointing words','I, you, this, that'],['ask','Questions, “no” and “there is”',''],
 ['join','Joining words','and, but, because, if …'],['adv','Time, place and manner','now, here, also, only …'],
 ['more','Duties, amounts and exclamations',''],['gem','Gemara argument words','the signposts of a discussion']];

/* pronoun grids: ten persons in a fixed order, '-' = no separate form */
const PR=['me','you (m.)','you (f.)','him','her','us','you (m. pl.)','you (f. pl.)','them (m.)','them (f.)'];
const MY=['my','your (m.)','your (f.)','his','her','our','your (m. pl.)','your (f. pl.)','their (m.)','their (f.)'];
const WHO=['1st person singular','2nd person masculine singular','2nd person feminine singular','3rd person masculine singular','3rd person feminine singular','1st person plural','2nd person masculine plural','2nd person feminine plural','3rd person masculine plural','3rd person feminine plural'];
const grid=(h,en,fs,list)=>{const p=list||PR;return[['§',h],...fs.split(' ').map((f,i)=>f==='-'?null:[f.replace(/_/g,' '),WHO[i],en.replace('%',p[i])]).filter(Boolean)]};
const words=(h,list)=>[['§',h],...list];

const D={bh:[],ba:[],mh:[],mod:[]};
const T=(lk,id,cat,sym,title,sum,o)=>D[lk].push(Object.assign({id,cat,sym,title,sum,kind:cat},o));

/* ids and categories for the topics of d_parts.js, in their order there */
const OLD={bh:'art:front vav:front bkl:front min:front qh:front poss:end pend:prep obj:end plur:end cons:end dir:end pron:pron dem:pron qw:ask neg:ask yesh:ask asher:join link:join adv:adv',
 ba:'de:front pre:front emph:end plur:end cons:end pend:prep mine:end obj:end pron:pron dem:pron adv:adv qw:ask neg:ask yesh:ask ka:verb argue:gem',
 mh:'she:front sheb:join pre:front shel:end plur:end cons:end pron:pron dem:pron qw:ask neg:ask et:pron',
 mod:'art:front vav:front bkl:front she:front pend:prep et:end shel:end plur:end cons:end pron:pron dem:pron qw:ask neg:ask yesh:ask link:join'.replace('et:end','et:front')};
const by={};
for(const lk in OLD){by[lk]={};OLD[lk].split(' ').forEach((s,i)=>{const [id,cat]=s.split(':'),x=LANGS[lk].particles[i];if(!x)return;x.id=id;x.cat=cat;x.kind=cat;by[lk][id]=x})}

/* ================= Biblical Hebrew ================= */
by.bh.pend.title='Prepositions with “me, you, him …”';
by.bh.pend.sum='“To me, in him, with us, from them”: the preposition and the pronoun are one word.';
by.bh.pend.rows=[
 ...grid('לְ “to, for”','to %','לִ|י לְ|ךָ לָ|ךְ ל|וֹ לָ|הּ לָ|נוּ לָ|כֶם לָ|כֶן לָ|הֶם לָ|הֶן'),
 ...grid('בְּ “in, with”','in %','בִּ|י בְּ|ךָ בָּ|ךְ בּ|וֹ בָּ|הּ בָּ|נוּ בָּ|כֶם בָּ|כֶן בָּ|הֶם בָּ|הֶן'),
 ...grid('מִן “from” (also “than”)','from %','מִמֶּ|נִּי מִמְּ|ךָ מִמֵּ|ךְ מִמֶּ|נּוּ מִמֶּ|נָּה מִמֶּ|נּוּ מִ|כֶּם מִ|כֶּן מֵ|הֶם מֵ|הֶן'),
 ...grid('עִם “with”','with %','עִמִּ|י עִמְּ|ךָ עִמָּ|ךְ עִמּ|וֹ עִמָּ|הּ עִמָּ|נוּ עִמָּ|כֶם - עִמָּ|הֶם -'),
 ...grid('אֵת “with”','with %','אִתִּ|י אִתְּ|ךָ אִתָּ|ךְ אִתּ|וֹ אִתָּ|הּ אִתָּ|נוּ אִתְּ|כֶם אִתְּ|כֶן אִתָּ|ם -'),
 ...grid('אֵת, the object marker','% (object)','אֹתִ|י אֹתְ|ךָ אֹתָ|ךְ אֹת|וֹ אֹתָ|הּ אֹתָ|נוּ אֶתְ|כֶם אֶתְ|כֶן אֹתָ|ם אֹתָ|ן'),
 ...grid('כְּ / כְּמוֹ “like”','like %','כָּמוֹ|נִי כָּמוֹ|ךָ - כָּמוֹ|הוּ כָּמוֹ|הָ כָּמוֹ|נוּ כָּ|כֶם - כָּ|הֶם -'),
 ...grid('עַל “on, about” (takes plural-type endings)','on %','עָלַ|י עָלֶי|ךָ עָלַיִ|ךְ עָלָי|ו עָלֶי|הָ עָלֵי|נוּ עֲלֵי|כֶם עֲלֵי|כֶן עֲלֵי|הֶם עֲלֵי|הֶן'),
 ...grid('אֶל “to, towards”','to %','אֵלַ|י אֵלֶי|ךָ אֵלַיִ|ךְ אֵלָי|ו אֵלֶי|הָ אֵלֵי|נוּ אֲלֵי|כֶם אֲלֵי|כֶן אֲלֵי|הֶם אֲלֵי|הֶן'),
 ...grid('לִפְנֵי “before, in front of”','before %','לְפָנַ|י לְפָנֶי|ךָ לְפָנַיִ|ךְ לְפָנָי|ו לְפָנֶי|הָ לְפָנֵי|נוּ לִפְנֵי|כֶם לִפְנֵי|כֶן לִפְנֵי|הֶם לִפְנֵי|הֶן'),
 ...grid('אַחֲרֵי “after, behind”','after %','אַחֲרַ|י אַחֲרֶי|ךָ אַחֲרַיִ|ךְ אַחֲרָי|ו אַחֲרֶי|הָ אַחֲרֵי|נוּ אַחֲרֵי|כֶם אַחֲרֵי|כֶן אַחֲרֵי|הֶם אַחֲרֵי|הֶן'),
 ...grid('תַּחַת “under, instead of”','under %','תַּחְתַּ|י תַּחְתֶּי|ךָ תַּחְתַּיִ|ךְ תַּחְתָּי|ו תַּחְתֶּי|הָ תַּחְתֵּי|נוּ תַּחְתֵּי|כֶם - תַּחְתֵּי|הֶם -'),
 ...grid('בֵּין “between”','between … %','בֵּינִ|י בֵּינְ|ךָ בֵּינֵ|ךְ בֵּינ|וֹ - בֵּינֵי|נוּ בֵּינֵי|כֶם - בֵּינֵי|הֶם -')];
by.bh.pend.tip=[].concat(by.bh.pend.tip||[],['Some prepositions take the endings of a singular noun (לִי, עִמִּי), others the endings of a plural noun with a י (עָלַי, אֵלָיו, לְפָנַי).']);

by.bh.poss.rows=[
 ...grid('On a singular noun: סוּס “horse”','% horse','סוּסִ|י סוּסְ|ךָ סוּסֵ|ךְ סוּס|וֹ סוּסָ|הּ סוּסֵ|נוּ סוּסְ|כֶם סוּסְ|כֶן סוּסָ|ם סוּסָ|ן',MY),
 ...grid('On a plural noun: note the י','% horses','סוּסַ|י סוּסֶי|ךָ סוּסַיִ|ךְ סוּסָי|ו סוּסֶי|הָ סוּסֵי|נוּ סוּסֵי|כֶם סוּסֵי|כֶן סוּסֵי|הֶם סוּסֵי|הֶן',MY),
 ...grid('On a feminine noun: תּוֹרָה “teaching” (ה becomes ת)','% teaching','תּוֹרָתִ|י תּוֹרָתְ|ךָ תּוֹרָתֵ|ךְ תּוֹרָת|וֹ תּוֹרָתָ|הּ תּוֹרָתֵ|נוּ תּוֹרַתְ|כֶם תּוֹרַתְ|כֶן תּוֹרָתָ|ם תּוֹרָתָ|ן',MY),
 ...words('Family words and others that change',[['אָבִ|י','אָב “father” + my','my father'],['אָבִי|ו','אָב + his','his father'],['אָחִי|ךָ','אָח “brother” + your','your brother'],['בְּנ|וֹ','בֵּן “son” + his','his son'],['בִּתּ|וֹ','בַּת “daughter” + his','his daughter'],['פִּי|ו','פֶּה “mouth” + his','his mouth'],['שְׁמ|וֹ','שֵׁם “name” + his','his name']])];

by.bh.obj.rows=[
 ...grid('On the perfect: שָׁמַר “he kept”','he kept %','שְׁמָרַ|נִי שְׁמָרְ|ךָ שְׁמָרֵ|ךְ שְׁמָר|וֹ שְׁמָרָ|הּ שְׁמָרָ|נוּ - - שְׁמָרָ|ם שְׁמָרָ|ן'),
 ...grid('On the imperfect: יִשְׁמֹר “he will keep” (often with an extra נ)','he will keep %','יִשְׁמְרֵ|נִי יִשְׁמָרְ|ךָ יִשְׁמְרֵ|ךְ יִשְׁמְרֶ|נּוּ יִשְׁמְרֶ|נָּה יִשְׁמְרֵ|נוּ יִשְׁמָרְ|כֶם - יִשְׁמְרֵ|ם -'),
 ...words('On the narrative past',[['וַ+יַּהַרְגֵ|הוּ','וַ + verb + him','and he killed him'],['וַ+יִּקָּחֶ|הָ','וַ + verb + her','and he took her'],['וַ+יִּשְׁלָחֵ|ם','וַ + verb + them','and he sent them']]),
 ...words('On the infinitive (the ending is often “who does it”)',[['שָׁמְר|וֹ','infinitive + him','his keeping; to keep him'],['בְּ+שָׁמְע|וֹ','בְּ + infinitive + he','when he heard'],['כְּ+שָׁמְע|ָם','כְּ + infinitive + they','as soon as they heard'],['לְ+שָׁמְרָ|הּ','לְ + infinitive + it','to keep it']]),
 ...words('On the imperative',[['שָׁמְרֵ|נִי','keep + me','keep me!'],['שְׁמָעֵ|נִי','hear + me','hear me!']])];

T('bh','etm','front','אֵת הָאָרֶץ','The object marker אֵת','Marks “the” thing that the action is done to. It has no English word.',{
 what:'אֵת (or אֶת־) stands before a {direct|direct object} that is definite: a noun with הַ, a name, or a noun with a possessive ending. Do not translate it. It tells you who or what receives the action.',
 spot:'אֵת or אֶת־ before a word with הַ, a name or a possessive ending. A second אֵת, “with”, looks the same without endings.',
 next:'Always a definite noun or name. Without “the”, no אֵת: בָּנָה בַּיִת “he built a house”.',
 ex:['בְּרֵאשִׁית בָּרָא אֱלֹהִים [אֵת] הַשָּׁמַיִם [וְאֵת] הָאָרֶץ','In the beginning God created the heavens and the earth.','Genesis 1:1'],
 rows:[['§','Before a definite noun'],['אֵת הָאָרֶץ','before הַ','the earth (object)'],['אֶת־הָאוֹר','joined by a hyphen, אֵת shortens to אֶת','the light (object)'],['אֶת־אַבְרָם','before a name','Abram (object)'],['אֶת־בְּנוֹ','before a noun with an ending','his son (object)'],['וְאֵת','with “and”','and (object)'],
  ...grid('With endings','%','אֹתִ|י אֹתְ|ךָ אֹתָ|ךְ אֹת|וֹ אֹתָ|הּ אֹתָ|נוּ אֶתְ|כֶם אֶתְ|כֶן אֹתָ|ם אֹתָ|ן')]});

T('bh','shep','front','שֶׁ+יָּקוּם','The prefix שֶׁ “that, which”','A short form of אֲשֶׁר joined to the next word.',{
 what:'שֶׁ means the same as אֲשֶׁר. It is common in later books such as Ecclesiastes and Song of Songs.',
 spot:'שֶׁ at the start of a word with a {dagesh|doubling dot} in the next letter.',
 next:'A verb, a pronoun or a short clause.',
 ex:['אֵת [שֶׁ]אָהֲבָה נַפְשִׁי','the one whom my soul loves','Song of Songs 3:1'],
 rows:[['שֶׁ+אָהַבְתִּ|י','before a throat letter: no dot','that I loved'],['שֶׁ+יָּקוּם','doubles the next letter','that will arise'],['שֶׁ+לִּ|י','שֶׁ + לְ + ending','that is mine'],['שַׁ+קַּמְתִּי','a variant with פַּתָּח','that I arose'],['מַה+שֶּׁ+הָיָה','after מַה','whatever has been']]});

T('bh','prepw','prep','עַל פְּנֵי','Prepositions that are separate words','“On, to, under, between, because of” and the rest, one by one.',{
 what:'Apart from בְּ, כְּ, לְ and מִ, Hebrew {preposition|prepositions} are separate words. Many are joined to the next word by a hyphen. For “on me, to him” see “Prepositions with me, you, him”.',
 next:'A noun, a name, a pronoun ending or an infinitive.',
 ex:['וְחֹשֶׁךְ [עַל] פְּנֵי תְהוֹם','and darkness was upon the face of the deep','Genesis 1:2'],
 rows:[...words('Place and direction',[['אֶל','direction','to, towards'],['עַל','place or topic','on, over, about'],['מֵעַל','מִן + עַל','from upon; above'],['תַּחַת','place or exchange','under; instead of'],['מִתַּחַת','מִן + תַּחַת','beneath'],['בֵּין','between two','between'],['אֵצֶל','nearness','beside'],['נֶגֶד','facing','opposite, in front of'],['מוּל','facing','facing'],['לִפְנֵי','place or time','before, in front of'],['אַחַר','place or time','after, behind'],['אַחֲרֵי','place or time','after, behind'],['בְּתוֹךְ','בְּ + תָּוֶךְ','in the middle of'],['בְּקֶרֶב','בְּ + קֶרֶב','among, within'],['סָבִיב','often doubled: סָבִיב סָבִיב','around'],['בְּעַד','through or for','through; on behalf of'],['לִקְרַאת','before meeting','towards, to meet'],['עַד','limit','until, as far as'],['מִן','source','from']]),
  ...words('Company and comparison',[['עִם','company','with'],['אֵת','company (not the object marker)','with'],['מֵאֵת','מִן + אֵת','from (a person)'],['מֵעִם','מִן + עִם','from beside'],['כְּמוֹ','comparison','like'],['בְּלִי','absence','without'],['בִּלְתִּי','negation','not; except'],['זוּלָתִי','exception','except'],['מִלְּבַד','מִן + לְבַד','besides']]),
  ...words('Reason and purpose',[['לְמַעַן','purpose','for the sake of; so that'],['בַּעֲבוּר','purpose','for the sake of'],['בִּגְלַל','cause','because of'],['מִפְּנֵי','מִן + פְּנֵי','because of; from before'],['עֵקֶב','result','as a result of'],['יַעַן','cause','because'],['עַל פִּי','“on the mouth of”','according to']])]});

T('bh','vpre','verb','אֶ+שְׁמֹר','Letters in front of a verb','The letters א ת י נ say who will do it. מ, נ, ה and הִתְ mark other verb forms.',{
 what:'In the {imperfect|imperfect} (usually future) a letter in front of the root tells you who is doing the action: א “I”, ת “you” or “she”, י “he” or “they”, נ “we”. Other front letters show the verb pattern or the participle.',
 spot:'Take the first letter off and see whether a three-letter root is left.',
 ex:['[אֶ]שָּׂא עֵינַי אֶל הֶהָרִים','I will lift up my eyes to the hills','Psalms 121:1'],
 rows:[...words('Who will do it',[['אֶ+שְׁמֹר','א','I will keep'],['תִּ+שְׁמֹר','ת','you (man) will keep; she will keep'],['תִּ+שְׁמְר|ִי','ת … ־ִי','you (woman) will keep'],['יִ+שְׁמֹר','י','he will keep'],['נִ+שְׁמֹר','נ','we will keep'],['תִּ+שְׁמְר|וּ','ת … ־וּ','you (men) will keep'],['תִּ+שְׁמֹרְ|נָה','ת … ־נָה','you (women) will keep; they (women) will keep'],['יִ+שְׁמְר|וּ','י … ־וּ','they will keep']]),
  ...words('Other letters in front of a verb',[['וַ+יִּ+שְׁמֹר','וַ + doubled prefix: story past','and he kept'],['לִ+שְׁמֹר','לְ: the infinitive','to keep'],['נִ+שְׁמַר','נִ: passive or reflexive (נִפְעַל)','he was kept'],['הִ+שְׁמִיר','הִ: causative (הִפְעִיל)','he caused to keep'],['מְ+שַׁמֵּר','מְ: participle of פִּעֵל','one who guards'],['מַ+שְׁמִיר','מַ: participle of הִפְעִיל','one who causes to keep'],['הִתְ+שַׁמֵּר','הִתְ: reflexive (הִתְפַּעֵל)','he kept himself']])]});

T('bh','vend','verb','שָׁמַר|ְתִּי','Endings on a verb','On the past, the ending says who did it. Other endings are explained here too.',{
 what:'In the {perfect|perfect} (usually past) the ending tells you who acted, so no separate word for “I” or “you” is needed.',
 spot:'־ְתִּי “I”, ־ְתָּ and ־ְתְּ “you”, ־ָה “she”, ־ְנוּ “we”, ־וּ “they”. No ending means “he”.',
 ex:['אֶת קֹלְךָ [שָׁמַעְתִּי] בַּגָּן','I heard Your voice in the garden.','Genesis 3:10'],
 rows:[...words('Past: who did it',[['שָׁמַר|ְתִּי','־ְתִּי','I kept'],['שָׁמַר|ְתָּ','־ְתָּ','you (man) kept'],['שָׁמַר|ְתְּ','־ְתְּ','you (woman) kept'],['שָׁמַר','no ending','he kept'],['שָׁמְר|ָה','־ָה','she kept'],['שָׁמַר|ְנוּ','־ְנוּ','we kept'],['שְׁמַר|ְתֶּם','־ְתֶּם','you (men) kept'],['שְׁמַר|ְתֶּן','־ְתֶּן','you (women) kept'],['שָׁמְר|וּ','־וּ','they kept']]),
  ...words('Commands',[['שְׁמֹר','no ending: to one man','keep!'],['שִׁמְר|ִי','־ִי: to one woman','keep!'],['שִׁמְר|וּ','־וּ: to several','keep!'],['שְׁמֹרְ|נָה','־נָה: to women','keep!'],['שָׁמְר|ָה','extra ־ָה: a polite or strong command','do keep!']]),
  ...words('Extra letters that add little to the meaning',[['תִּ+שְׁמְר|וּן','extra ן after ־וּ','you will keep'],['אֶ+שְׁמְר|ָה','extra ־ָה with “I”: wish','let me keep'],['יִ+שְׁמְרֶ|נּוּ','extra נ before “him”','he will keep him']])]});

T('bh','quant','more','כָּל הָאָרֶץ','“All, every, more, enough”','Words for amounts.',{
 what:'כָּל (כֹּל) is “all” before a definite noun and “every, any” before an indefinite one. It often joins the next word with a hyphen and is then pointed כָּל־, read “kol”.',
 next:'A noun. With endings: כֻּלּוֹ “all of it”, כֻּלָּם “all of them”.',
 ex:['[כֹּל] הַנְּשָׁמָה תְּהַלֵּל יָהּ','Let everything that breathes praise the Lord.','Psalms 150:6'],
 rows:[['כָּל הָאָרֶץ','before “the”','all the earth'],['כָּל אִישׁ','before an indefinite noun','every man'],['כֻּלָּ|נוּ','כֹּל + our','all of us'],['כֻּלָּ|ם','כֹּל + their','all of them'],['רַב','adjective','much, many'],['הַרְבֵּה','adverb','much, many'],['מְעַט','noun or adverb','a little, few'],['דַּי','noun','enough'],['עוֹד','adverb','more; still'],['יוֹתֵר','with מִן','more than']]});

T('bh','excl','more','הִנֵּה','Exclamations, wishes and oaths','נָא “please”, לוּ “if only”, אוֹי “woe” and others.',{
 what:'These small words show feeling: a request, a wish, grief or an oath.',
 ex:['הַגִּידָה [נָּא] שְׁמֶךָ','Please tell me your name.','Genesis 32:30'],
 rows:[...words('Requests',[['נָא','after a verb','please, now'],['אָנָּא','strong request','O, please'],['בִּי אֲדֹנִי','opening to a superior','please, my lord']]),
  ...words('Wishes',[['לוּ','a wish or an unreal “if”','if only'],['מִי יִתֵּן','“who will give”','if only'],['אַחֲלַי','wish','would that']]),
  ...words('Grief and calling',[['אוֹי','with לְ','woe'],['הוֹי','opening of a lament','ah! woe'],['אֲהָהּ','cry','alas'],['הַס','command','hush!'],['חָלִילָה','strong refusal','far be it!'],['אָמֵן','agreement','amen']]),
  ...words('Oaths',[['אִם','in an oath, means “surely not”','I will not …'],['אִם לֹא','in an oath, means “surely”','I will …']])]});

/* ================= Talmudic Aramaic ================= */
by.ba.pend.title='Prepositions with “me, you, him …”';
by.ba.pend.rows=[
 ...grid('לְ “to, for”','to %','לִ|י לָ|ךְ לִי|כִי לֵי|הּ לַ|הּ לַ|ן לְ|כוּ - לְ|הוּ -'),
 ...grid('מִן “from”','from %','מִינַּ|אי מִינָּ|ךְ - מִינֵּ|יהּ מִינַּ|הּ מִינַּ|ן מִינַּיְ|יכוּ - מִינַּיְ|יהוּ -'),
 ...grid('עַל “on, about, against”','on %','עֲלַ|י עֲלָ|ךְ - עֲלֵי|הּ עֲלַ|הּ עֲלַ|ן עֲלַיְ|יכוּ - עֲלַיְ|יהוּ -'),
 ...grid('גַּבֵּי “by, near, about”','by %','גַּבַּ|אי גַּבָּ|ךְ - גַּבֵּ|יהּ גַּבַּ|הּ גַּבַּ|ן - - גַּבַּיְ|יהוּ -'),
 ...grid('קַמֵּי “before”','before %','קַמַּ|אי קַמָּ|ךְ - קַמֵּ|יהּ קַמַּ|הּ קַמַּ|ן - - קַמַּיְ|יהוּ -'),
 ...grid('בָּתַר “after”','after %','בָּתְרַ|אי בָּתְרָ|ךְ - בָּתְרֵ|יהּ בָּתְרַ|הּ בָּתְרַ|ן - - בָּתְרַיְ|יהוּ -'),
 ...grid('בַּהֲדֵי “together with”','with %','בַּהֲדַ|אי בַּהֲדָ|ךְ - בַּהֲדֵ|יהּ בַּהֲדַ|הּ בַּהֲדַ|ן - - בַּהֲדַיְ|יהוּ -')];

by.ba.mine.rows=by.ba.mine.rows.concat(
 grid('דִּידִי “mine, my own”','%','דִּידִ|י דִּידָ|ךְ דִּידִי|ךְ דִּידֵ|יהּ דִּידַ|הּ דִּידַ|ן דִּידְ|כוּ - דִּידְ|הוּ -',['mine','yours (m.)','yours (f.)','his','hers','ours','yours (pl.)','','theirs','']));

T('ba','prepw','prep','בָּתַר','Prepositions that are separate words','“On, under, before, after, because of” in the Gemara.',{
 what:'Besides the one-letter prefixes, the Gemara uses these {preposition|prepositions}. Many are followed by דְּ to begin a clause.',
 next:'A noun, a pronoun ending, or דְּ plus a clause.',
 rows:[...words('Place and time',[['עַל','topic or place','on, about, against'],['עִילָּוֵי','place','on top of, above'],['תּוּתֵי','place','under'],['קַמֵּי','place or time','before'],['מִקַּמֵּי','מִן + קַמֵּי','before; because of'],['בָּתַר','place or time','after'],['גַּבֵּי','nearness or topic','by; with regard to'],['לְגַבֵּי','topic','towards; compared with'],['בֵּינֵי','between','between'],['לְגַו','into','inside'],['לְבַר','outside','outside'],['עַד','limit','until']]),
  ...words('Company, cause and manner',[['בַּהֲדֵי','company','together with'],['מִשּׁוּם','cause','because of'],['מֵחֲמַת','cause','on account of'],['אַגַּב','“by the back of”','along with; by way of'],['אַדַּעְתָּא דְּ','intention','with the intention that'],['כְּלַפֵּי','direction','towards; with respect to'],['בְּלָא','absence','without'],['כִּי','comparison','like'],['בַּר מִן','exception','except for'],['אַחוּץ','exception','except']])]});

T('ba','vpre','verb','נֵי+מָא','Letters in front of a verb','Who will act, and the passive אִית־.',{
 what:'As in Hebrew, a front letter shows who will do something. Watch for two differences: “he will” often takes נ or ל instead of י, and אִית or אֶת marks a passive or reflexive.',
 spot:'נִ־ or לִ־ is very often “he will” or “let him”; מִ־ is often a participle.',
 rows:[...words('Who will do it',[['אֵי+מָא','א: I','I will say; I could say'],['תֵּי+מָא','ת: you, she','you might say'],['לֵי+מָא','ל: he, or “let us”','let him say; shall we say'],['נֵי+מָא','נ: he, or “we”','let him say; let us say'],['לִי+קּוּם','ל + verb','let him stand'],['תִּ+קְטוֹל','ת','you will kill; she will kill'],['נִקְטְל|וּ','נ … ־וּ','they will kill']]),
  ...words('Other front letters',[['אִיתְ+עֲבֵיד','אִית: passive','it was done'],['מִתְ+עֲבֵיד','מִת: passive, present','it is done'],['מִי+קְרֵי','מִ: passive participle','it is called'],['לְ+מֵיעֲבַד','לְ: infinitive','to do'],['קָא אָמַר','קָא: is doing','he says, is saying'],['קָ+מַשְׁמַע','קָ short for קָא','it teaches']])]});

T('ba','vend','verb','אָמַר|ְתְּ','Endings on a verb','Who did it, or who is doing it.',{
 what:'Past verbs end differently from Hebrew: ־ִי can mean “I”, and ־ְתְּ means “you”. A participle joined to a pronoun gives “I am …ing”.',
 rows:[...words('Past: who did it',[['אֲמַר','no ending','he said'],['אֲמַר|ָה','־ָה','she said'],['אֲמַר|ְתְּ','־ְתְּ','you said'],['אֲמַר|ִי','־ִי','I said'],['אֲמוּר','־וּ or a long vowel','they said'],['אֲמַר|ְתּוּ','־ְתּוּ','you (pl.) said'],['אֲמַר|ַן','־ַן','we said']]),
  ...words('Present: participle plus a short pronoun',[['אָמֵינָ|א','אָמַר + אֲנָא','I say'],['אָמְר|ַתְּ','participle + אַתְּ','you say'],['אָמַר','plain participle','he says'],['אָמְר|ָא','־ָא','she says'],['אָמְר|ִינַן','־ִינַן','we say'],['אָמְר|ִיתוּ','־ִיתוּ','you (pl.) say'],['אָמְר|ִי','־ִי','they say']])]});

T('ba','g-quote','gem','תְּנַן','Quoting a source','Which kind of source is being brought: Mishnah, baraita or an Amora.',{
 what:'The first word of a quotation tells you how much authority it carries.',
 ex:['[תָּנוּ רַבָּנַן]','Our Rabbis taught','opening of a baraita'],
 rows:[['תְּנַן','we learned (Mishnah)','We learned in a Mishnah'],['דִּתְנַן','דְּ + תְּנַן','as we learned in a Mishnah'],['תָּנוּ רַבָּנַן','a baraita','Our Rabbis taught'],['תַּנְיָא','a baraita','it was taught'],['דְּתַנְיָא','דְּ + תַּנְיָא','as it was taught'],['תָּנֵי','a single teacher recites','he taught'],['תָּנָא','“it was taught”','a Tanna taught'],['אִיתְּמַר','a dispute of Amoraim','it was stated'],['אֲמַר','an Amora speaks','he said'],['דְּאָמַר','דְּ + אָמַר','for he said'],['דִּכְתִיב','a verse','as it is written'],['שֶׁנֶּאֱמַר','a verse (Hebrew)','as it is said'],['גּוּפָא','returning to a source quoted earlier','the thing itself'],['וְהָא','introducing a known fact','but surely']]});

T('ba','g-ask','gem','מְנָלַן','Asking for a source or a reason','“From where? Why? What is the case?”',{
 what:'These open an inquiry. The answer usually follows with a verse, a reason or a case.',
 rows:[['מְנָא הָנֵי מִילֵּי','asks for the verse','From where are these words derived?'],['מְנָלַן','short form','From where do we know this?'],['מַאי טַעְמָא','asks for the reason','What is the reason?'],['אַמַּאי','a puzzled why','Why?'],['מַאי','asks the meaning','What is it? What does it mean?'],['הֵיכִי דָּמֵי','asks for the exact case','What are the circumstances?'],['בְּמַאי עָסְקִינַן','asks for the case','What are we dealing with?'],['מַאי קָא מַשְׁמַע לַן','asks what is new','What does this teach us?'],['לְמַאי נָפְקָא מִינַּהּ','asks for a practical difference','What difference does it make?'],['אִיבַּעְיָא לְהוּ','a formal question in the academy','They asked'],['בָּעֵי','one sage asks','he asked'],['וְכִי תֵּימָא','raises a possible answer in order to reject it','And if you say'],['בְּמַאי קָא מִיפַּלְגִי','asks the point of a dispute','About what do they disagree?']]});

T('ba','g-obj','gem','מֵיתִיבִי','Raising an objection','Signals that something is being challenged.',{
 what:'These words tell you that the last statement is about to be attacked, usually from a Mishnah, a baraita or logic.',
 rows:[['מֵיתִיבִי','objection from a Mishnah or baraita','They raised an objection'],['אֵיתִיבֵיהּ','one sage objects to another','He objected to him'],['וּרְמִינְהוּ','two sources contradict','Point out a contradiction!'],['מַתְקִיף לַהּ','objection from reasoning','He strongly objects'],['וְהָתַנְיָא','from a baraita','But was it not taught?'],['וְהָתְנַן','from a Mishnah','But did we not learn?'],['אִינִי','doubts a statement','Is that so?'],['וּמִי','rhetorical','But did he really …?'],['מִי','yes-or-no question expecting “no”','Is it …?'],['אִי הָכִי','“then a problem follows”','If so'],['אַדְּרַבָּה','turns the argument round','On the contrary'],['פְּשִׁיטָא','why say the obvious?','It is obvious!'],['לִיתְנֵי','the source should have said','Let it teach'],['קַשְׁיָא','an unresolved but not fatal difficulty','It is difficult'],['תְּיוּבְתָּא','the view is refuted','A refutation']]});

T('ba','g-ans','gem','לָא קַשְׁיָא','Answering and resolving','How a difficulty is solved.',{
 what:'An answer to an objection starts with one of these.',
 rows:[['לָא קַשְׁיָא','two sources deal with two cases','It is no difficulty'],['הָא … הָא','this one in one case, that one in another','this … and that'],['אָמְרִי','the reply','They say'],['אָמַר לָךְ','a sage defends his view','He could say to you'],['אֶלָּא','drops the last idea','Rather'],['הָכָא בְּמַאי עָסְקִינַן','narrows the case','Here we are dealing with'],['שָׁאנֵי','this case is special','It is different'],['לָא צְרִיכָא','needed only for a particular case','It is needed only'],['צְרִיכָא','both statements are necessary','Both are needed'],['אִיבָּעֵית אֵימָא','an alternative answer','If you wish, say'],['אִי נָמֵי','another answer','Alternatively'],['חַסּוֹרֵי מִיחַסְּרָא','the text is read with words added','It is missing words']]});

T('ba','g-proof','gem','תָּא שְׁמַע','Proving and concluding','“Come and hear”, “learn from this” and the final ruling.',{
 what:'These bring evidence, test an idea or close the discussion.',
 ex:['[תָּא שְׁמַע]','Come and hear (a proof)','a common opening'],
 rows:[['תָּא שְׁמַע','brings proof','Come and hear'],['שְׁמַע מִינַּהּ','the conclusion follows','Learn from this'],['מְסַיַּיע לֵיהּ','supports a view','It supports him'],['לֵימָא','suggests a link','Shall we say'],['מִכְּלָל','what is implied','By implication'],['אַלְמָא','an inference','Evidently'],['דַּיְקָא נָמֵי','the wording supports it','The wording is precise too'],['מִסְתַּבְּרָא','reason favours it','It is logical'],['תֵּדַע','here is proof','You can know this'],['בִּשְׁלָמָא','fine for one view, not the other','Granted'],['סָלְקָא דַּעְתָּךְ אָמֵינָא','what you might have thought','I might have thought'],['קָא מַשְׁמַע לַן','so it teaches us','It teaches us'],['לְמַעוֹטֵי','a word excludes something','to exclude'],['לְרַבּוֹיֵי','a word includes something','to include'],['תֵּיקוּ','left undecided','Let it stand'],['הִלְכְתָא','the ruling','The law is'],['וְלֵית הִלְכְתָא','not accepted as law','The law is not']]});

T('ba','join','join','אִילּוּ','Joining words','“If, but, lest, since, even”.',{
 what:'These connect clauses. Many are followed by דְּ.',
 rows:[...words('If and unless',[['אִי','open condition','if'],['אִילּוּ','unreal condition','if (it had been)'],['אִי לָאו','אִי + לָאו','if not for'],['וְאִי לָא','or else','and if not']]),
  ...words('But and however',[['אֲבָל','contrast','but'],['מִיהוּ','contrast, after a clause','however'],['מִיהָא','emphasis','at any rate'],['בְּרַם','contrast','but, however'],['וְאִילּוּ','contrast','whereas'],['מִכָּל מָקוֹם','Hebrew','in any case']]),
  ...words('Time and cause',[['כִּי','time or comparison','when; like'],['כַּד','time','when'],['אַדְּ','time','while'],['עַד דְּ','limit','until'],['מִדְּ','inference','since'],['מִדְּלָא','argument from silence','since … not'],['כֵּיוָן דְּ','cause','once; since'],['הוֹאִיל וְ','cause','since']]),
  ...words('Doubt and addition',[['דִּלְמָא','doubt','perhaps; lest'],['שֶׁמָּא','Hebrew','lest; perhaps'],['אַטּוּ','rhetorical','is it that …? lest'],['אַף','addition','also'],['אֲפִילּוּ','extreme case','even'],['נָמֵי','after the word it adds','also']])]});

T('ba','advm','adv','לְעוֹלָם','More small words','Degree, restriction and past habit.',{
 what:'Small words that change how strong or how wide a statement is.',
 rows:[['טְפֵי','comparison','more'],['בָּצִיר','comparison','less'],['לְחוֹד','separation','alone, separately'],['דַּוְקָא','restriction','specifically'],['לָאו דַּוְקָא','not meant exactly','not necessarily'],['כְּלָל','with a negative','at all'],['תּוּ','addition','further, any more'],['אַכַּתִּי','time','still'],['עֲדַיִין','Hebrew','still, yet'],['לְעוֹלָם','holds to the first reading','in fact; actually'],['כְּבָר','time','already'],['גּוּפֵיהּ','emphasis','itself'],['הֲוָה','before a participle: past habit','used to'],['הֲוָה אָמֵינָא','הֲוָה + אָמֵינָא','I would have said'],['לָא מִיבַּעְיָא','all the more so','It is not necessary to say']]});

by.ba.plur.rows=by.ba.plur.rows.concat([['§','Also met'],['מִלִּ|ין','־ִין: older and formal Aramaic','words']]);

/* ================= Mishnaic Hebrew ================= */
T('mh','pend','prep','שֶׁלּ|וֹ','Prepositions with “me, you, him …”','The preposition and the pronoun are one word.',{
 what:'Mishnaic Hebrew joins pronoun endings to prepositions as Biblical Hebrew does.',
 rows:[...grid('לְ “to, for”','to %','לִ|י לְ|ךָ לָ|ךְ ל|וֹ לָ|הּ לָ|נוּ לָ|כֶם לָ|כֶן לָ|הֶם לָ|הֶן'),
  ...grid('בְּ “in”','in %','בִּ|י בְּ|ךָ בָּ|ךְ בּ|וֹ בָּ|הּ בָּ|נוּ בָּ|כֶם - בָּ|הֶם בָּ|הֶן'),
  ...grid('מִן “from”','from %','מִמֶּ|נִּי מִמְּ|ךָ מִמֵּ|ךְ מִמֶּ|נּוּ מִמֶּ|נָּה מִמֶּ|נּוּ מִ|כֶּם - מֵ|הֶם מֵ|הֶן'),
  ...grid('עִם “with”','with %','עִמִּ|י עִמְּ|ךָ עִמָּ|ךְ עִמּ|וֹ עִמָּ|הּ עִמָּ|נוּ עִמָּ|כֶם - עִמָּ|הֶם -'),
  ...grid('עַל “on”','on %','עָלַ|י עָלֶי|ךָ עָלַיִ|ךְ עָלָי|ו עָלֶי|הָ עָלֵי|נוּ עֲלֵי|כֶם - עֲלֵי|הֶם עֲלֵי|הֶן'),
  ...grid('אֵצֶל “beside, with”','beside %','אֶצְלִ|י אֶצְלְ|ךָ אֶצְלֵ|ךְ אֶצְל|וֹ אֶצְלָ|הּ אֶצְלֵ|נוּ אֶצְלְ|כֶם - אֶצְלָ|ם אֶצְלָ|ן')]});

T('mh','prepw','prep','אֵצֶל','Prepositions that are separate words','“Beside, except, according to, because of”.',{
 what:'The {preposition|prepositions} most used in the Mishnah. Many combine with שֶׁ to begin a clause.',
 next:'A noun, a pronoun ending, an infinitive, or שֶׁ plus a clause.',
 ex:['[עַל] שְׁלֹשָׁה דְבָרִים הָעוֹלָם עוֹמֵד','The world stands on three things.','Avot 1:2'],
 rows:[...words('Place and time',[['עַל','place or topic','on, about'],['עַל גַּבֵּי','“on the back of”','on top of'],['תַּחַת','place or exchange','under; instead of'],['אֵצֶל','nearness','beside'],['כְּנֶגֶד','facing or matching','opposite; corresponding to'],['בֵּין … לְבֵין','two sides','between … and'],['בְּתוֹךְ','inside','within'],['מִתּוֹךְ','from inside','out of; because'],['קוֹדֶם','time','before'],['אַחַר','time','after'],['עַד','limit','until']]),
  ...words('Cause, purpose and rule',[['מִשּׁוּם','legal ground','on grounds of'],['מִפְּנֵי','cause','because of'],['בִּשְׁבִיל','purpose or cause','for; because of'],['לְשֵׁם','intention','for the sake of'],['מֵחֲמַת','cause','on account of'],['עַל יְדֵי','agency','by means of'],['לְפִי','measure','according to'],['כְּלַפֵּי','direction','towards']]),
  ...words('Exception and example',[['חוּץ מִן','exception','except'],['מִלְּבַד','addition','besides'],['בְּלֹא','absence','without'],['כְּגוֹן','example','for instance']])]});

T('mh','rule','more','מוּתָּר','Words of ruling','“Permitted, forbidden, liable, exempt”.',{
 what:'The vocabulary that carries the law in a Mishnah. Most are participles and agree with their subject.',
 next:'Often לְ plus an infinitive, or שֶׁ plus a clause.',
 rows:[...words('Allowed and not allowed',[['מוּתָּר','permitted','permitted'],['אָסוּר','forbidden','forbidden'],['רַשַּׁאי','authorised','entitled; allowed'],['יָכוֹל','ability','can, may'],['אֵינ|וֹ רַשַּׁאי','negated','may not']]),
  ...words('Duty and exemption',[['חַיָּיב','liable','obliged; liable'],['פָּטוּר','exempt','exempt'],['צָרִיךְ','need','must, needs to'],['אֵין צָרִיךְ','negated','need not'],['יָצָא','discharged','he has fulfilled his duty'],['לֹא יָצָא','negated','he has not fulfilled it'],['חוֹבָה','noun','obligation'],['רְשׁוּת','noun','optional; permission']]),
  ...words('Status',[['כָּשֵׁר','fit','valid, fit'],['פָּסוּל','unfit','invalid'],['טָהוֹר','pure','ritually clean'],['טָמֵא','impure','ritually unclean']])]});

T('mh','link','join','אֶלָּא','More joining words','“But, even, if so, so long as, provided that”.',{
 what:'Words that connect the parts of a ruling.',
 ex:['[אִם] אֵין אֲנִי לִי, מִי לִי','If I am not for myself, who will be for me?','Avot 1:14'],
 rows:[...words('Condition',[['אִם','condition','if'],['אִם כֵּן','consequence','if so'],['אִם לָאו','otherwise','if not'],['אִילּוּ','unreal condition','had it been'],['אִלְמָלֵא','unreal','were it not for'],['אֶלָּא אִם כֵּן','exception','unless'],['וּבִלְבַד שֶׁ','proviso','provided that']]),
  ...words('Contrast and addition',[['אֲבָל','contrast','but'],['אֶלָּא','after a negative','but rather'],['לֹא … אֶלָּא','restriction','only'],['אַף','addition','also, even'],['אֲפִילּוּ','extreme case','even'],['אַף עַל פִּי','concession','although'],['בֵּין … בֵּין','either case','whether … or'],['מָה … אַף','comparison','just as … so too'],['וְכֵן','same rule','and so too'],['הֲרֵי','points to a case','behold; this is']]),
  ...words('Time and extent',[['כְּשֶׁ','time','when'],['לִכְשֶׁ','future time','when (it will)'],['מִשֶּׁ','from then','once'],['כָּל זְמַן שֶׁ','duration','as long as'],['כָּל שֶׁ','any that','whatever; any amount'],['עַד שֶׁלֹּא','before','before'],['שֶׁמָּא','fear or doubt','lest; perhaps'],['וְכִי','rhetorical question','but does …?'],['כְּלוּם','rhetorical question','is there any …?']])]});

T('mh','advm','adv','עַכְשָׁיו','Time, place and manner','“Now, still, already, at once, here, thus”.',{
 what:'Common {adverb|adverbs} of the Mishnah.',
 rows:[...words('Time',[['עַכְשָׁיו','present','now'],['עֲדַיִין','continuing','still, yet'],['כְּבָר','completed','already'],['מִיָּד','“from the hand”','at once'],['שׁוּב','repetition','again; any more'],['תָּמִיד','habit','always'],['לְעוֹלָם','all time','always; ever'],['אַחַר כָּךְ','sequence','afterwards'],['מִתְּחִלָּה','start','at first']]),
  ...words('Place',[['כָּאן','here','here'],['שָׁם','there','there'],['לְהַלָּן','elsewhere in the text','further on'],['לְמַעְלָה','up','above'],['לְמַטָּה','down','below']]),
  ...words('Manner and degree',[['כָּךְ','manner','thus'],['בִּלְבַד','restriction','only'],['כְּאִילּוּ','comparison','as if'],['בְּיוֹתֵר','degree','especially'],['יוֹתֵר מִדַּאי','excess','too much']])]});

T('mh','vpre','verb','אֶ+עֱשֶׂה','Letters in front of a verb','Who will act, and the letters that mark verb forms.',{
 what:'A letter in front of the root shows who will act, or which form of the verb it is.',
 rows:[...words('Who will do it',[['אֶ+שְׁמֹר','א','I will keep'],['תִּ+שְׁמֹר','ת','you will keep; she will keep'],['יִ+שְׁמֹר','י','he will keep'],['נִ+שְׁמֹר','נ','we will keep'],['תִּ+שְׁמְר|וּ','ת … ־וּ','you (pl.) will keep'],['יִ+שְׁמְר|וּ','י … ־וּ','they will keep']]),
  ...words('Other front letters',[['לִ+שְׁמֹר','לְ: infinitive','to keep'],['נִ+שְׁמַר','נִ: passive (נִפְעַל)','it was kept'],['נִתְ+קַבֵּל','נִתְ: passive or reflexive (נִתְפַּעֵל)','it was accepted'],['הִ+זְכִּיר','הִ: causative (הִפְעִיל)','he mentioned'],['מְ+קַבֵּל','מְ: participle','one who receives'],['מוּ+תָּר','מוּ: passive participle (הָפְעַל)','permitted']])]});

T('mh','vend','verb','קוֹר|ִין','Endings on a verb','Who did it, and the “they” form ־ִין.',{
 what:'Past endings match Biblical Hebrew, except that one form serves men and women in the plural. The present is a participle, with the plural often in ־ִין.',
 ex:['מֵאֵימָתַי [קוֹרִין] אֶת שְׁמַע','From when may one recite the Shema?','Berakhot 1:1'],
 rows:[...words('Past',[['שָׁמַר|ְתִּי','־ְתִּי','I kept'],['שָׁמַר|ְתָּ','־ְתָּ','you kept'],['שָׁמַר','no ending','he kept'],['שָׁמְר|ָה','־ָה','she kept'],['שָׁמַר|ְנוּ','־ְנוּ','we kept'],['שְׁמַר|ְתֶּם','־ְתֶּם','you (pl.) kept'],['שָׁמְר|וּ','־וּ','they kept']]),
  ...words('Present (participle)',[['קוֹרֵא','singular','he reads'],['קוֹרֵ|את','feminine','she reads'],['קוֹר|ִין','masculine plural','they read; one reads'],['קוֹר|וֹת','feminine plural','they (women) read']]),
  ...words('Tenses made with a helper word',[['הָיָה אוֹמֵר','הָיָה + participle','he used to say'],['עָתִיד לָבוֹא','עָתִיד + infinitive','is going to come'],['הֲרֵינִי נָזִיר','declaration','I hereby become a nazirite']])]});

/* ================= Modern Hebrew ================= */
by.mod.pend.title='Prepositions with “me, you, him …”';
by.mod.pend.rows=[
 ...grid('לְ “to, for”','to %','לִ|י לְ|ךָ לָ|ךְ ל|וֹ לָ|הּ לָ|נוּ לָ|כֶם לָ|כֶן לָ|הֶם לָ|הֶן'),
 ...grid('בְּ “in”','in %','בִּ|י בְּ|ךָ בָּ|ךְ בּ|וֹ בָּ|הּ בָּ|נוּ בָּ|כֶם בָּ|כֶן בָּ|הֶם בָּ|הֶן'),
 ...grid('מִן “from”','from %','מִמֶּ|נִּי מִמְּ|ךָ מִמֵּ|ךְ מִמֶּ|נּוּ מִמֶּ|נָּה מִמֶּ|נּוּ מִ|כֶּם מִ|כֶּן מֵ|הֶם מֵ|הֶן'),
 ...grid('אֵת “with” (אִתִּי)','with %','אִתִּ|י אִתְּ|ךָ אִתָּ|ךְ אִתּ|וֹ אִתָּ|הּ אִתָּ|נוּ אִתְּ|כֶם אִתְּ|כֶן אִתָּ|ם אִתָּ|ן'),
 ...grid('עַל “on, about”','on %','עָלַ|י עָלֶי|ךָ עָלַיִ|ךְ עָלָי|ו עָלֶי|הָ עָלֵי|נוּ עֲלֵי|כֶם עֲלֵי|כֶן עֲלֵי|הֶם עֲלֵי|הֶן'),
 ...grid('אֶל “to, towards”','to %','אֵלַ|י אֵלֶי|ךָ אֵלַיִ|ךְ אֵלָי|ו אֵלֶי|הָ אֵלֵי|נוּ אֲלֵי|כֶם אֲלֵי|כֶן אֲלֵי|הֶם אֲלֵי|הֶן'),
 ...grid('לִפְנֵי “before”','before %','לְפָנַ|י לְפָנֶי|ךָ לְפָנַיִ|ךְ לְפָנָי|ו לְפָנֶי|הָ לְפָנֵי|נוּ לִפְנֵי|כֶם לִפְנֵי|כֶן לִפְנֵי|הֶם לִפְנֵי|הֶן'),
 ...grid('אַחֲרֵי “after”','after %','אַחֲרַ|י אַחֲרֶי|ךָ אַחֲרַיִ|ךְ אַחֲרָי|ו אַחֲרֶי|הָ אַחֲרֵי|נוּ אַחֲרֵי|כֶם אַחֲרֵי|כֶן אַחֲרֵי|הֶם אַחֲרֵי|הֶן'),
 ...grid('אֵצֶל “at (someone’s)”','at %','אֶצְלִ|י אֶצְלְ|ךָ אֶצְלֵ|ךְ אֶצְל|וֹ אֶצְלָ|הּ אֶצְלֵ|נוּ אֶצְלְ|כֶם אֶצְלְ|כֶן אֶצְלָ|ם אֶצְלָ|ן'),
 ...grid('בִּשְׁבִיל “for”','for %','בִּשְׁבִילִ|י בִּשְׁבִילְ|ךָ בִּשְׁבִילֵ|ךְ בִּשְׁבִיל|וֹ בִּשְׁבִילָ|הּ בִּשְׁבִילֵ|נוּ בִּשְׁבִילְ|כֶם בִּשְׁבִילְ|כֶן בִּשְׁבִילָ|ם בִּשְׁבִילָ|ן')];

T('mod','prepw','prep','לִפְנֵי','Prepositions that are separate words','“Next to, before, because of, despite, during”.',{
 what:'The everyday {preposition|prepositions} of Modern Hebrew. Many add שֶׁ to begin a clause: לִפְנֵי שֶׁ “before (something happens)”.',
 next:'A noun or a pronoun ending.',
 rows:[...words('Place',[['אֶל','direction','to, towards'],['עַל','surface or topic','on, about'],['לְיַד','nearness','next to'],['אֵצֶל','at a person’s place','at, with'],['מוּל','facing','opposite'],['בֵּין','two or more','between, among'],['לִפְנֵי','place or time','in front of; before'],['מֵאֲחוֹרֵי','behind','behind'],['מִתַּחַת לְ','under','under'],['מֵעַל','above','above'],['בְּתוֹךְ','inside','inside'],['מִחוּץ לְ','outside','outside'],['סְבִיב','around','around'],['דֶּרֶךְ','passage','through']]),
  ...words('Time',[['אַחֲרֵי','sequence','after'],['עַד','limit','until, by'],['מֵאָז','starting point','since'],['בְּמֶשֶׁךְ','duration','during, for'],['תּוֹךְ','limit','within'],['לִקְרַאת','approach','ahead of']]),
  ...words('Cause, purpose and relation',[['בִּגְלַל','cause','because of'],['בִּזְכוּת','good cause','thanks to'],['לַמְרוֹת','concession','despite'],['בִּשְׁבִיל','purpose','for'],['עֲבוּר','formal','for'],['לְגַבֵּי','topic','regarding'],['לְפִי','source','according to'],['בִּמְקוֹם','replacement','instead of'],['בְּעַד','support','in favour of'],['נֶגֶד','opposition','against'],['כְּמוֹ','comparison','like'],['עִם','company','with'],['בְּלִי','absence','without'],['חוּץ מִ','exception','except']])]});

T('mod','modal','more','צָרִיךְ','“Must, can, may, should”','Words that go before an infinitive.',{
 what:'Modern Hebrew expresses “must, can, may” with these words followed by an {infinitive|infinitive} (לְ…). Some agree with the person; others never change.',
 next:'An infinitive: צָרִיךְ לָלֶכֶת “need to go”.',
 rows:[...words('These agree with the person (צָרִיךְ, צְרִיכָה, צְרִיכִים, צְרִיכוֹת)',[['צָרִיךְ','need','must, need to'],['יָכוֹל','ability','can'],['חַיָּב','obligation','have to'],['רוֹצֶה','wish','want to'],['אָמוּר','expectation','supposed to'],['עָלוּל','risk','liable to'],['עָשׂוּי','chance','may well'],['מוּכְרָח','necessity','absolutely must']]),
  ...words('These never change',[['אֶפְשָׁר','possibility','it is possible'],['אִי אֶפְשָׁר','negated','it is impossible'],['מוּתָּר','permission','it is allowed'],['אָסוּר','ban','it is forbidden'],['כְּדַאי','advice','it is worthwhile'],['צָרִיךְ לְ','general','one should']]),
  ...words('Feelings, with לִי, לְךָ, לָהּ …',[['נִדְמֶה לִי','impression','it seems to me'],['מִתְחַשֵּׁק לִי','desire','I feel like'],['אִכְפַּת לִי','concern','I care'],['נִמְאַס לִי','weariness','I am fed up'],['כּוֹאֵב לִי','pain','it hurts me']])]});

T('mod','quant','more','הַרְבֵּה','Amounts and comparisons','“All, many, a few, more, too much, the most”.',{
 what:'Words that count or compare.',
 rows:[...words('Amounts',[['כָּל','all or every','all; every'],['הַרְבֵּה','large','a lot, many'],['קְצָת','small','a little'],['מְעַט','formal','few, a little'],['כַּמָּה','some or a question','a few; how many'],['רוֹב','majority','most'],['חֵצִי','half','half'],['מַסְפִּיק','sufficient','enough'],['דַּי','sufficient','enough; stop'],['עוֹד','addition','more, another'],['שׁוּם','with a negative','no, any'],['אַף','with a negative','not even one'],['אֵיזֶה','question or some','which; some']]),
  ...words('Comparisons',[['יוֹתֵר מִ','comparative','more than'],['פָּחוֹת מִ','comparative','less than'],['הֲכִי','superlative, spoken','the most'],['בְּיוֹתֵר','superlative, formal','the most'],['כְּמוֹ','equality','like, as'],['אוֹתוֹ','before a noun','the same'],['יוֹתֵר מִדַּי','excess','too much']])]});

T('mod','advm','adv','עַכְשָׁיו','Time, place and manner','“Now, sometimes, still, already, maybe, suddenly”.',{
 what:'Everyday {adverb|adverbs}.',
 rows:[...words('Time',[['עַכְשָׁיו','present','now'],['תָּמִיד','habit','always'],['לִפְעָמִים','habit','sometimes'],['אַף פַּעַם','with לֹא','never'],['עֲדַיִן','continuing','still, yet'],['כְּבָר','completed','already'],['שׁוּב','repetition','again'],['אָז','sequence','then'],['מִיָּד','speed','immediately'],['פִּתְאוֹם','surprise','suddenly'],['בְּקָרוֹב','future','soon'],['לָאַחֲרוֹנָה','recent past','recently']]),
  ...words('Place',[['פֹּה','here','here'],['כָּאן','here','here'],['שָׁם','there','there'],['הֵנָּה','direction','to here']]),
  ...words('Manner and degree',[['מְאֹד','degree','very'],['מַמָּשׁ','emphasis','really'],['רַק','restriction','only'],['גַּם','addition','also'],['אֲפִילּוּ','extreme','even'],['דַּוְקָא','contrary to expectation','of all things; specifically'],['בִּכְלָל','with a negative','at all'],['אוּלַי','doubt','maybe'],['כַּנִּרְאֶה','likelihood','apparently'],['בֶּטַח','certainty','surely'],['יַחַד','company','together'],['לְבַד','solitude','alone'],['לְאַט','speed','slowly'],['מַהֵר','speed','quickly']])]});

T('mod','vpre','verb','אֶ+כְתֹּב','Letters in front of a verb','Who will do it, and the letters that mark verb forms.',{
 what:'In the future tense a letter in front tells you who will act: א “I”, ת “you” or “she”, י “he” or “they”, נ “we”.',
 rows:[...words('Future: who will do it',[['אֶ+כְתֹּב','א','I will write'],['תִּ+כְתֹּב','ת','you (man) will write; she will write'],['תִּ+כְתְּב|ִי','ת … ־ִי','you (woman) will write'],['יִ+כְתֹּב','י','he will write'],['נִ+כְתֹּב','נ','we will write'],['תִּ+כְתְּב|וּ','ת … ־וּ','you (pl.) will write'],['יִ+כְתְּב|וּ','י … ־וּ','they will write']]),
  ...words('Other front letters',[['לִ+כְתֹּב','לְ: infinitive','to write'],['נִ+כְתַּב','נִ: passive (נִפְעַל)','it was written'],['הִ+כְתִּיב','הִ: causative (הִפְעִיל)','he dictated'],['מְ+דַבֵּר','מְ: present of פִּעֵל','speaking'],['מַ+כְתִּיב','מַ: present of הִפְעִיל','dictating'],['הִתְ+כַּתֵּב','הִתְ: each other or oneself (הִתְפַּעֵל)','he corresponded']])]});

T('mod','vend','verb','כָּתַב|ְתִּי','Endings on a verb','Who did it, and the present-tense endings.',{
 what:'In the past the ending says who did it. In the present the ending shows only gender and number, so a word for “I” or “you” is needed.',
 rows:[...words('Past',[['כָּתַב|ְתִּי','־ְתִּי','I wrote'],['כָּתַב|ְתָּ','־ְתָּ','you (man) wrote'],['כָּתַב|ְתְּ','־ְתְּ','you (woman) wrote'],['כָּתַב','no ending','he wrote'],['כָּתְב|ָה','־ָה','she wrote'],['כָּתַב|ְנוּ','־ְנוּ','we wrote'],['כְּתַב|ְתֶּם','־ְתֶּם','you (pl.) wrote'],['כָּתְב|וּ','־וּ','they wrote']]),
  ...words('Present',[['כּוֹתֵב','masculine singular','writes, is writing'],['כּוֹתֶבֶ|ת','feminine singular','writes, is writing'],['כּוֹתְב|ִים','masculine plural','write, are writing'],['כּוֹתְב|וֹת','feminine plural','write, are writing']])]});

/* extend joining words and demonstratives already present */
T('mod','talk','more','נוּ','Everyday spoken words','Words you hear constantly that textbooks skip.',{
 what:'Short words used in conversation.',
 rows:[['נוּ','urging','well? come on'],['אָז','opening a sentence','so'],['כְּאִילּוּ','filler','like'],['יַעְנִי','spoken, from Arabic','I mean'],['סְתָם','no special reason','just, for no reason'],['בְּסֵדֶר','agreement','all right'],['דַּי','stop','enough!'],['בְּבַקָּשָׁה','request or reply','please; you’re welcome'],['תּוֹדָה','thanks','thank you'],['סְלִיחָה','apology or attention','sorry; excuse me'],['יָאלְלָה','spoken, from Arabic','come on, let’s go']]});

/* put each form's topics into category order */
const rank=id=>window.PCATS.findIndex(c=>c[0]===id);
for(const lk in D){const all=LANGS[lk].particles.concat(D[lk]);all.sort((a,b)=>rank(a.cat)-rank(b.cat));LANGS[lk].particles=all}

/* ---------- which letter is at the front / the end? [key, [[meaning, example, topic id]…]] ---------- */
const IX=window.PINDEX={};
IX.bh={front:[
 ['א',[['“I will …”','אֶ+שְׁמֹר','vpre']]],
 ['ב',[['in, with, by','בְּ+בַיִת','bkl'],['in the','בַּ+בַּיִת','art'],['when (before an infinitive)','בְּ+בוֹאוֹ','bkl']]],
 ['ה',[['the','הַ+מֶּלֶךְ','art'],['is it …? (question)','הֲ+יֵשׁ','qh'],['causative verb (הִפְעִיל)','הִ+שְׁמִיר','vpre']]],
 ['ו',[['and','וְ+דָוִד','vav'],['and then … (story past)','וַ+יֹּאמֶר','vav']]],
 ['י',[['“he will …”, “they will …”','יִ+שְׁמֹר','vpre']]],
 ['כ',[['like, as','כְּ+אִישׁ','bkl'],['as soon as (before an infinitive)','כִּ+שְׁמֹעַ','bkl']]],
 ['ל',[['to, for','לְ+דָוִד','bkl'],['to … (infinitive)','לִ+שְׁמֹר','bkl'],['to the','לַ+מֶּלֶךְ','art']]],
 ['מ',[['from, than','מִ+בַּיִת','min'],['participle: “one who …”','מְ+שַׁמֵּר','vpre']]],
 ['נ',[['“we will …”','נִ+שְׁמֹר','vpre'],['passive verb (נִפְעַל)','נִ+שְׁמַר','vpre']]],
 ['ש',[['that, which','שֶׁ+יָּקוּם','shep']]],
 ['ת',[['“you will …”, “she will …”','תִּ+שְׁמֹר','vpre']]]],
 end:[
 ['־ִי',[['my','סוּסִ|י','poss'],['to me, on me','לִ|י','pend'],['you (woman) will …','תִּ+שְׁמְר|ִי','vpre']]],
 ['־ךָ / ־ךְ',[['your','סוּסְ|ךָ','poss'],['you (object)','שְׁמָרְ|ךָ','obj']]],
 ['־וֹ',[['his, him','סוּס|וֹ','poss'],['him (object)','שְׁמָר|וֹ','obj']]],
 ['־ָהּ',[['her','סוּסָ|הּ','poss'],['her (object)','שְׁמָרָ|הּ','obj']]],
 ['־ָה',[['feminine noun or verb (“she”)','שָׁמְר|ָה','vend'],['towards …','אַרְצָ|ה','dir'],['let me …','אֶשְׁמְרָ|ה','dir']]],
 ['־נוּ',[['our, us','סוּסֵ|נוּ','poss'],['we did','שָׁמַר|ְנוּ','vend']]],
 ['־ם',[['their, them','סוּסָ|ם','poss'],['them (object)','שְׁמָרָ|ם','obj']]],
 ['־ִים',[['masculine plural','סוּסִ|ים','plur']]],
 ['־וֹת',[['feminine plural','סוּס|וֹת','plur']]],
 ['־ַיִם',[['a pair (dual)','יָדַ|יִם','plur']]],
 ['־ֵי',[['“… of” (plural construct)','דִּבְרֵי הַמֶּלֶךְ','cons']]],
 ['־ַת',[['“… of” (feminine construct)','תּוֹרַת מֹשֶׁה','cons']]],
 ['־תִּי',[['I did','שָׁמַר|ְתִּי','vend']]],
 ['־תָּ / ־תְּ',[['you did','שָׁמַר|ְתָּ','vend']]],
 ['־וּ',[['they did; several people (command)','שָׁמְר|וּ','vend']]],
 ['־ָיו',[['his (plural things)','סוּסָי|ו','poss']]]]};
IX.ba={front:[
 ['א',[['“I will …”','אֵי+מָא','vpre'],['passive (אִית…)','אִיתְ+עֲבֵיד','vpre']]],
 ['ב',[['in, on','בְּ+שַׁבְּתָא','pre']]],
 ['ד',[['that, who, which','דְּ+אָמַר','de'],['of','בְּרָא דְּמַלְכָּא','de']]],
 ['ה',[['this (in הָא, הַאי)','הַאי','dem']]],
 ['ו',[['and','וְ+אִי','pre']]],
 ['כ',[['like, as','כְּ+תַנָּאֵי','pre']]],
 ['ל',[['to, for','לְ+רַבִּי','pre'],['“let him …”','לֵי+מָא','vpre']]],
 ['מ',[['from','מִ+דְּאוֹרַיְיתָא','pre'],['participle','מִי+קְרֵי','vpre']]],
 ['נ',[['“he will …”, “let us …”','נֵי+מָא','vpre']]],
 ['ק',[['is …ing (קָא)','קָא אָמַר','ka']]],
 ['ת',[['“you will …”, “she will …”','תֵּי+מָא','vpre']]]],
 end:[
 ['־ָא',[['the / a (normal noun ending)','מַלְכּ|ָא','emph'],['“I …” after a participle','אָמֵינָ|א','vend']]],
 ['־ֵי',[['plural “… of”; plural noun','גַּבְר|ֵי','plur']]],
 ['־ָן / ־ַן',[['plural','רַבָּנ|ַן','plur'],['we, our, us','לַ|ן','pend']]],
 ['־ִין',[['plural','מִלִּ|ין','plur']]],
 ['־ִי',[['my; I said; they say','אֲמַר|ִי','vend'],['mine','דִּידִ|י','mine']]],
 ['־ָךְ',[['your','מִינָּ|ךְ','pend']]],
 ['־ֵיהּ',[['his, him; to him','לֵי|הּ','pend'],['him (object)','קַטְלֵי|הּ','obj']]],
 ['־ַהּ',[['her, it','לַ|הּ','pend']]],
 ['־הוּ',[['them, their','לְ|הוּ','pend']]],
 ['־תְּ',[['you did','אֲמַר|ְתְּ','vend']]],
 ['־ִינַן',[['we are …ing','אָמְר|ִינַן','vend']]],
 ['־וּ',[['they did; “will they”','נִקְטְל|וּ','vpre']]]]};
IX.mh={front:[
 ['א',[['“I will …”','אֶ+שְׁמֹר','vpre']]],
 ['ב',[['in, with','בְּ+שַׁבָּת','pre']]],
 ['ה',[['the','הַ+בַּיִת','pre'],['causative verb','הִ+זְכִּיר','vpre']]],
 ['ו',[['and','וְ+אִם','pre']]],
 ['י',[['“he will …”','יִ+שְׁמֹר','vpre']]],
 ['כ',[['like, according to','כְּ+דִין','pre'],['when (כְּשֶׁ)','כְּשֶׁ+נִּכְנַס','sheb']]],
 ['ל',[['to, for','לְ+אָדָם','pre'],['to … (infinitive)','לֶ+אֱכֹל','pre']]],
 ['מ',[['from','מִ+בַּיִת','pre'],['participle','מְ+קַבֵּל','vpre']]],
 ['נ',[['“we will …”; passive','נִ+שְׁמַר','vpre']]],
 ['ש',[['that, who, which','שֶׁ+אָמַר','she']]],
 ['ת',[['“you will …”, “she will …”','תִּ+שְׁמֹר','vpre']]]],
 end:[
 ['־ִין',[['masculine plural','קוֹר|ִין','vend']]],
 ['־וֹת',[['feminine plural','הֲלָכ|וֹת','plur']]],
 ['־ִים',[['masculine plural','נָשִׁ|ים','plur']]],
 ['־ִי',[['my, me','שֶׁלִּ|י','shel'],['to me','לִ|י','pend']]],
 ['־ךָ / ־ךְ',[['your','שֶׁלְּ|ךָ','shel']]],
 ['־וֹ',[['his, him','שֶׁלּ|וֹ','shel']]],
 ['־ָהּ',[['her','שֶׁלָּ|הּ','shel']]],
 ['־נוּ',[['our; we did','שֶׁלָּ|נוּ','shel'],['we did','שָׁמַר|ְנוּ','vend']]],
 ['־ם',[['their, them','שֶׁלָּהֶ|ם','shel']]],
 ['־תִּי',[['I did','שָׁמַר|ְתִּי','vend']]]]};
IX.mod={front:[
 ['א',[['“I will …”','אֶ+כְתֹּב','vpre']]],
 ['ב',[['in, at, by','בְּ+חֵיפָה','bkl'],['in the','בַּ+בַּיִת','art']]],
 ['ה',[['the','הַ+סֵּפֶר','art'],['causative verb','הִ+כְתִּיב','vpre']]],
 ['ו',[['and','וְ+אַבָּא','vav']]],
 ['י',[['“he will …”, “they will …”','יִ+כְתֹּב','vpre']]],
 ['כ',[['as, like','כְּ+מוֹרֶה','bkl'],['when (כְּשֶׁ)','כְּשֶׁ+הִגַּעְנוּ','she']]],
 ['ל',[['to, for','לְ+תֵל אָבִיב','bkl'],['to … (infinitive)','לִ+כְתֹּב','vpre']]],
 ['מ',[['from','מִ+ירוּשָׁלַיִם','bkl'],['present tense of some patterns','מְ+דַבֵּר','vpre']]],
 ['נ',[['“we will …”; passive','נִ+כְתַּב','vpre']]],
 ['ש',[['that, who, which','שֶׁ+קָּנִיתִי','she']]],
 ['ת',[['“you will …”, “she will …”','תִּ+כְתֹּב','vpre']]]],
 end:[
 ['־ִים',[['masculine plural','סְפָר|ִים','plur']]],
 ['־וֹת',[['feminine plural','מוֹר|וֹת','plur']]],
 ['־ָה',[['feminine; “she did”','כָּתְב|ָה','vend']]],
 ['־ֶת / ־ִית',[['feminine singular','סְטוּדֶנְטִ|ית','plur']]],
 ['־ַיִם',[['a pair (dual)','עֵינַ|יִם','plur']]],
 ['־ִי',[['my, me; command to a woman','שֶׁלִּ|י','shel'],['to me','לִ|י','pend']]],
 ['־ךָ / ־ךְ',[['your','שֶׁלְּ|ךָ','shel']]],
 ['־וֹ',[['his, him','שֶׁלּ|וֹ','shel']]],
 ['־ָהּ',[['her','שֶׁלָּ|הּ','shel']]],
 ['־נוּ',[['our, us; we did','כָּתַב|ְנוּ','vend']]],
 ['־ם / ־ן',[['their, them','שֶׁלָּהֶ|ם','shel']]],
 ['־תִּי',[['I did','כָּתַב|ְתִּי','vend']]],
 ['־וּ',[['they did; they will','כָּתְב|וּ','vend']]]]};
})();
