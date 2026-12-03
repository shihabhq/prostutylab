// English grammar and vocabulary questions built from hand-checked lists. Each row's answer is fixed in the list itself.
import { mcq } from "./lib.mjs";

const out = {};
const add = (key, item) => (out[key] ??= []).push(item);
const rot = (arr, i, n) => Array.from({ length: n }, (_, k) => arr[(i + 1 + k * 3) % arr.length]);

// ---------- Articles ----------
const articles = [
  ["I bought ___ umbrella yesterday.", "an", "an umbrella: উচ্চারণ স্বরধ্বনি দিয়ে শুরু।"],
  ["She is ___ MP of our area.", "an", "‘MP’ উচ্চারিত হয় /em-pee/, শুরুতে স্বরধ্বনি; তাই ‘an’।"],
  ["He is ___ university student.", "a", "‘university’ শুরু হয় /ju:/ ধ্বনিতে (ব্যঞ্জন-ধ্বনি); তাই ‘a’।"],
  ["It was ___ unique experience.", "a", "‘unique’ শুরু হয় /ju:/ ধ্বনিতে; তাই ‘a’।"],
  ["She takes ___ hour to reach school.", "an", "‘hour’-এর h অনুচ্চারিত; তাই ‘an’।"],
  ["He is ___ honourable man.", "an", "‘honourable’-এর h নীরব; তাই ‘an’।"],
  ["___ Sun rises in the east.", "The", "অদ্বিতীয় বস্তুর (Sun, Moon) আগে ‘the’।"],
  ["___ Padma is a big river.", "The", "নদীর নামের আগে ‘the’ বসে।"],
  ["Dhaka is ___ capital of Bangladesh.", "the", "নির্দিষ্ট (অদ্বিতীয়) বিষয়ের আগে ‘the’।"],
  ["She plays ___ violin very well.", "the", "বাদ্যযন্ত্রের নামের আগে সাধারণত ‘the’।"],
  ["___ poor should be helped.", "The", "‘the + adjective’ দিয়ে শ্রেণি বোঝানো যায় (the poor = গরিবরা)।"],
  ["He is ___ one-eyed man.", "a", "‘one’ উচ্চারিত হয় /w/ দিয়ে (ব্যঞ্জন); তাই ‘a’।"],
  ["My brother is ___ engineer.", "an", "‘engineer’ স্বরধ্বনি দিয়ে শুরু; তাই ‘an’।"],
  ["I saw ___ elephant in the zoo.", "an", "‘elephant’ স্বরধ্বনি দিয়ে শুরু।"],
  ["___ Himalayas are the highest mountains.", "The", "পর্বতমালার নামের আগে ‘the’।"],
  ["Honesty is ___ best policy.", "the", "‘best’ (superlative)-এর আগে ‘the’।"],
  ["She likes ___ tea more than coffee.", "no article", "সাধারণভাবে অগণনীয় পানীয়ের আগে article বসে না।"],
  ["He goes to ___ school by bus every day.", "no article", "‘go to school’ (পড়তে যাওয়া) অর্থে article বসে না।"],
  ["Where is ___ nearest bank?", "the", "‘nearest’ (superlative)-এর আগে ‘the’।"],
  ["I have ___ idea about it.", "an", "‘idea’ স্বরধ্বনি দিয়ে শুরু।"],
  ["Please give me ___ glass of water.", "a", "একটি গণনীয় বস্তু বোঝাতে ‘a’।"],
  ["___ Quran is the holy book of Muslims.", "The", "ধর্মগ্রন্থের নামের আগে ‘the’ বসে।"],
  ["Bangladesh is ___ beautiful country.", "a", "‘beautiful’ ব্যঞ্জনধ্বনি দিয়ে শুরু; তাই ‘a’।"],
  ["He is ___ eight-year-old boy.", "an", "‘eight’ স্বরধ্বনি /eɪ/ দিয়ে শুরু; তাই ‘an’।"],
  ["She wrote ___ essay on pollution.", "an", "‘essay’ স্বরধ্বনি দিয়ে শুরু।"],
  ["Newton was ___ great scientist.", "a", "‘great’ ব্যঞ্জনধ্বনি দিয়ে শুরু; তাই ‘a’।"],
  ["___ Moon moves around the Earth.", "The", "‘Moon’ অদ্বিতীয়; তাই ‘the’।"],
  ["He found ___ one-taka coin.", "a", "‘one’ /w/ ধ্বনি দিয়ে শুরু; তাই ‘a’।"],
  ["Gold is ___ precious metal.", "a", "ধাতুর শ্রেণি বোঝাতে ‘a precious metal’।"],
];
const ART = ["a", "an", "the", "no article", "A", "An", "The"];
for (const [s, ans, why] of articles) {
  const cap = /^[A-Z]/.test(ans);
  const pool = cap ? ["A", "An", "The", "No article"] : ["a", "an", "the", "no article"];
  const answer = cap ? ans : ans;
  add("english/articles/a-an-the", mcq({ stem: `Fill in the blank: ${s}`, answer, wrong: pool.filter((x) => x !== answer && x.toLowerCase() !== answer.toLowerCase()), explain: why, flag: "m" }));
}
void ART;

