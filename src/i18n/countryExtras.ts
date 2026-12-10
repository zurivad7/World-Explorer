import type { Language } from '@/types';

/**
 * Localized authored country-detail data: demonyms (by country id), notable-river names
 * (by English name) and the "Did you know?" facts (by English text). English falls back to
 * the dataset value. **Pending native-speaker verification.**
 */
type Map = Record<string, string>;

const DEMONYMS: Partial<Record<Language, Map>> = {
  nl: {
    ad: 'Andorrezen',
    ae: 'Emirati',
    af: 'Afghanen',
    ag: 'Antiguanen en Barbudanen',
    al: 'Albanezen',
    am: 'Armeniërs',
    ao: 'Angolezen',
    ar: 'Argentijnen',
    at: 'Oostenrijkers',
    au: 'Australiërs',
    az: 'Azerbeidzjanen',
    ba: 'Bosniërs en Herzegovinen',
    bb: 'Barbadanen',
    bd: 'Bangladezen',
    be: 'Belgen',
    bf: 'Burkinezen',
    bg: 'Bulgaren',
    bh: 'Bahreini',
    bi: 'Burundezen',
    bj: 'Beninezen',
    bn: 'Bruneiërs',
    bo: 'Bolivianen',
    br: 'Brazilianen',
    bs: 'Bahamanen',
    bt: 'Bhutanen',
    bw: 'Botswanen',
    by: 'Belarussen',
    bz: 'Belizanen',
    ca: 'Canadezen',
    cd: 'Congolezen',
    cf: 'Centraal-Afrikanen',
    cg: 'Congolezen',
    ch: 'Zwitsers',
    ci: 'Ivorianen',
    cl: 'Chilenen',
    cm: 'Kameroeners',
    cn: 'Chinezen',
    co: 'Colombianen',
    cr: 'Costa Ricanen',
    cu: 'Cubanen',
    cv: 'Kaapverdiërs',
    cy: 'Cyprioten',
    cz: 'Tsjechen',
    de: 'Duitsers',
    dj: 'Djiboutianen',
    dk: 'Denen',
    dm: 'Dominicanen',
    do: 'Dominicanen',
    dz: 'Algerijnen',
    ec: 'Ecuadoranen',
    ee: 'Esten',
    eg: 'Egyptenaren',
    er: 'Eritreeërs',
    es: 'Spanjaarden',
    et: 'Ethiopiërs',
    fi: 'Finnen',
    fj: 'Fijiërs',
    fm: 'Micronesiërs',
    fr: 'Fransen',
    ga: 'Gabonezen',
    gb: 'Britten',
    gd: 'Grenadanen',
    ge: 'Georgiërs',
    gh: 'Ghanezen',
    gm: 'Gambianen',
    gn: 'Guineeërs',
    gq: 'Equatoriaal-Guineeërs',
    gr: 'Grieken',
    gt: 'Guatemalanen',
    gw: 'Guinee-Bissauers',
    gy: 'Guyanezen',
    hn: 'Hondurezen',
    hr: 'Kroaten',
    ht: 'Haïtianen',
    hu: 'Hongaren',
    id: 'Indonesiërs',
    ie: 'Ieren',
    il: "Israëli's",
    in: 'Indiërs',
    iq: 'Irakezen',
    ir: 'Iraniërs',
    is: 'IJslanders',
    it: 'Italianen',
    jm: 'Jamaicanen',
    jo: 'Jordaniërs',
    jp: 'Japanners',
    ke: 'Kenianen',
    kg: 'Kirgiezen',
    kh: 'Cambodjanen',
    ki: 'Kiribatianen',
    km: 'Comorezen',
    kn: 'Kittitianen of Nevisianen',
    kp: 'Noord-Koreanen',
    kr: 'Zuid-Koreanen',
    kw: "Koeweiti's",
    kz: 'Kazachen',
    la: 'Laotianen',
    lb: 'Libanezen',
    lc: 'Saint Lucianen',
    li: 'Liechtensteiners',
    lk: 'Sri Lankanen',
    lr: 'Liberianen',
    ls: 'Lesothanen',
    lt: 'Litouwers',
    lu: 'Luxemburgers',
    lv: 'Letten',
    ly: 'Libiërs',
    ma: 'Marokkanen',
    mc: 'Monegasken',
    md: 'Moldaviërs',
    me: 'Montenegrijnen',
    mg: 'Malagassiërs',
    mh: 'Marshallezen',
    mk: 'Macedoniërs',
    ml: 'Malinezen',
    mm: 'Birmanen',
    mn: 'Mongolen',
    mr: 'Mauritaniërs',
    mt: 'Maltezen',
    mu: 'Mauritianen',
    mv: 'Maldiviërs',
    mw: 'Malawiërs',
    mx: 'Mexicanen',
    my: 'Maleisiërs',
    mz: 'Mozambikanen',
    na: 'Namibiërs',
    ne: 'Nigerezen',
    ng: 'Nigerianen',
    ni: 'Nicaraguanen',
    nl: 'Nederlanders',
    no: 'Noren',
    np: 'Nepalezen',
    nr: 'Nauruanen',
    nz: 'Nieuw-Zeelanders',
    om: "Omani's",
    pa: 'Panamezen',
    pe: 'Peruanen',
    pg: 'Papoea-Nieuw-Guineeërs',
    ph: "Filipino's",
    pk: 'Pakistani',
    pl: 'Polen',
    pt: 'Portugezen',
    pw: 'Palauers',
    py: 'Paraguayanen',
    qa: "Qatari's",
    ro: 'Roemenen',
    rs: 'Serviërs',
    ru: 'Russen',
    rw: 'Rwandezen',
    sa: 'Saoedi-Arabiërs',
    sb: 'Salomonseilanders',
    sc: 'Seychellois',
    sd: 'Soedanezen',
    se: 'Zweden',
    sg: 'Singaporezen',
    si: 'Slovenen',
    sk: 'Slowaken',
    sl: 'Sierra Leoners',
    sm: 'San Marinezen',
    sn: 'Senegalezen',
    so: 'Somaliërs',
    sr: 'Surinamers',
    ss: 'Zuid-Soedanezen',
    st: 'Santomezen',
    sv: 'Salvadoranen',
    sy: 'Syriërs',
    sz: "Swazi's",
    td: 'Tsjadiërs',
    tg: 'Togolezen',
    th: 'Thai',
    tj: 'Tadzjieken',
    tl: 'Oost-Timorezen',
    tm: 'Turkmenen',
    tn: 'Tunesiërs',
    to: 'Tonganen',
    tr: 'Turken',
    tt: 'Trinidadianen',
    tv: 'Tuvaluanen',
    tz: 'Tanzanianen',
    ua: 'Oekraïners',
    ug: 'Oegandezen',
    us: 'Amerikanen',
    uy: 'Uruguayanen',
    uz: 'Oezbeken',
    va: 'Vaticanen',
    vc: 'Saint Vincentianen',
    ve: 'Venezolanen',
    vn: 'Vietnamezen',
    vu: 'Vanuatuanen',
    ws: 'Samoanen',
    ye: 'Jemenieten',
    za: 'Zuid-Afrikanen',
    zm: 'Zambianen',
    zw: 'Zimbabwanen',
  },
};

