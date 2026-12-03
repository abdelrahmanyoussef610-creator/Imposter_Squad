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
{id:'friends',k:['صحاب','اصحاب','صديق','صاحبي','اضيف','اضافه','اضافة','friends','friend','add friend','buddy','mate','username','يوزر','اسم المستخدم','دعوه','عزومه','invite','اونلاين','online status','offline','اوفلاين','متصل','مين اونلاين','who is online','الجرس','جرس','اشعار','اشعارات','notification','notifications','bell'],
 ar:'الأصحاب 👥: اضغط زر 👥 في الرئيسية وابدأ كضيف أو سجّل بجوجل، واختار اسم مستخدم (حروف إنجليزي صغيرة وأرقام و _ من 3 لـ 16). اكتب اسم صاحبك واضغط «إضافة صديق». هتشوفه في القايمة بنقطة خضرا لو أونلاين (يعني فاتح اللعبة من أقل من دقيقة تقريباً) أو رمادي لو أوفلاين. لو أونلاين اضغط «العب معاه»: بتتفتح غرفة وبيوصله عزومة يضغط عليها وينضم. الجرس 🔔 بيبعتلك إشعار لما صاحبك يبقى أونلاين وانت فاتح اللعبة.',
 en:'Friends 👥: tap the 👥 button on the home screen, start as a guest or sign in with Google, and choose a username (lowercase English letters, numbers and _, 3 to 16 characters). Type your friend\'s username and tap "Add friend". They show in the list with a green dot when online (meaning they had the game open in about the last minute) or grey when offline. If they are online tap "Play with them": a room opens and they get an invite they can tap to join. The 🔔 bell notifies you when a friend comes online while you have the game open.'},
{id:'online',k:['اونلاين','أونلاين','online','غرفه','غرفة','room','كود','code','رابط','link','عن بعد','multiplayer'],
 ar:'اللعب أونلاين: اختار اللعبة واضغط «أونلاين» وأنشئ غرفة، وابعت الكود أو الرابط لصحابك عشان ينضموا. الهوست بيبدأ الجولة. تقدر كمان تعزم صحابك مباشرة من زر 👥 الأصحاب.',
 en:'Playing online: pick a game, tap "Online", create a room and send the code or link to your friends so they can join. The host starts the round. You can also invite friends directly from the 👥 Friends button.'},
{id:'coin',k:['كوينز','كوين','عمله','عملة','فلوس','coins','coin','money','مكافاه','مكافأة','يومي','daily','bonus','اعلان','إعلان','ad','ads','ادز','اكسب كوينز','earn','spend','يصرف','اصرف','تتحفظ','احفظ','sync','save coins'],
 ar:'الكوينز 🪙: عملة اللعبة. بتكسب 10 كوين مع كل دور تكسبه في أي لعبة، و10 كمان لما تكسب مرحلة في خمّن الشخصية. المكافأة اليومية بتبدأ بـ 25 كوين وبتزيد 5 كل يوم تدخل فيه ورا بعض لحد 50 كوين. وكمان تقدر تاخد 20 كوين لما تشاهد إعلان للآخر. بتصرفها على: كارت زيادة في Oops (20 كوين، أوفلاين)، وسؤال زيادة في خمّن الشخصية (20 كوين، أوفلاين)، وتخطي مرحلة في خمّن الشخصية بإعلان. لو سجّلت دخول بجوجل الكوينز بتتحفظ على أي جهاز.',
 en:'Coins 🪙: the in-game currency. You earn 10 coins for every round you win in any game, plus 10 when you win a level in Guess the Character. The daily bonus starts at 25 coins and grows by 5 for each day in a row you come back, up to 50. You can also get 20 coins by watching an ad all the way through. Spend them on an extra card in Oops (20 coins, offline), an extra question in Guess the Character (20 coins, offline), and skipping a Guess the Character level by watching an ad. If you sign in with Google your coins follow you to any device.'},
{id:'dev',k:['مين عمل','مين صنع','مين اللي عمل','مين صاحب','المطور','مطور','صانع','عمل اللعبه','عمل اللعبة','developer','creator','who made','who created','who built','made by','author','owner','صاحب اللعبه','صاحب اللعبة','تواصل','contact','عبدالرحمن','abdelrahman'],
 ar:'اللعبة من تطوير عبدالرحمن يوسف (Abdelrahman Youssef). للمتابعة، فيه روابط تيك توك وفيسبوك في الإعدادات ⚙️ تحت «تابعنا».',
 en:'The game was made by Abdelrahman Youssef. To follow the game, there are TikTok and Facebook links in Settings ⚙️ under "Follow us".'},
{id:'lang',k:['لغه','لغة','language','انجليزي','english','عربي','arabic'],
 ar:'اللغة: من أعلى الشاشة الرئيسية اضغط «العربية» أو «English» وكل اللعبة بتتبدّل.',
 en:'Language: at the top of the home screen tap "العربية" or "English" and the whole game switches.'},
{id:'sound',k:['صوت','اهتزاز','sound','vibration','اعدادات','إعدادات','settings','جوده','quality'],
 ar:'الإعدادات ⚙️: تقدر تقفل الصوت والاهتزاز وتختار الجودة والحركة لو جهازك ضعيف.',
 en:'Settings ⚙️: you can turn sound and vibration off and lower quality and motion on a weak device.'},
{id:'how',k:['ازاي','كيف','how','العب','play','ابدا','start','اساسيات','rules','قواعد','شرح','help','مساعده','مساعدة'],
 ar:'اللعبة فيها: الامبوستر (الأساسية)، القنبلة، خمّن الشخصية، Oops، والمليون. اضغط على أي لعبة من الرئيسية. اسألني عن قواعد أي لعبة أو النقاط أو الأونلاين أو الكوينز.',
 en:'The game has: Imposter (the main one), Bomb, Guess the Character, Oops and Millionaire. Tap any game on the home screen. Ask me about the rules of any game, scoring, coins, friends or online play.'},
];
const TOP={ar:'الامبوستر · النقاط · التصويت · القنبلة · خمّن الشخصية · المليون · Oops · الكوينز · الأصحاب · أونلاين · اللاعب الكمبيوتر · مين عمل اللعبة',en:'Imposter · scoring · voting · Bomb · Guess the Character · Millionaire · Oops · coins · friends · online · computer player · who made the game'};
function score(q,e){let s=0;const nq=' '+norm(q)+' ';e.k.forEach(k=>{const nk=norm(k);if(!nk)return;const hit=nk.length<=3&&/^[a-z0-9 ]+$/.test(nk)?nq.indexOf(' '+nk+' ')>=0:nq.indexOf(nk)>=0;if(hit)s+=nk.length>3?2:1});return s}
window.HELPBOT={
 greet(){return AR()?'أهلاً! أنا مساعد اللعبة 🤖 اسألني عن قواعد أي لعبة، النقاط، الكوينز، الأصحاب أو الأونلاين.':'Hi! I am the game helper 🤖 Ask me about the rules of any game, scoring, coins, friends or online play.'},
 answer(q){
  let best=null,bs=0;
  KB.forEach(e=>{const s=score(q,e);if(s>bs){bs=s;best=e}});
  if(!best)return AR()?'أنا بجاوب عن اللعبة بس. جرّب تسأل عن: '+TOP.ar:'I only answer questions about the game. Try asking about: '+TOP.en;
  return AR()?best.ar:best.en;
 }
};
})();