// ---------- Prepositions ----------
const preps = [
  ["He is fond ___ music.", "of", ["at", "in", "with"], "‘fond of’।"],
  ["She is married ___ a doctor.", "to", ["with", "by", "for"], "‘married to’।"],
  ["I agree ___ you on this matter.", "with", ["to", "on", "for"], "ব্যক্তির সাথে ‘agree with’; প্রস্তাবে ‘agree to’।"],
  ["He is proud ___ his son.", "of", ["on", "at", "for"], "‘proud of’।"],
  ["The book is ___ the table.", "on", ["in", "at", "by"], "পৃষ্ঠের ওপর বোঝাতে ‘on’।"],
  ["She is good ___ English.", "at", ["in", "on", "with"], "‘good at’ (দক্ষ)।"],
  ["Bangladesh won independence ___ 1971.", "in", ["on", "at", "of"], "সাল বোঝাতে ‘in’।"],
  ["He was born ___ 5 May.", "on", ["in", "at", "by"], "নির্দিষ্ট তারিখে ‘on’।"],
  ["Please wait ___ me at the gate.", "for", ["to", "at", "on"], "‘wait for’ (অপেক্ষা করা)।"],
  ["She insisted ___ going alone.", "on", ["in", "at", "for"], "‘insist on’।"],
  ["I congratulate you ___ your success.", "on", ["for", "at", "with"], "‘congratulate on’।"],
  ["He is aware ___ the danger.", "of", ["to", "for", "at"], "‘aware of’।"],
  ["They accused him ___ theft.", "of", ["for", "with", "on"], "‘accuse of’।"],
  ["She is suffering ___ fever.", "from", ["of", "with", "by"], "‘suffer from’।"],
  ["He is jealous ___ his friend's success.", "of", ["at", "for", "with"], "‘jealous of’।"],
  ["I am interested ___ science.", "in", ["on", "at", "for"], "‘interested in’।"],
  ["His ideas are different ___ mine.", "from", ["to", "with", "than"], "‘different from’।"],
  ["This model is superior ___ that one.", "to", ["than", "from", "over"], "‘superior to’ (than নয়)।"],
  ["I prefer tea ___ coffee.", "to", ["than", "from", "over"], "‘prefer A to B’।"],
  ["He was absent ___ class yesterday.", "from", ["of", "at", "in"], "‘absent from’।"],
  ["The school provided him ___ a scholarship.", "with", ["of", "for", "by"], "‘provide someone with’।"],
  ["Heavy rain resulted ___ floods.", "in", ["with", "from", "to"], "‘result in’ (ফল ঘটানো)।"],
  ["He succeeded ___ passing the exam.", "in", ["at", "on", "for"], "‘succeed in’।"],
  ["The police are looking ___ the thief.", "for", ["at", "after", "to"], "‘look for’ (খোঁজা)।"],
  ["I believe ___ God.", "in", ["on", "at", "to"], "‘believe in’।"],
  ["You can rely ___ him.", "on", ["in", "at", "to"], "‘rely on’।"],
  ["Don't laugh ___ the poor.", "at", ["on", "to", "with"], "‘laugh at’ (উপহাস করা)।"],
  ["Divide the cake ___ four parts.", "into", ["in", "to", "by"], "‘divide into’।"],
  ["He is capable ___ doing the job.", "of", ["to", "for", "at"], "‘capable of’।"],
  ["She is kind ___ everyone.", "to", ["with", "for", "of"], "‘kind to’।"],
  ["He died ___ old age.", "of", ["by", "with", "on"], "‘die of’ (রোগ/বার্ধক্যে মৃত্যু)।"],
  ["The meeting will start ___ 10 a.m.", "at", ["on", "in", "by"], "নির্দিষ্ট সময়ে ‘at’।"],
  ["She is sitting ___ the chair.", "on", ["in", "at", "to"], "চেয়ারে বসা: ‘on the chair’।"],
  ["He lives ___ Dhaka.", "in", ["at", "on", "to"], "শহরে বাস: ‘in’।"],
  ["I have been waiting here ___ two hours.", "for", ["since", "from", "by"], "সময়ের দৈর্ঘ্য বোঝাতে ‘for’।"],
  ["He has been ill ___ Monday.", "since", ["for", "from", "by"], "নির্দিষ্ট সময়ের শুরু বোঝাতে ‘since’।"],
  ["The teacher was angry ___ the students.", "with", ["on", "to", "at"], "ব্যক্তির প্রতি রাগ: ‘angry with’।"],
  ["She is afraid ___ the dark.", "of", ["from", "at", "for"], "‘afraid of’।"],
  ["He apologised ___ being late.", "for", ["of", "on", "at"], "‘apologise for’।"],
];
for (const [s, ans, wrong, why] of preps) {
  add("english/prepositions/common-prepositions", mcq({ stem: `Choose the correct preposition: ${s}`, answer: ans, wrong: [...wrong, "of", "for", "to", "in"].filter((x, i, a) => x !== ans && a.indexOf(x) === i).slice(0, 5), explain: why, flag: "m" }));
}