const RIVERS: Partial<Record<Language, Map>> = {
  nl: {
    Aliakmon: 'Aliakmon',
    Amazon: 'Amazone',
    'Blue Nile': 'Blauwe Nijl',
    Cauto: 'Cauto',
    'Chao Phraya': 'Chao Phraya',
    Draa: 'Draa',
    Ebro: 'Ebro',
    Ganges: 'Ganges',
    Glomma: 'Glomma',
    Han: 'Han',
    Irtysh: 'Irtysj',
    Jordan: 'Jordaan',
    Kapuas: 'Kapuas',
    'Klarälven': 'Klarälven',
    'Kızılırmak': 'Kızılırmak',
    Loa: 'Loa',
    Loire: 'Loire',
    Mackenzie: 'Mackenzie',
    Magdalena: 'Magdalena',
    Mekong: 'Mekong',
    Mississippi: 'Mississippi',
    Motagua: 'Motagua',
    Murray: 'Murray',
    Niger: 'Niger',
    Nile: 'Nijl',
    Orange: 'Oranjerivier',
    Orinoco: 'Orinoco',
    'Paraná': 'Paraná',
    Po: 'Po',
    Rewa: 'Rewa',
    Rhine: 'Rijn',
    'Rio Grande': 'Rio Grande',
    'Rio Minho': 'Rio Minho',
    Rufiji: 'Rufiji',
    Senegal: 'Senegal',
    Sepik: 'Sepik',
    Severn: 'Severn',
    Shannon: 'Shannon',
    Shinano: 'Shinano',
    Tana: 'Tana',
    Vistula: 'Weichsel',
    Volga: 'Wolga',
    Volta: 'Volta',
    Waikato: 'Waikato',
    Yangtze: 'Jangtsekiang',
  },
};

