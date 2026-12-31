/* Game help bot: rule-based keyword FAQ (Arabic + English). No network, no API, no key. Answers only about the game. */
(function(){
/* French and German were falling into the Arabic branch because anything that is not
   "en" counted as Arabic, so the whole panel went Arabic on a French screen */
const AR=()=>{try{return (typeof LANG4!=='undefined')?LANG4==='ar':document.documentElement.getAttribute('lang')==='ar'}catch(e){return false}};
/* Catherine used to have two voices, Arabic and English, so on French and German she
   answered in English and some lines stayed Arabic. L4 adds the two missing voices. */
/* Catherine builds many answers by gluing numbers and names into English sentences.
   Turkish cannot be produced by translating the finished English word by word, so the
   finished sentence is matched here and rebuilt in Turkish. A line that does not match
   is left exactly as it was. */
function trPost(s){
  try{
    if(typeof LANG4==='undefined'||LANG4!=='tr'||typeof s!=='string')return s;
    return s
      .replace(/^Hi (\S+)! /,'Merhaba $1! ')
      .replace(/^Nice to meet you, (.+?) 🤝 I will remember your name\.$/,'Tanıştığımıza sevindim, $1 🤝 Adını hatırlayacağım.')
      .replace(/^Your name is (.+?) 🤝$/,'Adın $1 🤝')
      .replace(/^You have (\d+) coins 🪙 right now\.$/,'Şu anda $1 altının var 🪙.')
      .replace(/ Your daily bonus is waiting: (\d+) coins(?: \((\d+) day streak 🔥\))?, grab it on the home screen\./,' Günlük bonusun bekliyor: $1 altın$2, ana ekrandan al.')
      .replace(/ You already claimed today's bonus ✔/,' Bugünkü bonusu zaten aldın ✔')
      .replace(/^you are on level (\d+) of 50 in Guess the Character$/,"Karakteri Tahmin Et'te 50 seviyeden $1. seviyedesin")
      .replace(/^your win streak vs the computer in Guess the Character: (\d+) \(best: (\d+)\)$/,"Karakteri Tahmin Et'te bilgisayara karşı serin: $1 (en iyi: $2)")
      .replace(/^and in Oops: (\d+) \(best: (\d+)\)$/,'ve Oops\'ta: $1 (en iyi: $2)')
      .replace(/^your daily login streak is (\d+) day\(s\) 🔥$/,'günlük giriş serin $1 gün 🔥')
      .replace(/ and today's bonus is waiting: (\d+) coins, grab it on the home screen\./,' ve bugünün bonusu bekliyor: $1 altın, ana ekrandan al.')
      .replace(/ and you already claimed today's bonus ✔ come back tomorrow\./,' ve bugünün bonusunu zaten aldın ✔ yarın yine gel.')
      .replace(/^🎯 Today challenges: (\d+) of (\d+) done$/,'🎯 Bugünün görevleri: $2 görevden $1 tanesi tamam')
      .replace(/^closest: "(.+)"$/,'en yakını: "$1"')
      .replace(/^Grab your daily bonus first 🎁 \((\d+) 🪙\)$/,'Önce günlük bonusunu al 🎁 ($1 🪙)')
      .replace(/^Your challenge "(.+)" needs (\d+) more — (\d+) 🪙$/,'"$1" görevi için $2 tane daha lazım — $3 🪙')
      .replace(/^Start today's "(.+)" — (\d+) 🪙$/,'Bugünün "$1" görevine başla — $2 🪙')
      .replace(/^You have (\d+) 🪙 and can afford "(.+)" for (\d+) 🪙$/,'$1 🪙 var ve "$2" için $3 🪙 yetiyor')
      .replace(/^You have (\d+) 🪙\. Cheapest missing item is "(.+)" for (\d+) 🪙 — (\d+) short\.$/,'$1 🪙 var. En ucuz eksik "«$2»" $3 🪙 — $4 eksik.')
      .replace(/^You have (\d+) 🪙\. I would get:$/,'$1 🪙 var. Şunları alırdım:')
      .replace(/^My suggestions, (.+):$/,'Önerilerim, $1:')
      .replace(/^My suggestions:$/,'Önerilerim:')
      .replace(/^Opening (.+) 🎮$/,'$1 açılıyor 🎮')
      .replace(/^How (.+) works, step by step:$/,'$1 nasıl oynanır, adım adım:');
  }catch(e){return s}
}
const T4P=(a,e,f,d)=>trPost(T4(a,e,f,d));
const L4=(a,e,f,d)=>{try{return trPost(LANG4==='ar'?a:(LANG4==='tr'?(typeof TRX==='function'?TRX(e):e):(LANG4==='fr'?(f||e):(LANG4==='de'?(d||e):e))))}catch(x){return a}};
const LANGNOW=()=>{try{return LANG4||'en'}catch(e){return 'en'}};
const PICK4=o=>{try{const l=LANGNOW();return l==='ar'?o.ar:(l==='tr'?(o.tr||(window.TRE&&window.TRE[o.en])||o.en):(l==='fr'?(o.fr||o.en):(l==='de'?(o.de||o.en):o.en)))}catch(e){return o.ar||o.en}};
const norm=s=>String(s||'').toLowerCase().replace(/[\u064B-\u0652\u0640]/g,'').replace(/[أإآ]/g,'ا').replace(/ى/g,'ي').replace(/ة/g,'ه').replace(/\u0621/g,'').replace(/[^\p{L}\p{N} ]+/gu,' ').replace(/(.)\1+/g,'$1').replace(/\s+/g,' ').trim();
const SITE='https://impostersquad.pages.dev/';
const ITCH='https://abdelrahmanyoussef610.itch.io/imposter-squad';
const APK='https://drive.google.com/file/d/1PV1OVIPs8nwi_hUryWyrt6whBXkjAGoY/view';
const NMK='rexName';
function nmGet(){try{const m=String(localStorage.getItem(NMK)||'').trim();if(m)return m}catch(e){}
 try{if(typeof myName==='function'){const g=String(myName()||'').trim();if(g)return g}}catch(e){}
 return ''}
function nmSet(v){try{localStorage.setItem(NMK,v)}catch(e){}}
function escH(v){return String(v==null?'':v).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))}
/* the name Catherine greets you with is the one you gave her, shown exactly as typed.
   It used to fall back to the account or room name, which is where a device default
   like "Guest" - or whatever a keyboard or the microphone made of it - ended up inside
   the Arabic line. No name here means a plain address instead. */
function nmTyped(){
  try{
    var m=String(localStorage.getItem(NMK)||'').replace(/[\u0000-\u001F]/g,'').trim().slice(0,20);
    if(!m) return '';
    if(!/[\p{L}]/u.test(m)) return '';
    /* a name wrapped in digits ("8uesta8") is what a keyboard or the microphone makes of
       a word, not a name: treat it as no name and ask again instead of greeting it */
    if(/^[0-9]/.test(m) && /[0-9]$/.test(m) && /[A-Za-z]/.test(m)) return '';
    return m;
  }catch(e){ return '' }
}
function nmClean(v){return String(v||'').replace(/[<>]/g,'').replace(/[\u064B-\u0652\u0640]/g,'').trim().replace(/^[:"'\-]+/,'').replace(/[.:"'!?\u060C]+$/,'').slice(0,20)}
function nmAsk(ar){return L4('ناديني بإيه؟ اكتب اسمك وأنا هفتكره 👋','What should I call you? Type your name and I will remember it 👋','Comment je t’appelle ? Écris ton nom et je m’en souviendrai 👋','Wie soll ich dich nennen? Schreib deinen Namen, ich merke ihn mir 👋')}
function nmOk(n,ar){return L4('تشرفنا يا '+escH(n)+' 🤝 هفتكر اسمك وأستخدمه معاك.','Nice to meet you, '+escH(n)+' 🤝 I will remember your name.','Enchanté '+escH(n)+' 🤝 Je retiens ton nom et je l’utiliserai.','Freut mich, '+escH(n)+' 🤝 Ich merke mir deinen Namen.')}
function nmPlausible(q){const s=String(q||'').trim();if(!s||s.length>20)return false;if(/[?\u061F]/.test(s))return false;if(s.split(/\s+/).length>3)return false;return !/\d{3,}/.test(s)}
/* Catherine greets a first-time player and asks what to call them, so the next message was
   taken as the name. A real question was swallowed that way: "ازاي العب" is two words and no
   question mark, so it was stored as a name and answered with "nice to meet you". A message is
   only a name when it does not read like a question, a greeting or something she can answer. */
const NM_ASK=new RegExp('(^| )(ايه|إيه|ازاي|إزاي|كيف|ليه|ليش|فين|امتى|إمتى|متى|مين|هل|كام|عايز|عاوز|ممكن|وريني|قولي|ساعدني|ابعت|العب|عرفني|what|how|why|where|when|who|which|can|could|should|do|does|did|is|are|am|comment|pourquoi|quand|où|qui|quel|quelle|est|wie|warum|wann|wo|wer|was|kann)( |$)');
const NM_HELLO=/^(هلا|هالو|مرحبا|مرحبًا|اهلا|أهلا|السلام|عليكم|سلام|hi|hello|hey|yo|salut|bonjour|hallo|merhaba|selam)$/;
function nmIsName(q){
  if(!nmPlausible(q))return false;
  const t=norm(q);
  if(!t||t.length<2)return false;
  if(NM_HELLO.test(t))return false;
  if(/^(كاثرين|كاترين|catherine|ريكس|rex)$/.test(t))return false;
  if(NM_ASK.test(t))return false;
  try{if(KB.some(e=>(e.k||[]).some(k=>{const kk=norm(k);return kk&&(t===kk||t.includes(kk))})))return false}catch(e){}
  return true;
}
let NMWAIT=false;
const KB=[
{id:'voice',k:['صوت','صوتية','رسالة صوتية','فويس','voice','mic','مايك','ميكروفون','اسمعك','record','تسجيل','كلام','sesli','mikrofon','mik','ses kaydı','konuşarak','sesli mesaj','sesli yanıt'],
 ar:'اضغط زرار المايك 🎤 جنب زرار الإرسال في شات كاثرين، اتكلم وبعدها كلامك يظهر كرسالة وكاثرين ترد عليك بصوتها. الرسايل المكتوبة بيرد عليها كتابة بس.',
 en:'Tap the mic 🎤 next to send in Catherine chat, talk, and your words show up as a message with a spoken reply. Typed messages get a written reply only.',tr:'Catherine sohbetinde gönderme düğmesinin yanındaki mikrofona 🎤 dokun, konuş; sözlerin mesaj olarak görünür ve cevabı sesli gelir. Yazılı mesajlara yalnızca yazılı cevap gelir.',fr:'Touche le micro 🎤 à côté du bouton d’envoi dans le chat de Catherine, parle, et tes mots apparaissent comme message avec une réponse à voix haute. Les messages écrits ne reçoivent qu’une réponse écrite.',de:'Tippe im Catherine-Chat auf das Mikro 🎤 neben dem Senden-Knopf, sprich, und deine Worte erscheinen als Nachricht mit gesprochener Antwort. Getippte Nachrichten bekommen nur eine schriftliche Antwort.'},
{id:'rate',k:['تقييم','قيّم','قيم','نجوم','نجمه','نجمة','stars','rate','rating','review','رأيك','راي','değerlendirme','yıldız','yıldızlar','puan ver'],
 ar:'بعد ما تسجل دخول بيظهر كارت تقييم من ١ لـ ٥ نجوم. اختار النجوم وده بيساعدنا نطوّر اللعبة.',
 en:'After you sign in, a rating card asks for 1 to 5 stars. Pick the stars and it helps us improve the game.',tr:'Giriş yaptıktan sonra 1 ile 5 yıldız arası bir değerlendirme kartı çıkar. Yıldızları seç; oyunu geliştirmemize yardım ediyor.',fr:'Après la connexion, une carte de note te demande de 1 à 5 étoiles. Choisis les étoiles, ça nous aide à améliorer le jeu.',de:'Nach dem Anmelden fragt eine Karte nach 1 bis 5 Sternen. Wähle die Sterne, das hilft uns, das Spiel besser zu machen.'},
{id:'install',k:['تثبيت','انستال','install','تطبيق','ابليكيشن','ابلكيشن','app','شاشة رئيسية','home screen','تحميل','download','kur','yükle','ana ekran','uygulama','indir'],
 ar:'تقدر تثبت اللعبة على شاشتك الرئيسية من المتصفح: زرار التثبيت أو Add to Home Screen، وتفتح بعدها كتطبيق من غير متصفح.',
 en:'You can install the game on your home screen from the browser: the install button or Add to Home Screen. After that it opens like an app, without the browser bar.',tr:'Oyunu tarayıcıdan ana ekranına kurabilirsin: kur düğmesi ya da "Ana Ekrana Ekle". Sonrasında tarayıcı çubuğu olmadan, uygulama gibi açılır.',fr:'Tu peux installer le jeu sur ton écran d’accueil depuis le navigateur : le bouton d’installation ou « Ajouter à l’écran d’accueil ». Ensuite il s’ouvre comme une app, sans la barre du navigateur.',de:'Du kannst das Spiel aus dem Browser auf den Startbildschirm legen: der Installieren-Knopf oder „Zum Startbildschirm hinzufügen“. Danach öffnet es sich wie eine App, ohne Browserleiste.'},
{id:'how',k:['ازاي','كيف','how','how to play','طريقة اللعب','طريقه اللعب','بيتلعب ازاي','ابدا','start','اساسيات','rules','قواعد','شرح','help','مساعده','مساعدة','ايه اللعبه','ايه اللعبة','ايه ده','فيها ايه','ايه الالعاب','ايه الألعاب','الالعاب','games','nasıl oynanır','oynanış','oyunlar','kurallar','kural','başla','temel'],
 ar:'اللعبة فيها 5 ألعاب: الامبوستر (الأساسية)، القنبلة، خمّن الشخصية، Oops، والمليون. اضغط على أي لعبة من الرئيسية وابدأ، على نفس الموبايل أو أونلاين مع صحابك. اسألني عن قواعد أي لعبة، النقاط، الكوينز، الأصحاب، الأونلاين أو الإعدادات.',
 en:'There are 5 games: Imposter (the main one), Bomb, Guess the Character, Oops and Millionaire. Tap any game on the home screen, on the same phone or online with friends. Ask me about the rules of any game, scoring, coins, friends, online play or settings.',tr:'Beş oyun var: Hilekâr (ana oyun), Bomba, Bil bakalım kim, Oops! ve Milyoner. Ana ekrandan istediğin oyuna dokun; aynı telefonda ya da arkadaşlarınla çevrimiçi oyna. Bana herhangi bir oyunun kurallarını, puanlamayı, altınları, arkadaşları, çevrimiçi oyunu ya da ayarları sorabilirsin.',fr:'Il y a 5 jeux : Imposteur (le principal), Bombe, Devine le personnage, Oops et le Million. Touche un jeu sur l’accueil, sur le même téléphone ou en ligne avec tes amis. Demande-moi les règles d’un jeu, les points, les coins, les amis, le jeu en ligne ou les réglages.',de:'Es gibt 5 Spiele: Imposter (das Hauptspiel), Bombe, Wer ist es?, Oops und Millionär. Tippe auf der Startseite ein Spiel an, am selben Handy oder online mit Freunden. Frag mich nach den Regeln, Punkten, Coins, Freunden, Online-Spiel oder Einstellungen.'},
{id:'imp',k:['امبوستر','إمبوستر','جاسوس','imposter','spy','كلمه','كلمة','word','رئيسي','main game','فئات','فئه','فئة','categories','ميكس','mix','hilekâr','casus','kelime','ana oyun','kategori','kategoriler','karışık'],
 ar:'لعبة الامبوستر: بتختار فئة (ميكس، وظائف، حيوانات، أماكن، دول، أكل) وكل اللاعبين ياخدوا نفس الكلمة ما عدا الامبوستر اللي بيشوف «أنت برّه». بتسألوا بعض أسئلة بالدور من غير ما تقولوا الكلمة، وبعدين بتصوّتوا على اللي شاكين فيه. لو اتكشف الامبوستر بيحاول يخمّن الكلمة من قايمة، ولو عرفها بيكسب. محتاج 3 لاعبين على الأقل.',
 en:'Imposter: pick a category (Mix, Jobs, Animals, Places, Countries, Food). Everyone gets the same word except the imposter, who sees "You are out". You ask each other questions in turns without saying the word, then vote on who you suspect. If caught, the imposter tries to guess the word from a list and wins if right. Needs at least 3 players.',tr:'Hilekâr: bir kategori seç (Karışık, Meslekler, Hayvanlar, Yerler, Ülkeler, Yemek). Hilekâr dışında herkes aynı kelimeyi alır; hilekâr kartında «Dışarıdasınız» yazar. Sırayla birbirinize kelimeyi söylemeden sorular sorarsınız, sonra şüphelendiğiniz kişiye oy verirsiniz. Yakalanırsa hilekâr listeden kelimeyi tahmin etmeye çalışır, bilirse kazanır. En az 3 oyuncu gerekir.',fr:'Imposteur : choisis une catégorie (Mix, Métiers, Animaux, Lieux, Pays, Nourriture). Tout le monde reçoit le même mot sauf l’imposteur, qui voit « Tu es dehors ». Vous vous posez des questions à tour de rôle sans dire le mot, puis vous votez pour celui que vous soupçonnez. S’il est démasqué, l’imposteur essaie de deviner le mot dans une liste et gagne s’il tombe juste. Il faut au moins 3 joueurs.',de:'Imposter: wähle eine Kategorie (Mix, Berufe, Tiere, Orte, Länder, Essen). Alle bekommen dasselbe Wort außer dem Imposter, der sieht „Du bist raus“. Ihr stellt euch reihum Fragen, ohne das Wort zu sagen, und stimmt dann ab, wen ihr verdächtigt. Wird er enttarnt, versucht der Imposter, das Wort aus einer Liste zu raten, und gewinnt, wenn es stimmt. Mindestens 3 Spieler.'},
{id:'score',k:['نقاط','نقطه','سكور','score','points','point','يكسب','فوز','win','اكسب','يحسب','بتحسب','يتحسب','puan','puanlama','skor','kazan','kazanma'],
 ar:'النقاط في الامبوستر: لو الامبوستر نجا من التصويت أو خمّن الكلمة صح ياخد 2 نقطة. لو اتكشف وغلط في الكلمة كل باقي اللاعبين ياخدوا نقطة. كمان بتكسب 10 كوين مع كل دور تكسبه في أي لعبة.',
 en:'Imposter scoring: if the imposter survives the vote or guesses the word, he gets 2 points. If he is caught and guesses wrong, every other player gets 1 point. You also earn 10 coins for every round you win in any game.',tr:'Hilekâr puanlaması: hilekâr oylamadan sağ çıkarsa ya da kelimeyi bilirse 2 puan alır. Yakalanır ve yanlış tahmin ederse diğer her oyuncu 1 puan alır. Ayrıca hangi oyunda olursa olsun kazandığın her tur için 10 altın kazanırsın.',fr:'Points à l’Imposteur : si l’imposteur survit au vote ou devine le mot, il gagne 2 points. S’il est démasqué et se trompe, chaque autre joueur gagne 1 point. Tu gagnes aussi 10 coins pour chaque manche remportée dans n’importe quel jeu.',de:'Punkte bei Imposter: überlebt der Imposter die Abstimmung oder errät das Wort, bekommt er 2 Punkte. Wird er enttarnt und rät falsch, bekommt jeder andere 1 Punkt. Du bekommst außerdem 10 Coins für jede gewonnene Runde in jedem Spiel.'},
{id:'vote',k:['تصويت','صوت','vote','voting','تعادل','tie','شاكك','يصوت','oylama','oy ver','beraberlik','şüphe'],
 ar:'التصويت: كل لاعب بيمسك الموبايل بالدور ويختار مين شاكك فيه. لو حصل تعادل بيتعاد التصويت بين المتعادلين بس مرة واحدة.',
 en:'Voting: each player takes the phone in turn and picks who they suspect. On a tie, the vote is repeated once between the tied players only.',tr:'Oylama: her oyuncu sırayla telefonu alır ve şüphelendiği kişiyi seçer. Oylar eşit çıkarsa oylama yalnızca eşit olan oyuncular arasında bir kez tekrarlanır.',fr:'Le vote : chaque joueur prend le téléphone à son tour et choisit qui il soupçonne. En cas d’égalité, le vote est refait une fois entre les ex æquo seulement.',de:'Die Abstimmung: jeder nimmt das Handy der Reihe nach und wählt, wen er verdächtigt. Bei Gleichstand wird einmal nur unter den Gleichstehenden abgestimmt.'},
{id:'count',k:['عدد اللاعبين','كام لاعب','لاعبين','players','how many','minimum','اقل','حد ادني','كام واحد','kaç oyuncu','oyuncu sayısı','minimum','en az'],
 ar:'الامبوستر محتاج 3 لاعبين على الأقل. القنبلة لاعبين على الأقل. خمّن الشخصية لاعبين أو ضد الكمبيوتر. Oops من 2 لـ 4 لاعبين أو ضد الكمبيوتر. المليون من لاعب واحد. والأونلاين لحد 10 لاعبين في الغرفة.',
 en:'Imposter needs at least 3 players. Bomb needs at least 2. Guess the Character is 2 players or vs the computer. Oops is 2 to 4 players or vs the computer. Millionaire works from 1 player. Online rooms hold up to 10 players.',tr:'Hilekâr en az 3 oyuncu ister. Bomba en az 2. Bil bakalım kim 2 oyuncu ya da bilgisayara karşı. Oops! 2 ile 4 oyuncu ya da bilgisayara karşı. Milyoner 1 oyuncudan itibaren oynanır. Çevrimiçi odalar 10 oyuncuya kadar alır.',fr:'L’Imposteur demande au moins 3 joueurs. La Bombe au moins 2. Devine le personnage se joue à 2 ou contre l’ordinateur. Oops se joue de 2 à 4 joueurs ou contre l’ordinateur. Le Million marche dès 1 joueur. Les salons en ligne prennent jusqu’à 10 joueurs.',de:'Imposter braucht mindestens 3 Spieler. Bombe mindestens 2. Wer ist es? geht zu zweit oder gegen den Computer. Oops geht mit 2 bis 4 Spielern oder gegen den Computer. Millionär geht ab 1 Spieler. Online-Räume fassen bis zu 10 Spieler.'},
{id:'bot',k:['كمبيوتر','بوت','بوت في الوورلد','عالمي','computer','bot','bots','robot','world','real player','لاعب حقيقي','مش لاعب حقيقي','لوحدي','alone','solo','العب لوحدي','ضد الجهاز','مستوي','مستويات','level','levels','مراحل','زعيم','boss','صعوبه','صعوبة','difficulty','bilgisayar','bot','dünya','seviye','seviyeler','tek başına','yalnız'],
 ar:'اللاعب الكمبيوتر موجود في خمّن الشخصية وOops. في خمّن الشخصية فيه وضع مراحل فيه 50 مرحلة بتصعب، وكل 10 مراحل فيه زعيم أقوى بكتير، وكمان وضع كلاسيك (عادي، صعب، اكستريم). وفي Oops تقدر تلعب ضد 1 لـ 3 كمبيوتر بنفس المستويات. ولو مفيش حد متاح في «عالمي»، الجولة بتبدأ على طول ضد الكمبيوتر، فممكن خصمك في الجولة دي ميكونش لاعب حقيقي — وده مكتوب في سياسة الخصوصية.',
 en:'Computer player: in Guess the Character there is a 50-level mode that gets harder, with a much stronger boss every 10 levels, plus a classic mode (normal, hard, extreme). In Oops you can play against 1 to 3 computer opponents at the same levels. If nobody is available in World, the round starts right away against the computer, so your opponent in that round may not be a real person - the privacy policy says so.',tr:'Bilgisayar rakip: Bil bakalım kim\'de giderek zorlaşan 50 seviyelik bir mod var, her 10 seviyede çok daha güçlü bir patron; ayrıca klasik mod (normal, zor, ekstrem). Oops!\'ta aynı seviyelerde 1 ile 3 bilgisayar rakibe karşı oynayabilirsin. Dünya\'da kimse yoksa tur hemen bilgisayara karşı başlar; yani o turdaki rakibin gerçek bir kişi olmayabilir, gizlilik politikası bunu yazıyor.',fr:'L’ordinateur : dans Devine le personnage il y a un mode de 50 niveaux qui se corse, avec un boss bien plus fort tous les 10 niveaux, plus un mode classique (normal, difficile, extrême). Dans Oops tu peux jouer contre 1 à 3 ordinateurs aux mêmes niveaux. Si personne n’est disponible dans le Monde, la manche démarre tout de suite contre l’ordinateur : ton adversaire de cette manche n’est peut-être pas une vraie personne, la politique de confidentialité le dit.',de:'Der Computer: In Wer ist es? gibt es einen Modus mit 50 Leveln, der schwerer wird, mit einem viel stärkeren Boss alle 10 Level, dazu einen klassischen Modus (normal, schwer, extrem). In Oops kannst du gegen 1 bis 3 Computer auf denselben Leveln spielen. Ist in World niemand da, startet die Runde sofort gegen den Computer — dein Gegner in dieser Runde ist dann vielleicht keine echte Person, das steht auch in der Datenschutzerklärung.'},
{id:'bomb',k:['قنبله','قنبلة','bomb','فرقعه','تفرقع','فرقعة','انفجار','bomba','patlama','fitil'],
 ar:'القنبلة: بتختار أنواع الأسئلة (كرة القدم، أفلام، أكلات، أو عشوائي) وبعدين القنبلة بتتمرر بين اللاعبين. كل لاعب بيجاوب السؤال بسرعة ويضغط على القنبلة عشان يمررها للي بعده قبل ما تفرقع. اللي بتفرقع في إيده بيخسر الدور. لو السؤال صعب اضغط «صعبة، غيّر السؤال». محتاجة لاعبين على الأقل.',
 en:'Bomb: pick the question types (football, movies, food, or random), then the bomb is passed between players. Each player answers the question quickly and taps the bomb to pass it on before it explodes. Whoever holds it when it explodes loses the round. Stuck on a question? Tap "Too hard, change it". Needs at least 2 players.',tr:'Bomba: soru türlerini seç (futbol, filmler, yemek ya da rastgele), sonra bomba oyuncular arasında elden ele dolaşır. Her oyuncu soruyu hızlıca yanıtlar ve patlamadan önce bombaya dokunup yanındakine verir. Patladığında kim tutuyorsa turu kaybeder. Soruda takıldın mı "Çok zor, soruyu değiştir" düğmesine dokun. En az 2 oyuncu gerekir.',fr:'Bombe : choisis les types de questions (football, films, nourriture ou au hasard), puis la bombe passe entre les joueurs. Chacun répond vite et touche la bombe pour la passer avant qu’elle explose. Celui qui la tient quand elle explose perd la manche. Bloqué sur une question ? Touche « Trop dur, change-la ». Il faut au moins 2 joueurs.',de:'Bombe: wähle die Fragetypen (Fußball, Filme, Essen oder zufällig), dann wandert die Bombe zwischen den Spielern. Jeder antwortet schnell und tippt die Bombe an, um sie weiterzugeben, bevor sie explodiert. Wer sie beim Knall hält, verliert die Runde. Hängst du an einer Frage? Tippe auf „Zu schwer, ändern“. Mindestens 2 Spieler.'},
{id:'guess',k:['خمن الشخصيه','خمن الشخصية','شخصيه','شخصية','guess who','character','guess the character','تخمين','اسال','وجوه','شبكه','شبكة','نظاره','نظارة','شعر','bil bakalım','karakter','tahmin','yüzler'],
 ar:'خمّن الشخصية: كل لاعب بيختار شخصية سرية من الشبكة. بالدور بتسأل سؤال عن شكل شخصية الخصم (لون الشعر، نظارة، تسريحة...) والإجابة أيوه/لا، وبعدين بتشيل الشخصيات اللي مش مناسبة. لما تكون متأكد اضغط على الشخصية وأكّد التخمين. أول واحد يخمّن صح يكسب، والتخمين الغلط بيخسّرك. تلعب ضد صاحبك على نفس الجهاز، أونلاين، أو ضد الكمبيوتر بمراحل ومستويات.',
 en:'Guess the Character: each player secretly picks a character from the grid. In turns you ask a yes/no question about the opponent\'s character (hair color, glasses, hair style...), then flip down characters that no longer fit. When sure, tap a character and confirm your guess. The first correct guess wins; a wrong guess loses. Play against a friend on the same device, online, or against the computer in levels and classic modes.',tr:'Bil bakalım kim: her oyuncu ızgaradan gizlice bir karakter seçer. Sırayla rakibinin karakteri hakkında evet/hayır sorusu sorarsın (saç rengi, gözlük, saç modeli...), sonra artık uymayan yüzleri kapatırsın. Emin olunca bir karaktere dokunup tahminini onaylarsın. İlk doğru tahmin kazanır, yanlış tahmin kaybeder. Aynı cihazda bir arkadaşınla, çevrimiçi ya da bilgisayara karşı seviyelerde ve klasik modda oynayabilirsin.',fr:'Devine le personnage : chaque joueur choisit en secret un personnage de la grille. À tour de rôle vous posez une question oui/non sur le personnage de l’adversaire (couleur des cheveux, lunettes, coiffure…), puis vous baissez les personnages qui ne collent plus. Quand tu es sûr, touche un personnage et confirme ton choix. Le premier bon choix gagne ; un mauvais choix fait perdre. Joue contre un ami sur le même appareil, en ligne, ou contre l’ordinateur en niveaux et en classique.',de:'Wer ist es?: jeder wählt heimlich eine Figur aus dem Raster. Reihum stellt ihr eine Ja/Nein-Frage zur Figur des Gegners (Haarfarbe, Brille, Frisur …) und klappt dann die Figuren weg, die nicht mehr passen. Bist du sicher, tippe eine Figur an und bestätige. Der erste richtige Tipp gewinnt, ein falscher verliert. Spiel gegen einen Freund am selben Gerät, online oder gegen den Computer in Leveln und im Klassik-Modus.'},
{id:'mil',k:['مليون','المليون','millionaire','سؤال','اسئله','أسئلة','questions','جوايز','prize','لايف','جايزه','جايزة','فلوس المليون','milyoner','soru','sorular','ödül'],
 ar:'المليون: كل لاعب بيجاوب أسئلة بالدور على نفس الموبايل، وكل سؤال ليه وقت (بيبدأ حوالي 22 ثانية وبيقل كل ما تصعب). بتختار المواضيع (ثقافة عامة، كورة، أعلام الدول، أفلام وكرتون، جغرافيا)، والصعوبة (متدرج من عادي لاكستريم أو عادي/صعب/اكستريم ثابت)، وعدد الأسئلة لكل لاعب (5 أو 8 أو 10). الجايزة بتكبر مع كل سؤال لحد المليون، وأكتر لاعب جايزة في الآخر هو الكسبان. من لاعب واحد وفيه أونلاين كمان.',
 en:'Millionaire: each player answers questions in turn on the same phone, and every question is timed (about 22 seconds, less as it gets harder). You pick the topics (general knowledge, football, country flags, movies and cartoons, geography), the difficulty (ladder from normal to extreme, or fixed normal/hard/extreme), and questions per player (5, 8 or 10). The prize grows with each question up to a million, and the biggest total wins. Works from 1 player and has online play too.',tr:'Milyoner: her oyuncu sırayla aynı telefonda soruları yanıtlar ve her sorunun süresi vardır (yaklaşık 22 saniye, zorlaştıkça azalır). Konuları (genel bilgi, futbol, bayraklar, filmler ve çizgi filmler, coğrafya), zorluğu (normalden ekstreme merdiven ya da sabit normal/zor/ekstrem) ve oyuncu başına soru sayısını (5, 8 veya 10) seçersin. Ödül her soruda büyür ve bir milyona kadar çıkar; en yüksek toplam kazanır. 1 oyuncudan itibaren oynanır, çevrimiçi de var.',fr:'Le Million : chaque joueur répond à tour de rôle sur le même téléphone, et chaque question est chronométrée (environ 22 secondes, moins quand ça se corse). Tu choisis les thèmes (culture générale, football, drapeaux, films et dessins animés, géographie), la difficulté (échelle du normal à l’extrême, ou fixe normal/difficile/extrême) et le nombre de questions par joueur (5, 8 ou 10). La cagnotte monte à chaque question jusqu’au million, et le plus gros total gagne. Marche dès 1 joueur et aussi en ligne.',de:'Millionär: jeder antwortet der Reihe nach am selben Handy, und jede Frage hat einen Timer (etwa 22 Sekunden, weniger wenn es schwerer wird). Du wählst die Themen (Allgemeinwissen, Fußball, Flaggen, Filme und Zeichentrick, Geografie), die Schwierigkeit (Leiter von normal bis extrem oder fest normal/schwer/extrem) und die Fragen pro Spieler (5, 8 oder 10). Der Gewinn wächst mit jeder Frage bis zur Million, und die höchste Summe gewinnt. Geht ab 1 Spieler und auch online.'},
{id:'oops',k:['oops','اوبس','أوبس','كروت','كارت','cards','card','بيدق','بيادق','زحليقه','زحليقة','قلعه','قلعة','لوحه','لوحة','board','pawn'],
 ar:'Oops: لعبة كروت وبيادق. كل لاعب معاه 3 بيادق، وفي دورك بتسحب كارت وتحرّك بيدق: كروت +1 لـ +5 و+12 بتقدّم أو تخرج بيدق من البيت، -1 و-2 بترجع للخلف، SWAP بتبدّل مكانك مع بيدق خصم، وOOPS! بترجّع بيدق خصم للبيت. فيه زحاليق بتنزّلك لو وقفت على أولها. البيدق يلف لفة وبعدين يدخل ممر قلعته، ولازم توصل القلعة بالعدد المظبوط. أول واحد يوصّل بيادقه الثلاثة يكسب. من 2 لـ 4 لاعبين أو ضد الكمبيوتر بمستويات.',
 en:'Oops: a cards-and-pawns board game. Each player has 3 pawns; on your turn you draw a card and move: +1 to +5 and +12 move forward or bring a pawn out, -1 and -2 move back, SWAP trades places with an opponent\'s pawn, and OOPS! sends an opponent\'s pawn home. Slides drag you down if you land on their start. A pawn goes once around the board, enters its castle lane, and must reach the castle by exact count. First to bring all 3 pawns home wins. 2 to 4 players or vs the computer with levels.',tr:'Oops!: kart ve piyonlarla oynanan bir masa oyunu. Her oyuncunun 3 piyonu var; sıran geldiğinde kart çekip oynarsın: +1 ile +5 ve +12 ileri götürür ya da piyonu dışarı çıkarır, -1 ve -2 geri götürür, SWAP rakibin piyonuyla yer değiştirir, OOPS! rakibin piyonunu eve gönderir. Kaydırmaların başlangıç karesine basarsan kayarsın. Bir piyon tahtanın etrafında bir tur döner, kendi koridoruna girer ve kaleye tam sayıyla girmesi gerekir. Üç piyonu ilk eve getiren kazanır. 2 ile 4 oyuncu ya da seviyelerle bilgisayara karşı.',fr:'Oops : un jeu de cartes et de pions. Chaque joueur a 3 pions ; à ton tour tu tires une carte et tu bouges : +1 à +5 et +12 avancent ou sortent un pion, -1 et -2 reculent, SWAP échange avec un pion adverse, et OOPS ! renvoie un pion adverse à la maison. Les glissières te font descendre si tu tombes sur leur départ. Un pion fait un tour du plateau, entre dans l’allée de son château et doit atteindre le château au compte exact. Le premier à rentrer ses 3 pions gagne. De 2 à 4 joueurs ou contre l’ordinateur avec niveaux.',de:'Oops: ein Karten- und Figurenspiel. Jeder hat 3 Figuren; in deinem Zug ziehst du eine Karte und ziehst: +1 bis +5 und +12 ziehen vorwärts oder bringen eine Figur raus, -1 und -2 zurück, SWAP tauscht mit einer gegnerischen Figur, und OOPS! schickt eine gegnerische Figur nach Hause. Rutschen ziehen dich runter, wenn du auf ihrem Start landest. Eine Figur läuft einmal ums Brett, in ihre Schlossgasse, und muss das Schloss mit der genauen Zahl erreichen. Wer zuerst alle 3 Figuren zu Hause hat, gewinnt. 2 bis 4 Spieler oder gegen den Computer mit Leveln.'},
{id:'dev',k:['مين عمل','مين عامل','مين اللي عمل','مطور','مطوره','المطور','صاحب اللعبه','صاحب اللعبة','who made','who created','who built','developer','creator','made the game','made this','kim yaptı','geliştirici','yapımcı','sahibi'], ar:'Imposter Squad من تطوير عبدالرحمن يوسف — هو اللي عمل اللعبة وكل ألعابها. لو عندك اقتراح أو لقيت مشكلة، قوله وهو هيشوفها.', en:'Imposter Squad is made by Abdelrahman Youssef — he built the game and all of its modes. If you have a suggestion or found a bug, tell him and he will look at it.',tr:'Imposter Squad\'ı Abdelrahman Youssef yaptı; oyunu ve bütün modlarını o geliştirdi. Bir önerin varsa ya da bir hata bulduysan söyle, bakar.',fr:'Imposter Squad est fait par Abdelrahman Youssef — c’est lui qui a créé le jeu et tous ses modes. Si tu as une idée ou trouvé un bug, dis-le-lui, il regardera.',de:'Imposter Squad ist von Abdelrahman Youssef — er hat das Spiel und alle Modi gebaut. Wenn du eine Idee hast oder einen Fehler findest, sag es ihm, er schaut es sich an.'},
{id:'shop',k:['محل','متجر','شوب','shop','store','اشتري','شراء','buy','ثيم','ثيمات','theme','themes','لون اسمي','اسم ذهبي','gold name','اطار','إطار','frame','سكن','skin','skins','كوينز اصرف','spend coins','mağaza','dükkan','satın al','tema','çerçeve','isim rengi'],
 ar:'محل الكوينز 🛍️: اضغط على عداد الكوينز (🪙) فوق في الرئيسية وهيفتح المحل على طول. فيه ثيمات، ألوان للاسم (منها الاسم الذهبي)، إطارات للصورة، وظهور كروت Oops. اشتري الحاجة مرة واحدة وبتفضل معاك، واضغط عليها تاني عشان تفعّلها أو تشيلها. الأسعار من 120 لـ 300 كوين.',
 en:'Coin shop 🛍️: tap the coin counter (🪙) at the top of the home screen and the shop opens right there. It has themes, name colors (including the gold name), avatar frames and Oops card backs. Buy once and keep it forever; tap again to equip or unequip. Prices run from 120 to 300 coins.',tr:'Altın mağazası 🛍️: ana ekranın üstündeki altın sayacına (🪙) dokun, mağaza orada açılır. Temalar, isim renkleri (altın isim dahil), profil çerçeveleri ve Oops kart arkaları var. Bir kez al, sonsuza kadar sende kalsın; tekrar dokunup takıp çıkarabilirsin. Fiyatlar 120 ile 300 altın arasında.',fr:'Boutique de coins 🛍️ : touche le compteur de coins (🪙) en haut de l’accueil et la boutique s’ouvre là. Il y a des thèmes, des couleurs de nom (dont le nom doré), des cadres d’avatar et des dos de cartes Oops. Achète une fois et garde pour toujours ; touche encore pour équiper ou retirer. Les prix vont de 120 à 300 coins.',de:'Coin-Laden 🛍️: tippe oben auf der Startseite auf den Coin-Zähler (🪙), dann öffnet sich der Laden. Es gibt Themes, Namensfarben (auch der goldene Name), Avatar-Rahmen und Oops-Kartenrücken. Einmal kaufen und für immer behalten; nochmal tippen zum Anlegen oder Ablegen. Preise von 120 bis 300 Coins.'},
{id:'daily',k:['تحديات','تحدي','يومي','يوميه','يومية','daily','challenge','challenges','مهمه','مهمة','missions','كويز يومي','ريوارد','günlük','görev','görevler','her gün'],
 ar:'تحديات اليوم 🎯: في الرئيسية تحت المكافأة اليومية هتلاقي 3 تحديات بتتغير كل يوم وبتتصفّر نص الليل. أمثلة: العب 3 جولات إمبوستر، اكسب جولتين خمّن الشخصية، اكسب جولة أونلاين. أول ما تخلّص تحدي الكوينز بتتضاف لوحدها (من 10 لـ 40 كوين لكل تحدٍ).',
 en:'Daily challenges 🎯: on the home screen, under the daily bonus, there are 3 challenges that change every day and reset at local midnight. Examples: play 3 Imposter rounds, win 2 Guess the Character rounds, win an online round. When you finish one, the coins are added automatically (10 to 40 coins each).',tr:'Günlük görevler 🎯: ana ekranda günlük bonusun altında her gün değişen ve gece yarısı sıfırlanan 3 görev var. Örnekler: 3 Hilekâr turu oyna, 2 Bil bakalım kim turu kazan, çevrimiçi bir tur kazan. Birini bitirince altınlar otomatik eklenir (her biri 10 ile 40 altın).',fr:'Défis du jour 🎯 : sur l’accueil, sous le bonus quotidien, il y a 3 défis qui changent chaque jour et se remettent à zéro à minuit local. Exemples : jouer 3 manches d’Imposteur, gagner 2 manches de Devine le personnage, gagner une manche en ligne. Quand tu en finis un, les coins sont ajoutés tout seuls (10 à 40 coins chacun).',de:'Tägliche Aufgaben 🎯: auf der Startseite, unter dem Tagesbonus, gibt es 3 Aufgaben, die jeden Tag wechseln und um Mitternacht zurückgesetzt werden. Beispiele: 3 Imposter-Runden spielen, 2 Runden Wer ist es? gewinnen, eine Online-Runde gewinnen. Wenn du eine schaffst, kommen die Coins automatisch dazu (10 bis 40 Coins je Aufgabe).'},
{id:'friends',k:['صحاب','اصحاب','صديق','صاحبي','اضيف','اضافه','اضافة','friends','friend','add friend','buddy','mate','username','يوزر','اسم المستخدم','دعوه','عزومه','invite','مين اونلاين','who is online','متصل','offline','اوفلاين','arkadaş','arkadaş ekle','arkadaşlar','kullanıcı adı','davet'],
 ar:'الأصحاب 👥: اضغط زر 👥 في الرئيسية وابدأ كضيف أو سجّل بجوجل، واختار اسم مستخدم (حروف إنجليزي صغيرة وأرقام و _ من 3 لـ 16). اكتب اسم صاحبك واضغط «إضافة صديق». هتشوفه في القايمة بنقطة خضرا لو أونلاين (يعني فاتح اللعبة من أقل من دقيقة تقريباً) أو رمادي لو أوفلاين. لو أونلاين اضغط «العب معاه»: بتتفتح غرفة وبيوصله عزومة يضغط عليها وينضم.',
 en:'Friends 👥: tap the 👥 button on the home screen, start as a guest or sign in with Google, and choose a username (lowercase English letters, numbers and _, 3 to 16 characters). Type your friend\'s username and tap "Add friend". They show in the list with a green dot when online (meaning they had the game open in about the last minute) or grey when offline. If they are online tap "Play with them": a room opens and they get an invite they can tap to join.',tr:'Arkadaşlar 👥: ana ekrandaki 👥 düğmesine dokun, konuk olarak başla ya da Google ile giriş yap, bir kullanıcı adı seç (küçük İngilizce harfler, rakamlar ve _, 3 ile 16 karakter). Arkadaşının kullanıcı adını yazıp "Arkadaş ekle"ye dokun. Çevrimiçiyken (yani son bir dakika içinde oyunu açmışsa) listede yeşil noktayla, çevrimdışıyken gri görünür. Çevrimiçiyse "Onunla oyna"ya dokun: bir oda açılır ve ona katılabileceği bir davet gider.',fr:'Amis 👥 : touche le bouton 👥 sur l’accueil, commence en invité ou connecte-toi avec Google, et choisis un nom d’utilisateur (lettres anglaises, chiffres et _, 3 à 16 caractères). Écris le nom de ton ami et touche « Ajouter un ami ». Il apparaît dans la liste avec un point vert quand il est en ligne (il a eu le jeu ouvert dans la dernière minute environ) ou gris quand il est hors ligne. S’il est en ligne, touche « Jouer avec lui » : un salon s’ouvre et il reçoit une invitation à toucher pour entrer.',de:'Freunde 👥: tippe auf der Startseite auf 👥, starte als Gast oder melde dich mit Google an, und wähle einen Benutzernamen (englische Buchstaben, Zahlen und _, 3 bis 16 Zeichen). Gib den Namen deines Freundes ein und tippe auf „Freund hinzufügen“. Er erscheint in der Liste mit grünem Punkt, wenn er online ist (das Spiel in der letzten Minute offen hatte), sonst grau. Ist er online, tippe auf „Mit ihm spielen“: ein Raum öffnet sich und er bekommt eine Einladung.'},
{id:'online',k:['اونلاين','أونلاين','online','غرفه','غرفة','room','كود','code','رابط','link','عن بعد','multiplayer','هوست','host','انضم','join','سيرفر','çevrimiçi','oda','oda kodu','çok oyunculu','katıl'],
 ar:'اللعب أونلاين: اضغط «أونلاين» من أي لعبة، اكتب اسمك وأنشئ غرفة، وابعت كود الغرفة (5 حروف) أو رابطها لصحابك عشان ينضموا. الغرفة بتشيل لحد 10 لاعبين والهوست هو اللي بيبدأ الجولة. الأربع ألعاب متاحين أونلاين: الامبوستر، خمّن الشخصية، Oops والمليون. وتقدر كمان تعزم صاحبك مباشرة من زر 👥 الأصحاب.',
 en:'Playing online: tap "Online" from any game, enter your name and create a room, then send the 5-letter room code or its link to your friends so they can join. Rooms hold up to 10 players and the host starts the round. All four games work online: Imposter, Guess the Character, Oops and Millionaire. You can also invite a friend directly from the 👥 Friends button.',tr:'Çevrimiçi oynamak: herhangi bir oyundan "Çevrimiçi"ye dokun, adını yaz ve bir oda aç, sonra 5 harfli oda kodunu ya da bağlantısını arkadaşlarına gönder. Odalar 10 oyuncuya kadar alır ve turu ev sahibi başlatır. Dört oyun da çevrimiçi çalışır: Hilekâr, Bil bakalım kim, Oops! ve Milyoner. Arkadaşını 👥 Arkadaşlar düğmesinden de davet edebilirsin.',fr:'Jouer en ligne : touche « En ligne » depuis n’importe quel jeu, mets ton nom et crée un salon, puis envoie le code à 5 lettres ou son lien à tes amis pour qu’ils entrent. Les salons prennent jusqu’à 10 joueurs et c’est l’hôte qui lance la manche. Les quatre jeux marchent en ligne : Imposteur, Devine le personnage, Oops et le Million. Tu peux aussi inviter un ami depuis le bouton 👥 Amis.',de:'Online spielen: tippe in einem Spiel auf „Online“, gib deinen Namen ein und öffne einen Raum, dann schick den 5-stelligen Code oder den Link an deine Freunde. Räume fassen bis zu 10 Spieler, und der Host startet die Runde. Alle vier Spiele gehen online: Imposter, Wer ist es?, Oops und Millionär. Du kannst auch direkt über 👥 Freunde einladen.'},
{id:'coin',k:['كوينز','كوين','عمله','عملة','فلوس','coins','coin','money','مكافاه','مكافأة','يومي','daily','bonus','اعلان','إعلان','ad','ads','ادز','اكسب كوينز','earn','spend','يصرف','اصرف','اجمع','altın','altınım','kaç altın','harca','bonus'],
 ar:'الكوينز 🪙: عملة اللعبة. بتكسب 10 كوين مع كل دور تكسبه في أي لعبة، و10 كمان لما تكسب مرحلة في خمّن الشخصية. المكافأة اليومية 30 كوين كل يوم تدخل فيه. وكمان تقدر تاخد 40 كوين لما تشاهد إعلان للآخر. بتصرفها على: كارت زيادة في Oops (20 كوين، أوفلاين)، وسؤال زيادة في خمّن الشخصية (20 كوين، أوفلاين)، وتخطي مرحلة في خمّن الشخصية بإعلان أو بـ40 كوين، وتخطي أي مرحلة في المليون بـ40 كوين كمان. اضغط على عداد الكوينز فوق عشان تشوف كل التفاصيل.',
 en:'Coins 🪙: the in-game currency. You earn 10 coins for every round you win in any game, plus 10 when you win a level in Guess the Character. The daily bonus gives 30 coins every day you come back. You can also get 40 coins by watching an ad all the way through. Spend them on an extra card in Oops (20 coins, offline), an extra question in Guess the Character (20 coins, offline), skipping a Guess the Character level by watching an ad or for 40 coins, and skipping any Millionaire level for 40 coins too. Tap the coins counter at the top for all the details.',tr:'Altın 🪙: oyunun para birimi. Hangi oyunda olursa olsun kazandığın her tur için 10 altın, Bil bakalım kim\'de bir seviye kazandığında 10 altın daha alırsın. Günlük bonus her gün geri geldiğinde 30 altın verir. Bir reklamı sonuna kadar izleyerek 40 altın da kazanabilirsin. Altınları Oops!\'ta ekstra kart (20 altın, çevrimdışı), Bil bakalım kim\'de ekstra soru (20 altın, çevrimdışı), reklam izleyerek ya da 40 altınla Bil bakalım kim seviyesi atlamak ve yine 40 altınla Milyoner seviyesi atlamak için harcarsın. Ayrıntılar için üstteki altın sayacına dokun.',fr:'Coins 🪙 : la monnaie du jeu. Tu gagnes 10 coins pour chaque manche gagnée dans n’importe quel jeu, plus 10 quand tu gagnes un niveau de Devine le personnage. Le bonus quotidien donne 30 coins chaque jour où tu reviens. Tu peux aussi avoir 40 coins en regardant une pub jusqu’au bout. Dépense-les pour une carte en plus dans Oops (20 coins, hors ligne), une question en plus dans Devine le personnage (20 coins, hors ligne), pour passer un niveau de Devine le personnage en regardant une pub ou pour 40 coins, et pour passer un niveau du Million pour 40 coins aussi. Touche le compteur de coins en haut pour tous les détails.',de:'Coins 🪙: die Spielwährung. Du bekommst 10 Coins für jede gewonnene Runde in jedem Spiel, dazu 10, wenn du ein Level in Wer ist es? gewinnst. Der Tagesbonus gibt 30 Coins an jedem Tag, an dem du zurückkommst. 40 Coins gibt es auch, wenn du eine Werbung bis zum Ende schaust. Gib sie aus für eine Extra-Karte in Oops (20 Coins, offline), eine Extra-Frage in Wer ist es? (20 Coins, offline), um ein Level in Wer ist es? per Werbung oder für 40 Coins zu überspringen, und um ein Millionär-Level für 40 Coins zu überspringen. Tippe oben auf den Coin-Zähler für alle Details.'},
{id:'account',k:['حساب','اسجل','سجل','account','جوجل','google','تسجيل','دخول','sign in','login','log in','ضيف','guest','خروج','sign out','logout','احفظ','تتحفظ','sync','جهاز تاني','موبايل تاني','hesap','giriş','giriş yap','google','konuk','çıkış yap'],
 ar:'الحساب: تقدر تلعب كضيف من غير تسجيل، أو تسجّل دخول بجوجل من الزر اللي فوق في الرئيسية. التسجيل بيحفظ الكوينز بتاعتك على أي جهاز تفتح منه. عشان تسجّل خروج اضغط على صورة حسابك فوق وبعدين «تسجيل الخروج».',
 en:'Account: you can play as a guest with no sign-up, or sign in with Google from the button at the top of the home screen. Signing in keeps your coins saved on any device you open. To sign out, tap your account picture at the top, then "Sign out".',tr:'Hesap: kayıt olmadan konuk olarak oynayabilir ya da ana ekranın üstündeki düğmeden Google ile giriş yapabilirsin. Giriş yapınca altınların açtığın her cihazda seninle gelir. Çıkış yapmak için üstteki hesap resmine, sonra "Çıkış yap"a dokun.',fr:'Compte : tu peux jouer en invité sans inscription, ou te connecter avec Google depuis le bouton en haut de l’accueil. La connexion garde tes coins sur tous les appareils où tu ouvres le jeu. Pour te déconnecter, touche ta photo de compte en haut, puis « Se déconnecter ».',de:'Konto: du kannst als Gast ohne Anmeldung spielen oder dich oben auf der Startseite mit Google anmelden. Angemeldet bleiben deine Coins auf jedem Gerät erhalten. Zum Abmelden tippe oben auf dein Kontobild und dann auf „Abmelden“.'},
{id:'bell',k:['الجرس','جرس','اشعار','اشعارات','notification','notifications','bell','ايه الجديد','الجديد','updates','تحديث','تحديثات','what is new','zil','bildirim','bildirimler','yeni neler var'],
 ar:'الجرس 🔔: اللي فوق في الرئيسية. بيوريك إشعار لما صاحب يبقى أونلاين وانت فاتح اللعبة، وكمان «إيه الجديد» فيه آخر التحديثات اللي اتضافت للعبة. النقطة الحمرا على الجرس معناها فيه حاجة جديدة متشافتش.',
 en:'The bell 🔔 at the top of the home screen shows a notification when a friend comes online while you have the game open, plus "What is new" with the latest updates added to the game. A red dot on the bell means there is something you have not seen yet.',tr:'Ana ekranın üstündeki zil 🔔, oyun açıkken bir arkadaşın çevrimiçi olduğunda bildirim gösterir; ayrıca oyuna eklenen son yenilikleri "Yeni neler var" başlığında toplar. Zilde kırmızı nokta varsa henüz görmediğin bir şey var.',fr:'La cloche 🔔 en haut de l’accueil montre une notification quand un ami passe en ligne pendant que tu as le jeu ouvert, plus « Quoi de neuf » avec les derniers ajouts. Un point rouge sur la cloche veut dire que tu n’as pas encore vu quelque chose.',de:'Die Glocke 🔔 oben auf der Startseite zeigt eine Meldung, wenn ein Freund online kommt, während du das Spiel offen hast, dazu „Was ist neu“ mit den letzten Updates. Ein roter Punkt an der Glocke heißt, du hast noch etwas nicht gesehen.'},
{id:'settings',k:['صوت','اهتزاز','sound','vibration','اعدادات','إعدادات','settings','جوده','جودة','quality','حركه','حركة','فريمات','بطاريه','بطارية','ثيم','theme','دارك','dark','لايت','light','وضع','تيك توك','فيسبوك','tiktok','facebook','تابعنا','ayar','ayarlar','titreşim','kalite','karanlık','aydınlık','tiktok','facebook'],
 ar:'الإعدادات ⚙️: من الزر اللي فوق في الرئيسية تقدر تقفل الصوت والاهتزاز، وتظبط الجودة (عالية، متوسطة، منخفضة) والحركة (60 أو 30 فريم أو بدون) لو جهازك ضعيف أو عايز توفّر بطارية. وزر القمر 🌓 في الرئيسية بيقلّب بين الوضع الداكن والفاتح. وتحت في الإعدادات فيه روابط تيك توك وفيسبوك تحت «تابعنا».',
 en:'Settings ⚙️ from the button at the top of the home screen: turn sound and vibration off, and set quality (high, medium, low) and motion (60 or 30 fps, or off) to save battery or run smoother on weak devices. The moon button 🌓 on the home screen switches between dark and light mode. At the bottom of Settings there are TikTok and Facebook links under "Follow us".',tr:'Ayarlar ⚙️: ana ekranın üstündeki düğmeden açılır. Sesi ve titreşimi kapatabilir, kaliteyi (yüksek, orta, düşük) ve hareketi (60 ya da 30 fps, ya da kapalı) ayarlayarak pilden tasarruf edebilir ya da zayıf cihazlarda daha akıcı oynayabilirsin. Ana ekrandaki ay düğmesi 🌓 koyu ve açık tema arasında geçiş yapar. Ayarların altında "Bizi takip et" başlığı altında TikTok ve Facebook bağlantıları var.',fr:'Réglages ⚙️ depuis le bouton en haut de l’accueil : couper le son et les vibrations, et régler la qualité (haute, moyenne, basse) et le mouvement (60 ou 30 fps, ou rien) pour économiser la batterie ou aller plus fluide sur un appareil faible. Le bouton lune 🌓 sur l’accueil bascule entre le mode sombre et le mode clair. En bas des Réglages il y a les liens TikTok et Facebook sous « Suivez-nous ».',de:'Einstellungen ⚙️ über den Knopf oben auf der Startseite: Ton und Vibration aus, und Qualität (hoch, mittel, niedrig) und Bewegung (60 oder 30 fps oder aus) einstellen, um Akku zu sparen oder es auf schwachen Geräten flüssiger zu haben. Der Mond-Knopf 🌓 auf der Startseite wechselt zwischen dunkel und hell. Unten in den Einstellungen stehen TikTok- und Facebook-Links unter „Folge uns“.'},
{id:'lang',k:['لغه','لغة','language','انجليزي','english','عربي','arabic','ترجمه','ترجمة','dil','diller','türkçe','ingilizce','arapça','çeviri'],
 ar:'اللغة: زرار واحد فوق في الرئيسية (🌐 العربية أو 🌐 English). اضغطه واللعبة كلها بتتبدّل بين العربي والإنجليزي.',
 en:'Language: one button at the top of the home screen (🌐 العربية or 🌐 English). Tap it and the whole game switches between Arabic and English.',tr:'Dil: ana ekranın üstünde tek bir düğme (🌐 Türkçe ya da 🌐 English). Dokunduğunda oyunun tamamı diller arasında geçer; Arapça, İngilizce, Fransızca, Almanca ve Türkçe var.',fr:'Langue : un bouton en haut de l’accueil (🌐 العربية ou 🌐 English). Touche-le et tout le jeu change de langue : arabe, anglais, français et allemand.',de:'Sprache: ein Knopf oben auf der Startseite (🌐 العربية oder 🌐 English). Tippe ihn an und das ganze Spiel wechselt die Sprache: Arabisch, Englisch, Französisch und Deutsch.'},
{id:'release',k:['نزلت','نزل','اصدار','إصدار','تاريخ','امتى','امتي','متي','release','released','launch','launched','when','version','نسخه','نسخة','اتعملت','اتنشرت','قديمه','جديده','çıkış','yayın','sürüm','ne zaman'],
 ar:'اللعبة اتنشرت أول مرة يوم 23 نوفمبر 2026، وبتتحدّث باستمرار. آخر التحديثات بتتعرض في الجرس 🔔 تحت «إيه الجديد».',
 en:'The game was first released on November 23, 2026, and it is updated regularly. The latest updates show up in the bell 🔔 under "What is new".',tr:'Oyun ilk kez 23 Kasım 2026\'da yayınlandı ve düzenli olarak güncelleniyor. Son yenilikler zil 🔔 altındaki "Yeni neler var" bölümünde görünür.',fr:'Le jeu est sorti le 23 novembre 2026, et il est mis à jour régulièrement. Les dernières nouveautés apparaissent dans la cloche 🔔 sous « Quoi de neuf ».',de:'Das Spiel ist am 23. November 2026 erschienen und wird regelmäßig aktualisiert. Die neuesten Updates stehen in der Glocke 🔔 unter „Was ist neu“.'},
{id:'where',k:['فين','فين العب','فين ألعب','where','لينك','links','الموقع','موقع','website','site','github','جيت','ايتش','itch','اتش','العبها فين','ابلعب منين','رابط اللعبه','رابط اللعبة','nerede','nerede oynarım','site','bağlantı'],
 ar:'تقدر تلعب اللعبة من الموقع مباشرة: '+SITE+' أو على صفحة itch: '+ITCH+' اللعبة شغالة من المتصفح من غير تحميل.',
 en:'You can play the game directly on the website: ',tr:'Oyunu doğrudan sitede oynayabilirsin: ',fr:'Tu peux jouer au jeu directement sur le site : ',de:'Du kannst das Spiel direkt auf der Website spielen: '+SITE+' or on the itch page: '+ITCH+' It runs in the browser with no download.'},
{id:'apk',k:['apk','ابك','ايه بي كيه','تطبيق','app','تحميل','download','اندرويد','android','متجر','play store','بلاي ستور','جوجل بلاي','نزل اللعبه','نزل اللعبة','احمل','حمّل','هات اللعبه','ملف'],
 ar:'فيه نسخة أندرويد (APK) تقدر تحمّلها من هنا: '+APK+' بعد ما تحمّل الملف افتحه، ولو الموبايل طلب إذن التثبيت من مصادر غير معروفة فعّله مرة واحدة. ولو عايز تلعب من غير تحميل، اللعبة شغالة من المتصفح على طول.',
 en:'There is an Android version (APK) you can download here: ',tr:'İndirebileceğin bir Android sürümü (APK) var: ',fr:'Il y a une version Android (APK) à télécharger ici : ',de:'Es gibt eine Android-Version (APK), die du hier laden kannst: '+APK+' After downloading, open the file, and if your phone asks for permission to install from unknown sources, allow it once. Or play right away in the browser with no download.'},
{id:'dev',k:['مين عمل','مين صنع','مين اللي عمل','مين صاحب','المطور','مطور','صانع','عمل اللعبه','عمل اللعبة','developer','creator','who made','who created','who built','made by','author','owner','صاحب اللعبه','صاحب اللعبة','تواصل','contact','عبدالرحمن','abdelrahman'],
 ar:'اللعبة من تطوير عبدالرحمن يوسف (Abdelrahman Youssef). للمتابعة، فيه روابط تيك توك وفيسبوك في الإعدادات ⚙️ تحت «تابعنا».',
 en:'The game was made by Abdelrahman Youssef. To follow the game, there are TikTok and Facebook links in Settings ⚙️ under "Follow us".',fr:'Le jeu est fait par Abdelrahman Youssef. Pour suivre le jeu, il y a des liens TikTok et Facebook dans les Réglages ⚙️ sous « Suivez-nous ».',de:'Das Spiel ist von Abdelrahman Youssef. Um am Spiel dranzubleiben, gibt es TikTok- und Facebook-Links in den Einstellungen ⚙️ unter „Folge uns“.'},
];
const TOP={ar:'الامبوستر · النقاط · التصويت · القنبلة · خمّن الشخصية · المليون · Oops · الكوينز · الأصحاب · أونلاين · اللاعب الكمبيوتر · الإعدادات · فين ألعب · تحميل APK · مين عمل اللعبة · معاك كام كوين · واقف في أنهي مرحلة',en:'Imposter · scoring · voting · Bomb · Guess the Character · Millionaire · Oops · coins · friends · online · computer player · settings · where to play · APK download · who made the game · your coins · your level',tr:'Hilekâr · puanlama · oylama · Bomba · Bil bakalım kim · Milyoner · Oops! · altın · arkadaşlar · çevrimiçi · bilgisayar rakip · ayarlar · nerede oynarım · APK indir · oyunu kim yaptı · kaç altınım var · hangi seviyedeyim'};
function lev(a,b){if(Math.abs(a.length-b.length)>1)return 2;const m=a.length,n=b.length;const d=[];for(let i=0;i<=m;i++){d[i]=[i]}for(let j=0;j<=n;j++){d[0][j]=j}for(let i=1;i<=m;i++)for(let j=1;j<=n;j++){d[i][j]=Math.min(d[i-1][j]+1,d[i][j-1]+1,d[i-1][j-1]+(a[i-1]===b[j-1]?0:1))}return d[m][n]}
function score(q,e){let s=0;const nq=' '+norm(q)+' ';const toks=nq.trim().split(' ').filter(x=>x);e.k.forEach(k=>{const nk=norm(k);if(!nk)return;const hit=nk.length<=3&&/^[a-z0-9 ]+$/.test(nk)?nq.indexOf(' '+nk+' ')>=0:nq.indexOf(nk)>=0;if(hit){s+=nk.length>6?3:(nk.length>3?2:1);return}if(nk.length>=4&&nk.indexOf(' ')<0&&toks.some(w=>w.length>=3&&lev(w,nk)<=1))s+=1});return s}
function has(q,ws){q=q.toLowerCase();return ws.some(w=>q.includes(w))}
function personal(q){
 const ar=AR();
 if(has(q,['ايه الجديد','إيه الجديد','الجديد','اخر تحديث','آخر تحديث','اخر التحديثات','whats new',"what's new",'what is new','latest updates','last updates'])){
  return (async()=>{
   let cl=null;
   try{if(typeof NW!=='undefined'&&NW&&NW.cl)cl=NW.cl}catch(e){}
   if(!cl){try{const r=await fetch('changelog.json',{cache:'no-cache'});if(r.ok)cl=await r.json()}catch(e){}}
   const it=(cl&&cl.items)||[];
   if(!it.length)return L4('لسه مفيش تحديثات مسجلة. بص على الجرس 🔔 من وقت للتاني عشان تعرف كل جديد.','No updates recorded yet. Check the bell 🔔 now and then to see what is new.','Aucune mise à jour notée pour l’instant. Regarde la cloche 🔔 de temps en temps pour voir du nouveau.','Noch keine Updates erfasst. Schau ab und zu auf die Glocke 🔔, um Neues zu sehen.');
   const n=Math.min(3,it.length);
   const lines=it.slice(0,n).map(i=>L4((i.ar||i.en),(i.en||i.ar),(i.fr||i.en||i.ar),(i.de||i.en||i.ar))).join(' • ');
   return L4('آخر التحديثات في اللعبة: ','Latest updates in the game: ','Dernières mises à jour du jeu : ','Letzte Updates im Spiel: ')+lines+L4(' — افتح الجرس 🔔 فوق عشان تشوف كل التحديثات.',' - open the bell 🔔 at the top to see all of them.',' — ouvre la cloche 🔔 en haut pour les voir toutes.',' — öffne oben die Glocke 🔔, um alle zu sehen.');
  })();
 }
 if(has(q,['اصحابي','أصحابي','صحابي','my friends','مين اونلاين','مين متصل','who is online',"who's online",'عندي كام صاحب'])){
  return (async()=>{
   const u=(typeof fbUser==='function')?fbUser():null;
   if(!u)return L4('الأصحاب بيتحفظوا في حسابك مش على الموبايل. سجّل دخول من زر 👥 في الرئيسية وبعدين اسألني تاني وهقولك مين أصحابك ومين أونلاين.','Friends are saved in your account, not on the device. Sign in from the 👥 button on the home screen, then ask me again and I will tell you who your friends are and who is online.','Les amis sont enregistrés dans ton compte, pas sur le téléphone. Connecte-toi avec le bouton 👥 de l’accueil, puis redemande-moi et je te dirai qui sont tes amis et qui est en ligne.','Freunde liegen in deinem Konto, nicht auf dem Handy. Melde dich über 👥 auf der Startseite an, frag mich dann nochmal, und ich sage dir, wer deine Freunde sind und wer online ist.');
   try{
    await fbReady();
    const s=await FBDB.collection('friends').doc(u.uid).collection('list').get();
    if(s.empty)return L4('لسه مفيش عندك أصحاب. من شاشة الأصحاب اكتب اسم صاحبك واضغط «إضافة صديق».','You have no friends yet. On the friends screen, type your friend\'s username and tap "Add friend".','Tu n’as pas encore d’amis. Sur l’écran des amis, écris le nom de ton ami et touche « Ajouter un ami ».','Du hast noch keine Freunde. Tippe im Freunde-Bildschirm den Namen deines Freundes ein und tippe auf „Freund hinzufügen“.');
    const items=await Promise.all(s.docs.map(async d=>{
     let on=false,name=(d.data()&&d.data().name)||d.id;
     try{const p=await FBDB.collection('presence').doc(d.id).get();if(p.exists){on=Date.now()-(p.data().last||0)<75000;name=p.data().name||name}}catch(e){}
     return {name,on};
    }));
    items.sort((a,b)=>(b.on-a.on)||String(a.name).localeCompare(String(b.name)));
    const list=items.map(f=>(f.on?'🟢 ':'⚪ ')+f.name).join('، ');
    return L4(`عندك ${items.length} ${items.length===1?'صاحب':'أصحاب'}: ${list}. 🟢 يعني أونلاين دلوقتي.`,
      `You have ${items.length} friend${items.length>1?'s':''}: ${list}. 🟢 means online right now.`,
      `Tu as ${items.length} ami${items.length>1?'s':''} : ${list}. 🟢 veut dire en ligne maintenant.`,
      `Du hast ${items.length} Freund${items.length>1?'e':''}: ${list}. 🟢 heißt gerade online.`);
   }catch(e){
    return L4('مش قادر أجيب قائمة الأصحاب دلوقتي (محتاجة نت). جرّب تاني بعد شوية.','I cannot load your friends right now (it needs internet). Try again in a bit.','Je ne peux pas charger tes amis là (il faut internet). Réessaie dans un moment.','Ich kann deine Freunde gerade nicht laden (braucht Internet). Versuch es gleich nochmal.');
   }
  })();
 }
 if(has(q,['واقف في','وصلت لحد','مرحلتي','المستوى بتاعي','مستواي','جاي فين','أنهي مرحلة','انهي مرحلة','رحلتي','my level','what level am i','تقدمي','my progress'])){
  const l=(typeof GWP!=='undefined')?GWP:1;
  const gw=l>=51?L4('خلّصت كل مراحل خمّن الشخصية الـ 50 🏆','you finished all 50 Guess the Character levels 🏆','tu as fini les 50 niveaux de Devine le personnage 🏆','du hast alle 50 Level von Wer ist es? geschafft 🏆'):L4(`انت واقف عند مرحلة ${l} من 50 في خمّن الشخصية`,`you are on level ${l} of 50 in Guess the Character`,`tu es au niveau ${l} sur 50 de Devine le personnage`,`du bist bei Level ${l} von 50 in Wer ist es?`);
  let t=`${gw}.`;
  try{
   if(typeof STK!=='undefined'){
    const parts=[];
    if(STK.gw&&(STK.gw.c||STK.gw.b))parts.push(L4(`سلسلة انتصاراتك ضد الكمبيوتر في خمّن الشخصية: ${STK.gw.c} (الأفضل: ${STK.gw.b})`,`your win streak vs the computer in Guess the Character: ${STK.gw.c} (best: ${STK.gw.b})`,`ta série de victoires contre l’ordinateur à Devine le personnage : ${STK.gw.c} (record : ${STK.gw.b})`,`deine Siegesserie gegen den Computer in Wer ist es?: ${STK.gw.c} (Bestwert: ${STK.gw.b})`));
    if(STK.oops&&(STK.oops.c||STK.oops.b))parts.push(L4(`وفي Oops: ${STK.oops.c} (الأفضل: ${STK.oops.b})`,`and in Oops: ${STK.oops.c} (best: ${STK.oops.b})`,`et à Oops : ${STK.oops.c} (record : ${STK.oops.b})`,`und in Oops: ${STK.oops.c} (Bestwert: ${STK.oops.b})`));
    if(parts.length)t+=' '+parts.join(' ')+'.';
   }
  }catch(e){}
  t+=L4(' البيانات دي محفوظة على جهازك بس.',' This is saved on your device only.',' Ces données sont gardées sur ton appareil seulement.',' Das wird nur auf deinem Gerät gespeichert.');
  return t;
 }
 if(has(q,['الستريك','ستريك','سلسلة الايام','سلسلة الأيام','سلسلتي','my streak','daily streak'])){
  try{
   const g=dailyGet();const s=dailyNextStreak();const due=g.d!==dstr(0);
   let t=L4((due?`سلسلة دخولك اليومي: ${g.s||s} يوم 🔥 ومكافأة النهاردة مستنيةك: ${dailyAmt()} كوين — خدها من الرئيسية.`:`سلسلة دخولك اليومي: ${g.s} يوم 🔥 وخدت مكافأة النهاردة ✔ ارجع بكرة لسلسلة ${g.s+1}.`),
     `your daily login streak is ${g.s||s} day(s) 🔥`,
     (due?`ta série de connexions est de ${g.s||s} jour(s) 🔥 et le bonus du jour t’attend : ${dailyAmt()} coins, prends-le sur l’accueil.`:`ta série de connexions est de ${g.s} jour(s) 🔥 et tu as déjà pris le bonus du jour ✔ reviens demain pour ${g.s+1}.`),
     (due?`deine Login-Serie ist ${g.s||s} Tag(e) 🔥 und der Bonus von heute wartet: ${dailyAmt()} Coins, hol ihn dir auf der Startseite.`:`deine Login-Serie ist ${g.s} Tag(e) 🔥 und du hast den Bonus heute schon geholt ✔ komm morgen für ${g.s+1}.`));
   if(LANGNOW()==='en')t+=due?` and today\'s bonus is waiting: ${dailyAmt()} coins, grab it on the home screen.`:` and you already claimed today\'s bonus ✔ come back tomorrow.`;
   return t;
  }catch(e){}
 }
 if(has(q,['معايا كام','معايا كوينز','عندي كام كوين','عندي كوينز','رصيدي','فلوسي','كوينزي','كوينز بتاعتي','my coins','my balance','how many coins'])){
  let t=L4(`معاك دلوقتي ${COINS} كوين 🪙`,`You have ${COINS} coins 🪙 right now.`,`Tu as ${COINS} coins 🪙 là maintenant.`,`Du hast gerade ${COINS} Coins 🪙.`);
  try{
   const g=dailyGet();const due=g.d!==dstr(0);const s=dailyNextStreak();
   t+=L4((due?` ومكافأتك اليومية مستنيةك: ${dailyAmt()} كوين${s>1?` (سلسلة ${s} يوم 🔥)`:''} — خدها من الرئيسية.`:` وخدت مكافأة النهاردة ✔`),
     (due?` Your daily bonus is waiting: ${dailyAmt()} coins${s>1?` (${s} day streak 🔥)`:''}, grab it on the home screen.`:` You already claimed today's bonus ✔`),
     (due?` Ton bonus du jour t’attend : ${dailyAmt()} coins${s>1?` (série de ${s} jours 🔥)`:''}, prends-le sur l’accueil.`:` Tu as déjà pris le bonus du jour ✔`),
     (due?` Dein Tagesbonus wartet: ${dailyAmt()} Coins${s>1?` (${s} Tage Serie 🔥)`:''}, hol ihn dir auf der Startseite.`:` Du hast den Bonus heute schon geholt ✔`));
  }catch(e){}
  t+=L4(' الرصيد محفوظ على جهازك، ولو مسجّل بجوجل بيتزامن على أجهزتك.',' The balance is saved on your device, and syncs across your devices if you sign in with Google.',' Le solde est gardé sur ton appareil, et se synchronise sur tes appareils si tu te connectes avec Google.',' Das Guthaben liegt auf deinem Gerät und wird über deine Geräte synchronisiert, wenn du dich mit Google anmeldest.');
  return t;
 }
 return null;
}
function tail(t,ar){
 if(!t||typeof t!=='string')return t;
 if(t.length<150)return t;
 const pool=(function(){
  const l=LANGNOW();
  if(l==='ar')return [' اتفضل! 😊',' تحب تسأل عن حاجة تانية؟ 🙂',' 🎮'];
  if(l==='fr')return [' Voilà ! 😊',' Autre chose que tu veux savoir ? 🙂',' 🎮'];
  if(l==='de')return [' Bitte schön! 😊',' Noch etwas, das du wissen willst? 🙂',' 🎮'];
  if(l==='tr')return [' İşte! 😊',' Başka merak ettiğin bir şey var mı? 🙂',' 🎮'];
  return [' There you go! 😊',' Anything else you want to know? 🙂',' 🎮'];
 })();
 return t+pool[Math.floor(Math.random()*pool.length)];
}

const WT={
 imp:[
  ['اختار فئة من الرئيسية (ميكس، وظائف، حيوانات، أماكن، دول، أكل).','Pick a category from the home screen (Mix, Jobs, Animals, Places, Countries, Food).','Choisis une catégorie sur l’accueil (Mix, Métiers, Animaux, Lieux, Pays, Nourriture).','Wähle auf der Startseite eine Kategorie (Mix, Berufe, Tiere, Orte, Länder, Essen).'],
  ['ضيف اللاعبين — 3 على الأقل — وكل واحد ياخد الموبايل يشوف كلمته.','Add the players (at least 3); each one takes the phone to see their word.','Ajoute les joueurs (3 au moins) ; chacun prend le téléphone pour voir son mot.','Füge die Spieler hinzu (mindestens 3); jeder nimmt das Handy, um sein Wort zu sehen.'],
  ['الامبوستر بيشوف «أنت برّه» والباقي بيشوفوا نفس الكلمة.','The imposter sees "You are out"; everyone else sees the same word.','L’imposteur voit « Tu es dehors » ; les autres voient le même mot.','Der Imposter sieht „Du bist raus“; alle anderen sehen dasselbe Wort.'],
  ['بالدور كل لاعب يسأل سؤال عن الكلمة من غير ما يقولها.','In turns, each player asks a question about the word without saying it.','À tour de rôle, chacun pose une question sur le mot sans le dire.','Reihum stellt jeder eine Frage zum Wort, ohne es zu sagen.'],
  ['بعد كده صوتوا: مين شاكك فيه؟ لو تعادل يتعاد التصويت بين المتعادلين.','Then vote: who do you suspect? A tie is re-voted between the tied players only.','Puis votez : qui soupçonnes-tu ? En cas d’égalité, on revote entre les ex æquo seulement.','Dann abstimmen: wen verdächtigst du? Bei Gleichstand wird nur unter den Gleichstehenden neu abgestimmt.'],
  ['لو الامبوستر اتكشف بيحاول يخمّن الكلمة — لو عرفها كسب، لو غلط الباقي بياخدوا نقطة.','If caught, the imposter tries to guess the word: right wins, wrong gives the others a point.','S’il est démasqué, l’imposteur essaie de deviner le mot : juste il gagne, faux les autres marquent un point.','Wird er enttarnt, versucht der Imposter das Wort zu raten: richtig gewinnt er, falsch bekommen die anderen einen Punkt.']
 ],
 bomb:[
  ['اختار أنواع الأسئلة (كرة، أفلام، أكلات، أو عشوائي).','Pick the question types (football, movies, food, or random).','Choisis les types de questions (football, films, nourriture ou au hasard).','Wähle die Fragetypen (Fußball, Filme, Essen oder zufällig).'],
  ['القنبلة بتبدأ والوقت شغال.','The bomb starts and the timer runs.','La bombe démarre et le chrono tourne.','Die Bombe startet und der Timer läuft.'],
  ['اللي معاه الموبايل بيجاوب السؤال بسرعة ويضغط على القنبلة يمررها.','Whoever holds the phone answers fast and taps the bomb to pass it.','Celui qui a le téléphone répond vite et touche la bombe pour la passer.','Wer das Handy hat, antwortet schnell und tippt die Bombe an, um sie weiterzugeben.'],
  ['اللي القنبلة تفرقع في إيده يخسر الجولة.','Whoever is holding it when it explodes loses the round.','Celui qui la tient quand elle explose perd la manche.','Wer sie beim Knall hält, verliert die Runde.']
 ],
 gw:[
  ['كل لاعب بيختار شخصية سرية من الشبكة من غير ما التاني يشوف.','Each player secretly picks a character from the grid without the other seeing.','Chaque joueur choisit en secret un personnage de la grille sans que l’autre voie.','Jeder wählt heimlich eine Figur aus dem Raster, ohne dass der andere es sieht.'],
  ['بالدور اسأل سؤال أيوه/لا عن شكل شخصية الخصم (شعر، نظارة، تسريحة).','In turns ask a yes/no question about the opponent character (hair, glasses, hair style).','À tour de rôle, pose une question oui/non sur le personnage adverse (cheveux, lunettes, coiffure).','Stellt reihum eine Ja/Nein-Frage zur gegnerischen Figur (Haare, Brille, Frisur).'],
  ['اشطب الشخصيات اللي مستبعدة من الشبكة.','Flip down the characters that no longer fit.','Baisse les personnages qui ne collent plus.','Klappe die Figuren weg, die nicht mehr passen.'],
  ['لما تتأكد اضغط على الشخصية واختار تأكيد التخمين.','When sure, tap the character and confirm the guess.','Quand tu es sûr, touche le personnage et confirme ton choix.','Bist du sicher, tippe die Figur an und bestätige den Tipp.'],
  ['اللي يخمّن شخصية التاني صح الأول يكسب.','Whoever guesses the other character right first wins.','Le premier qui trouve le personnage de l’autre gagne.','Wer die Figur des anderen zuerst richtig errät, gewinnt.']
 ],
 oops:[
  ['كل لاعب عنده 3 بيادق في البيت.','Each player has 3 pawns at home.','Chaque joueur a 3 pions à la maison.','Jeder hat 3 Figuren zu Hause.'],
  ['في دورك اسحب كارت: +1 لـ +5 و+12 بتحرّك أو تطلّع بيدق، -1 و-2 بترجع، SWAP بتبدّل، وOOPS! بترجّع بيدق الخصم.','On your turn draw a card: +1 to +5 and +12 move or bring a pawn out, -1 and -2 move back, SWAP trades, and OOPS! sends an opponent pawn home.','À ton tour tire une carte : +1 à +5 et +12 avancent ou sortent un pion, -1 et -2 reculent, SWAP échange, et OOPS ! renvoie un pion adverse à la maison.','Zieh in deinem Zug eine Karte: +1 bis +5 und +12 ziehen vor oder bringen eine Figur raus, -1 und -2 zurück, SWAP tauscht, und OOPS! schickt eine gegnerische Figur nach Hause.'],
  ['اضغط على البيدق اللي عايز تحرّكه، ولو الكارت هجومي اضغط على بيدق الخصم.','Tap the pawn you want to move; for attack cards tap the opponent pawn.','Touche le pion que tu veux bouger ; pour les cartes d’attaque touche le pion adverse.','Tippe die Figur an, die du ziehen willst; bei Angriffskarten die gegnerische Figur.'],
  ['أول واحد يوصل كل بيادقه للقلعة يكسب.','First to get all pawns to the castle wins.','Le premier à amener tous ses pions au château gagne.','Wer zuerst alle Figuren im Schloss hat, gewinnt.']
 ],
 mil:[
  ['اختار المواضيع والصعوبة وعدد الأسئلة.','Pick the topics, difficulty and number of questions.','Choisis les thèmes, la difficulté et le nombre de questions.','Wähle Themen, Schwierigkeit und Fragenzahl.'],
  ['كل لاعب بيجاوب بالدور على نفس الموبايل.','Each player answers in turn on the same phone.','Chaque joueur répond à tour de rôle sur le même téléphone.','Jeder antwortet der Reihe nach am selben Handy.'],
  ['كل سؤال له وقت 25 ثانية — لما يخلص السؤال بيتقفل.','Every question has 25 seconds; when it runs out the question closes.','Chaque question a 25 secondes ; quand c’est fini la question se ferme.','Jede Frage hat 25 Sekunden; danach schließt sie.'],
  ['الإجابة الصح بتزود الفلوس، والغلط بيوقف دورك.','A right answer grows the prize; a wrong one ends your turn.','Une bonne réponse fait monter la cagnotte ; une mauvaise termine ton tour.','Eine richtige Antwort erhöht den Gewinn; eine falsche beendet deinen Zug.'],
  ['اللي يجمع أعلى مبلغ في الآخر يكسب.','Highest total at the end wins.','Le plus gros total à la fin gagne.','Die höchste Summe am Ende gewinnt.']
 ]
};
function gameOf(t){
 if(/مليون|millionaire/.test(t))return{id:'mil',ar:'المليون',en:'Millionaire',fr:'le Million',de:'Millionär',open:()=>milOpen()};
 if(/قنبله|قنبلة|bomb/.test(t))return{id:'bomb',ar:'القنبلة',en:'Bomb',fr:'la Bombe',de:'Bombe',open:()=>bombOpen()};
 if(/خمن|خمّن|guess/.test(t))return{id:'gw',ar:'خمّن الشخصية',en:'Guess the Character',fr:'Devine le personnage',de:'Wer ist es?',open:()=>guessHome()};
 if(/oops|اوبس|أوبس/.test(t))return{id:'oops',ar:'أوبس',en:'Oops',fr:'Oops',de:'Oops',open:()=>oopsHome()};
 if(/امبوستر|إمبوستر|imposter|جاسوس/.test(t))return{id:'imp',ar:'الامبوستر',en:'Imposter',fr:'l’Imposteur',de:'Imposter',open:()=>cats()};
 return null;
}
function rexCmd(q){
 const t=norm(q),ar=AR(),g=gameOf(t);
 if(/(اسمي ايه|اسمي إيه|فاكر اسمي|اسمى ايه|what.?s my name|what is my name|do you know my name)/.test(t)){
  const n=nmGet();
  return n?L4('اسمك '+escH(n)+' 🤝','Your name is '+escH(n)+' 🤝','Ton nom est '+escH(n)+' 🤝','Dein Name ist '+escH(n)+' 🤝'):(NMWAIT=true,nmAsk(ar));
 }
 if(/(ناديني|نديني|نادينى|ندهني|سمني|اسمي|انا اسمي|my name is|call me)/.test(t)){
  const rw=String(q||'').replace(/[\u064B-\u0652\u0640]/g,'').trim().split(/\s+/).filter(Boolean);
  const nw=t.split(' ').filter(Boolean);
  const SKIP=/^(ناديني|نديني|نادينى|ندهني|سمني|اسمي|انا|my|name|is|call|me|please)$/;
  let k=-1;
  nw.forEach((w,ix)=>{if(k<0&&SKIP.test(w))k=ix});
  let nm='';
  if(k>=0){let j2=k+1;while(j2<nw.length&&SKIP.test(nw[j2]))j2++;if(rw.length>j2)nm=nmClean(rw.slice(j2).join(' '))}
  else if(rw.length<=3)nm=nmClean(rw.join(' '));
  if(nm&&!/^(ايه|إيه|what)$/i.test(nm)){nmSet(nm);NMWAIT=false;return nmOk(nm,ar)}
  NMWAIT=true;
  return nmAsk(ar);
 }
 if(/(واتس|واتساب|whats|دعوه|دعوة|اعزم|اعزملي|اعزم صحابي|اعزم اصحابي|ابعت دعوه|ابعت دعوة|دعوه لعب|دعوة لعب|invite|invitation)/.test(t)){
  const link=/itch\.zone|itch\.io/.test(location.hostname)?ITCH:SITE;
  let code='';
  try{code=(typeof OL!=='undefined'&&OL&&OL.code)?String(OL.code):''}catch(e){}
  const txt=L4(('تعالى نلعب Imposter Squad 🎮\n'+link+(code?'\nكود الغرفة: '+code:'')+'\nببلاش ومن غير تسجيل، افتح اللينك وابدأ'),
                 ('Come play Imposter Squad 🎮\n'+link+(code?'\nRoom code: '+code:'')+'\nFree, no sign-up. Open the link and play'),
                 ('Viens jouer à Imposter Squad 🎮\n'+link+(code?'\nCode du salon : '+code:'')+'\nGratuit, sans inscription. Ouvre le lien et joue'),
                 ('Komm spielen: Imposter Squad 🎮\n'+link+(code?'\nRaumcode: '+code:'')+'\nGratis, ohne Anmeldung. Öffne den Link und spiel mit'));
  const url='https://wa.me/?text='+encodeURIComponent(txt);
  try{const a=document.createElement('a');a.href=url;a.target='_blank';a.rel='noopener';a.click()}catch(e){}
  setTimeout(()=>{try{navigator.clipboard&&navigator.clipboard.writeText(txt)}catch(e){}},700);
  return L4(('فتحتلك واتساب برسالة دعوة جاهزة'+(code?' فيها كود الغرفة '+code:'')+' — اضغط إرسال وخلاص 👌\nولو واتساب مفتحش، الرسالة اتنسخت، الصقها في أي مكان.'),
            ('I opened WhatsApp with a ready invite'+(code?' including room code '+code:'')+' — just tap send 👌\nIf WhatsApp did not open, the text is copied so you can paste it anywhere.'),
            ('J’ai ouvert WhatsApp avec une invitation prête'+(code?' avec le code du salon '+code:'')+' — touche envoyer et c’est parti 👌\nSi WhatsApp ne s’est pas ouvert, le texte est copié, colle-le où tu veux.'),
            ('Ich habe WhatsApp mit einer fertigen Einladung geöffnet'+(code?' mit Raumcode '+code:'')+' — tippe auf Senden, fertig 👌\nWenn WhatsApp nicht aufging, ist der Text kopiert, füge ihn einfach ein.'));
 }
 if(g&&/(افتح|شغل|يلا نلعب|open|play|start)/.test(t)){
  setTimeout(()=>{try{g.open()}catch(e){}},500);
  return L4('تمام، فتحتلك '+g.ar+' 🎮','Opening '+g.en+' 🎮','C’est parti, j’ouvre '+g.fr+' 🎮','Alles klar, ich öffne '+g.de+' 🎮');
 }
 if(g&&/(اشرح|خطوه|خطوة|walkthrough|steps|how do i play|ازاي العب|علمني)/.test(t)){
  const steps=WT[g.id]||[];
  return L4('خطوات '+g.ar+' خطوة بخطوة:\n','How '+g.en+' works, step by step:\n','Comment marche '+g.fr+', étape par étape :\n','So läuft '+g.de+', Schritt für Schritt:\n')+steps.map((s,i)=>(i+1)+'. '+L4(s[0],s[1],s[2],s[3])).join('\n');
 }
 if(/(اقترح|اقتراح|اعمل ايه|أعمل إيه|اعمل ايوه|العب ايه|ألعب إيه|العب ايوه|suggest|what should i play|what now|what next)/.test(t)){
  const tips=[];
  try{if(typeof dailyDue==='function'&&dailyDue())tips.push(L4('خد مكافأتك اليومية الأول 🎁 ('+dailyAmt()+' 🪙)','Grab your daily bonus first 🎁 ('+dailyAmt()+' 🪙)','Prends d’abord ton bonus du jour 🎁 ('+dailyAmt()+' 🪙)','Hol dir zuerst deinen Tagesbonus 🎁 ('+dailyAmt()+' 🪙)'))}catch(e){}
  try{
   const x=dchGet(),list=dchToday();
   const near=list.filter(c=>!x.c[c.id]&&(+x.p[c.id]||0)>0).sort((a,b)=>((+x.p[b.id]||0)/b.goal)-((+x.p[a.id]||0)/a.goal))[0];
   if(near){const need=near.goal-(+x.p[near.id]||0);tips.push(L4('تحدي «'+near.ar+'» ناقصك فيه '+need+' — '+near.coin+' 🪙','Your challenge "'+near.en+'" needs '+need+' more — '+near.coin+' 🪙','Ton défi « '+(near.fr||near.en)+' » demande encore '+need+' — '+near.coin+' 🪙','Deine Aufgabe „'+(near.de||near.en)+'“ braucht noch '+need+' — '+near.coin+' 🪙'))}
   else if(list.length)tips.push(L4('ابدأ تحدي «'+list[0].ar+'» النهارده — '+list[0].coin+' 🪙','Start today\'s "'+list[0].en+'" — '+list[0].coin+' 🪙','Commence le défi « '+(list[0].fr||list[0].en)+' » aujourd’hui — '+list[0].coin+' 🪙','Starte heute die Aufgabe „'+(list[0].de||list[0].en)+'“ — '+list[0].coin+' 🪙'));
  }catch(e){}
  try{
   const x=shopGet(),left=SHOP_ITEMS.filter(i=>!x.o[i.id]&&i.p<=COINS).sort((a,b)=>a.p-b.p)[0];
   if(left)tips.push(L4('معاك '+COINS+' 🪙 وتقدر تشتري «'+left.ar+'» بـ'+left.p+' 🪙','You have '+COINS+' 🪙 and can afford "'+left.en+'" for '+left.p+' 🪙','Tu as '+COINS+' 🪙 et tu peux prendre « '+(left.fr||left.en)+' » pour '+left.p+' 🪙','Du hast '+COINS+' 🪙 und kannst „'+(left.de||left.en)+'“ für '+left.p+' 🪙 holen'));
  }catch(e){}
  tips.push(L4('لو معاك حد: جولة سريعة قنبلة أو Oops 👥','If someone is with you: a quick Bomb or Oops round 👥','Si quelqu’un est avec toi : une manche rapide Bombe ou Oops 👥','Wenn jemand bei dir ist: eine schnelle Runde Bombe oder Oops 👥'));
  tips.push(L4('لوحدك: خمّن الشخصية ضد الكمبيوتر أو المليون 🎯','Alone: Guess the Character vs the computer, or Millionaire 🎯','Seul : Devine le personnage contre l’ordinateur, ou le Million 🎯','Allein: Wer ist es? gegen den Computer oder Millionär 🎯'));
  const nm=nmGet();
  return L4((nm?'اقتراحاتي يا '+nm+':\n':'اقتراحاتي:\n'),(nm?'My suggestions, '+nm+':\n':'My suggestions:\n'),(nm?'Mes idées, '+nm+' :\n':'Mes idées :\n'),(nm?'Meine Ideen, '+nm+':\n':'Meine Ideen:\n'))+tips.map(t=>'• '+t).join('\n');
 }
 if(/(تحديات|تحدي|challenges|challenge progress|تقدمي)/.test(t)&&typeof dchToday==='function'){
  const x=dchGet(),list=dchToday();
  return L4('تحديات اليوم 🎯 (بتتصفّر نص الليل):\n','Today challenges 🎯 (reset at midnight):\n','Défis du jour 🎯 (remis à zéro à minuit) :\n','Aufgaben von heute 🎯 (Mitternacht zurückgesetzt):\n')+list.map(c=>{
   const v=Math.min(c.goal,+x.p[c.id]||0),done=!!x.c[c.id];
   return (done?'✅ ':'▫️ ')+L4(c.ar,c.en,c.fr||c.en,c.de||c.en)+' — '+(done?L4('خلص','done','fait','erledigt'):v+'/'+c.goal)+' · +'+c.coin+' 🪙';
  }).join('\n');
 }
 if(/(اجيب ايه|أجيب إيه|انصحني|shop advice|what to buy|اقترح)/.test(t)&&typeof SHOP_ITEMS!=='undefined'){
  const x=shopGet(),own=x.o||{},left=SHOP_ITEMS.filter(i=>!own[i.id]).sort((a,b)=>a.p-b.p);
  if(!left.length)return L4('انت شاري كل حاجة في المحل 😎 وفر كوينزك لبكرة.','You own everything in the shop 😎 save your coins.','Tu as tout acheté dans la boutique 😎 garde tes coins pour demain.','Du hast alles im Laden 😎 spar deine Coins für morgen.');
  const pick=left.filter(i=>i.p<=COINS).slice(0,3);
  if(!pick.length){const c=left[0];return L4('معاك '+COINS+' 🪙. أرخص حاجة ناقصة «'+c.ar+'» بـ'+c.p+' 🪙 — ناقصك '+(c.p-COINS)+' كوين. اكسب جولة أو خد مكافأة اليوم وارجع.','You have '+COINS+' 🪙. Cheapest missing item is "'+c.en+'" for '+c.p+' 🪙 — '+(c.p-COINS)+' short.','Tu as '+COINS+' 🪙. Le moins cher qui manque est « '+(c.fr||c.en)+' » à '+c.p+' 🪙 — il te manque '+(c.p-COINS)+' coins. Gagne une manche ou prends le bonus du jour.','Du hast '+COINS+' 🪙. Das günstigste fehlende Stück ist „'+(c.de||c.en)+'“ für '+c.p+' 🪙 — dir fehlen '+(c.p-COINS)+' Coins. Gewinn eine Runde oder hol den Tagesbonus.')}
  return L4('معاك '+COINS+' 🪙. أقترح:\n','You have '+COINS+' 🪙. I would get:\n','Tu as '+COINS+' 🪙. Je prendrais :\n','Du hast '+COINS+' 🪙. Ich würde nehmen:\n')+pick.map(i=>'• '+L4(i.ar,i.en,i.fr||i.en,i.de||i.en)+' — '+i.p+' 🪙').join('\n');
 }
 if(/(اعمل غرفه|اعمل غرفة|غرفه جديده|create room|new room|هات كود)/.test(t)&&typeof onOpen==='function'){
  setTimeout(()=>{try{onOpen('imp');const f=document.getElementById('olname');if(f&&typeof olSaved==='function')f.value=olSaved();if(typeof olCreate==='function')olCreate()}catch(e){}},500);
  return L4('فتحتلك اللوبي وبدأت إنشاء غرفة — الكود بيظهر جوه اللوبي، انسخه وابعته لصحابك 📋','Opened the lobby and started creating a room — the code shows in the lobby, copy it and send it to your friends 📋','J’ai ouvert le salon et commencé à créer une room — le code s’affiche dedans, copie-le et envoie-le à tes amis 📋','Ich habe die Lobby geöffnet und einen Raum gestartet — der Code steht in der Lobby, kopiere ihn und schick ihn deinen Freunden 📋');
 }
 if(/(انجليزي|english|عربي|arabic|غير اللغه|غير اللغة|change language)/.test(t)&&typeof setLang==='function'){
  const to=/انجليزي|english/.test(t)?'en':'ar';
  setTimeout(()=>{try{setLang(to)}catch(e){}},400);
  return to==='en'?L4('بحوّلك للإنجليزي 🌐','Switching to English 🌐','Je passe en anglais 🌐','Ich stelle auf Englisch um 🌐'):L4('بحوّلك للعربي 🌐','Switching to Arabic 🌐','Je passe en arabe 🌐','Ich stelle auf Arabisch um 🌐');
 }
 if(/(دارك|لايت|dark|light|ثيم|theme|الوان|ألوان)/.test(t)){
  if(typeof SHOP_ITEMS!=='undefined'&&/(ذهبي|gold)/.test(t)&&shopItem('th_gold')&&shopOwned('th_gold')){setTimeout(()=>shopEquip('th_gold'),400);return L4('فعّلتلك الثيم الذهبي ✨','Gold theme equipped ✨','Thème doré équipé ✨','Gold-Theme angelegt ✨')}
  if(/(دارك|dark)/.test(t)){setTimeout(()=>{try{document.documentElement.setAttribute('data-theme','dark');localStorage.setItem('theme','dark')}catch(e){}},400);return L4('الوضع الداكن اتفعّل 🌙','Dark mode on 🌙','Mode sombre activé 🌙','Dunkelmodus an 🌙')}
  if(/(لايت|light)/.test(t)){setTimeout(()=>{try{document.documentElement.setAttribute('data-theme','light');localStorage.setItem('theme','light')}catch(e){}},400);return L4('الوضع الفاتح اتفعّل ☀️','Light mode on ☀️','Mode clair activé ☀️','Hellmodus an ☀️')}
  if(typeof shopOpen==='function'){setTimeout(()=>{try{shopOpen()}catch(e){}},400);return L4('فتحتلك المحل 🛍️ — فيه ثيمات وألوان','Opened the shop 🛍️ — themes and colors inside','J’ai ouvert la boutique 🛍️ — thèmes et couleurs dedans','Ich habe den Laden geöffnet 🛍️ — Themes und Farben drin')}
 }
 return null;
}


function rexCtx(){
 try{
  var c={},g="",m="",pl=0,on=false;
  try{if(typeof S!=="undefined"&&S){pl=(S.players||[]).length;if(S.mode==="imp")g="Imposter";else if(S.mode==="bomb")g="Bomb";else if(S.mode==="mil")g="Millionaire";if(typeof S.cat!=="undefined"&&S.cat!==null)m=(typeof MIX!=="undefined"&&S.cat===MIX)?"random":String(S.cat)}}catch(e){}
  try{if(!g&&typeof OLG!=="undefined"&&OLG){var mm={imp:"Imposter",bomb:"Bomb",mil:"Millionaire",gw:"Guess Who",oops:"Oops"};g=mm[OLG]||""}}catch(e){}
  try{if(typeof OL!=="undefined"&&OL){on=true;if(OL.players&&OL.players.length)pl=OL.players.length}}catch(e){}
  try{if(!g&&typeof GW!=="undefined"&&GW&&(GW.bot||GW.on))g="Guess Who"}catch(e){}
  try{if(!g&&typeof O!=="undefined"&&O&&O.mode)g="Oops"}catch(e){}
  if(g)c.game=g;
  if(m)c.mode=String(m).slice(0,24);
  if(pl)c.players=pl;
  c.online=!!on;
  try{if(typeof COINS!=="undefined")c.coins=COINS}catch(e){}
  try{if(typeof GWP!=="undefined"&&GWP>1)c.level=GWP}catch(e){}
  try{if(typeof dchGet==="function"&&typeof dchToday==="function"){var x=dchGet(),ds=0,tt=dchToday();tt.forEach(function(k){if(x.c&&x.c[k.id])ds++});if(tt.length)c.challenges={done:ds,total:tt.length}}}catch(e){}
  try{c.first=!(c.coins>0)&&!(c.level>1)&&!localStorage.getItem("gwprog")&&!localStorage.getItem("streak")&&!localStorage.getItem("pname")}catch(e){}
  return c;
 }catch(e){return {}}
}
const REX_API='https://rex-ai.abdelrahmanyoussef610-d05.workers.dev/';
let REXH=[];
async function rexAI(q){
 try{
  const hist=REXH.concat([{role:'user',content:String(q).slice(0,500)}]).slice(-6);
  const mode=window.HBVOICE?'voice':'text';
  let dev='';try{dev=localStorage.getItem('isq_did')||'';if(!dev){dev='d'+Date.now().toString(36)+Math.random().toString(36).slice(2,10);localStorage.setItem('isq_did',dev)}}catch(e){}
  const lng=(typeof LANG!=='undefined'?LANG:(document.documentElement.getAttribute('lang')||'en'));
  const r=await fetch(REX_API,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({messages:hist,deviceId:dev,lang:lng,mode:mode,ctx:rexCtx()})});
  if(!r.ok)throw 0;
  const d=await r.json();
  if(d&&d.ok&&d.reply){REXH=hist.concat([{role:'assistant',content:String(d.reply).slice(0,900)}]).slice(-6);return d.reply}
  throw 0;
 }catch(e){return null}
}

window.HELPBOT={
 greet(){
  const ar0=AR(),n=nmTyped();
  let extra='';
  try{
   const cl=(typeof NW!=='undefined'&&NW&&NW.cl)?NW.cl:null;
   if(cl&&cl.items&&cl.items.length){const it=cl.items[0];const line=L4(it.ar,it.en,(it.fr||it.en),(it.de||it.en));if(line)extra+='\n\n🆕 '+T4P('آخر تحديث: ', 'What is new: ', 'Quoi de neuf : ', 'Neu: ')+String(line).slice(0,160)}
  }catch(e){}
  try{
   if(typeof dchToday==='function'){
    const x=dchGet(),list=dchToday();
    if(list&&list.length){
     const done=list.filter(c=>x.c[c.id]).length;
     const nx=list.filter(c=>!x.c[c.id]).sort((a,b)=>((+x.p[b.id]||0)/b.goal)-((+x.p[a.id]||0)/a.goal))[0];
     extra+='\n\n'+T4P('🎯 تحديات النهارده: خلصت '+done+' من '+list.length, '🎯 Today challenges: '+done+' of '+list.length+' done', '🎯 Défis du jour : '+done+' sur '+list.length+' faits', '🎯 Heutige Aufgaben: '+done+' von '+list.length+' erledigt');
     if(nx&&done<list.length)extra+=' — '+T4P('أقربها «'+nx.ar+'»', 'closest: "'+(LANG4==='tr'&&typeof TRX==='function'?TRX(nx.en):nx.en)+'"', 'le plus proche : « '+nx.en+' »', 'am nächsten: „'+nx.en+'“')+' ('+(+x.p[nx.id]||0)+'/'+nx.goal+')';
    }
   }
  }catch(e){}
  if(n)return (LANG4==='tr'?'Merhaba '+escH(n)+'! ':(LANG4==='ar'?'أهلاً يا '+escH(n)+'! ':(LANG4==='fr'?'Salut '+escH(n)+' ! ':(LANG4==='de'?'Hallo '+escH(n)+'! ':'Hi '+escH(n)+'! '))))+(LANG4==='tr'?'Ben Catherine 🤖 oyunun yardımcısıyım. Bana oyunla ilgili ya da başka her şeyi sorabilirsin: kurallar, puanlama, altın, arkadaşlar, çevrimiçi oyun, ayarlar, nerede oynanır ya da Android indirmesi.':T4P('أنا كاثرين 🤖 مساعدة اللعبة. اسألني عن أي حاجة في اللعبة أو أي سؤال تاني: القواعد، النقاط، الكوينز، الأصحاب، الأونلاين، الإعدادات، فين تلعب أو تحميل الأندرويد.', 'I am Catherine 🤖 the game helper. Ask me anything about the game, or any other question: rules, scoring, coins, friends, online play, settings, where to play or the Android download.', 'Je suis Catherine 🤖 l’aide du jeu. Pose-moi une question sur le jeu ou autre chose : les règles, les points, les coins, les amis, le jeu en ligne, les réglages, où jouer ou le téléchargement Android.', 'Ich bin Catherine 🤖 die Spielhilfe. Frag mich alles zum Spiel oder etwas anderes: Regeln, Punkte, Coins, Freunde, Online, Einstellungen, wo du spielen kannst oder den Android-Download.'))+extra;
  NMWAIT=true;
  return L4('أهلاً يا صديقي! أنا كاثرين 🤖 مساعدة اللعبة. اسألني عن أي حاجة في اللعبة أو أي سؤال تاني: القواعد، النقاط، الكوينز، الأصحاب، الأونلاين، الإعدادات، فين تلعب أو تحميل الأندرويد.\n\n',
    (LANG4==='tr'?'Merhaba! Ben Catherine 🤖 oyunun yardımcısı. Bana oyunla ilgili ya da başka her şeyi sorabilirsin: kurallar, puanlama, altın, arkadaşlar, çevrimiçi oyun, ayarlar, nerede oynanır ya da Android indirmesi.\n\n':'Hi there! I am Catherine 🤖 the game helper. Ask me anything about the game, or any other question: rules, scoring, coins, friends, online play, settings, where to play or the Android download.\n\n'),
    'Salut ! Je suis Catherine 🤖 l’aide du jeu. Pose-moi une question sur le jeu ou autre chose : les règles, les points, les coins, les amis, le jeu en ligne, les réglages, où jouer ou le téléchargement Android.\n\n',
    'Hallo! Ich bin Catherine 🤖 die Spielhilfe. Frag mich alles zum Spiel oder etwas anderes: Regeln, Punkte, Coins, Freunde, Online-Spiel, Einstellungen, wo du spielen kannst oder den Android-Download.\n\n')+nmAsk(AR())+extra;
 },
 answer(q){
  const c=rexCmd(q);
  if(c)return c;
  const ar=AR();
  if(NMWAIT&&!nmGet()){
    if(nmIsName(q)){const nm=nmClean(q);if(nm){nmSet(nm);NMWAIT=false;return nmOk(nm,ar)}}
    else NMWAIT=false;   /* it was a real question: answer it, and stop treating the next message as a name */
  }

  const p=personal(q);
  if(p){
   if(p&&typeof p.then==='function')return p.then(t=>tail(t,ar));
   return tail(p,ar);
  }
  let best=null,bs=0,second=0;
  KB.forEach(e=>{const s=score(q,e);if(s>bs){second=bs;bs=s;best=e}else if(s>second)second=s});
  const kbAns=best?PICK4(best):'';
  /* only answer from the keyword list when the match is clearly the best one: two strong
     keywords, or one long specific one, and a clear lead over the runner-up. A weak or
     ambiguous match goes to the AI, which can actually read the question. */
  if(best&&bs>=4&&bs-second>=2)return tail(kbAns,ar);
  const fb=kbAns||((typeof LANG4!=='undefined'&&LANG4==='tr')?('Şu an bu soruya bir cevap bulamadım. Başka türlü sormayı dene ya da oyunla ilgili bir şey sor: '+TOP.tr):L4('مش لاقي إجابة للسؤال ده دلوقتي. جرّب تسألني بطريقة تانية أو عن حاجة في اللعبة: '+TOP.ar,'I could not find an answer for that right now. Try asking another way, or ask me about the game: '+TOP.en,'Je ne trouve pas de réponse là. Essaie de demander autrement, ou pose-moi une question sur le jeu : '+TOP.fr,'Ich finde gerade keine Antwort. Frag anders, oder frag mich etwas zum Spiel: '+TOP.de));
  return rexAI(q).then(t=>tail(t?String(t):fb,ar));
 },
 reset(){REXH=[]}
};
})();
