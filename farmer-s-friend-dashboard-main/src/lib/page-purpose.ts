/*
 * EVERY PAGE SAYS WHAT IT IS FOR (push D2, 24 Dec 2026; the owner, 17 Dec 2026: "make sure when building the pages are self
 * explanatory"; 23 Dec: a non-technical reader understands a page at a glance). ONE table: each route of her route tree
 * (`routeTree.gen.ts`, by its id), its FAMILY (its band at the top of the page: DESIGN_PLAN_THEMES.md, section 4; her app's
 * own pages in neel, as push D1's "platform") and its PURPOSE, one plain sentence in English, Marathi and Hindi, written
 * from what the page does (its title, its parts, its texts, read first). `components/farm/PagePurpose.tsx` draws it once,
 * at the top of her main region, from her root (`routes/__root.tsx`); it steps aside while a crisis card is on screen.
 *
 * THE MARATHI AND HINDI ARE MACHINE DRAFTS, MARKED FOR D10 (`draft: "D10"`): D10 is the programme's language review by
 * people who read them; a line it has checked carries `checked: "<day> <who>"` instead. Until then a line here is a draft,
 * and says nothing the page itself does not.
 *
 * A LINE NEVER SAYS ITS PAGE'S OWN FIRST LINE AGAIN (push D1's check, D1-6): each says what the page is for in words its
 * own heading and lead do not (under half of its content words again).
 *
 * THE DECISION FIRST (push D2's check, D2-1 and D2-6, 25 Dec 2026): two pages place their own band (`drawnByPage`), where
 * their own order puts it, and the root's steps aside for them: her landing draws it after its one main action, so "Get my
 * advice" stands where it stood on a 360 x 640 phone, and where to sell draws it after its decision when it opens on her
 * answer, the board directly under her header (DESIGN_PLAN_THEMES.md, section 1).
 *
 * A LINE NAMES ONLY WHAT ITS PAGE DRAWS (D2-2): the landing's names the ways in it offers (`offers`, her words' keys), each
 * drawn whatever AIAIC's switches say; the photo check, drawn only while AIAIC's photo switch is on, is not named.
 *
 * ENGLISH WORDS SPELLED IN DEVANAGARI (D2-10) are listed below (`BORROWED_WORDS`) for D10's readers, each with a plain
 * Marathi and Hindi choice, or recorded as a borrowing kept and why: the Latin-letter rule cannot see them.
 *
 * A TEST HOLDS IT (`tests/aiaic_signboard_suite.ts`, P1 to P4 and W1): every route of the tree once and nothing else, a
 * family of the closed list, three lines of one sentence each, no English word in Marathi or Hindi, the D10 mark, drawn
 * once (by the root, or by the page that places its own), `/advice/$service`'s family by its service, the landing's line
 * against what it draws, the borrowed words listed.
 */

export type Family = "selling" | "plant" | "weather" | "water" | "storage" | "money" | "app";
type Lang = "en" | "mr" | "hi";

/** The families, named in her three languages: each band's mark has its name beside it (the mark's legend). */
export const FAMILIES: Record<Family, Record<Lang, string>> = {
  selling: { en: "Selling and trade", mr: "विक्री आणि व्यापार", hi: "बिक्री और व्यापार" },
  plant: { en: "Crops and plants", mr: "पिके आणि झाडे", hi: "फ़सलें और पौधे" },
  weather: { en: "Weather", mr: "हवामान", hi: "मौसम" },
  water: { en: "Water", mr: "पाणी", hi: "पानी" },
  storage: { en: "Storage", mr: "साठवण", hi: "भंडारण" },
  money: { en: "Money", mr: "पैसे", hi: "पैसा" },
  app: { en: "This app", mr: "हे ॲप", hi: "यह ऐप" },
};

export type PagePurposeEntry = {
  /** the route's id in her route tree */
  route: string;
  /** its family; `by_service` for `/advice/$service`, whose family is its service's */
  family: Family | "by_service";
  en: string;
  mr: string;
  hi: string;
  /** the Marathi and Hindi are machine drafts until D10's people read them */
  draft: "D10";
  /** the page draws its band itself, where its own order puts it (`<PagePurpose placed />`); the root's steps aside */
  drawnByPage?: true;
  /** the ways in its line names, by her words' keys: each one drawn by the page whatever AIAIC's switches say */
  offers?: string[];
};