// ---------- Tenses ----------
const tenses = [
  ["She ___ to school yesterday. (go)", "went", ["goes", "gone", "going"], "অতীতের নির্দিষ্ট সময়ে Past Indefinite: went।"],
  ["I have ___ that movie. (see)", "seen", ["saw", "see", "seeing"], "Present Perfect-এ Past Participle: seen।"],
  ["He ___ when I arrived. (study)", "was studying", ["studies", "has studied", "will study"], "অতীতে চলমান কাজ: Past Continuous।"],
  ["By next year, I ___ my degree. (complete)", "will have completed", ["will complete", "have completed", "completed"], "ভবিষ্যতের নির্দিষ্ট সময়ের আগে সম্পন্ন: Future Perfect।"],
  ["The sun ___ in the east. (rise)", "rises", ["rose", "rising", "has rose"], "চিরন্তন সত্য: Present Indefinite।"],
  ["She ___ here since 2010. (live)", "has lived", ["lives", "lived", "is living"], "‘since’ থাকলে Present Perfect।"],
  ["They ___ football now. (play)", "are playing", ["play", "played", "have played"], "‘now’ থাকলে Present Continuous।"],
  ["I ___ him last week. (meet)", "met", ["meet", "have met", "meeting"], "‘last week’ থাকলে Past Indefinite।"],
  ["He ___ his homework before the teacher came. (finish)", "had finished", ["has finished", "finished", "was finishing"], "অতীতের দুটি কাজের আগেরটিতে Past Perfect।"],
  ["If it rains tomorrow, we ___ at home. (stay)", "will stay", ["would stay", "stayed", "stay not"], "First conditional: if + present, will + verb।"],
  ["If I ___ a bird, I would fly. (be)", "were", ["am", "was", "be"], "অবাস্তব কল্পনায় ‘If I were’।"],
  ["She ___ for two hours when he came. (wait)", "had been waiting", ["has been waiting", "was wait", "waited"], "অতীতের নির্দিষ্ট সময় পর্যন্ত চলমান: Past Perfect Continuous।"],
  ["He ___ a letter now. (write)", "is writing", ["writes", "wrote", "has wrote"], "Present Continuous।"],
  ["The train ___ before we reached the station. (leave)", "had left", ["has left", "leaves", "was leaving"], "দুটি অতীত ঘটনার আগেরটিতে Past Perfect।"],
  ["She always ___ early in the morning. (wake)", "wakes", ["woke", "waking", "has woke"], "অভ্যাস: Present Indefinite; তৃতীয় পুরুষ একবচনে ‘wakes’।"],
  ["We ___ here for ten years. (live)", "have lived", ["has lived", "lived", "live"], "‘for + period’ ও plural subject: have lived।"],
  ["I ___ my breakfast when the phone rang. (have)", "was having", ["had", "have", "am having"], "অতীতে চলমান কাজ বাধা পেলে Past Continuous।"],
  ["He said that he ___ me the next day. (call)", "would call", ["will call", "calls", "called not"], "Reported speech-এ will → would।"],
  ["The teacher asked who ___ the window. (break)", "had broken", ["has broken", "breaks", "was break"], "Indirect speech-এ অতীতের আগের কাজ: had broken।"],
  ["Water ___ at 100 degrees Celsius. (boil)", "boils", ["boiled", "is boiling", "has boiled"], "বৈজ্ঞানিক সত্য: Present Indefinite।"],
  ["Look! It ___ . (rain)", "is raining", ["rains", "rained", "has rained"], "‘Look!’ দিয়ে চলমান ঘটনা: Present Continuous।"],
  ["She ___ the book by tomorrow. (read)", "will have read", ["will read", "reads", "has read"], "‘by tomorrow’ সময়সীমায় সম্পন্ন: Future Perfect।"],
  ["He wishes he ___ rich. (be)", "were", ["is", "was being", "will be"], "‘wish’-এর পর অবাস্তব কল্পনায় ‘were’।"],
];
for (const [s, ans, wrong, why] of tenses) {
  add("english/tenses/tense-usage", mcq({ stem: `Choose the correct form: ${s}`, answer: ans, wrong, explain: why, flag: "m" }));
}