const FACTS: Partial<Record<Language, Map>> = {
  nl: {
    'Argentina is famous for football and a dance called the tango.':
      'Argentinië staat bekend om voetbal en een dans die de tango heet.',
    'The southern tip of Argentina is one of the closest places to Antarctica.':
      'De zuidpunt van Argentinië is een van de plekken die het dichtst bij Antarctica liggen.',
    'Australia is both a country and a continent.': 'Australië is zowel een land als een continent.',
    'Kangaroos and koalas live only in the wild in Australia.':
      "Kangoeroes en koala's leven alleen in het wild in Australië.",
    'Brazil is the largest country in South America.': 'Brazilië is het grootste land van Zuid-Amerika.',
    'The Amazon rainforest covers much of northern Brazil.':
      'Het Amazoneregenwoud beslaat een groot deel van het noorden van Brazilië.',
    'Canada is the second-largest country in the world.':
      'Canada is het op een na grootste land ter wereld.',
    'A red maple leaf sits in the middle of its flag.':
      'Een rood esdoornblad staat in het midden van de vlag.',
    'Chile is a very long, thin country along the Pacific coast.':
      'Chili is een heel lang, smal land langs de kust van de Stille Oceaan.',
    'The Atacama Desert in Chile is one of the driest places on Earth.':
      'De Atacamawoestijn in Chili is een van de droogste plekken op aarde.',
    'China has the longest wall ever built, the Great Wall.':
      'China heeft de langste muur ooit gebouwd, de Chinese Muur.',
    'Giant pandas live in the bamboo forests of China.':
      "Reuzenpanda's leven in de bamboebossen van China.",
    'Colombia grows some of the world’s best-known coffee.':
      'Colombia verbouwt een deel van de bekendste koffie ter wereld.',
    'Its yellow-blue-red flag is similar to Venezuela and Ecuador.':
      'De geel-blauw-rode vlag lijkt op die van Venezuela en Ecuador.',
    'Costa Rica is a small country full of rainforests and volcanoes.':
      'Costa Rica is een klein land vol regenwouden en vulkanen.',
    'It protects huge numbers of plants and animals in its parks.':
      'Het beschermt enorme aantallen planten en dieren in zijn parken.',
    'Cuba is the largest island in the Caribbean Sea.':
      'Cuba is het grootste eiland in de Caribische Zee.',
    'Colourful vintage cars are a common sight on its streets.':
      'Kleurrijke oldtimers zijn een gewoon gezicht op straat.',
    'Germany is in the middle of Europe and borders nine countries.':
      'Duitsland ligt midden in Europa en grenst aan negen landen.',
    'It is famous for fairy-tale castles and car making.':
      "Het staat bekend om sprookjeskastelen en het maken van auto's.",
    'Egypt is home to the ancient pyramids of Giza.':
      'Egypte is de thuisbasis van de oude piramides van Gizeh.',
    'The River Nile, one of the longest rivers on Earth, flows through Egypt.':
      'De Nijl, een van de langste rivieren op aarde, stroomt door Egypte.',
    'Spain shares a peninsula with Portugal in southwest Europe.':
      'Spanje deelt een schiereiland met Portugal in het zuidwesten van Europa.',
    'The tomato-throwing festival "La Tomatina" happens in Spain.':
      "Het tomatengooifestival 'La Tomatina' vindt plaats in Spanje.",
    'Ethiopia is one of the oldest countries in the world.':
      'Ethiopië is een van de oudste landen ter wereld.',
    'It has its own alphabet and its own calendar.':
      'Het heeft een eigen alfabet en een eigen kalender.',
    'Fiji is a group of more than 300 islands in the Pacific Ocean.':
      'Fiji is een groep van meer dan 300 eilanden in de Stille Oceaan.',
    'Warm seas and coral reefs surround its islands.':
      'Warme zeeën en koraalriffen omringen de eilanden.',
    'The Eiffel Tower in Paris is over 300 metres tall.':
      'De Eiffeltoren in Parijs is meer dan 300 meter hoog.',
    'France has coastlines on both the Atlantic Ocean and the Mediterranean Sea.':
      'Frankrijk heeft kusten aan zowel de Atlantische Oceaan als de Middellandse Zee.',
    'The United Kingdom is made up of four parts, including England and Scotland.':
      'Het Verenigd Koninkrijk bestaat uit vier delen, waaronder Engeland en Schotland.',
    'London, its capital, has a famous clock tower nicknamed Big Ben.':
      'Londen, de hoofdstad, heeft een beroemde klokkentoren met de bijnaam Big Ben.',
    'Ghana was the first country in Africa south of the Sahara to become independent.':
      'Ghana was het eerste land in Afrika ten zuiden van de Sahara dat onafhankelijk werd.',
    'Cocoa beans for chocolate are an important crop in Ghana.':
      'Cacaobonen voor chocolade zijn een belangrijk gewas in Ghana.',
    'Greece has thousands of islands in its warm blue seas.':
      'Griekenland heeft duizenden eilanden in zijn warme blauwe zeeën.',
    'The very first Olympic Games were held in ancient Greece.':
      'De allereerste Olympische Spelen werden gehouden in het oude Griekenland.',
    'Guatemala is in Central America and has many active volcanoes.':
      'Guatemala ligt in Midden-Amerika en heeft veel actieve vulkanen.',
    'The colourful quetzal bird gives its name to the country’s money.':
      'De kleurrijke quetzalvogel geeft zijn naam aan het geld van het land.',
    'Indonesia is a country of more than seventeen thousand islands.':
      'Indonesië is een land van meer dan zeventienduizend eilanden.',
    'Its red-and-white flag looks almost the same as Monaco and Poland.':
      'De rood-witte vlag lijkt bijna hetzelfde als die van Monaco en Polen.',
    'Ireland is a green island famous for its rolling hills.':
      'Ierland is een groen eiland dat bekendstaat om zijn glooiende heuvels.',
    'Its green-white-orange flag can be confused with Italy and Côte d’Ivoire.':
      'De groen-wit-oranje vlag kan verward worden met die van Italië en Ivoorkust.',
    'Israel is a small country at the eastern end of the Mediterranean Sea.':
      'Israël is een klein land aan de oostkant van de Middellandse Zee.',
    'The Dead Sea there is so salty you can float on top of it.':
      'De Dode Zee daar is zo zout dat je erop kunt drijven.',
    'India is the most populated country in the world.':
      'India is het dichtstbevolkte land ter wereld.',
    'The Taj Mahal in India is a famous white marble building.':
      'De Taj Mahal in India is een beroemd gebouw van wit marmer.',
    'Italy is shaped like a boot kicking a ball.':
      'Italië heeft de vorm van een laars die een bal schopt.',
    'Its green-white-red flag is easy to mix up with Mexico and Ireland.':
      'De groen-wit-rode vlag is makkelijk te verwarren met die van Mexico en Ierland.',
    'Jamaica is a Caribbean island famous for reggae music.':
      'Jamaica is een Caribisch eiland dat beroemd is om reggaemuziek.',
    'Its flag is the only national flag with no red, white or blue.':
      'De vlag is de enige nationale vlag zonder rood, wit of blauw.',
    'Japan is made up of thousands of islands.': 'Japan bestaat uit duizenden eilanden.',
    'Mount Fuji is the highest mountain in Japan.': 'De berg Fuji is de hoogste berg van Japan.',
    'Kenya is famous for the great migration of wildebeest and zebras.':
      "Kenia is beroemd om de grote trek van gnoes en zebra's.",
    'Long-distance runners from Kenya win races all over the world.':
      'Langeafstandslopers uit Kenia winnen races over de hele wereld.',
    'South Korea is known around the world for K-pop music.':
      'Zuid-Korea staat over de hele wereld bekend om K-popmuziek.',
    'Its capital, Seoul, is a huge, busy city full of technology.':
      'De hoofdstad, Seoel, is een enorme, drukke stad vol technologie.',
    'Kazakhstan is the largest country that has no coastline on the ocean.':
      'Kazachstan is het grootste land zonder kust aan de oceaan.',
    'It has wide, grassy plains called steppes.':
      'Het heeft brede, grasrijke vlaktes die steppen heten.',
    'Morocco sits in the northwest corner of Africa, close to Europe.':
      'Marokko ligt in de noordwesthoek van Afrika, dicht bij Europa.',
    'The Sahara, the largest hot desert, reaches into Morocco.':
      'De Sahara, de grootste hete woestijn, reikt tot in Marokko.',
    'Mali is a large country in West Africa, mostly covered by desert.':
      'Mali is een groot land in West-Afrika, grotendeels bedekt met woestijn.',
    'The city of Timbuktu in Mali was once a famous centre of learning.':
      'De stad Timboektoe in Mali was ooit een beroemd centrum van kennis.',
    'Mexico has ancient pyramids built by the Maya and Aztec peoples.':
      "Mexico heeft oude piramides, gebouwd door de Maya's en de Azteken.",
    'Its green-white-red flag has an eagle in the centre.':
      'De groen-wit-rode vlag heeft een adelaar in het midden.',
    'Nigeria has more people than any other country in Africa.':
      'Nigeria heeft meer inwoners dan elk ander land in Afrika.',
    'Its film industry is nicknamed "Nollywood".':
      "De filmindustrie heeft de bijnaam 'Nollywood'.",
    'Much of the Netherlands is below sea level, protected by walls and dikes.':
      'Een groot deel van Nederland ligt onder de zeespiegel, beschermd door muren en dijken.',
    'Its red-white-blue flag looks a lot like Russia and Luxembourg.':
      'De rood-wit-blauwe vlag lijkt erg op die van Rusland en Luxemburg.',
    'Norway has deep sea inlets called fjords carved by ancient ice.':
      'Noorwegen heeft diepe zeearmen die fjorden heten, uitgesleten door oud ijs.',
    'You can sometimes see the colourful northern lights in its sky.':
      'Soms kun je het kleurrijke noorderlicht aan de hemel zien.',
    'New Zealand is made of two main islands and lots of smaller ones.':
      'Nieuw-Zeeland bestaat uit twee hoofdeilanden en veel kleinere.',
    'Its blue flag with stars looks a lot like Australia’s.':
      'De blauwe vlag met sterren lijkt erg op die van Australië.',
    'Peru is home to the ancient mountain city of Machu Picchu.':
      'Peru is de thuisbasis van de oude bergstad Machu Picchu.',
    'Fluffy llamas and alpacas live high in the Andes mountains.':
      "Pluizige lama's en alpaca's leven hoog in het Andesgebergte.",
    'Papua New Guinea has hundreds of different languages.':
      'Papoea-Nieuw-Guinea heeft honderden verschillende talen.',
    'Thick rainforests cover much of the country.':
      'Dichte regenwouden bedekken een groot deel van het land.',
    'Poland is in central Europe and has a long history.':
      'Polen ligt in Midden-Europa en heeft een lange geschiedenis.',
    'The scientist who studied the stars, Copernicus, came from Poland.':
      'De wetenschapper die de sterren bestudeerde, Copernicus, kwam uit Polen.',
    'Russia is the largest country in the world by land.':
      'Rusland is qua landoppervlak het grootste land ter wereld.',
    'It stretches across two continents and many time zones.':
      'Het strekt zich uit over twee continenten en vele tijdzones.',
    'Saudi Arabia is mostly covered by hot, sandy desert.':
      'Saoedi-Arabië is grotendeels bedekt met hete, zanderige woestijn.',
    'It has some of the largest oil supplies in the world.':
      'Het heeft enkele van de grootste olievoorraden ter wereld.',
    'Sweden is a long country in northern Europe with many lakes and forests.':
      'Zweden is een lang land in Noord-Europa met veel meren en bossen.',
    'In the far north the sun barely sets in summer.':
      'In het hoge noorden gaat de zon in de zomer bijna niet onder.',
    'Senegal is the westernmost country on the African mainland.':
      'Senegal is het meest westelijke land op het Afrikaanse vasteland.',
    'Its flag has a green star in the middle, a little like Mali next door.':
      'De vlag heeft een groene ster in het midden, een beetje zoals buurland Mali.',
    'Thailand is famous for its temples and elephants.':
      'Thailand is beroemd om zijn tempels en olifanten.',
    'It is the only country in Southeast Asia never ruled by Europeans.':
      'Het is het enige land in Zuidoost-Azië dat nooit door Europeanen is geregeerd.',
    'Türkiye sits partly in Europe and partly in Asia.':
      'Turkije ligt deels in Europa en deels in Azië.',
    'The city of Istanbul spreads across two continents.':
      'De stad Istanbul strekt zich uit over twee continenten.',
    'Tanzania has Mount Kilimanjaro, the highest mountain in Africa.':
      'Tanzania heeft de Kilimanjaro, de hoogste berg van Afrika.',
    'The island of Zanzibar is part of Tanzania.':
      'Het eiland Zanzibar is een deel van Tanzania.',
    'The United States has 50 states and a striped-and-starred flag.':
      'De Verenigde Staten hebben 50 staten en een vlag met strepen en sterren.',
    'The Grand Canyon is a giant valley carved by a river.':
      'De Grand Canyon is een reusachtige vallei, uitgesleten door een rivier.',
    'Venezuela has Angel Falls, the highest waterfall in the world.':
      'Venezuela heeft de Angelwaterval, de hoogste waterval ter wereld.',
    'Its yellow-blue-red flag is easy to confuse with Colombia and Ecuador.':
      'De geel-blauw-rode vlag is makkelijk te verwarren met die van Colombia en Ecuador.',
    'Vietnam is a long, thin country shaped a bit like the letter S.':
      'Vietnam is een lang, smal land dat een beetje de vorm heeft van de letter S.',
    'Rice grows in flooded fields called paddies all over Vietnam.':
      'Rijst groeit in ondergelopen velden die rijstvelden heten, overal in Vietnam.',
    'South Africa has three capital cities, not just one.':
      'Zuid-Afrika heeft drie hoofdsteden, niet maar één.',
    'You can see lions, elephants and rhinos in its national parks.':
      'Je kunt leeuwen, olifanten en neushoorns zien in de nationale parken.',
  },
};

/** Base language code, e.g. "nl-BE" -> "nl". */
function baseLang(lang: string): string {
  return (lang || 'en').split('-')[0] ?? 'en';
}

/** A country's demonym in the given language, falling back to the English value. */
export function localizedDemonym(id: string, fallback: string, lang: string): string {
  return DEMONYMS[baseLang(lang) as Language]?.[id] ?? fallback;
}

/** A river name in the given language, falling back to the English name. */
export function localizedRiver(name: string, lang: string): string {
  return RIVERS[baseLang(lang) as Language]?.[name] ?? name;
}

/** A "Did you know?" fact in the given language, falling back to the English text. */
export function localizedFact(text: string, lang: string): string {
  return FACTS[baseLang(lang) as Language]?.[text] ?? text;
}

/** The raw maps for a language (for tests/introspection), or undefined. */
export function localizedExtraMaps(
  lang: string
): { demonyms: Map; rivers: Map; facts: Map } | undefined {
  const base = baseLang(lang) as Language;
  const d = DEMONYMS[base];
  const r = RIVERS[base];
  const f = FACTS[base];
  return d && r && f ? { demonyms: d, rivers: r, facts: f } : undefined;
}
