export const profile = {
  name: 'Timi Blaze',
  location: 'Lagos, Nigeria',
  audiomack: 'https://audiomack.com/timiblaze',
  soundcloud: 'https://soundcloud.com/timiblaze',
  instagram: 'https://www.instagram.com/TimiBlaze/',
  x: 'https://x.com/TimiBlaze',
  email: 'thegeniusstudio@gmail.com',
  bookingPhone: '08092323235',
  bookingInternational: '+2348092323235',
};

export const releases = [
  { slug: 'dues', title: 'Dues', type: 'Freestyle', year: '2022', source: 'song/dues', cover: 'timiblaze/ff4a1b2842', note: 'A freestyle by Timi Blaze, released in March 2022.' },
  { slug: 'government', title: 'Government', type: 'Freestyle', year: '2020', source: 'song/government', cover: 'timi-blaze/8b334b4873', note: 'A freestyle by Timi Blaze, released in October 2020.' },
  { slug: 'young-boy-with-a-dream', title: 'Young Boy With A Dream', type: 'Album', year: '2017', source: 'album/young-boy-with-a-dream', cover: 'timi-blaze/559d8174ac', note: 'A Timi Blaze album with “Be A Star”, “I Go Rap” and the title track.' },
  { slug: 'the-genius-tape-2', title: 'The Genius Tape 2', type: 'Mixtape', year: '2017', source: 'playlist/the-genius-tape-2', cover: 'timi-blaze/d7118907df', note: 'The sequel to The Genius Tape, from Timi Blaze’s mixtape catalog.' },
  { slug: 'just-b4-i-begin', title: 'Just B4 I Begin', type: 'Mixtape', year: '2015', source: 'album/just-b4-i-begin', cover: 'timi-blaze/afc5262b65', note: 'A project featuring “Make It To the Top”, “Softly Dey Go” and “Be My Guide”.' }
];

// Order here matches the player. Cover art is optional.
const timiProduction = { category: 'production', credits: 'Produced, mixed and mastered by Timi Blaze' };

export const productionGenres = { 'hip-hop': 'Hip-hop', afrobeats: 'Afrobeats', amapiano: 'Amapiano' };

export const producedTracks = [
  {...timiProduction, title:'Wanting You', artist:'Flow Sun', file:'wanting-you.mp3', duration:171, tone:'ember', genres:['afrobeats'], art:'/assets/releases/flowsun-na-love-things.webp'},
  {...timiProduction, title:'Obssesed', artist:'Flow Sun', file:'obssesed.mp3', duration:166, tone:'indigo', genres:['afrobeats'], art:'/assets/releases/flowsun-na-love-things.webp'},
  {...timiProduction, title:'One Spot', artist:'Demaj', file:'one-spot.mp3', duration:216, tone:'jade', genres:['afrobeats'], art:'/assets/releases/demaj-portrait.webp'},
  {...timiProduction, title:'Help', artist:'Demaj', file:'demaj-help.mp3', duration:209, tone:'slate', genres:['hip-hop'], art:'/assets/releases/demaj-portrait.webp'},
  {...timiProduction, title:'Whine', artist:'Mhimzy', file:'mhimzy-whine.mp3', duration:226, tone:'ember', genres:['afrobeats'], art:'/assets/releases/mhimzy-whine.webp'},
];

export const media = [
  ['red-live','Festival stage','live'],
  ['stage','Recording room','studio'],
  ['night','Front row','live'],
  ['mic','On the mic','studio'],
  ['singer','Under the lights','live'],
  ['studio','On wax','music'],
  ['crowd','Hands in the air','live'],
  ['drums','Behind the kit','studio'],
  ['live-alt','The room in motion','live'],
  ['soundboard','Playback','studio'],
  ['purple-live','Live vocals','live'],
  ['keys','At the keys','studio'],
  ['headphones','In the mix','studio']
];
