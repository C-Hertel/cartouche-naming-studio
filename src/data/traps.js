/** Words a name should not contain in a given market. A first filter only: a native speaker checks the finalists. */
export const LANGS = [['en', 'English'], ['de', 'German'], ['fr', 'French'], ['es', 'Spanish'], ['it', 'Italian'], ['pt', 'Portuguese'], ['nl', 'Dutch'], ['sv', 'Nordic'], ['pl', 'Polish'], ['ja', 'Japanese']];
const NAME = Object.fromEntries(LANGS);
const RAW = {
  de: 'gift=poison|mist=manure|dreck=dirt|kotz=to vomit|fluch=curse|qual=agony|pleite=bankrupt|pfusch=botched work|murks=botched work|schrott=scrap|krank=ill|tod*=death|elend=misery|stau*=traffic jam|puff*=brothel|kot*=excrement|doof=stupid|lahm=lame|teuer=expensive|falsch=wrong|angst=fear|panne=breakdown|laus*=louse|ekel=disgust|schund=trash|last*=burden',
  en: 'fart=vulgar slang|slut=vulgar slang|dumb=stupid|kill=to kill|sick*=ill|scam=fraud|flop=failure|fail=failure|leak=a leak|junk=junk|pus*=pus|scum=scum|snot=mucus|rot*=decay|debt=debt|dud*=a failure|sad*=sad|lame*=weak|crap=vulgar slang|dick=vulgar slang|cum*=vulgar slang|die*=to die|rash*=a rash|mold=mold',
  fr: 'merde=vulgar slang|pute=vulgar slang|cul*=vulgar slang|con*=vulgar slang|bite=vulgar slang|chier=vulgar slang|pet*=flatulence|nul*=worthless|moche=ugly|mort=death|laid*=ugly|panne=breakdown|faux*=wrong|rate*=failed|sale*=dirty',
  es: 'mierda=vulgar slang|puta=vulgar slang|culo=vulgar slang|caca=excrement|moco=mucus|malo=bad|feo*=ugly|tonto=stupid|roto*=broken|muerte=death|lento=slow|basura=rubbish|falla*=failure|pedo=flatulence|polla=vulgar slang',
  it: 'merda=vulgar slang|culo=vulgar slang|cazzo=vulgar slang|figa=vulgar slang|morte=death|brutto=ugly|rotto=broken|puzza=stench|guasto=broken down|scemo=stupid|tette=vulgar slang|male*=badly',
  pt: 'merda=vulgar slang|puta=vulgar slang|cu*=vulgar slang|pica*=vulgar slang|morte=death|feio=ugly|burro=stupid|lixo=rubbish|falha=failure|peido=flatulence|rola*=vulgar slang',
  nl: 'kut=vulgar slang|lul*=vulgar slang|kak*=excrement|hoer=vulgar slang|ramp=disaster|dood=death|stom*=stupid|rot*=rotten|kapot=broken|vies*=dirty',
  sv: 'fitta=vulgar slang|kuk*=vulgar slang|skit=excrement|slut*=the end|fis*=flatulence|dum*=stupid|dod*=death|fel*=wrong|ful*=ugly',
  pl: 'kurwa=vulgar slang|dupa=vulgar slang|smierc=death|zlo*=evil|glupi=stupid|brud=dirt|awaria=breakdown|huj*=vulgar slang',
  ja: 'kuso=excrement|baka*=stupid|shi*=also read as death|unko=excrement|manko=vulgar slang|chinko=vulgar slang|gomi=rubbish|yabai=slang for bad',
};
export const TRAPS = Object.entries(RAW).flatMap(([lang, list]) => list.split('|').map(p => { const [w, means] = p.split('='); return { lang, langName: NAME[lang], word: w.replace('*', ''), whole: w.endsWith('*'), means }; }));
export const FAMOUS = 'Google|Apple|Amazon|Microsoft|Meta|Netflix|Tesla|Nike|Adidas|Siemens|Bosch|Philips|Samsung|Sony|Intel|Nvidia|Oracle|Salesforce|SAP|Adobe|Canon|Nikon|Leica|Zeiss|Visa|Mastercard|PayPal|Stripe|Spotify|Slack|Zoom|Notion|Figma|Canva|Miro|Asana|Dropbox|Shopify|Uber|Airbnb|Pentium|BlackBerry|Swiffer|Sonos|Bose|Lego|Rolex|Omega|Audi|Porsche|Toyota|Honda|Volvo|Airbus|Boeing|Shell|Hilti|Festo|Trumpf|Dyson|Nespresso|Palantir|Anduril|Databricks|Snowflake|Datadog|Vercel|Claude|Gemini|OpenAI'.split('|');