// ---------- Subject-verb agreement ----------
const sva = [
  ["Each of the students ___ a book.", "has", ["have", "are having", "were having"], "‘Each of’ একবচন ক্রিয়া নেয়।"],
  ["Neither of the answers ___ correct.", "is", ["are", "were", "have been"], "‘Neither of’ একবচন ক্রিয়া নেয়।"],
  ["Mathematics ___ my favourite subject.", "is", ["are", "were", "have been"], "‘Mathematics’ আকারে বহুবচন হলেও একবচন।"],
  ["Ten kilometres ___ a long distance.", "is", ["are", "were", "have been"], "দূরত্ব/পরিমাণ একক ধরলে একবচন ক্রিয়া।"],
  ["Either you or he ___ responsible.", "is", ["are", "were", "am"], "‘either…or’ -এ ক্রিয়া নিকটতম কর্তার অনুসারী: he → is।"],
  ["Neither the teacher nor the students ___ present.", "were", ["was", "is", "has been"], "‘neither…nor’ -এ নিকটতম কর্তা ‘students’ (বহুবচন) → were।"],
  ["The police ___ searching for the thief.", "are", ["is", "was", "has been"], "‘police’ সর্বদা বহুবচন।"],
  ["One of my friends ___ a doctor.", "is", ["are", "were", "have been"], "‘One of’ একবচন ক্রিয়া নেয়।"],
  ["The boy with his parents ___ coming.", "is", ["are", "were", "have been"], "‘with’ দিয়ে যুক্ত অংশ ক্রিয়ায় প্রভাব ফেলে না; কর্তা ‘the boy’।"],
  ["All the furniture ___ new.", "is", ["are", "were", "have been"], "‘furniture’ অগণনীয়, একবচন।"],
  ["Gulliver's Travels ___ a famous book.", "is", ["are", "were", "have been"], "বইয়ের নাম একবচন ধরা হয়।"],
  ["Bread and butter ___ my breakfast.", "is", ["are", "were", "have been"], "যুগ্ম বস্তু একটি জিনিস বোঝালে একবচন।"],
  ["The scissors ___ on the table.", "are", ["is", "was", "has been"], "‘scissors’ সর্বদা বহুবচন।"],
  ["Every boy and every girl ___ present.", "was", ["were", "are", "have been"], "‘every’ দিয়ে শুরু যুগ্ম কর্তা একবচন ক্রিয়া নেয়।"],
  ["There ___ many books on the shelf.", "are", ["is", "was", "has been"], "‘there’-এর পর কর্তা ‘books’ (বহুবচন)।"],
  ["The news about the flood ___ shocking.", "was", ["were", "are", "have been"], "‘news’ একবচন।"],
  ["A number of problems ___ still unsolved.", "are", ["is", "was", "has been"], "‘A number of’ বহুবচন ক্রিয়া নেয়।"],
  ["The number of unemployed youths ___ increasing.", "is", ["are", "were", "have been"], "‘The number of’ একবচন ক্রিয়া নেয়।"],
  ["Physics ___ a branch of science.", "is", ["are", "were", "have been"], "‘Physics’ একবচন।"],
];
for (const [s, ans, wrong, why] of sva) {
  add("english/subject-verb-agreement/agreement-rules", mcq({ stem: `Choose the correct verb: ${s}`, answer: ans, wrong, explain: why, flag: "m" }));
}

