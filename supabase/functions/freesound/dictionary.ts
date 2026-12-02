// Magyar–angol szótár a gyakori hangszavakhoz (döntés 2026-12-02). A keresés előbb ezt nézi, a fordítóhoz
// (MyMemory) csak az ismeretlen szavak mennek: így a gyakori szavak mindig jól fordulnak, kerettől függetlenül.
// Bővíthető: kisbetűs magyar szó → a Freesound címkéiben használt angol szó.
export const DICTIONARY: Record<string, string> = {
  // Állatok
  állat: 'animal', állatok: 'animals', kutya: 'dog', kutyák: 'dogs', ugatás: 'dog bark', kölyökkutya: 'puppy',
  macska: 'cat', macskák: 'cats', cica: 'cat', nyávogás: 'meow', dorombolás: 'purr', ló: 'horse', lovak: 'horses',
  nyerítés: 'horse neigh', patkó: 'hooves', tehén: 'cow', tehenek: 'cows', bőgés: 'moo', borjú: 'calf', bárány: 'lamb',
  birka: 'sheep', juh: 'sheep', kecske: 'goat', disznó: 'pig', malac: 'pig', röfögés: 'pig grunt', szamár: 'donkey',
  tyúk: 'chicken', tyúkok: 'chickens', csirke: 'chicken', kakas: 'rooster', kukorékolás: 'rooster', kacsa: 'duck',
  kacsák: 'ducks', liba: 'goose', lúd: 'goose', pulyka: 'turkey', madár: 'bird', madarak: 'birds',
  madárcsicsergés: 'birdsong', csicsergés: 'birdsong', madárdal: 'birdsong', veréb: 'sparrow', galamb: 'pigeon',
  varjú: 'crow', holló: 'raven', bagoly: 'owl', huhogás: 'owl', kakukk: 'cuckoo', harkály: 'woodpecker',
  rigó: 'blackbird', fecske: 'swallow', sas: 'eagle', sirály: 'seagull', gólya: 'stork', hattyú: 'swan',
  papagáj: 'parrot', béka: 'frog', békák: 'frogs', brekegés: 'frog croak', tücsök: 'cricket', tücskök: 'crickets',
  tücsökciripelés: 'crickets', ciripelés: 'crickets', szöcske: 'grasshopper', méh: 'bee', méhek: 'bees',
  zümmögés: 'buzz', darázs: 'wasp', légy: 'fly', szúnyog: 'mosquito', bogár: 'insect', rovar: 'insect',
  rovarok: 'insects', pillangó: 'butterfly', egér: 'mouse', patkány: 'rat', mókus: 'squirrel', nyúl: 'rabbit',
  sün: 'hedgehog', róka: 'fox', rókák: 'foxes', farkas: 'wolf', farkasok: 'wolves', üvöltés: 'howl', medve: 'bear',
  szarvas: 'deer', őz: 'deer', vaddisznó: 'wild boar', oroszlán: 'lion', tigris: 'tiger', elefánt: 'elephant',
  majom: 'monkey', zsiráf: 'giraffe', zebra: 'zebra', víziló: 'hippo', krokodil: 'crocodile', kígyó: 'snake',
  sziszegés: 'hiss', teknős: 'turtle', hal: 'fish', halak: 'fish', bálna: 'whale', delfin: 'dolphin', fóka: 'seal',
  pingvin: 'penguin', denevér: 'bat', dinoszaurusz: 'dinosaur', sárkány: 'dragon',

  // Természet, növények
  természet: 'nature', fa: 'tree', fák: 'trees', erdő: 'forest', erdők: 'forest', liget: 'grove', bokor: 'bush',
  levél: 'leaves', levelek: 'leaves', avar: 'leaves', ág: 'branch', ágak: 'branches', fű: 'grass', mező: 'meadow',
  rét: 'meadow', virág: 'flower', virágok: 'flowers', kert: 'garden', park: 'park', domb: 'hill', hegy: 'mountain',
  hegyek: 'mountains', völgy: 'valley', barlang: 'cave', szikla: 'rock', kő: 'stone', kövek: 'stones', homok: 'sand',
  sivatag: 'desert', dzsungel: 'jungle', mocsár: 'swamp', tűz: 'fire', tábortűz: 'campfire', tűzijáték: 'fireworks',
  láng: 'flame', ropogás: 'crackling', föld: 'ground', sár: 'mud', jég: 'ice', hó: 'snow', hóesés: 'snow',

  // Időjárás, víz
  időjárás: 'weather', eső: 'rain', esik: 'rain', zápor: 'rain shower', zivatar: 'thunderstorm', vihar: 'storm',
  mennydörgés: 'thunder', dörgés: 'thunder', villám: 'lightning', szél: 'wind', szellő: 'breeze', szélvihar: 'windstorm',
  jégeső: 'hail', köd: 'fog', napsütés: 'sunny', víz: 'water', vízcsepp: 'water drop', csöpögés: 'dripping',
  patak: 'stream', csobogás: 'babbling brook', folyó: 'river', tó: 'lake', tenger: 'sea', óceán: 'ocean',
  hullám: 'waves', hullámok: 'waves', tengerpart: 'beach', part: 'shore', vízesés: 'waterfall', forrás: 'spring',
  kút: 'well', szökőkút: 'fountain', buborék: 'bubbles', fröccsenés: 'splash', csobbanás: 'splash', úszás: 'swimming',

  // Napszakok, évszakok, hangulat
  reggel: 'morning', este: 'evening', éjszaka: 'night', éjjel: 'night', nappal: 'day', hajnal: 'dawn', alkony: 'dusk',
  tavasz: 'spring', nyár: 'summer', ősz: 'autumn', tél: 'winter', csend: 'silence', zaj: 'noise', háttérzaj: 'ambience',
  hangulat: 'ambience', zene: 'music', dal: 'song', ének: 'singing', éneklés: 'singing',

  // Közlekedés, város
  város: 'city', utca: 'street', forgalom: 'traffic', autó: 'car', autók: 'cars', kocsi: 'car', duda: 'car horn',
  dudálás: 'car horn', motor: 'engine', motorbicikli: 'motorcycle', motorkerékpár: 'motorcycle', busz: 'bus',
  villamos: 'tram', vonat: 'train', vonatok: 'trains', vasút: 'railway', állomás: 'station', metró: 'subway',
  repülő: 'airplane', repülőgép: 'airplane', helikopter: 'helicopter', hajó: 'ship', csónak: 'boat', kikötő: 'harbor',
  bicikli: 'bicycle', kerékpár: 'bicycle', csengő: 'bell', sziréna: 'siren', mentő: 'ambulance', rendőrség: 'police',
  tűzoltó: 'fire truck', traktor: 'tractor', építkezés: 'construction', piac: 'market', templom: 'church',
  harang: 'church bell', harangszó: 'church bells', iskola: 'school', játszótér: 'playground', kávézó: 'cafe',
  étterem: 'restaurant', bolt: 'shop', tömeg: 'crowd', emberek: 'people', taps: 'applause', tapsolás: 'applause',

  // Otthon, tárgyak
  ház: 'house', házak: 'houses', otthon: 'home', szoba: 'room', konyha: 'kitchen', fürdőszoba: 'bathroom',
  ajtó: 'door', ajtócsapódás: 'door slam', kopogás: 'knock', ablak: 'window', lépcső: 'stairs', lépés: 'footsteps',
  lépések: 'footsteps', léptek: 'footsteps', óra: 'clock', ketyegés: 'ticking clock', ébresztőóra: 'alarm clock',
  telefon: 'phone', csörgés: 'ringing', kulcs: 'keys', kulcsok: 'keys', papír: 'paper', könyv: 'book', lapozás: 'page turn',
  írás: 'writing', ceruza: 'pencil', olló: 'scissors', szék: 'chair', asztal: 'table', ágy: 'bed', tányér: 'plate',
  pohár: 'glass', üveg: 'glass', edény: 'pot', serpenyő: 'frying pan', sütés: 'frying', főzés: 'cooking', forralás: 'boiling',
  vízforraló: 'kettle', csap: 'tap', zuhany: 'shower', mosógép: 'washing machine', porszívó: 'vacuum cleaner',
  hűtő: 'fridge', játék: 'toy', labda: 'ball', lufi: 'balloon', robot: 'robot', gép: 'machine', szerszám: 'tool',
  kalapács: 'hammer', fűrész: 'saw', fúró: 'drill', gyertya: 'candle', kandalló: 'fireplace',

  // Ember
  ember: 'human', gyerek: 'child', gyerekek: 'children', baba: 'baby', nevetés: 'laughter', kacagás: 'laughter',
  sírás: 'crying', kiabálás: 'shouting', suttogás: 'whisper', beszéd: 'speech', beszélgetés: 'conversation',
  lélegzés: 'breathing', sóhaj: 'sigh', szuszogás: 'breathing', horkolás: 'snoring', köhögés: 'cough', tüsszentés: 'sneeze',
  ásítás: 'yawn', fütyülés: 'whistling', szívverés: 'heartbeat', szív: 'heartbeat', futás: 'running',
  séta: 'walking', ugrálás: 'jumping', evés: 'eating', ivás: 'drinking', rágás: 'chewing',

  // Hangszerek
  hangszer: 'instrument', zongora: 'piano', gitár: 'guitar', hegedű: 'violin', cselló: 'cello', fuvola: 'flute',
  furulya: 'recorder', trombita: 'trumpet', dob: 'drum', dobok: 'drums', cintányér: 'cymbal', xilofon: 'xylophone',
  harmonika: 'accordion', hárfa: 'harp', orgona: 'organ', szaxofon: 'saxophone', klarinét: 'clarinet', csengettyű: 'bells',
  kolomp: 'cowbell', síp: 'whistle', kürt: 'horn',

  // Festmények, régi idők (a galéria képeihez)
  falu: 'village', falvak: 'villages', tanya: 'farm', fogadó: 'inn', kocsma: 'tavern', malom: 'mill',
  vízimalom: 'watermill', szélmalom: 'windmill', kerék: 'wheel', szekér: 'cart', lovaskocsi: 'horse carriage',
  szán: 'sleigh', vadász: 'hunter', vadászok: 'hunters', vadászat: 'hunting', korcsolya: 'ice skating',
  korcsolyázás: 'ice skating', korcsolyázók: 'ice skaters', hóember: 'snowman', kovács: 'blacksmith',
  halász: 'fisherman', vitorlás: 'sailboat', híd: 'bridge', torony: 'tower', templomtorony: 'church bell',
  vár: 'castle', kastély: 'castle', ciprus: 'cypress tree', ciprusfa: 'cypress tree', fenyő: 'pine tree',
  tölgy: 'oak tree', nyírfa: 'birch tree', hold: 'moon', holdfény: 'moonlight', csillag: 'star', csillagok: 'stars',
  ég: 'sky', égbolt: 'sky', felhő: 'clouds', felhők: 'clouds', szivárvány: 'rainbow', varjak: 'crows',
  galambok: 'pigeons', fecskék: 'swallows', baglyok: 'owls', ajtónyikorgás: 'creaking door', nyikorgás: 'creak',

  // Gyakori jelzők (a szótár szavanként fordít, pl. „távoli harangszó” → „distant church bells”)
  esti: 'evening', éjszakai: 'night', reggeli: 'morning', téli: 'winter', nyári: 'summer', tavaszi: 'spring',
  őszi: 'autumn', távoli: 'distant', közeli: 'close', halk: 'quiet', hangos: 'loud', erős: 'strong', gyenge: 'soft',
  kis: 'small', kicsi: 'small', nagy: 'big', régi: 'old', nyikorgó: 'creaking', ropogó: 'crackling',
  csobogó: 'babbling', zúgó: 'rushing', fújó: 'blowing', havas: 'snowy', jeges: 'icy', esős: 'rainy',
};
