/* Game help bot: rule-based keyword FAQ (Arabic + English). No network, no API, no key. Answers only about the game. */
(function(){
const AR=()=>document.documentElement.getAttribute('lang')!=='en';
const norm=s=>String(s||'').toLowerCase().replace(/[\u064B-\u0652\u0640]/g,'').replace(/[أإآ]/g,'ا').replace(/ى/g,'ي').replace(/ة/g,'ه').replace(/[؟?!.,،]/g,' ');
const KB=[
{id:'imp',k:['امبوستر','إمبوستر','جاسوس','imposter','spy','كلمه','كلمة','word','رئيسي','main game'],
 ar:'لعبة الامبوستر: كل اللاعبين ياخدوا نفس الكلمة ما عدا الامبوستر (بيشوف «أنت برّه» أو كلمة مختلفة). بعد توزيع الكلمات بتسألوا بعض أسئلة بالدور من غير ما تقولوا الكلمة، وبعدين بتصوّتوا على اللي شاكين فيه. لو اتكشف الامبوستر بيختار الكلمة من قايمة، ولو عرفها بيكسب.',
 en:'Imposter: everyone gets the same word except the imposter (who sees "You are out" or a different word). You ask each other questions in turns without saying the word, then vote on who you suspect. If the imposter is caught, he picks the word from a list, and wins if he gets it right.'},
{id:'score',k:['نقاط','نقطه','سكور','score','points','point','يكسب','فوز','win','اكسب'],
 ar:'النقاط في الامبوستر: لو الامبوستر نجا من التصويت أو خمّن الكلمة صح ياخد 2 نقطة. لو اتكشف وغلط في الكلمة كل باقي اللاعبين ياخدوا نقطة. كمان بتكسب كوينز لما تكسب دور.',
 en:'Imposter scoring: if the imposter survives the vote or guesses the word, he gets 2 points. If he is caught and guesses wrong, every other player gets 1 point. You also earn coins when you win a round.'},
{id:'vote',k:['تصويت','صوت','vote','voting','تعادل','tie'],
 ar:'التصويت: كل لاعب بيمسك الموبايل بالدور ويختار مين شاكك فيه. لو حصل تعادل بيتعاد التصويت بين المتعادلين بس مرة واحدة.',
 en:'Voting: each player takes the phone in turn and picks who they suspect. On a tie, the vote is repeated once between the tied players only.'},
{id:'bot',k:['كمبيوتر','بوت','computer','bot','لوحدي','alone','solo','العب لوحدي'],
 ar:'اللاعب الكمبيوتر: في شاشة اللاعبين اضغط «+ كمبيوتر» وهيدخل كلاعب. بياخد كلمته لوحده، بيسأل وبيصوّت عشوائي، ولو كان الامبوستر وإتكشف بيخمّن الكلمة. لازم 3 لاعبين على الأقل (بشر + كمبيوتر). في «خمّن الشخصية» تقدر تلعب ضد الكمبيوتر بمستويات.',
 en:'Computer player: on the players screen tap "+ Computer" to add one. It sees its own word, votes at random, and if it is the imposter and gets caught it guesses the word. You need at least 3 players in total. In Guess the Character you can play against the computer with levels.'},
{id:'count',k:['عدد اللاعبين','كام لاعب','لاعبين','players','how many','minimum','اقل'],
 ar:'الامبوستر محتاج 3 لاعبين على الأقل. القنبلة لاعبين اتنين على الأقل. خمّن الشخصية لاعبين اتنين أو ضد الكمبيوتر. المليون من لاعب واحد.',
 en:'Imposter needs at least 3 players. Bomb needs at least 2. Guess the Character is 2 players or vs the computer. Millionaire works from 1 player.'},
{id:'bomb',k:['قنبله','قنبلة','bomb','فرقعه','تفرقع'],
 ar:'القنبلة: بتتمرر القنبلة بين اللاعبين، كل لاعب بيجاوب سؤال بسرعة من النوع اللي اخترته قبل ما تفرقع. اللي القنبلة تفرقع في إيده بيخسر الدور. اختار أنواع الأسئلة من زر «اختار أنواع الأسئلة» قبل ما تبدأ.',
 en:'Bomb: the bomb is passed between players. Each player answers a quick question of your chosen types before it explodes. Whoever holds it when it explodes loses the round. Pick the question types before you start.'},
{id:'guess',k:['خمن الشخصيه','خمن الشخصية','شخصيه','شخصية','guess who','character','guess the character','تخمين','اسال'],
 ar:'خمّن الشخصية: كل لاعب بيختار شخصية سرية من الشبكة. بالدور بتسأل سؤال عن شكل شخصية الخصم (لون الشعر، نظارة، تسريحة...) والإجابة أيوه/لا. بعدين بتشيل الشخصيات اللي مش مناسبة. لما تكون متأكد اضغط على الشخصية وأكّد التخمين. أول واحد يخمّن صح يكسب. غلطة في التخمين بتخسرك.',
 en:'Guess the Character: each player secretly picks a character from the grid. In turns you ask a yes/no question about the opponent\'s character (hair color, glasses, hair style...), then flip down characters that no longer fit. When sure, tap a character and confirm your guess. The first correct guess wins; a wrong guess loses.'},
{id:'mil',k:['مليون','المليون','millionaire','سؤال','اسئله','أسئلة','questions','جوايز','prize','لايف'],
 ar:'المليون: كل لاعب بيجاوب أسئلة بالدور على نفس الموبايل. كل سؤال له وقت، والأسئلة بتصعب مع كل جولة، والجايزة بتكبر لحد المليون. اختار المواضيع والصعوبة وعدد الأسئلة قبل ما تبدأ. فيه أسئلة أعلام وكورة وأفلام وجغرافيا وثقافة عامة.',
 en:'Millionaire: each player answers questions in turn on the same phone. Every question is timed, questions get harder each round and the prize grows up to a million. Choose topics, difficulty and number of questions before you start. Topics include flags, football, movies, geography and general knowledge.'},
{id:'oops',k:['oops','اوبس','أوبس','كروت','كارت','cards','card'],
 ar:'Oops: لعبة كروت بتسحب فيها كارت بالدور وتنفذ اللي عليه. ممكن تاخد كارت زيادة بالكوينز.',
 en:'Oops: a card game where you draw a card in turn and follow it. You can get an extra card with coins.'},
{id:'coin',k:['كوينز','كوين','عمله','عملة','coins','coin','مكافاه','مكافأة','يومي','daily','bonus','اعلان','إعلان','ad','ads','ادز'],
 ar:'الكوينز: بتكسبها لما تكسب أدوار، ومن المكافأة اليومية اللي بتكبر كل يوم تدخل فيه ورا بعض، ومن مشاهدة إعلان. بتصرفها على كارت زيادة في Oops وسؤال زيادة في خمّن الشخصية أو تخطي مرحلة.',
 en:'Coins: you earn them by winning rounds, from the daily login bonus (it grows each day in a row) and by watching an ad. Spend them on an extra card in Oops, an extra question in Guess the Character or to skip a level.'},
{id:'online',k:['اونلاين','أونلاين','online','غرفه','غرفة','room','كود','code','صحاب','اصحاب','friends','friend','دعوه','invite','جرس','notification','اشعار','إشعار'],
 ar:'أونلاين: اختار اللعبة واضغط «أونلاين» وأنشئ غرفة، وابعت الكود أو الرابط لصحابك. فيه زر 👥 للأصحاب: تضيف صاحبك باسمه، تشوف مين أونلاين وتعزمه. الجرس 🔔 بيعرفك لما صاحبك يبقى أونلاين (والتطبيق مفتوح) وبيفتح «إيه الجديد».',
 en:'Online: pick a game, tap "Online", create a room and send the code or link to your friends. The 👥 button lets you add friends by name, see who is online and invite them. The 🔔 bell tells you when a friend comes online (while the app is open) and opens "What is new".'},
{id:'lang',k:['لغه','لغة','language','انجليزي','english','عربي','arabic'],
 ar:'اللغة: من أعلى الشاشة الرئيسية اضغط «العربية» أو «English» وكل اللعبة بتتبدّل.',
 en:'Language: at the top of the home screen tap "العربية" or "English" and the whole game switches.'},
{id:'sound',k:['صوت','اهتزاز','sound','vibration','اعدادات','إعدادات','settings','جوده','quality'],
 ar:'الإعدادات ⚙️: تقدر تقفل الصوت والاهتزاز وتختار الجودة والحركة لو جهازك ضعيف.',
 en:'Settings ⚙️: you can turn sound and vibration off and lower quality and motion on a weak device.'},
{id:'how',k:['ازاي','كيف','how','العب','play','ابدا','start','اساسيات','rules','قواعد','شرح','help','مساعده','مساعدة'],
 ar:'اللعبة فيها: الامبوستر (الأساسية)، القنبلة، خمّن الشخصية، Oops، والمليون. اضغط على أي لعبة من الرئيسية. اسألني عن قواعد أي لعبة أو النقاط أو الأونلاين أو الكوينز.',
 en:'The game has: Imposter (the main one), Bomb, Guess the Character, Oops and Millionaire. Tap any game on the home screen. Ask me about the rules of any game, scoring, online play or coins.'},
];
const TOP={ar:'الامبوستر · النقاط · التصويت · القنبلة · خمّن الشخصية · المليون · Oops · الكوينز · أونلاين · اللاعب الكمبيوتر',en:'Imposter · scoring · voting · Bomb · Guess the Character · Millionaire · Oops · coins · online · computer player'};
function score(q,e){let s=0;const nq=' '+norm(q)+' ';e.k.forEach(k=>{const nk=norm(k);if(nk&&nq.indexOf(nk)>=0)s+=nk.length>3?2:1});return s}
window.HELPBOT={
 greet(){return AR()?'أهلاً! أنا مساعد اللعبة 🤖 اسألني عن قواعد أي لعبة، النقاط، الأونلاين أو الكوينز.':'Hi! I am the game helper 🤖 Ask me about the rules of any game, scoring, online play or coins.'},
 answer(q){
  let best=null,bs=0;
  KB.forEach(e=>{const s=score(q,e);if(s>bs){bs=s;best=e}});
  if(!best)return AR()?'أنا بجاوب عن اللعبة بس. جرّب تسأل عن: '+TOP.ar:'I only answer questions about the game. Try asking about: '+TOP.en;
  return AR()?best.ar:best.en;
 }
};
})();