// ---------- Synonyms and antonyms ----------
const pairs = [
  ["rapid", "swift", "slow"], ["abandon", "desert", "retain"], ["ancient", "archaic", "modern"], ["brave", "courageous", "timid"],
  ["huge", "enormous", "tiny"], ["begin", "commence", "finish"], ["help", "assist", "hinder"], ["angry", "furious", "calm"],
  ["clever", "intelligent", "foolish"], ["wealthy", "affluent", "poor"], ["error", "mistake", "accuracy"], ["reply", "respond", "ask"],
  ["buy", "purchase", "sell"], ["choose", "select", "reject"], ["happy", "joyful", "sorrowful"], ["generous", "liberal", "stingy"],
  ["fake", "counterfeit", "genuine"], ["hide", "conceal", "reveal"], ["strange", "unusual", "familiar"], ["quiet", "silent", "noisy"],
  ["weak", "feeble", "strong"], ["danger", "peril", "safety"], ["famous", "renowned", "unknown"], ["praise", "commend", "criticize"],
  ["expand", "enlarge", "shrink"], ["simple", "easy", "complex"], ["victory", "triumph", "defeat"], ["allow", "permit", "forbid"],
  ["evident", "obvious", "hidden"], ["permanent", "lasting", "temporary"], ["scarce", "rare", "abundant"], ["careful", "cautious", "careless"],
  ["tired", "weary", "energetic"], ["dull", "boring", "interesting"], ["honest", "sincere", "dishonest"], ["rough", "coarse", "smooth"],
  ["shy", "bashful", "bold"], ["vast", "immense", "limited"], ["accept", "approve", "refuse"], ["increase", "augment", "decrease"],
];
pairs.forEach(([w, syn, ant], i) => {
  const d1 = pairs[(i + 11) % pairs.length][1];
  const d2 = pairs[(i + 23) % pairs.length][2];
  add("english/vocabulary/synonyms-antonyms", mcq({
    stem: `Choose the synonym of ‘${w}’.`, answer: syn, wrong: [ant, d1, d2],
    explain: `‘${w}’-এর সমার্থক শব্দ ‘${syn}’; বিপরীত শব্দ ‘${ant}’।`, flag: i % 2 ? "m" : "e",
  }));
  add("english/vocabulary/synonyms-antonyms", mcq({
    stem: `Choose the antonym of ‘${w}’.`, answer: ant, wrong: [syn, pairs[(i + 7) % pairs.length][2] === ant ? pairs[(i + 8) % pairs.length][1] : pairs[(i + 7) % pairs.length][1], pairs[(i + 19) % pairs.length][1]],
    explain: `‘${w}’-এর বিপরীত শব্দ ‘${ant}’; সমার্থক শব্দ ‘${syn}’।`, flag: i % 2 ? "e" : "m",
  }));
});