const page = (
  route: string,
  family: PagePurposeEntry["family"],
  en: string,
  mr: string,
  hi: string,
  more: Pick<PagePurposeEntry, "drawnByPage" | "offers"> = {},
): PagePurposeEntry => ({ route, family, en, mr, hi, draft: "D10", ...more });

export const PAGE_PURPOSES: PagePurposeEntry[] = [
  // ---- her advice
  page(
    "/",
    "app",
    "Start here: name your district and crop for advice, or go straight to where to sell, whether to store, or what to do today.",
    "येथून सुरुवात करा: जिल्हा व पीक सांगून सल्ला घ्या, किंवा थेट कुठे विकावे, साठवावे का, किंवा आज काय करायचे ते निवडा.",
    "यहाँ से शुरू करें: ज़िला व फ़सल बताकर सलाह लें, या सीधे चुनें कि कहाँ बेचें, रखें या नहीं, या आज क्या करना है।",
    {
      drawnByPage: true,
      offers: ["home.cta", "aiaic.sellwhere.title", "aiaic.store.home", "aiaic.today.title"],
    },
  ),
  page(
    "/today",
    "app",
    "Your home after signing in: choose what to do now, and see where your sale has reached and what comes next.",
    "साइन इन केल्यानंतरचे तुमचे पान: आता काय करायचे ते निवडा, आणि तुमची विक्री कुठपर्यंत आली व पुढे काय ते पहा.",
    "साइन इन के बाद आपका पन्ना: अभी क्या करना है चुनें, और देखें कि आपकी बिक्री कहाँ तक पहुँची और आगे क्या है।",
  ),
  page(
    "/ask",
    "app",
    "A few steps about your land: district, crop, area and the advice you want, so what you get fits it.",
    "तुमच्या जमिनीबद्दल काही पायऱ्या: जिल्हा, पीक, क्षेत्र आणि हवा असलेला सल्ला, म्हणजे मिळणारे उत्तर त्याला जुळेल.",
    "आपकी ज़मीन के बारे में कुछ चरण: ज़िला, फ़सल, रकबा और चाहिए वह सलाह, ताकि मिलने वाला जवाब उसके अनुसार हो।",
  ),
  page(
    "/result",
    "app",
    "AIAIC's answers for your crop and district, each with how sure it is and where its numbers come from; open one for its reasons.",
    "तुमच्या पिकासाठी आणि जिल्ह्यासाठी उत्तरे, प्रत्येकात किती खात्री आहे आणि आकडे कुठून आले ते; कारणांसाठी एक उघडा.",
    "आपकी फ़सल और ज़िले के लिए जवाब, हर एक में कितना भरोसा है और आँकड़े कहाँ से आए; कारणों के लिए एक खोलें।",
  ),
  page(
    "/advice/$service",
    "by_service",
    "One answer in full: its reasons, how sure AIAIC is, and the sources behind it.",
    "एक उत्तर पूर्ण: त्याची कारणे, ते किती खात्रीचे आहे, आणि त्यामागचे स्रोत.",
    "एक जवाब पूरा: उसके कारण, वह कितना पक्का है, और उसके पीछे के स्रोत।",
  ),
  page(
    "/review",
    "app",
    "The same answers laid out for an expert to check: their figures, sources and limits in one place.",
    "तज्ज्ञाने तपासण्यासाठी तीच उत्तरे: त्यांचे आकडे, स्रोत आणि मर्यादा एकाच ठिकाणी.",
    "विशेषज्ञ की जाँच के लिए वही जवाब: उनके आँकड़े, स्रोत और सीमाएँ एक ही जगह।",
  ),
  page(
    "/sell-where",
    "selling",
    "AIAIC's pick of mandi for today from your place, crop and amount, or why it has none, with how sure it is and where its prices come from.",
    "तुमचे ठिकाण, पीक आणि माल यावरून आजसाठी निवडलेली बाजार समिती, किंवा ती का नाही ते, किती खात्रीने आणि भाव कुठून आले ते.",
    "आपकी जगह, फ़सल और माल के हिसाब से आज के लिए चुनी गई मंडी, या वह क्यों नहीं है, कितने भरोसे से और भाव कहाँ से आए।",
    { drawnByPage: true },
  ),
  page(
    "/storage",
    "storage",
    "Whether keeping your crop for a better price pays after storage costs and losses, or selling now is safer.",
    "साठवणुकीचा खर्च आणि नुकसान वजा जाता चांगल्या भावासाठी पीक ठेवणे परवडते का, की आताच विकणे सुरक्षित आहे.",
    "भंडारण का खर्च और नुकसान घटाकर बेहतर भाव के लिए फ़सल रखना फ़ायदेमंद है या अभी बेचना सुरक्षित है।",
  ),

  // ---- her sales
  page(
    "/listings",
    "selling",
    "Your crop lots on sale and what each is waiting for; add a new lot, or change what buyers see about you.",
    "विक्रीस ठेवलेले तुमचे पीक आणि प्रत्येक कशाची वाट पाहत आहे; नवीन माल नोंदवा, किंवा खरेदीदारांना तुमच्याबद्दल काय दिसते ते बदला.",
    "बिक्री पर रखी आपकी फ़सल और हर एक किसका इंतज़ार कर रही है; नया माल दर्ज करें, या खरीदारों को आपके बारे में क्या दिखे यह बदलें।",
  ),
  page(
    "/listing/new",
    "selling",
    "Put your crop up for sale in a few steps, so buyers can send you offers.",
    "काही पायऱ्यांत तुमचे पीक विक्रीसाठी नोंदवा, म्हणजे खरेदीदार तुम्हाला भाव देऊ शकतील.",
    "कुछ चरणों में अपनी फ़सल बिक्री के लिए दर्ज करें, ताकि खरीदार आपको भाव भेज सकें।",
  ),
  page(
    "/listing/$listingId",
    "selling",
    "One lot of yours: its state, the offers buyers made on it, and what you can do next.",
    "तुमचा एक माल: त्याची स्थिती, त्यावर खरेदीदारांनी दिलेले भाव, आणि पुढे तुम्ही काय करू शकता.",
    "आपका एक माल: उसकी स्थिति, उस पर खरीदारों के दिए भाव, और आगे आप क्या कर सकते हैं।",
  ),
  page(
    "/orders/",
    "selling",
    "Offers waiting for your answer, and your agreed sales with the step each has reached.",
    "तुमच्या उत्तराची वाट पाहणारे भाव, आणि ठरलेल्या विक्री व प्रत्येक कोणत्या टप्प्यावर आहे.",
    "आपके जवाब का इंतज़ार करते भाव, और तय हुई बिक्री व हर एक किस चरण पर है।",
  ),
  page(
    "/orders/$orderId",
    "selling",
    "One sale from offer to payment: what was agreed, the pickup, and when your money comes.",
    "भावापासून पैशापर्यंत एक विक्री: काय ठरले, माल उचलणे, आणि तुमचे पैसे कधी येतील.",
    "भाव से भुगतान तक एक बिक्री: क्या तय हुआ, माल उठाना, और आपका पैसा कब आएगा।",
  ),
  page(
    "/sharing",
    "selling",
    "What buyers can see about you when you sell, and your choice to show more or less.",
    "विक्री करताना खरेदीदारांना तुमच्याबद्दल काय दिसते, आणि जास्त किंवा कमी दाखवण्याची तुमची निवड.",
    "बेचते समय खरीदारों को आपके बारे में क्या दिखता है, और ज़्यादा या कम दिखाने का आपका चुनाव।",
  ),
  page(
    "/payments",
    "money",
    "Money for your sales: what buyers have paid, what is on its way to your bank, and the bank details it goes to.",
    "तुमच्या विक्रीचे पैसे: खरेदीदारांनी काय भरले, तुमच्या बँकेकडे काय येत आहे, आणि ते कोणत्या बँक खात्यात जाते.",
    "आपकी बिक्री का पैसा: खरीदारों ने क्या चुकाया, आपके बैंक की ओर क्या आ रहा है, और वह किस बैंक खाते में जाता है।",
  ),

  // ---- her help and her account
  page(
    "/help/",
    "app",
    "Your questions to our team and where each stands; write a new one when something is wrong or unclear.",
    "आमच्या टीमला विचारलेले तुमचे प्रश्न आणि प्रत्येकाची स्थिती; काही चुकले किंवा समजले नाही तर नवीन प्रश्न लिहा.",
    "हमारी टीम से पूछे आपके सवाल और हर एक की स्थिति; कुछ गलत लगे या समझ न आए तो नया सवाल लिखें।",
  ),
  page(
    "/help/$queryId",
    "app",
    "One question of yours: what you wrote, the team's replies, and a place to add more.",
    "तुमचा एक प्रश्न: तुम्ही काय लिहिले, टीमची उत्तरे, आणि आणखी लिहिण्याची जागा.",
    "आपका एक सवाल: आपने क्या लिखा, टीम के जवाब, और आगे लिखने की जगह।",
  ),
  page(
    "/signin",
    "app",
    "Open your account with your user name and password, to sell and to see your offers and payments.",
    "तुमचे नाव आणि पासवर्ड वापरून खाते उघडा, विक्रीसाठी आणि तुमचे भाव व पैसे पाहण्यासाठी.",
    "अपने नाम और पासवर्ड से खाता खोलें, बेचने और अपने भाव व भुगतान देखने के लिए।",
  ),
  page(
    "/register",
    "app",
    "Ask for an account to sell through the app; the team checks it before you can sign in.",
    "ॲपद्वारे विक्रीसाठी खाते मागा; तुम्ही साइन इन करण्यापूर्वी टीम ते तपासते.",
    "ऐप से बेचने के लिए खाता माँगें; आपके साइन इन से पहले टीम उसकी जाँच करती है।",
  ),

  // ---- about the app
  page(
    "/about",
    "app",
    "Who runs this app and answers for it, what each part does for you, and what it never does with your crop or money.",
    "हे ॲप कोण चालवते व त्याची जबाबदारी कोणाची, त्याचा प्रत्येक भाग तुमच्यासाठी काय करतो, आणि तुमच्या पिकाशी किंवा पैशाशी ते काय कधीच करत नाही.",
    "यह ऐप कौन चलाता है और इसकी ज़िम्मेदारी किसकी है, इसका हर हिस्सा आपके लिए क्या करता है, और आपकी फ़सल या पैसे के साथ यह क्या कभी नहीं करता।",
  ),
  page(
    "/contact",
    "app",
    "Who to call or write to: the app's team, complaints about your data, sales and payments, and help in a hard time.",
    "कोणाला फोन किंवा पत्र: ॲपची टीम, माहितीबद्दल तक्रार, विक्री व पैसे, आणि कठीण काळात मदत.",
    "किसे फ़ोन करें या लिखें: ऐप की टीम, जानकारी की शिकायत, बिक्री व भुगतान, और कठिन समय में मदद।",
  ),
  page(
    "/pricing",
    "money",
    "What the app costs you, and what a real sale would cost and how its money moves.",
    "ॲप वापरण्याचा तुम्हाला खर्च, आणि खऱ्या विक्रीचा खर्च व तिचे पैसे कसे फिरतात.",
    "ऐप का आपके लिए खर्च, और असली बिक्री का खर्च व उसका पैसा कैसे चलता है।",
  ),
  page(
    "/privacy",
    "app",
    "Who answers for your data, what goes where when you ask or sell, and what your location is used for.",
    "तुमच्या माहितीची जबाबदारी कोणाची, विचारताना किंवा विकताना काय कुठे जाते, आणि तुमचे ठिकाण कशासाठी वापरले जाते.",
    "आपकी जानकारी की ज़िम्मेदारी किसकी है, पूछते या बेचते समय क्या कहाँ जाता है, और आपकी जगह किस काम आती है।",
  ),
  page(
    "/terms",
    "app",
    "The rules of using the app: your account, advice as information and not a guarantee, selling, and fair use.",
    "ॲप वापरण्याचे नियम: तुमचे खाते, सल्ला म्हणजे माहिती आणि हमी नाही, विक्री, आणि योग्य वापर.",
    "ऐप इस्तेमाल के नियम: आपका खाता, सलाह जानकारी है और गारंटी नहीं, बिक्री, और सही उपयोग।",
  ),
  page(
    "/refund-policy",
    "money",
    "When money is taken, cancelled or returned: the app takes none, practice orders, and real sales.",
    "पैसे कधी घेतले, रद्द किंवा परत केले जातात: ॲप काहीच घेत नाही, सरावाच्या ऑर्डर, आणि खऱ्या विक्री.",
    "पैसा कब लिया, रद्द या लौटाया जाता है: ऐप कुछ नहीं लेता, अभ्यास के ऑर्डर, और असली बिक्री।",
  ),
];

