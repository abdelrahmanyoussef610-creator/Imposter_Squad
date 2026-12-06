/* Game help bot: rule-based keyword FAQ (Arabic + English). No network, no API, no key. Answers only about the game. */
(function(){
const AR=()=>document.documentElement.getAttribute('lang')!=='en';
const norm=s=>String(s||'').toLowerCase().replace(/[\u064B-\u0652\u0640]/g,'').replace(/[أإآ]/g,'ا').replace(/ى/g,'ي').replace(/ة/g,'ه').replace(/\u0621/g,'').replace(/[^\p{L}\p{N} ]+/gu,' ').replace(/(.)\1+/g,'$1').replace(/\s+/g,' ').trim();
const SITE='https://abdelrahmanyoussef610-creator.github.io/Imposter_Squad/';
const ITCH='https://abdelrahmanyoussef610.itch.io/imposter-squad';
const APK='https://drive.google.com/file/d/1PV1OVIPs8nwi_hUryWyrt6whBXkjAGoY/view';
const NMK='rexName';
function nmGet(){try{const m=String(localStorage.getItem(NMK)||'').trim();if(m)return m}catch(e){}
 try{if(typeof myName==='function'){const g=String(myName()||'').trim();if(g)return g}}catch(e){}
 return ''}
function nmSet(v){try{localStorage.setItem(NMK,v)}catch(e){}}
function nmClean(v){return String(v||'').replace(/[<>]/g,'').replace(/[\u064B-\u0652\u0640]/g,'').trim().replace(/^[:"'\-]+/,'').replace(/[.:"'!?\u060C]+$/,'').slice(0,20)}
function nmAsk(ar){return ar?'ناديني بإيه؟ اكتب اسمك وأنا هفتكره 👋':'What should I call you? Type your name and I will remember it 👋'}
function nmOk(n,ar){return ar?'تشرفنا يا '+n+' 🤝 هفتكر اسمك وأستخدمه معاك.':'Nice to meet you, '+n+' 🤝 I will remember your name.'}
function nmPlausible(q){const s=String(q||'').trim();if(!s||s.length>20)return false;if(/[?\u061F]/.test(s))return false;if(s.split(/\s+/).length>3)return false;return !/\d{3,}/.test(s)}
let NMWAIT=false;
const KB=[
{id:'voice',k:['صوت','صوتية','رسالة صوتية','فويس','voice','mic','مايك','ميكروفون','اسمعك','record','تسجيل','كلام'],
 ar:'اضغط زرار المايك 🎤 جنب زرار الإرسال في شات كاثرين، اتكلم وبعدها كلامك يظهر كرسالة وكاثرين ترد عليك بصوتها. الرسايل المكتوبة بيرد عليها كتابة بس.',
 en:'Tap the mic 🎤 next to send in Catherine chat, talk, and your words show up as a message with a spoken reply. Typed messages get a written reply only.'},
{id:'rate',k:['تقييم','قيّم','قيم','نجوم','نجمه','نجمة','stars','rate','rating','review','رأيك','راي'],
 ar:'بعد ما تسجل دخول بيظهر كارت تقييم من ١ لـ ٥ نجوم. اختار النجوم وده بيساعدنا نطوّر اللعبة.',
 en:'After you sign in, a rating card asks for 1 to 5 stars. Pick the stars and it helps us improve the game.'},
{id:'install',k:['تثبيت','انستال','install','تطبيق','ابليكيشن','ابلكيشن','app','شاشة رئيسية','home screen','تحميل','download'],
 ar:'تقدر تثبت اللعبة على شاشتك الرئيسية من المتصفح: زرار التثبيت أو Add to Home Screen، وتفتح بعدها كتطبيق من غير متصفح.',
 en:'You can install the game on your home screen from the browser: the install button or Add to Home Screen. After that it opens like an app, without the browser bar.'},
{id:'how',k:['ازاي','كيف','how','how to play','طريقة اللعب','طريقه اللعب','بيتلعب ازاي','ابدا','start','اساسيات','rules','قواعد','شرح','help','مساعده','مساعدة','ايه اللعبه','ايه اللعبة','ايه ده','فيها ايه','ايه الالعاب','ايه الألعاب','الالعاب','games'],
 ar:'اللعبة فيها 5 ألعاب: الامبوستر (الأساسية)، القنبلة، خمّن الشخصية، Oops، والمليون. اضغط على أي لعبة من الرئيسية وابدأ، على نفس الموبايل أو أونلاين مع صحابك. اسألني عن قواعد أي لعبة، النقاط، الكوينز، الأصحاب، الأونلاين أو الإعدادات.',
 en:'There are 5 games: Imposter (the main one), Bomb, Guess the Character, Oops and Millionaire. Tap any game on the home screen, on the same phone or online with friends. Ask me about the rules of any game, scoring, coins, friends, online play or settings.'},
{id:'imp',k:['امبوستر','إمبوستر','جاسوس','imposter','spy','كلمه','كلمة','word','رئيسي','main game','فئات','فئه','فئة','categories','ميكس','mix'],
 ar:'لعبة الامبوستر: بتختار فئة (ميكس، وظائف، حيوانات، أماكن، دول، أكل) وكل اللاعبين ياخدوا نفس الكلمة ما عدا الامبوستر اللي بيشوف «أنت برّه». بتسألوا بعض أسئلة بالدور من غير ما تقولوا الكلمة، وبعدين بتصوّتوا على اللي شاكين فيه. لو اتكشف الامبوستر بيحاول يخمّن الكلمة من قايمة، ولو عرفها بيكسب. محتاج 3 لاعبين على الأقل.',
 en:'Imposter: pick a category (Mix, Jobs, Animals, Places, Countries, Food). Everyone gets the same word except the imposter, who sees "You are out". You ask each other questions in turns without saying the word, then vote on who you suspect. If caught, the imposter tries to guess the word from a list and wins if right. Needs at least 3 players.'},
{id:'score',k:['نقاط','نقطه','سكور','score','points','point','يكسب','فوز','win','اكسب','يحسب','بتحسب','يتحسب'],
 ar:'النقاط في الامبوستر: لو الامبوستر نجا من التصويت أو خمّن الكلمة صح ياخد 2 نقطة. لو اتكشف وغلط في الكلمة كل باقي اللاعبين ياخدوا نقطة. كمان بتكسب 10 كوين مع كل دور تكسبه في أي لعبة.',
 en:'Imposter scoring: if the imposter survives the vote or guesses the word, he gets 2 points. If he is caught and guesses wrong, every other player gets 1 point. You also earn 10 coins for every round you win in any game.'},
{id:'vote',k:['تصويت','صوت','vote','voting','تعادل','tie','شاكك','يصوت'],
 ar:'التصويت: كل لاعب بيمسك الموبايل بالدور ويختار مين شاكك فيه. لو حصل تعادل بيتعاد التصويت بين المتعادلين بس مرة واحدة.',
 en:'Voting: each player takes the phone in turn and picks who they suspect. On a tie, the vote is repeated once between the tied players only.'},
{id:'count',k:['عدد اللاعبين','كام لاعب','لاعبين','players','how many','minimum','اقل','حد ادني','كام واحد'],
 ar:'الامبوستر محتاج 3 لاعبين على الأقل. القنبلة لاعبين على الأقل. خمّن الشخصية لاعبين أو ضد الكمبيوتر. Oops من 2 لـ 4 لاعبين أو ضد الكمبيوتر. المليون من لاعب واحد. والأونلاين لحد 10 لاعبين في الغرفة.',
 en:'Imposter needs at least 3 players. Bomb needs at least 2. Guess the Character is 2 players or vs the computer. Oops is 2 to 4 players or vs the computer. Millionaire works from 1 player. Online rooms hold up to 10 players.'},
{id:'bot',k:['كمبيوتر','بوت','computer','bot','لوحدي','alone','solo','العب لوحدي','ضد الجهاز','روبوت','robot','مستوي','مستويات','level','levels','مراحل','زعيم','boss','صعوبه','صعوبة','difficulty'],
 ar:'اللاعب الكمبيوتر موجود في خمّن الشخصية وOops. في خمّن الشخصية فيه وضع مراحل فيه 50 مرحلة بتصعب، وكل 10 مراحل فيه زعيم أقوى بكتير، وكمان وضع كلاسيك (عادي، صعب، اكستريم). وفي Oops تقدر تلعب ضد 1 لـ 3 كمبيوتر بنفس المستويات.',
 en:'Computer player: in Guess the Character there is a 50-level mode that gets harder, with a much stronger boss every 10 levels, plus a classic mode (normal, hard, extreme). In Oops you can play against 1 to 3 computer opponents at the same levels.'},
{id:'bomb',k:['قنبله','قنبلة','bomb','فرقعه','تفرقع','فرقعة','انفجار'],
 ar:'القنبلة: بتختار أنواع الأسئلة (كرة القدم، أفلام، أكلات، أو عشوائي) وبعدين القنبلة بتتمرر بين اللاعبين. كل لاعب بيجاوب السؤال بسرعة ويضغط على القنبلة عشان يمررها للي بعده قبل ما تفرقع. اللي بتفرقع في إيده بيخسر الدور. لو السؤال صعب اضغط «صعبة، غيّر السؤال». محتاجة لاعبين على الأقل.',
 en:'Bomb: pick the question types (football, movies, food, or random), then the bomb is passed between players. Each player answers the question quickly and taps the bomb to pass it on before it explodes. Whoever holds it when it explodes loses the round. Stuck on a question? Tap "Too hard, change it". Needs at least 2 players.'},
{id:'guess',k:['خمن الشخصيه','خمن الشخصية','شخصيه','شخصية','guess who','character','guess the character','تخمين','اسال','وجوه','شبكه','شبكة','نظاره','نظارة','شعر'],
 ar:'خمّن الشخصية: كل لاعب بيختار شخصية سرية من الشبكة. بالدور بتسأل سؤال عن شكل شخصية الخصم (لون الشعر، نظارة، تسريحة...) والإجابة أيوه/لا، وبعدين بتشيل الشخصيات اللي مش مناسبة. لما تكون متأكد اضغط على الشخصية وأكّد التخمين. أول واحد يخمّن صح يكسب، والتخمين الغلط بيخسّرك. تلعب ضد صاحبك على نفس الجهاز، أونلاين، أو ضد الكمبيوتر بمراحل ومستويات.',
 en:'Guess the Character: each player secretly picks a character from the grid. In turns you ask a yes/no question about the opponent\'s character (hair color, glasses, hair style...), then flip down characters that no longer fit. When sure, tap a character and confirm your guess. The first correct guess wins; a wrong guess loses. Play against a friend on the same device, online, or against the computer in levels and classic modes.'},
{id:'mil',k:['مليون','المليون','millionaire','سؤال','اسئله','أسئلة','questions','جوايز','prize','لايف','جايزه','جايزة','فلوس المليون'],
 ar:'المليون: كل لاعب بيجاوب أسئلة بالدور على نفس الموبايل، وكل سؤال ليه وقت (بيبدأ حوالي 22 ثانية وبيقل كل ما تصعب). بتختار المواضيع (ثقافة عامة، كورة، أعلام الدول، أفلام وكرتون، جغرافيا)، والصعوبة (متدرج من عادي لاكستريم أو عادي/صعب/اكستريم ثابت)، وعدد الأسئلة لكل لاعب (5 أو 8 أو 10). الجايزة بتكبر مع كل سؤال لحد المليون، وأكتر لاعب جايزة في الآخر هو الكسبان. من لاعب واحد وفيه أونلاين كمان.',
 en:'Millionaire: each player answers questions in turn on the same phone, and every question is timed (about 22 seconds, less as it gets harder). You pick the topics (general knowledge, football, country flags, movies and cartoons, geography), the difficulty (ladder from normal to extreme, or fixed normal/hard/extreme), and questions per player (5, 8 or 10). The prize grows with each question up to a million, and the biggest total wins. Works from 1 player and has online play too.'},
{id:'oops',k:['oops','اوبس','أوبس','كروت','كارت','cards','card','بيدق','بيادق','زحليقه','زحليقة','قلعه','قلعة','لوحه','لوحة','board','pawn'],
 ar:'Oops: لعبة كروت وبيادق. كل لاعب معاه 3 بيادق، وفي دورك بتسحب كارت وتحرّك بيدق: كروت +1 لـ +5 و+12 بتقدّم أو تخرج بيدق من البيت، -1 و-2 بترجع للخلف، SWAP بتبدّل مكانك مع بيدق خصم، وOOPS! بترجّع بيدق خصم للبيت. فيه زحاليق بتنزّلك لو وقفت على أولها. البيدق يلف لفة وبعدين يدخل ممر قلعته، ولازم توصل القلعة بالعدد المظبوط. أول واحد يوصّل بيادقه الثلاثة يكسب. من 2 لـ 4 لاعبين أو ضد الكمبيوتر بمستويات.',
 en:'Oops: a cards-and-pawns board game. Each player has 3 pawns; on your turn you draw a card and move: +1 to +5 and +12 move forward or bring a pawn out, -1 and -2 move back, SWAP trades places with an opponent\'s pawn, and OOPS! sends an opponent\'s pawn home. Slides drag you down if you land on their start. A pawn goes once around the board, enters its castle lane, and must reach the castle by exact count. First to bring all 3 pawns home wins. 2 to 4 players or vs the computer with levels.'},
{id:'dev',k:['مين عمل','مين عامل','مين اللي عمل','مطور','مطوره','المطور','صاحب اللعبه','صاحب اللعبة','who made','who created','who built','developer','creator','made the game','made this'], ar:'Imposter Squad من تطوير عبدالرحمن يوسف — هو اللي عمل اللعبة وكل ألعابها. لو عندك اقتراح أو لقيت مشكلة، قوله وهو هيشوفها.', en:'Imposter Squad is made by Abdelrahman Youssef — he built the game and all of its modes. If you have a suggestion or found a bug, tell him and he will look at it.'},
{id:'shop',k:['محل','متجر','شوب','shop','store','اشتري','شراء','buy','ثيم','ثيمات','theme','themes','لون اسمي','اسم ذهبي','gold name','اطار','إطار','frame','سكن','skin','skins','كوينز اصرف','spend coins'],
 ar:'محل الكوينز 🛍️: اضغط على عداد الكوينز (🪙) فوق في الرئيسية وهيفتح المحل على طول. فيه ثيمات، ألوان للاسم (منها الاسم الذهبي)، إطارات للصورة، وظهور كروت Oops. اشتري الحاجة مرة واحدة وبتفضل معاك، واضغط عليها تاني عشان تفعّلها أو تشيلها. الأسعار من 120 لـ 300 كوين.',
 en:'Coin shop 🛍️: tap the coin counter (🪙) at the top of the home screen and the shop opens right there. It has themes, name colors (including the gold name), avatar frames and Oops card backs. Buy once and keep it forever; tap again to equip or unequip. Prices run from 120 to 300 coins.'},
{id:'daily',k:['تحديات','تحدي','يومي','يوميه','يومية','daily','challenge','challenges','مهمه','مهمة','missions','كويز يومي','ريوارد'],
 ar:'تحديات اليوم 🎯: في الرئيسية تحت المكافأة اليومية هتلاقي 3 تحديات بتتغير كل يوم وبتتصفّر نص الليل. أمثلة: العب 3 جولات إمبوستر، اكسب جولتين خمّن الشخصية، اكسب جولة أونلاين. أول ما تخلّص تحدي الكوينز بتتضاف لوحدها (من 10 لـ 40 كوين لكل تحدٍ).',
 en:'Daily challenges 🎯: on the home screen, under the daily bonus, there are 3 challenges that change every day and reset at local midnight. Examples: play 3 Imposter rounds, win 2 Guess the Character rounds, win an online round. When you finish one, the coins are added automatically (10 to 40 coins each).'},
{id:'friends',k:['صحاب','اصحاب','صديق','صاحبي','اضيف','اضافه','اضافة','friends','friend','add friend','buddy','mate','username','يوزر','اسم المستخدم','دعوه','عزومه','invite','مين اونلاين','who is online','متصل','offline','اوفلاين'],
 ar:'الأصحاب 👥: اضغط زر 👥 في الرئيسية وابدأ كضيف أو سجّل بجوجل، واختار اسم مستخدم (حروف إنجليزي صغيرة وأرقام و _ من 3 لـ 16). اكتب اسم صاحبك واضغط «إضافة صديق». هتشوفه في القايمة بنقطة خضرا لو أونلاين (يعني فاتح اللعبة من أقل من دقيقة تقريباً) أو رمادي لو أوفلاين. لو أونلاين اضغط «العب معاه»: بتتفتح غرفة وبيوصله عزومة يضغط عليها وينضم.',
 en:'Friends 👥: tap the 👥 button on the home screen, start as a guest or sign in with Google, and choose a username (lowercase English letters, numbers and _, 3 to 16 characters). Type your friend\'s username and tap "Add friend". They show in the list with a green dot when online (meaning they had the game open in about the last minute) or grey when offline. If they are online tap "Play with them": a room opens and they get an invite they can tap to join.'},
{id:'online',k:['اونلاين','أونلاين','online','غرفه','غرفة','room','كود','code','رابط','link','عن بعد','multiplayer','هوست','host','انضم','join','سيرفر'],
 ar:'اللعب أونلاين: اضغط «أونلاين» من أي لعبة، اكتب اسمك وأنشئ غرفة، وابعت كود الغرفة (5 حروف) أو رابطها لصحابك عشان ينضموا. الغرفة بتشيل لحد 10 لاعبين والهوست هو اللي بيبدأ الجولة. الأربع ألعاب متاحين أونلاين: الامبوستر، خمّن الشخصية، Oops والمليون. وتقدر كمان تعزم صاحبك مباشرة من زر 👥 الأصحاب.',
 en:'Playing online: tap "Online" from any game, enter your name and create a room, then send the 5-letter room code or its link to your friends so they can join. Rooms hold up to 10 players and the host starts the round. All four games work online: Imposter, Guess the Character, Oops and Millionaire. You can also invite a friend directly from the 👥 Friends button.'},
{id:'coin',k:['كوينز','كوين','عمله','عملة','فلوس','coins','coin','money','مكافاه','مكافأة','يومي','daily','bonus','اعلان','إعلان','ad','ads','ادز','اكسب كوينز','earn','spend','يصرف','اصرف','اجمع'],
 ar:'الكوينز 🪙: عملة اللعبة. بتكسب 10 كوين مع كل دور تكسبه في أي لعبة، و10 كمان لما تكسب مرحلة في خمّن الشخصية. المكافأة اليومية بتبدأ بـ 25 كوين وبتزيد 5 كل يوم تدخل فيه ورا بعض لحد 50 كوين. وكمان تقدر تاخد 40 كوين لما تشاهد إعلان للآخر. بتصرفها على: كارت زيادة في Oops (20 كوين، أوفلاين)، وسؤال زيادة في خمّن الشخصية (20 كوين، أوفلاين)، وتخطي مرحلة في خمّن الشخصية بإعلان أو بـ40 كوين، وتخطي أي مرحلة في المليون بـ40 كوين كمان. اضغط على عداد الكوينز فوق عشان تشوف كل التفاصيل.',
 en:'Coins 🪙: the in-game currency. You earn 10 coins for every round you win in any game, plus 10 when you win a level in Guess the Character. The daily bonus starts at 25 coins and grows by 5 for each day in a row you come back, up to 50. You can also get 40 coins by watching an ad all the way through. Spend them on an extra card in Oops (20 coins, offline), an extra question in Guess the Character (20 coins, offline), skipping a Guess the Character level by watching an ad or for 40 coins, and skipping any Millionaire level for 40 coins too. Tap the coins counter at the top for all the details.'},
{id:'account',k:['حساب','اسجل','سجل','account','جوجل','google','تسجيل','دخول','sign in','login','log in','ضيف','guest','خروج','sign out','logout','احفظ','تتحفظ','sync','جهاز تاني','موبايل تاني'],
 ar:'الحساب: تقدر تلعب كضيف من غير تسجيل، أو تسجّل دخول بجوجل من الزر اللي فوق في الرئيسية. التسجيل بيحفظ الكوينز بتاعتك على أي جهاز تفتح منه. عشان تسجّل خروج اضغط على صورة حسابك فوق وبعدين «تسجيل الخروج».',
 en:'Account: you can play as a guest with no sign-up, or sign in with Google from the button at the top of the home screen. Signing in keeps your coins saved on any device you open. To sign out, tap your account picture at the top, then "Sign out".'},
{id:'bell',k:['الجرس','جرس','اشعار','اشعارات','notification','notifications','bell','ايه الجديد','الجديد','updates','تحديث','تحديثات','what is new'],
 ar:'الجرس 🔔: اللي فوق في الرئيسية. بيوريك إشعار لما صاحب يبقى أونلاين وانت فاتح اللعبة، وكمان «إيه الجديد» فيه آخر التحديثات اللي اتضافت للعبة. النقطة الحمرا على الجرس معناها فيه حاجة جديدة متشافتش.',
 en:'The bell 🔔 at the top of the home screen shows a notification when a friend comes online while you have the game open, plus "What is new" with the latest updates added to the game. A red dot on the bell means there is something you have not seen yet.'},
{id:'settings',k:['صوت','اهتزاز','sound','vibration','اعدادات','إعدادات','settings','جوده','جودة','quality','حركه','حركة','فريمات','بطاريه','بطارية','ثيم','theme','دارك','dark','لايت','light','وضع','تيك توك','فيسبوك','tiktok','facebook','تابعنا'],
 ar:'الإعدادات ⚙️: من الزر اللي فوق في الرئيسية تقدر تقفل الصوت والاهتزاز، وتظبط الجودة (عالية، متوسطة، منخفضة) والحركة (60 أو 30 فريم أو بدون) لو جهازك ضعيف أو عايز توفّر بطارية. وزر القمر 🌓 في الرئيسية بيقلّب بين الوضع الداكن والفاتح. وتحت في الإعدادات فيه روابط تيك توك وفيسبوك تحت «تابعنا».',
 en:'Settings ⚙️ from the button at the top of the home screen: turn sound and vibration off, and set quality (high, medium, low) and motion (60 or 30 fps, or off) to save battery or run smoother on weak devices. The moon button 🌓 on the home screen switches between dark and light mode. At the bottom of Settings there are TikTok and Facebook links under "Follow us".'},
{id:'lang',k:['لغه','لغة','language','انجليزي','english','عربي','arabic','ترجمه','ترجمة'],
 ar:'اللغة: زرار واحد فوق في الرئيسية (🌐 العربية أو 🌐 English). اضغطه واللعبة كلها بتتبدّل بين العربي والإنجليزي.',
 en:'Language: one button at the top of the home screen (🌐 العربية or 🌐 English). Tap it and the whole game switches between Arabic and English.'},
{id:'release',k:['نزلت','نزل','اصدار','إصدار','تاريخ','امتى','امتي','متي','release','released','launch','launched','when','version','نسخه','نسخة','اتعملت','اتنشرت','قديمه','جديده'],
 ar:'اللعبة اتنشرت أول مرة يوم 23 نوفمبر 2026، وبتتحدّث باستمرار. آخر التحديثات بتتعرض في الجرس 🔔 تحت «إيه الجديد».',
 en:'The game was first released on November 23, 2026, and it is updated regularly. The latest updates show up in the bell 🔔 under "What is new".'},
{id:'where',k:['فين','فين العب','فين ألعب','where','لينك','links','الموقع','موقع','website','site','github','جيت','ايتش','itch','اتش','العبها فين','ابلعب منين','رابط اللعبه','رابط اللعبة'],
 ar:'تقدر تلعب اللعبة من الموقع مباشرة: '+SITE+' أو على صفحة itch: '+ITCH+' اللعبة شغالة من المتصفح من غير تحميل.',
 en:'You can play the game directly on the website: '+SITE+' or on the itch page: '+ITCH+' It runs in the browser with no download.'},
{id:'apk',k:['apk','ابك','ايه بي كيه','تطبيق','app','تحميل','download','اندرويد','android','متجر','play store','بلاي ستور','جوجل بلاي','نزل اللعبه','نزل اللعبة','احمل','حمّل','هات اللعبه','ملف'],
 ar:'فيه نسخة أندرويد (APK) تقدر تحمّلها من هنا: '+APK+' بعد ما تحمّل الملف افتحه، ولو الموبايل طلب إذن التثبيت من مصادر غير معروفة فعّله مرة واحدة. ولو عايز تلعب من غير تحميل، اللعبة شغالة من المتصفح على طول.',
 en:'There is an Android version (APK) you can download here: '+APK+' After downloading, open the file, and if your phone asks for permission to install from unknown sources, allow it once. Or play right away in the browser with no download.'},
{id:'dev',k:['مين عمل','مين صنع','مين اللي عمل','مين صاحب','المطور','مطور','صانع','عمل اللعبه','عمل اللعبة','developer','creator','who made','who created','who built','made by','author','owner','صاحب اللعبه','صاحب اللعبة','تواصل','contact','عبدالرحمن','abdelrahman'],
 ar:'اللعبة من تطوير عبدالرحمن يوسف (Abdelrahman Youssef). للمتابعة، فيه روابط تيك توك وفيسبوك في الإعدادات ⚙️ تحت «تابعنا».',
 en:'The game was made by Abdelrahman Youssef. To follow the game, there are TikTok and Facebook links in Settings ⚙️ under "Follow us".'},
];
const TOP={ar:'الامبوستر · النقاط · التصويت · القنبلة · خمّن الشخصية · المليون · Oops · الكوينز · الأصحاب · أونلاين · اللاعب الكمبيوتر · الإعدادات · فين ألعب · تحميل APK · مين عمل اللعبة · معاك كام كوين · واقف في أنهي مرحلة',en:'Imposter · scoring · voting · Bomb · Guess the Character · Millionaire · Oops · coins · friends · online · computer player · settings · where to play · APK download · who made the game · your coins · your level'};
function lev(a,b){if(Math.abs(a.length-b.length)>1)return 2;const m=a.length,n=b.length;const d=[];for(let i=0;i<=m;i++){d[i]=[i]}for(let j=0;j<=n;j++){d[0][j]=j}for(let i=1;i<=m;i++)for(let j=1;j<=n;j++){d[i][j]=Math.min(d[i-1][j]+1,d[i][j-1]+1,d[i-1][j-1]+(a[i-1]===b[j-1]?0:1))}return d[m][n]}
function score(q,e){let s=0;const nq=' '+norm(q)+' ';const toks=nq.trim().split(' ').filter(x=>x);e.k.forEach(k=>{const nk=norm(k);if(!nk)return;const hit=nk.length<=3&&/^[a-z0-9 ]+$/.test(nk)?nq.indexOf(' '+nk+' ')>=0:nq.indexOf(nk)>=0;if(hit){s+=nk.length>3?2:1;return}if(nk.length>=4&&nk.indexOf(' ')<0&&toks.some(w=>w.length>=3&&lev(w,nk)<=1))s+=1});return s}
function has(q,ws){q=q.toLowerCase();return ws.some(w=>q.includes(w))}
function personal(q){
 const ar=AR();
 if(has(q,['ايه الجديد','إيه الجديد','الجديد','اخر تحديث','آخر تحديث','اخر التحديثات','whats new',"what's new",'what is new','latest updates','last updates'])){
  return (async()=>{
   let cl=null;
   try{if(typeof NW!=='undefined'&&NW&&NW.cl)cl=NW.cl}catch(e){}
   if(!cl){try{const r=await fetch('changelog.json',{cache:'no-cache'});if(r.ok)cl=await r.json()}catch(e){}}
   const it=(cl&&cl.items)||[];
   if(!it.length)return ar?'لسه مفيش تحديثات مسجلة. بص على الجرس 🔔 من وقت للتاني عشان تعرف كل جديد.':'No updates recorded yet. Check the bell 🔔 now and then to see what is new.';
   const n=Math.min(3,it.length);
   const lines=it.slice(0,n).map(i=>ar?(i.ar||i.en):(i.en||i.ar)).join(' • ');
   return (ar?'آخر التحديثات في اللعبة: ':'Latest updates in the game: ')+lines+(ar?' — افتح الجرس 🔔 فوق عشان تشوف كل التحديثات.':' - open the bell 🔔 at the top to see all of them.');
  })();
 }
 if(has(q,['اصحابي','أصحابي','صحابي','my friends','مين اونلاين','مين متصل','who is online',"who's online",'عندي كام صاحب'])){
  return (async()=>{
   const u=(typeof fbUser==='function')?fbUser():null;
   if(!u)return ar?'الأصحاب بيتحفظوا في حسابك مش على الموبايل. سجّل دخول من زر 👥 في الرئيسية وبعدين اسألني تاني وهقولك مين أصحابك ومين أونلاين.':'Friends are saved in your account, not on the device. Sign in from the 👥 button on the home screen, then ask me again and I will tell you who your friends are and who is online.';
   try{
    await fbReady();
    const s=await FBDB.collection('friends').doc(u.uid).collection('list').get();
    if(s.empty)return ar?'لسه مفيش عندك أصحاب. من شاشة الأصحاب اكتب اسم صاحبك واضغط «إضافة صديق».':'You have no friends yet. On the friends screen, type your friend\'s username and tap "Add friend".';
    const items=await Promise.all(s.docs.map(async d=>{
     let on=false,name=(d.data()&&d.data().name)||d.id;
     try{const p=await FBDB.collection('presence').doc(d.id).get();if(p.exists){on=Date.now()-(p.data().last||0)<75000;name=p.data().name||name}}catch(e){}
     return {name,on};
    }));
    items.sort((a,b)=>(b.on-a.on)||String(a.name).localeCompare(String(b.name)));
    const list=items.map(f=>(f.on?'🟢 ':'⚪ ')+f.name).join('، ');
    return ar?`عندك ${items.length} ${items.length===1?'صاحب':'أصحاب'}: ${list}. 🟢 يعني أونلاين دلوقتي.`:`You have ${items.length} friend${items.length>1?'s':''}: ${list}. 🟢 means online right now.`;
   }catch(e){
    return ar?'مش قادر أجيب قائمة الأصحاب دلوقتي (محتاجة نت). جرّب تاني بعد شوية.':'I cannot load your friends right now (it needs internet). Try again in a bit.';
   }
  })();
 }
 if(has(q,['واقف في','وصلت لحد','مرحلتي','المستوى بتاعي','مستواي','جاي فين','أنهي مرحلة','انهي مرحلة','رحلتي','my level','what level am i','تقدمي','my progress'])){
  const l=(typeof GWP!=='undefined')?GWP:1;
  const gw=l>=51?(ar?'خلّصت كل مراحل خمّن الشخصية الـ 50 🏆':'you finished all 50 Guess the Character levels 🏆'):(ar?`انت واقف عند مرحلة ${l} من 50 في خمّن الشخصية`:`you are on level ${l} of 50 in Guess the Character`);
  let t=ar?`${gw}.`:`${gw}.`;
  try{
   if(typeof STK!=='undefined'){
    const parts=[];
    if(STK.gw&&(STK.gw.c||STK.gw.b))parts.push(ar?`سلسلة انتصاراتك ضد الكمبيوتر في خمّن الشخصية: ${STK.gw.c} (الأفضل: ${STK.gw.b})`:`your win streak vs the computer in Guess the Character: ${STK.gw.c} (best: ${STK.gw.b})`);
    if(STK.oops&&(STK.oops.c||STK.oops.b))parts.push(ar?`وفي Oops: ${STK.oops.c} (الأفضل: ${STK.oops.b})`:`and in Oops: ${STK.oops.c} (best: ${STK.oops.b})`);
    if(parts.length)t+=' '+parts.join(' ')+'.';
   }
  }catch(e){}
  t+=ar?' البيانات دي محفوظة على جهازك بس.':' This is saved on your device only.';
  return t;
 }
 if(has(q,['الستريك','ستريك','سلسلة الايام','سلسلة الأيام','سلسلتي','my streak','daily streak'])){
  try{
   const g=dailyGet();const s=dailyNextStreak();const due=g.d!==dstr(0);
   let t=ar?(due?`سلسلة دخولك اليومي: ${g.s||s} يوم 🔥 ومكافأة النهاردة مستنيةك: ${dailyAmt()} كوين — خدها من الرئيسية.`:`سلسلة دخولك اليومي: ${g.s} يوم 🔥 وخدت مكافأة النهاردة ✔ ارجع بكرة لسلسلة ${g.s+1}.`):`your daily login streak is ${g.s||s} day(s) 🔥`;
   if(!ar)t+=due?` and today\'s bonus is waiting: ${dailyAmt()} coins, grab it on the home screen.`:` and you already claimed today\'s bonus ✔ come back tomorrow.`;
   return t;
  }catch(e){}
 }
 if(has(q,['معايا كام','معايا كوينز','عندي كام كوين','عندي كوينز','رصيدي','فلوسي','كوينزي','كوينز بتاعتي','my coins','my balance','how many coins'])){
  let t=ar?`معاك دلوقتي ${COINS} كوين 🪙`:`You have ${COINS} coins 🪙 right now.`;
  try{
   const g=dailyGet();const due=g.d!==dstr(0);const s=dailyNextStreak();
   t+=ar?(due?` ومكافأتك اليومية مستنيةك: ${dailyAmt()} كوين${s>1?` (سلسلة ${s} يوم 🔥)`:''} — خدها من الرئيسية.`:` وخدت مكافأة النهاردة ✔`):(due?` Your daily bonus is waiting: ${dailyAmt()} coins${s>1?` (${s} day streak 🔥)`:''}, grab it on the home screen.`:` You already claimed today's bonus ✔`);
  }catch(e){}
  t+=ar?' الرصيد محفوظ على جهازك، ولو مسجّل بجوجل بيتزامن على أجهزتك.':' The balance is saved on your device, and syncs across your devices if you sign in with Google.';
  return t;
 }
 return null;
}
function tail(t,ar){
 if(!t||typeof t!=='string')return t;
 if(t.length<150)return t;
 const pool=ar?[' اتفضل! 😊',' تحب تسأل عن حاجة تانية؟ 🙂',' 🎮']:[' There you go! 😊',' Anything else you want to know? 🙂',' 🎮'];
 return t+pool[Math.floor(Math.random()*pool.length)];
}

const WT={
 imp:[
  ['اختار فئة من الرئيسية (ميكس، وظائف، حيوانات، أماكن، دول، أكل).','Pick a category from the home screen (Mix, Jobs, Animals, Places, Countries, Food).'],
  ['ضيف اللاعبين — 3 على الأقل — وكل واحد ياخد الموبايل يشوف كلمته.','Add the players (at least 3); each one takes the phone to see their word.'],
  ['الامبوستر بيشوف «أنت برّه» والباقي بيشوفوا نفس الكلمة.','The imposter sees "You are out"; everyone else sees the same word.'],
  ['بالدور كل لاعب يسأل سؤال عن الكلمة من غير ما يقولها.','In turns, each player asks a question about the word without saying it.'],
  ['بعد كده صوتوا: مين شاكك فيه؟ لو تعادل يتعاد التصويت بين المتعادلين.','Then vote: who do you suspect? A tie is re-voted between the tied players only.'],
  ['لو الامبوستر اتكشف بيحاول يخمّن الكلمة — لو عرفها كسب، لو غلط الباقي بياخدوا نقطة.','If caught, the imposter tries to guess the word: right wins, wrong gives the others a point.']
 ],
 bomb:[
  ['اختار أنواع الأسئلة (كرة، أفلام، أكلات، أو عشوائي).','Pick the question types (football, movies, food, or random).'],
  ['القنبلة بتبدأ والوقت شغال.','The bomb starts and the timer runs.'],
  ['اللي معاه الموبايل بيجاوب السؤال بسرعة ويضغط على القنبلة يمررها.','Whoever holds the phone answers fast and taps the bomb to pass it.'],
  ['اللي القنبلة تفرقع في إيده يخسر الجولة.','Whoever is holding it when it explodes loses the round.']
 ],
 gw:[
  ['كل لاعب بيختار شخصية سرية من الشبكة من غير ما التاني يشوف.','Each player secretly picks a character from the grid without the other seeing.'],
  ['بالدور اسأل سؤال أيوه/لا عن شكل شخصية الخصم (شعر، نظارة، تسريحة).','In turns ask a yes/no question about the opponent character (hair, glasses, hair style).'],
  ['اشطب الشخصيات اللي مستبعدة من الشبكة.','Flip down the characters that no longer fit.'],
  ['لما تتأكد اضغط على الشخصية واختار تأكيد التخمين.','When sure, tap the character and confirm the guess.'],
  ['اللي يخمّن شخصية التاني صح الأول يكسب.','Whoever guesses the other character right first wins.']
 ],
 oops:[
  ['كل لاعب عنده 3 بيادق في البيت.','Each player has 3 pawns at home.'],
  ['في دورك اسحب كارت: +1 لـ +5 و+12 بتحرّك أو تطلّع بيدق، -1 و-2 بترجع، SWAP بتبدّل، وOOPS! بترجّع بيدق الخصم.','On your turn draw a card: +1 to +5 and +12 move or bring a pawn out, -1 and -2 move back, SWAP trades, and OOPS! sends an opponent pawn home.'],
  ['اضغط على البيدق اللي عايز تحرّكه، ولو الكارت هجومي اضغط على بيدق الخصم.','Tap the pawn you want to move; for attack cards tap the opponent pawn.'],
  ['أول واحد يوصل كل بيادقه للقلعة يكسب.','First to get all pawns to the castle wins.']
 ],
 mil:[
  ['اختار المواضيع والصعوبة وعدد الأسئلة.','Pick the topics, difficulty and number of questions.'],
  ['كل لاعب بيجاوب بالدور على نفس الموبايل.','Each player answers in turn on the same phone.'],
  ['كل سؤال له وقت 25 ثانية — لما يخلص السؤال بيتقفل.','Every question has 25 seconds; when it runs out the question closes.'],
  ['الإجابة الصح بتزود الفلوس، والغلط بيوقف دورك.','A right answer grows the prize; a wrong one ends your turn.'],
  ['اللي يجمع أعلى مبلغ في الآخر يكسب.','Highest total at the end wins.']
 ]
};
function gameOf(t){
 if(/مليون|millionaire/.test(t))return{id:'mil',ar:'المليون',en:'Millionaire',open:()=>milOpen()};
 if(/قنبله|قنبلة|bomb/.test(t))return{id:'bomb',ar:'القنبلة',en:'Bomb',open:()=>bombOpen()};
 if(/خمن|خمّن|guess/.test(t))return{id:'gw',ar:'خمّن الشخصية',en:'Guess the Character',open:()=>guessHome()};
 if(/oops|اوبس|أوبس/.test(t))return{id:'oops',ar:'Oops',en:'Oops',open:()=>oopsHome()};
 if(/امبوستر|إمبوستر|imposter|جاسوس/.test(t))return{id:'imp',ar:'الامبوستر',en:'Imposter',open:()=>cats()};
 return null;
}
function rexCmd(q){
 const t=norm(q),ar=AR(),g=gameOf(t);
 if(/(اسمي ايه|اسمي إيه|فاكر اسمي|اسمى ايه|what.?s my name|what is my name|do you know my name)/.test(t)){
  const n=nmGet();
  return n?(ar?'اسمك '+n+' 🤝':'Your name is '+n+' 🤝'):(NMWAIT=true,nmAsk(ar));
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
  const txt=ar?('تعالى نلعب Imposter Squad 🎮\n'+link+(code?'\nكود الغرفة: '+code:'')+'\nببلاش ومن غير تسجيل، افتح اللينك وابدأ')
                 :('Come play Imposter Squad 🎮\n'+link+(code?'\nRoom code: '+code:'')+'\nFree, no sign-up. Open the link and play');
  const url='https://wa.me/?text='+encodeURIComponent(txt);
  try{const a=document.createElement('a');a.href=url;a.target='_blank';a.rel='noopener';a.click()}catch(e){}
  setTimeout(()=>{try{navigator.clipboard&&navigator.clipboard.writeText(txt)}catch(e){}},700);
  return ar?('فتحتلك واتساب برسالة دعوة جاهزة'+(code?' فيها كود الغرفة '+code:'')+' — اضغط إرسال وخلاص 👌\nولو واتساب مفتحش، الرسالة اتنسخت، الصقها في أي مكان.')
            :('I opened WhatsApp with a ready invite'+(code?' including room code '+code:'')+' — just tap send 👌\nIf WhatsApp did not open, the text is copied so you can paste it anywhere.');
 }
 if(g&&/(افتح|شغل|يلا نلعب|open|play|start)/.test(t)){
  setTimeout(()=>{try{g.open()}catch(e){}},500);
  return ar?'تمام، فتحتلك '+g.ar+' 🎮':'Opening '+g.en+' 🎮';
 }
 if(g&&/(اشرح|خطوه|خطوة|walkthrough|steps|how do i play|ازاي العب|علمني)/.test(t)){
  const steps=WT[g.id]||[];
  return (ar?'خطوات '+g.ar+' خطوة بخطوة:\n':'How '+g.en+' works, step by step:\n')+steps.map((s,i)=>(i+1)+'. '+(ar?s[0]:s[1])).join('\n');
 }
 if(/(اقترح|اقتراح|اعمل ايه|أعمل إيه|اعمل ايوه|العب ايه|ألعب إيه|العب ايوه|suggest|what should i play|what now|what next)/.test(t)){
  const tips=[];
  try{if(typeof dailyDue==='function'&&dailyDue())tips.push(ar?'خد مكافأتك اليومية الأول 🎁 ('+dailyAmt()+' 🪙)':'Grab your daily bonus first 🎁 ('+dailyAmt()+' 🪙)')}catch(e){}
  try{
   const x=dchGet(),list=dchToday();
   const near=list.filter(c=>!x.c[c.id]&&(+x.p[c.id]||0)>0).sort((a,b)=>((+x.p[b.id]||0)/b.goal)-((+x.p[a.id]||0)/a.goal))[0];
   if(near){const need=near.goal-(+x.p[near.id]||0);tips.push(ar?'تحدي «'+near.ar+'» ناقصك فيه '+need+' — '+near.coin+' 🪙':'Your challenge "'+near.en+'" needs '+need+' more — '+near.coin+' 🪙')}
   else if(list.length)tips.push(ar?'ابدأ تحدي «'+list[0].ar+'» النهارده — '+list[0].coin+' 🪙':'Start today\'s "'+list[0].en+'" — '+list[0].coin+' 🪙');
  }catch(e){}
  try{
   const x=shopGet(),left=SHOP_ITEMS.filter(i=>!x.o[i.id]&&i.p<=COINS).sort((a,b)=>a.p-b.p)[0];
   if(left)tips.push(ar?'معاك '+COINS+' 🪙 وتقدر تشتري «'+left.ar+'» بـ'+left.p+' 🪙':'You have '+COINS+' 🪙 and can afford "'+left.en+'" for '+left.p+' 🪙');
  }catch(e){}
  tips.push(ar?'لو معاك حد: جولة سريعة قنبلة أو Oops 👥':'If someone is with you: a quick Bomb or Oops round 👥');
  tips.push(ar?'لوحدك: خمّن الشخصية ضد الكمبيوتر أو المليون 🎯':'Alone: Guess the Character vs the computer, or Millionaire 🎯');
  const nm=nmGet();
  return (ar?(nm?'اقتراحاتي يا '+nm+':\n':'اقتراحاتي:\n'):(nm?'My suggestions, '+nm+':\n':'My suggestions:\n'))+tips.map(t=>'• '+t).join('\n');
 }
 if(/(تحديات|تحدي|challenges|challenge progress|تقدمي)/.test(t)&&typeof dchToday==='function'){
  const x=dchGet(),list=dchToday();
  return (ar?'تحديات اليوم 🎯 (بتتصفّر نص الليل):\n':'Today challenges 🎯 (reset at midnight):\n')+list.map(c=>{
   const v=Math.min(c.goal,+x.p[c.id]||0),done=!!x.c[c.id];
   return (done?'✅ ':'▫️ ')+(ar?c.ar:c.en)+' — '+(done?(ar?'خلص':'done'):v+'/'+c.goal)+' · +'+c.coin+' 🪙';
  }).join('\n');
 }
 if(/(اجيب ايه|أجيب إيه|انصحني|shop advice|what to buy|اقترح)/.test(t)&&typeof SHOP_ITEMS!=='undefined'){
  const x=shopGet(),own=x.o||{},left=SHOP_ITEMS.filter(i=>!own[i.id]).sort((a,b)=>a.p-b.p);
  if(!left.length)return ar?'انت شاري كل حاجة في المحل 😎 وفر كوينزك لبكرة.':'You own everything in the shop 😎 save your coins.';
  const pick=left.filter(i=>i.p<=COINS).slice(0,3);
  if(!pick.length){const c=left[0];return ar?'معاك '+COINS+' 🪙. أرخص حاجة ناقصة «'+c.ar+'» بـ'+c.p+' 🪙 — ناقصك '+(c.p-COINS)+' كوين. اكسب جولة أو خد مكافأة اليوم وارجع.':'You have '+COINS+' 🪙. Cheapest missing item is "'+c.en+'" for '+c.p+' 🪙 — '+(c.p-COINS)+' short.'}
  return (ar?'معاك '+COINS+' 🪙. أقترح:\n':'You have '+COINS+' 🪙. I would get:\n')+pick.map(i=>'• '+(ar?i.ar:i.en)+' — '+i.p+' 🪙').join('\n');
 }
 if(/(اعمل غرفه|اعمل غرفة|غرفه جديده|create room|new room|هات كود)/.test(t)&&typeof onOpen==='function'){
  setTimeout(()=>{try{onOpen('imp');const f=document.getElementById('olname');if(f&&typeof olSaved==='function')f.value=olSaved();if(typeof olCreate==='function')olCreate()}catch(e){}},500);
  return ar?'فتحتلك اللوبي وبدأت إنشاء غرفة — الكود بيظهر جوه اللوبي، انسخه وابعته لصحابك 📋':'Opened the lobby and started creating a room — the code shows in the lobby, copy it and send it to your friends 📋';
 }
 if(/(انجليزي|english|عربي|arabic|غير اللغه|غير اللغة|change language)/.test(t)&&typeof setLang==='function'){
  const to=/انجليزي|english/.test(t)?'en':'ar';
  setTimeout(()=>{try{setLang(to)}catch(e){}},400);
  return to==='en'?'Switching to English 🌐':'بحوّلك للعربي 🌐';
 }
 if(/(دارك|لايت|dark|light|ثيم|theme|الوان|ألوان)/.test(t)){
  if(typeof SHOP_ITEMS!=='undefined'&&/(ذهبي|gold)/.test(t)&&shopItem('th_gold')&&shopOwned('th_gold')){setTimeout(()=>shopEquip('th_gold'),400);return ar?'فعّلتلك الثيم الذهبي ✨':'Gold theme equipped ✨'}
  if(/(دارك|dark)/.test(t)){setTimeout(()=>{try{document.documentElement.setAttribute('data-theme','dark');localStorage.setItem('theme','dark')}catch(e){}},400);return ar?'الوضع الداكن اتفعّل 🌙':'Dark mode on 🌙'}
  if(/(لايت|light)/.test(t)){setTimeout(()=>{try{document.documentElement.setAttribute('data-theme','light');localStorage.setItem('theme','light')}catch(e){}},400);return ar?'الوضع الفاتح اتفعّل ☀️':'Light mode on ☀️'}
  if(typeof shopOpen==='function'){setTimeout(()=>{try{shopOpen()}catch(e){}},400);return ar?'فتحتلك المحل 🛍️ — فيه ثيمات وألوان':'Opened the shop 🛍️ — themes and colors inside'}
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
  const ar0=AR(),n=nmGet();
  let extra='';
  try{
   const cl=(typeof NW!=='undefined'&&NW&&NW.cl)?NW.cl:null;
   if(cl&&cl.items&&cl.items.length){const it=cl.items[0];const line=ar0?it.ar:it.en;if(line)extra+=(ar0?'\n\n🆕 آخر تحديث: ':'\n\n🆕 What is new: ')+String(line).slice(0,160)}
  }catch(e){}
  try{
   if(typeof dchToday==='function'){
    const x=dchGet(),list=dchToday();
    if(list&&list.length){
     const done=list.filter(c=>x.c[c.id]).length;
     const nx=list.filter(c=>!x.c[c.id]).sort((a,b)=>((+x.p[b.id]||0)/b.goal)-((+x.p[a.id]||0)/a.goal))[0];
     extra+=(ar0?'\n\n🎯 تحديات النهارده: خلصت '+done+' من '+list.length:'\n\n🎯 Today challenges: '+done+' of '+list.length+' done');
     if(nx&&done<list.length)extra+=ar0?' — أقربها «'+nx.ar+'» ('+(+x.p[nx.id]||0)+'/'+nx.goal+')':' — closest: "'+nx.en+'" ('+(+x.p[nx.id]||0)+'/'+nx.goal+')';
    }
   }
  }catch(e){}
  if(n)return (AR()?'أهلاً يا '+n+'! ':'Hi '+n+'! ')+(AR()?'أنا كاثرين 🤖 مساعدة اللعبة. اسألني عن أي حاجة في اللعبة أو أي سؤال تاني: القواعد، النقاط، الكوينز، الأصحاب، الأونلاين، الإعدادات، فين تلعب أو تحميل الأندرويد.':'I am Catherine 🤖 the game helper. Ask me anything about the game, or any other question: rules, scoring, coins, friends, online play, settings, where to play or the Android download.')+extra;
  NMWAIT=true;
  return (AR()?'أهلاً! أنا كاثرين 🤖 مساعدة اللعبة. اسألني عن أي حاجة في اللعبة أو أي سؤال تاني: القواعد، النقاط، الكوينز، الأصحاب، الأونلاين، الإعدادات، فين تلعب أو تحميل الأندرويد.\n\n':'Hi! I am Catherine 🤖 the game helper. Ask me anything about the game, or any other question: rules, scoring, coins, friends, online play, settings, where to play or the Android download.\n\n')+nmAsk(AR())+extra;
 },
 answer(q){
  const c=rexCmd(q);
  if(c)return c;
  const ar=AR();
  if(NMWAIT&&!nmGet()&&nmPlausible(q)){const nm=nmClean(q);if(nm){nmSet(nm);NMWAIT=false;return nmOk(nm,ar)}}

  const p=personal(q);
  if(p){
   if(p&&typeof p.then==='function')return p.then(t=>tail(t,ar));
   return tail(p,ar);
  }
  let best=null,bs=0;
  KB.forEach(e=>{const s=score(q,e);if(s>bs){bs=s;best=e}});
  if(best&&bs>=2)return tail(ar?best.ar:best.en,ar);
  const fb=best?(ar?best.ar:best.en):(ar?'مش لاقي إجابة للسؤال ده دلوقتي. جرّب تسألني بطريقة تانية أو عن حاجة في اللعبة: '+TOP.ar:'I could not find an answer for that right now. Try asking another way, or ask me about the game: '+TOP.en);
  return rexAI(q).then(t=>tail(t?String(t):fb,ar));
 },
 reset(){REXH=[]}
};
})();