// ---------- Idioms and phrases ----------
const idioms = [
  ["a piece of cake", "something very easy", ["a sweet dessert", "a difficult task", "a waste of food"]],
  ["break the ice", "to start a conversation and ease tension", ["to destroy something", "to feel very cold", "to end a friendship"]],
  ["once in a blue moon", "very rarely", ["every month", "at night", "very frequently"]],
  ["spill the beans", "to reveal a secret", ["to cook beans", "to waste food", "to lose money"]],
  ["under the weather", "feeling slightly ill", ["in the open air", "very happy", "caught in rain"]],
  ["hit the nail on the head", "to say or do exactly the right thing", ["to injure oneself", "to build a house", "to make a mistake"]],
  ["let the cat out of the bag", "to reveal a secret accidentally", ["to free an animal", "to buy a pet", "to hide something"]],
  ["a blessing in disguise", "something good that seemed bad at first", ["a hidden danger", "a religious act", "a costly mistake"]],
  ["burn the midnight oil", "to work late into the night", ["to waste fuel", "to start a fire", "to sleep early"]],
  ["cry over spilt milk", "to regret something that cannot be undone", ["to cry loudly", "to waste milk", "to feel hungry"]],
  ["call it a day", "to stop working for the day", ["to name a day", "to start work", "to take a holiday"]],
  ["the last straw", "the final problem that makes a situation unbearable", ["the cheapest item", "a drinking tool", "the first step"]],
  ["bite the bullet", "to face a difficult situation bravely", ["to eat quickly", "to be injured", "to avoid danger"]],
  ["cost an arm and a leg", "to be very expensive", ["to cause injury", "to be very cheap", "to be free"]],
  ["beat around the bush", "to avoid talking about the main point", ["to hunt animals", "to clean a garden", "to speak clearly"]],
  ["a white elephant", "a costly but useless possession", ["a rare animal", "a lucky charm", "a large gift"]],
  ["at the eleventh hour", "at the last moment", ["at eleven o'clock", "very early", "after a long delay"]],
  ["a bolt from the blue", "a complete surprise", ["a clear sky", "a planned event", "a lightning rod"]],
  ["add fuel to the fire", "to make a bad situation worse", ["to cook food", "to solve a problem", "to light a lamp"]],
  ["the apple of one's eye", "a person who is dearly loved", ["a fruit seller", "an eye disease", "a hated person"]],
  ["to turn a deaf ear", "to refuse to listen", ["to lose hearing", "to listen carefully", "to shout loudly"]],
  ["by leaps and bounds", "very rapidly", ["very slowly", "with jumping", "in a short walk"]],
  ["a dark horse", "a person whose abilities are unknown", ["a black animal", "a famous racer", "a wicked person"]],
  ["to pull someone's leg", "to tease someone playfully", ["to injure someone", "to help someone walk", "to defeat someone"]],
  ["out of the blue", "unexpectedly", ["very sad", "in the sky", "after planning"]],
];
for (const [idiom, meaning, wrong] of idioms) {
  add("english/vocabulary/idioms-phrases", mcq({ stem: `What does the idiom ‘${idiom}’ mean?`, answer: meaning, wrong, explain: `‘${idiom}’ = ${meaning}।`, flag: "m" }));
}