/**
 * THE ENGLISH WORDS THE TABLE SPELLS IN DEVANAGARI (push D2's check, D2-10), for D10's readers: each with a plain Marathi and
 * Hindi choice (machine drafts like the lines), and, where the line keeps the borrowing for now, why (`keep`). Where her
 * own buttons and boxes say the word (साइन इन, पासवर्ड, ऑर्डर), the line keeps her screens' word until D10 changes both.
 * W1 holds it: every such word of a closed lexicon her lines use is listed here, and every word listed is still used.
 */
export const BORROWED_WORDS: {
  en: string;
  spelled: string[];
  plain: { mr: string; hi: string };
  keep?: string;
}[] = [
  {
    en: "app",
    spelled: ["ॲप", "ऐप"],
    plain: { mr: "उपयोजन", hi: "अनुप्रयोग" },
    keep: "the word phones and their stores use; the plain words are formal and seldom heard",
  },
  {
    en: "team",
    spelled: ["टीम"],
    plain: { mr: "चमू", hi: "दल" },
    keep: "her screens' word (टीम, in 204 lines of her words) until D10 changes them all",
  },
  {
    en: "sign in",
    spelled: ["साइन"],
    plain: { mr: "खात्यात प्रवेश", hi: "खाते में प्रवेश" },
    keep: "her sign-in button's word (साइन इन, in 48 lines of her words) until D10 changes them all",
  },
  {
    en: "password",
    spelled: ["पासवर्ड"],
    plain: { mr: "परवलीचा शब्द", hi: "गुप्त शब्द" },
    keep: "her sign-in box's word until D10 changes both",
  },
  {
    en: "order",
    spelled: ["ऑर्डर"],
    plain: { mr: "मागणी", hi: "माँग" },
    keep: "her Orders tab's word (ऑर्डर्स, ऑर्डर) until D10 changes both",
  },
  {
    en: "phone",
    spelled: ["फोन", "फ़ोन"],
    plain: { mr: "दूरध्वनी", hi: "दूरभाष" },
    keep: "an everyday word; the plain words are formal",
  },
  {
    en: "bank",
    spelled: ["बँक", "बैंक"],
    plain: { mr: "अधिकोष", hi: "अधिकोष" },
    keep: "an everyday word with no plain one in use",
  },
  {
    en: "guarantee",
    spelled: ["गारंटी"],
    plain: { mr: "हमी", hi: "पक्का वादा" },
  },
];

/** `/advice/$service`'s family by its service (her five services, `aiaic-types.ts`). */
const SERVICE_FAMILY: Record<string, Family> = {
  market: "selling",
  water: "water",
  weather: "weather",
  crop: "plant",
  storage: "storage",
};

const BY_ROUTE = new Map(PAGE_PURPOSES.map((p) => [p.route, p]));

/** The line of a route (by its id) in her language, with its family: null for a route the table has none for (the
 *  root's own error and not-found pages). */
export function purposeOf(
  routeId: string | undefined,
  lang: string,
  params: Record<string, string> = {},
): {
  family: Family;
  familyName: string;
  line: string;
  lang: Lang;
  draft: "D10";
  drawnByPage: boolean;
} | null {
  const entry = routeId ? BY_ROUTE.get(routeId) : undefined;
  if (!entry) return null;
  const l: Lang = lang === "mr" || lang === "hi" ? lang : "en";
  const family: Family =
    entry.family === "by_service"
      ? (SERVICE_FAMILY[params["service"] ?? ""] ?? "app")
      : entry.family;
  return {
    family,
    familyName: FAMILIES[family][l],
    line: entry[l],
    lang: l,
    draft: entry.draft,
    drawnByPage: entry.drawnByPage === true,
  };
}