// ---------- One word substitution ----------
const ows = [
  ["A person who loves books", "bibliophile", ["bibliographer", "librarian", "bookseller"]],
  ["Government by the people", "democracy", ["autocracy", "monarchy", "aristocracy"]],
  ["A place where bees are kept", "apiary", ["aviary", "aquarium", "nursery"]],
  ["One who can speak many languages", "polyglot", ["linguist expert", "orator", "interpreter only"]],
  ["Fear of heights", "acrophobia", ["claustrophobia", "hydrophobia", "xenophobia"]],
  ["The study of birds", "ornithology", ["zoology", "entomology", "etymology"]],
  ["Fear of water", "hydrophobia", ["acrophobia", "claustrophobia", "agoraphobia"]],
  ["A person who walks in sleep", "somnambulist", ["insomniac", "narcoleptic", "sleeper"]],
  ["Murder of a king", "regicide", ["suicide", "homicide", "genocide"]],
  ["A man who does not believe in God", "atheist", ["theist", "agnostic only", "pagan"]],
  ["One who hates mankind", "misanthrope", ["philanthropist", "misogynist", "optimist"]],
  ["A person who is present everywhere", "omnipresent", ["omniscient", "omnipotent", "absentee"]],
  ["A speech delivered without preparation", "extempore", ["monologue", "soliloquy", "sermon"]],
  ["Habitual drunkard", "alcoholic", ["glutton", "ascetic", "teetotaler"]],
  ["Study of ancient things", "archaeology", ["anthropology", "geology", "astrology"]],
  ["A person who eats too much", "glutton", ["gourmet", "vegetarian", "cannibal"]],
  ["A life story written by oneself", "autobiography", ["biography", "memoir of others", "diary only"]],
  ["Something that cannot be read", "illegible", ["eligible", "legible", "readable"]],
  ["Killing of a large number of people", "genocide", ["suicide", "fratricide", "regicide"]],
  ["A person who looks on the bright side", "optimist", ["pessimist", "cynic", "realist only"]],
  ["The science of the heavenly bodies", "astronomy", ["astrology", "geology", "biology"]],
  ["Unable to pay debts", "insolvent", ["solvent", "affluent", "frugal"]],
  ["One who is new to a profession", "novice", ["veteran", "expert", "master"]],
  ["A person who works for the welfare of others", "philanthropist", ["misanthrope", "egoist", "pessimist"]],
];
for (const [d, word, wrong] of ows) {
  add("english/vocabulary/one-word-substitution", mcq({ stem: `One word for: ‘${d}’`, answer: word, wrong, explain: `‘${d}’ বোঝাতে এক কথায় ‘${word}’ ব্যবহৃত হয়।`, flag: "m" }));
}

// ---------- Spelling ----------
const spell = [
  ["necessary", ["neccessary", "necesary", "necessery"]], ["separate", ["seperate", "separete", "seperete"]], ["definitely", ["definately", "definitly", "defanitely"]],
  ["occurrence", ["occurence", "occurance", "ocurrence"]], ["receive", ["recieve", "receeve", "receve"]], ["embarrass", ["embarass", "embarras", "embarress"]],
  ["government", ["goverment", "govenment", "governmant"]], ["environment", ["enviroment", "enviornment", "envirnment"]], ["beautiful", ["beatiful", "beutiful", "beautifull"]],
  ["accommodation", ["accomodation", "acommodation", "accomadation"]], ["recommend", ["reccomend", "recomend", "recommand"]], ["address", ["adress", "addres", "adres"]],
  ["calendar", ["calander", "calandar", "calendor"]], ["conscience", ["conscence", "consience", "concience"]], ["library", ["libary", "librery", "liberary"]],
  ["maintenance", ["maintainance", "maintenence", "maintanance"]], ["privilege", ["privelege", "priviledge", "privilage"]], ["restaurant", ["restarant", "resturant", "restaurent"]],
  ["successful", ["succesful", "successfull", "sucessful"]], ["tomorrow", ["tommorow", "tomorow", "tommorrow"]], ["until", ["untill", "untl", "unitl"]],
  ["weird", ["wierd", "weerd", "weired"]], ["achievement", ["acheivement", "achievment", "achivement"]], ["believe", ["beleive", "belive", "beleave"]], ["foreign", ["foriegn", "forign", "foreing"]],
  ["guarantee", ["garantee", "guarentee", "gaurantee"]], ["parliament", ["parlament", "parliment", "parlimant"]], ["secretary", ["secratary", "secretery", "secretry"]],
];
const SPELL_MEANING = { necessary: "প্রয়োজনীয়", separate: "আলাদা", definitely: "নিশ্চিতভাবে", occurrence: "ঘটনা", receive: "গ্রহণ করা", embarrass: "বিব্রত করা", government: "সরকার", environment: "পরিবেশ", beautiful: "সুন্দর", accommodation: "আবাসন", recommend: "সুপারিশ করা", address: "ঠিকানা", calendar: "বর্ষপঞ্জি", conscience: "বিবেক", library: "গ্রন্থাগার", maintenance: "রক্ষণাবেক্ষণ", privilege: "বিশেষ সুবিধা", restaurant: "রেস্তোরাঁ", successful: "সফল", tomorrow: "আগামীকাল", until: "যতক্ষণ না", weird: "অদ্ভুত", achievement: "অর্জন", believe: "বিশ্বাস করা", foreign: "বিদেশি", guarantee: "নিশ্চয়তা", parliament: "সংসদ", secretary: "সচিব" };
for (const [ok, bad] of spell) {
  add("english/vocabulary/spelling", mcq({ stem: `‘${SPELL_MEANING[ok]}’ অর্থের শব্দটির শুদ্ধ বানান কোনটি?`, answer: ok, wrong: bad, explain: `সঠিক বানান: ${ok}।`, flag: "m" }));
}

// ---------- Voice and narration ----------
const vn = [
  ["Change the voice: The teacher praised the student.", "The student was praised by the teacher.", ["The student is praised by the teacher.", "The student has been praised by the teacher.", "The teacher was praised by the student."]],
  ["Change the voice: She wrote a letter.", "A letter was written by her.", ["A letter is written by her.", "A letter has been written by her.", "She was written a letter."]],
  ["Change the voice: Who broke the window?", "By whom was the window broken?", ["Who was the window broken by?", "By whom is the window broken?", "Whom was the window broken?"]],
  ["Change the voice: The boys are playing football.", "Football is being played by the boys.", ["Football was being played by the boys.", "Football is played by the boys.", "Football has been played by the boys."]],
  ["Change the voice: They have completed the work.", "The work has been completed by them.", ["The work was completed by them.", "The work is completed by them.", "The work had been completed by them."]],
  ["Change the voice: Open the door.", "Let the door be opened.", ["The door is opened.", "The door was opened.", "Let the door opened."]],
  ["Change the voice: The cat killed the rat.", "The rat was killed by the cat.", ["The rat is killed by the cat.", "The cat was killed by the rat.", "The rat has been killed by the cat."]],
  ["Change the voice: People speak English all over the world.", "English is spoken all over the world.", ["English was spoken all over the world.", "English has been spoken all over the world.", "English is speaking all over the world."]],
  ["Change the voice: She is singing a song.", "A song is being sung by her.", ["A song was being sung by her.", "A song is sung by her.", "A song has been sung by her."]],
  ["Change the voice: He will finish the work.", "The work will be finished by him.", ["The work would be finished by him.", "The work is finished by him.", "The work will finish by him."]],
  ['Change the narration: He said, "I am happy."', "He said that he was happy.", ["He said that I was happy.", "He said that he is happy.", "He said that he had been happy."]],
  ['Change the narration: She said to me, "I love you."', "She told me that she loved me.", ["She told me that I loved her.", "She told me that she loves me.", "She said me that she loved me."]],
  ['Change the narration: He said, "I will go."', "He said that he would go.", ["He said that he will go.", "He said that I would go.", "He said that he went."]],
  ['Change the narration: He asked me, "Where do you live?"', "He asked me where I lived.", ["He asked me where do I live.", "He asked me where did I live.", "He asked me where you lived."]],
  ['Change the narration: She said to him, "Please help me."', "She requested him to help her.", ["She said him to help her.", "She requested him that help her.", "She asked him help me."]],
  ['Change the narration: He said, "Alas! I am ruined."', "He exclaimed with sorrow that he was ruined.", ["He exclaimed with joy that he was ruined.", "He said alas that he is ruined.", "He exclaimed that I was ruined."]],
  ['Change the narration: Father said to me, "Do your duty."', "Father advised me to do my duty.", ["Father told me that do my duty.", "Father said me to do his duty.", "Father advised me that I do your duty."]],
  ['Change the narration: He said to her, "Do you like tea?"', "He asked her if she liked tea.", ["He asked her that she liked tea.", "He asked her did she like tea.", "He said her if she likes tea."]],
  ['Change the narration: The teacher said, "The earth is round."', "The teacher said that the earth is round.", ["The teacher said that the earth was round.", "The teacher said that earth were round.", "The teacher told that the earth is round."]],
  ['Change the narration: The captain said, "Hurrah! We have won."', "The captain exclaimed with joy that they had won.", ["The captain exclaimed with sorrow that they had won.", "The captain said that we have won.", "The captain exclaimed that they have won."]],
];
vn.forEach(([stem, ans, wrong], i) => {
  add("english/voice-narration/voice-narration-change", mcq({ stem, answer: ans, wrong, explain: `সঠিক রূপান্তর: ${ans}`, flag: i < 10 ? "m" : "h" }));
});

export const englishGenerated = out;
