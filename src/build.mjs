import { access, cp, mkdir, rm, writeFile } from 'node:fs/promises';
import { producedTracks as productionCatalog, productionGenres, profile, releases } from './catalog.mjs';

const nav = [['My Music','/music/'],['Beats','/beats/'],['My Productions','/studio/'],['About','/me/'],['Contact','/contact/']];
const booking = '/contact/?type=live#booking';
const buyBeats = '/beats/';
const legacyBuyBeats = '/studio/buy-beats/';
const whatsapp = 'https://wa.me/' + profile.bookingInternational.slice(1);
const contactMessage = 'Hey Timi, I’m messaging you from your website.';
const servicePaths = {recording:'/studio/recording/',beats:buyBeats,mixing:'/studio/mixes-masters/#mixing',mastering:'/studio/mixes-masters/#mastering'};
const chatLink = (message) => whatsapp + '?text=' + encodeURIComponent(message);
const emailLink = 'mailto:' + profile.email;
const beatsPlayer = 'https://player.beatstars.com/?storeId=140497';
const freeBeatsForm = '4akDq5';
const cover = (release) => '/assets/releases/'+release.slug+'.webp';
function listen(r) {
  const [type, slug] = r.source.split('/');
  return profile.audiomack+'/'+type+'/'+slug;
}
const cta = (text, href, kind='') => '<a class="pill '+kind+'" href="'+href+'">'+text+'</a>';

const socials = [
    ['Instagram', 'instagram', profile.instagram],
    ['TikTok', 'tiktok', 'https://www.tiktok.com/@timiblaze'],
    ['Snapchat', 'snapchat', 'https://www.snapchat.com/@timiblaze'],
    ['Facebook', 'facebook', 'https://www.facebook.com/timiblaze'],
    ['X', 'x', profile.x],
    ['YouTube', 'youtube', 'https://www.youtube.com/@timithegenius'],
    ['WhatsApp', 'whatsapp', chatLink(contactMessage)],
    ['Audiomack', 'audiomack', profile.audiomack],
    ['SoundCloud', 'soundcloud', profile.soundcloud],
  ];

function socialNav({extraClass = '', label = 'Social media', includeCall = false} = {}) {
  const links = includeCall ? [...socials, [`Call ${profile.bookingPhone}`, 'phone', `tel:${profile.bookingInternational}`]] : socials;
  return `<nav class="social-nav ${extraClass}" aria-label="${label}">${links.map(([name,icon,url])=>`<a href="${url}" aria-label="${name}" data-social-label="${name}" class="social-${icon}"><span></span></a>`).join('')}</nav>`;
}

function header(path) {
  const links = nav.map(([name,url],index) => {
    const current = path.startsWith(url) || (path === legacyBuyBeats && url === buyBeats) || (path === '/about/' && url === '/me/');
    return `<a href="${url}"${current?` aria-current="${path===url?'page':'location'}"`:''}${index<3?` data-nav-chord="${index}"`:''}>${name}</a>`;
  }).join('');
  return `<a class="skip" href="#main">Skip to content</a><header class="site-header site-masthead">
    <div class="masthead-inner wrap">
      ${socialNav({label: 'Social media and phone', includeCall: true})}
      <a class="masthead-mark" href="/" aria-label="Timi Blaze, home"><span class="wordmark-text"><canvas class="wordmark-fire" data-wordmark-fire aria-hidden="true"></canvas>Timi Blaze</span></a>
      <button type="button" class="menu-toggle masthead-toggle" aria-expanded="false" aria-controls="mobile-menu"><span>Menu</span><span class="menu-lines" aria-hidden="true"></span></button>
    </div>
    <dialog id="mobile-menu" class="menu-dialog" aria-label="Site menu">
      <div class="menu-dialog-inner wrap">
        <div class="menu-dialog-header"><a href="/" class="menu-wordmark" aria-label="Timi Blaze, home">Timi Blaze</a><button type="button" class="menu-close" aria-label="Close menu" autofocus></button></div>
        <nav class="menu-dialog-nav" aria-label="Main navigation">${links}</nav>
        <div class="menu-dialog-footer">${socialNav({label: 'Social media and phone', includeCall: true})}<a class="pill solid" href="${booking}">Book Timi Blaze</a></div>
      </div>
    </dialog>
  </header>`;
}
const scrollDownIcon = `<svg viewBox="0 0 32 65" width="29" height="59" aria-hidden="true" focusable="false">
  <path d="M6 44C3.5 41.8 2 38.4 2 34.7V15a14 14 0 1 1 28 0v19.7c0 3.7-1.5 7.1-4 9.3" fill="none" stroke="currentColor" stroke-width="2"/>
  <path d="M16 11v7" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"/>
  <path d="M11 39h10m-10 4h10m-10 4h10" stroke="currentColor" stroke-width="2"/>
  <path d="M11 50h10v6h4l-9 9-9-9h4z" fill="currentColor"/>
</svg>`;
const backToTop = `<a href="#top" class="back-to-top" aria-label="Back to top" data-back-to-top hidden><svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true" focusable="false"><path d="M12 19V5m-6 6 6-6 6 6" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/></svg></a>`;

function footer() {
  return `<footer class="social-footer">
    <div class="wrap social-footer-inner">
      <p class="footer-copyright">© ${new Date().getUTCFullYear()} Timi Blaze</p>
      ${socialNav({extraClass: 'footer-socials', label: 'Find Timi Blaze on social media'})}
    </div>
  </footer>`;
}
const productionTitle = 'Music Producer in Lagos, Nigeria | Timi Blaze';
const productionDescription = 'Book Timi Blaze, a music producer in Lagos, Nigeria, for vocal recording, custom Afrobeats and hip-hop beats, mixing, and mastering.';
const productionSchema = {
  '@context':'https://schema.org',
  '@type':'Service',
  name:'Music production by Timi Blaze',
  serviceType:['Music production','Vocal recording','Custom beats','Mixing and mastering'],
  description:productionDescription,
  provider:{
    '@type':'Person',
    name:profile.name,
    jobTitle:'Music producer',
    address:{'@type':'PostalAddress',addressLocality:'Lagos',addressCountry:'NG'},
    sameAs:[profile.audiomack,profile.instagram,profile.x],
  },
  areaServed:{'@type':'City',name:'Lagos',containedInPlace:{'@type':'Country',name:'Nigeria'}},
};

const navigationPrefetch = JSON.stringify({
  prefetch: [{
    where: { href_matches: ['/music/', '/studio/', '/me/', '/contact/'] },
    eagerness: 'moderate',
  }],
});

const navigationReveal = `<script>
  (() => {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches || !document.referrer) return;
    if (new URL(document.referrer).origin !== location.origin ||
        performance.getEntriesByType('navigation')[0]?.type !== 'navigate') return;

    function reveal(event) {
      if (!event?.viewTransition) document.documentElement.classList.add('page-arrived');
    }

    if ('onpagereveal' in window) addEventListener('pagereveal', reveal, { once: true });
    else reveal();
  })();
</script>`;

function shell({path,title,body,theme='dark',description='Timi Blaze, rapper, performer and music producer from Lagos, Nigeria.',structuredData}) {
  const pageTitle = escapeHtml(title);
  const pageDescription = escapeHtml(description);
  const searchMetadata = structuredData ? `
    <meta property="og:title" content="${pageTitle}">
    <meta property="og:description" content="${pageDescription}">
    <script type="application/ld+json">${JSON.stringify(structuredData).replace(/</g,'\\u003c')}</script>` : '';
  return `<!doctype html><html lang="en" data-theme="${theme}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${pageTitle}</title>
    <meta name="description" content="${pageDescription}">${searchMetadata}<meta name="theme-color" content="${theme==='light'?'#edede7':'#161615'}">
    <link rel="icon" type="image/png" sizes="64x64" href="/assets/flame-icon.png">
    ${path !== '/' ? '<link rel="preload" href="/assets/archivo.woff2" as="font" type="font/woff2" crossorigin>' : ''}
    ${path === '/studio/' ? '<link rel="modulepreload" href="/productions-player.js">' : ''}
    ${path === buyBeats || path === legacyBuyBeats ? '<link rel="preconnect" href="https://player.beatstars.com">' : ''}
    <link rel="stylesheet" href="/fonts.css"><link rel="stylesheet" href="/styles.css">
    ${navigationReveal}<script type="speculationrules">${navigationPrefetch}</script><script type="module" src="/app.js"></script></head>
    <body id="top" class="${path==='/'?'home-page':path==='/music/'?'music-page':path.startsWith('/music/')?'':'inner-page'}">${header(path)}<main id="main">${body}</main>${footer()}${backToTop}</body></html>`;
}
function pageHeading(label, title, meta, desc='') {
  return `<section class="page-heading wrap"><div class="page-label microlabel"><span>${label}</span>${meta ? `<span>${meta}</span>` : ''}</div>
    <h1>${title}</h1>${desc?'<p>'+desc+'</p>':''}</section>`;
}
function musicIntro() {
  const artwork = [releases[2], releases[3], releases[1], releases[0]];
  return `<section class="music-intro" aria-labelledby="music-title">
    <div class="wrap music-intro-inner">
      <div class="music-intro-copy"><h1 id="music-title">My Music</h1><p>Albums, mixtapes and freestyles by Timi Blaze.</p></div>
      <div class="music-art-stack" aria-hidden="true">${artwork.map(release=>`<img src="${cover(release)}" alt="" width="768" height="768" decoding="async">`).join('')}</div>
    </div>
  </section>`;
}
function releaseRows(rows, filters=false) {
  return `<div class="release-index">${filters?'<div class="filter wrap" aria-label="Filter releases">'+['All',...new Set(rows.map(release=>release.type))].map((type,i)=>'<button type="button" aria-pressed="'+(i===0)+'" data-filter="'+type+'">'+({All:'All releases',Single:'Singles',Freestyle:'Freestyles',Album:'Albums',Mixtape:'Mixtapes'})[type]+'</button>').join('')+'<span class="microlabel filter-count" aria-live="polite">'+rows.length+' releases</span></div>':''}
  <ul class="release-list wrap">${rows.map((r,i)=>`<li data-release="${r.type}"><div class="release-row" data-cover="${cover(r)}"><span class="microlabel release-number">${String(i+1).padStart(2,'0')}</span><img class="release-art" src="${cover(r)}" alt="" width="768" height="768" loading="${i<2?'eager':'lazy'}" decoding="async"><a class="release-name" href="/music/${r.slug}/">${r.title}</a><span class="microlabel release-type">${r.type}</span><span class="microlabel release-year">${r.year??''}</span><a class="release-listen" href="${listen(r)}" aria-label="Listen to ${r.title} on Audiomack">Listen</a></div></li>`).join('')}</ul><div class="release-preview" aria-hidden="true"><img alt=""></div></div>`;
}
const productionServices = [
  {title:'Recording', href:servicePaths.recording, action:'Recording sessions', copy:'Book a vocal recording session for rap verses, lead vocals, doubles and harmonies.'},
  {title:'Beatmaking', href:servicePaths.beats, action:'Browse beats', copy:'Browse instrumentals or request a custom Afrobeats, amapiano or hip-hop beat.'},
  {title:'Mixing', href:servicePaths.mixing, action:'Mixing details', copy:'Send your stems for a mix that balances your vocals and instruments.'},
  {title:'Mastering', href:servicePaths.mastering, action:'Mastering details', copy:'Get your approved stereo mix mastered for release.'},
];
const serviceLinks = () => `<div class="production-links">${productionServices.map(({title, href, action, copy},index)=>`
  <article class="production-card" data-reveal><span class="service-card-number" aria-hidden="true">0${index+1}</span><h3>${title}</h3><p>${copy}</p><a class="text-link" href="${href}">${action}</a></article>
`).join('')}</div>`;

function editorialHero({title,label,description,actions,art='',variant=''}) {
  return `<section class="inner-hero ${variant}" aria-labelledby="inner-title">
    <div class="wrap inner-hero-grid${art?' has-art':''}">
      <div class="inner-hero-copy">${label ? `<p class="inner-label">${label}</p>` : ''}<h1 id="inner-title">${title}</h1><p class="inner-intro">${description}</p>${actions?`<div class="button-group">${actions}</div>`:''}</div>
      ${art}
    </div>
  </section>`;
}

const artistArt = `<div class="inner-hero-art portrait-art"><img src="/assets/timi-blaze-portrait.webp" alt="Timi Blaze" width="768" height="432" fetchpriority="high"></div>`;

const audioPath = (name) => '/assets/audio/' + encodeURIComponent(name);
const escapeHtml = (value) => value.replace(/[&<>"']/g, char => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));

const playerIcons = {
  play:'<path d="m8 5 11 7-11 7z"/>',
  pause:'<path d="M9 5v14m6-14v14"/>',
  previous:'<path d="M5 5v14m14-14L8 12l11 7z"/>',
  next:'<path d="M19 5v14M5 5l11 7-11 7z"/>',
  search:'<circle cx="10.5" cy="10.5" r="6.5"/><path d="m16 16 4 4"/>',
  grid:'<rect x="3.5" y="3.5" width="6" height="6" rx="1.5"/><rect x="14.5" y="3.5" width="6" height="6" rx="1.5"/><rect x="3.5" y="14.5" width="6" height="6" rx="1.5"/><rect x="14.5" y="14.5" width="6" height="6" rx="1.5"/>',
  list:'<path d="M9 5h11M9 12h11M9 19h11M4 5h.01M4 12h.01M4 19h.01"/>',
  volume:'<path d="M4 9h4l4-4v14l-4-4H4zm12 0a4.2 4.2 0 0 1 0 6m2-9a8.5 8.5 0 0 1 0 12"/>',
};
const playerIcon = (name) => `<svg class="player-icon" data-icon="${name}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${playerIcons[name]}</svg>`;
const formatTrackTime = (seconds) => `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2,'0')}`;

function originalPlayer() {
  if (!producedTracks.length) return '';
  const tracks = producedTracks.map(({title,artist,file,duration,tone='ember',art,credits,category='',genres=[]})=>({
    title:escapeHtml(title), artist:escapeHtml(artist), url:audioPath(file),
    duration:duration ?? 0, tone:escapeHtml(tone), art:art ? escapeHtml(art) : '', credits:credits ? escapeHtml(credits) : '', category:escapeHtml(category), genres:escapeHtml(genres.join(' ')), genreLabel:escapeHtml(genres.map(genre=>productionGenres[genre]).join(' · ')),
  }));
  const first = tracks[0];
  const sleeveArt = ({title,art}) => art
    ? `<img src="${art}" alt="" width="600" height="600">`
    : `<span class="sleeve-visual"></span><span class="sleeve-title">${title}</span>`;
  const sleeve = track => `<span class="player-sleeve" data-tone="${track.tone}" aria-hidden="true">${sleeveArt(track)}</span>`;
  const coverLink = (track, position) => `<a class="player-sleeve" data-tone="${track.tone}" data-stack-cover data-position="${position}" href="${track.url}" aria-label="Play ${track.title} by ${track.artist}">${sleeveArt(track)}</a>`;
  return `<section class="wrap original-player" id="productions-player" aria-labelledby="original-player-title" data-original-player>
    <div class="player-heading"><h2 id="original-player-title">Listen to my productions</h2><span>${tracks.length} ${tracks.length===1?'track':'tracks'}</span></div>
    <div class="player-shell">
      <div class="player-library">
        <aside class="player-rail" aria-label="Player library">
          <p class="player-library-name">Timi Blaze</p>
          <nav aria-label="Player shortcuts">
            <a href="#production-featured">${playerIcon('grid')} Featured</a>
            <a href="#productions-queue">${playerIcon('list')} Tracks</a>
          </nav>
          <div class="player-artists" data-player-filters hidden>
            <p>Artists</p>
            ${[...new Set(tracks.map(track=>track.artist))].map(artist=>`<button type="button" data-player-artist-filter="${artist}">${artist}</button>`).join('')}
          </div>
        </aside>
        <div class="player-library-main">
          <label class="player-search" data-player-filters hidden>
            <input type="search" placeholder="Search for a song" aria-label="Search by title or artist" data-player-search>
            ${playerIcon('search')}
          </label>
      <div class="player-stage" id="production-featured">
        <div class="player-covers">${tracks.map((track,index)=>coverLink(track,index===0?'center':index===1?'right':index===tracks.length-1?'left':index===2?'far-right':index===tracks.length-2?'far-left':'hidden')).join('')}</div>
        <div class="player-feature">
          <div><strong data-player-title>${first.title}</strong><span data-player-artist>${first.artist}</span></div>
          <button type="button" class="player-button player-play" data-player-toggle aria-label="Play" hidden>${playerIcon('play')}${playerIcon('pause')}</button>
        </div>
      </div>
      <div class="player-categories" data-player-filters hidden>
        <h3 id="production-genres">Genres</h3>
        <div class="player-filter-pills" role="group" aria-labelledby="production-genres">
          <button type="button" data-player-genre="" aria-pressed="true">All genres</button>
          ${Object.entries(productionGenres).map(([key, label]) => `<button type="button" data-player-genre="${key}" aria-pressed="false">${label}</button>`).join('')}
        </div>
        <h3 id="production-categories">Credits</h3>
        <div class="player-filter-pills" role="group" aria-labelledby="production-categories">
          <button type="button" data-player-category="" aria-pressed="true">All credits</button>
          <button type="button" data-player-category="production" aria-pressed="false">Produced, mixed and mastered by Timi Blaze</button>
          <button type="button" data-player-category="engineering" aria-pressed="false">Mixed and mastered by Timi Blaze</button>
        </div>
      </div>
      <h3 id="productions-queue">Tracks</h3>
      <ol class="original-tracklist" aria-labelledby="productions-queue">${tracks.map((track,index)=>`<li>
        <a class="original-track" href="${track.url}" data-duration="${track.duration}" data-credit-category="${track.category}" data-genres="${track.genres}" ${index===0?'aria-current="true"':''}>
          ${sleeve(track)}
          <span class="original-track-meta"><strong data-track-title>${track.title}</strong><span data-track-artist>${track.artist}</span>${track.genreLabel ? `<span class="original-track-genre">${track.genreLabel}</span>` : ''}</span>
          <span class="original-track-time">${formatTrackTime(track.duration)}</span><span class="track-action">Play</span>
          ${track.credits ? `<span class="original-track-credits">${track.credits}</span>` : ''}
        </a>
      </li>`).join('')}</ol>
          <p class="player-results" data-player-results role="status" hidden></p>
        </div>
      </div>
      <div class="player-bar">
        <div class="player-now" aria-live="polite"><span data-player-thumbnail>${sleeve(first)}</span><div><strong data-player-title>${first.title}</strong><span data-player-artist>${first.artist}</span></div></div>
        <audio controls preload="none" src="${first.url}" aria-label="Production audio"></audio>
        <div class="player-transport" data-player-transport hidden>
          <button type="button" class="player-button" data-player-previous aria-label="Previous track">${playerIcon('previous')}</button>
          <button type="button" class="player-button player-play" data-player-toggle aria-label="Play">${playerIcon('play')}${playerIcon('pause')}</button>
          <button type="button" class="player-button" data-player-next aria-label="Next track">${playerIcon('next')}</button>
        </div>
        <div class="player-seek" data-player-seek hidden>
          <input type="range" min="0" max="${first.duration}" step=".1" value="0" aria-label="Seek" disabled>
          <div><time data-player-elapsed>0:00</time><time data-player-duration>${formatTrackTime(first.duration)}</time></div>
        </div>
        <div class="player-volume" data-player-volume hidden>
          ${playerIcon('volume')}<input type="range" min="0" max="1" step=".01" value="1" aria-label="Volume">
        </div>
      </div>
      <p class="player-error" data-player-error role="status" hidden></p>
    </div>
  </section>`;
}

// The public source builds even when the privately hosted audio is absent.
const producedTracks = [];
for (const track of productionCatalog) {
  const {file} = track;
  if (!file || /[/\\]/.test(file) || !/\.(mp3|m4a|ogg|wav)$/i.test(file)) throw new Error('Use an audio filename with a supported extension in producedTracks.');
  try {
    await access('static/assets/audio/' + file);
  } catch (error) {
    if (error.code === 'ENOENT') continue;
    throw error;
  }
  producedTracks.push(track);
}

const homeLinks = [
  {name:'My Music', href:'/music/', copy:'Listen to my albums, mixtapes and freestyles.'},
  {name:'Beats', href:buyBeats, copy:'Buy beats or get in touch for a custom beat.'},
  {name:'My Productions', href:'/studio/', copy:'Hear records I’ve produced. Explore my recording, mixing and mastering services.'},
];

const home = `<div class="intro-track" data-intro-track>
<section class="photo-hero album-hero" data-photo-hero aria-labelledby="artist-name">
  <div class="photo-hero-artwork">
    <div class="photo-hero-fill" aria-hidden="true"></div>
    <img class="photo-hero-image" src="/assets/releases/young-boy-with-a-dream.webp" srcset="/assets/releases/young-boy-with-a-dream-480.webp 480w, /assets/releases/young-boy-with-a-dream.webp 768w" sizes="(max-width: 520px) 100vw, 768px" alt="Young Boy With A Dream cover artwork" width="768" height="768" fetchpriority="high">
  </div>
  <div class="photo-hero-overlay" aria-hidden="true"></div>
  <h1 class="visually-hidden" id="artist-name">Timi Blaze</h1>
  <a class="hero-scroll" href="#artist-about" aria-label="Scroll down">${scrollDownIcon}</a>
</section>
</div>
<section class="artist-overview artist-editorial home-bio paper" aria-labelledby="artist-about">
  <div class="wrap home-bio-inner" data-reveal><h2 id="artist-about">About Me</h2><p>Timi Blaze is a Nigerian rapper, singer, music producer, mixing engineer and multi-talented creative from Lagos.</p></div>
</section>
<nav class="home-paths" aria-label="Music, beats and productions">
  ${homeLinks.map(({name,href,copy},index) => `<a class="home-path" data-nav-chord="${index}" href="${href}" aria-labelledby="home-path-${index}" aria-describedby="home-path-copy-${index}"><div class="wrap home-path-inner"><span class="home-path-number" aria-hidden="true">${index+1}</span><p id="home-path-copy-${index}">${copy}</p><h2 id="home-path-${index}">${name}</h2></div></a>`).join('')}
</nav>
`;

const studio = `${editorialHero({
  title:'My Productions',label:'TimiBlaze On The Beat Tho',
  description:'I’m a music producer in Lagos, Nigeria. I’ve produced records across hip-hop, rap, Afrobeats, gospel, amapiano and rock.',
  actions:(producedTracks.length ? cta('Hear my productions','#productions-player','solid') : cta('Listen on the live site','https://timi-blaze-music.primedune2048.chatgpt.site/studio/#productions-player','solid'))+cta('Studio services','#production-services'),
  art:artistArt,variant:'studio-hero',
})}
  ${originalPlayer()}
  <section class="studio-service-band"><div class="wrap studio-production" aria-labelledby="production-services">
    <h2 id="production-services">Studio services</h2>${serviceLinks()}
  </div></section>

`;

const recording = `${editorialHero({title:'Recording',label:'Studio services',description:'Vocal sessions for rap and singing.',actions:cta('Enquire about recording','/contact/?type=recording#booking','solid'),variant:'recording-hero'})}
  <div class="wrap service-detail">
    <section><h2>What we can record</h2><ul><li>Lead vocals and rap verses</li><li>Doubles, harmonies and ad-libs</li><li>Punch-ins and alternate takes</li></ul></section>
    <section><h2>What to bring</h2><p>Bring your lyrics, instrumental or session files, plus a rough take or reference if you have one. Share the number of songs and your preferred dates when you enquire.</p></section>
    <section><h2>After the session</h2><p>We can discuss selecting takes, lining up the vocals and exporting tracks for your mix. Confirm the recording location and delivery files when booking.</p></section>
  </div>`;

const mixes = `${editorialHero({title:'Mixes &amp; Masters',label:'Studio services',description:'Send separate tracks for a mix or a stereo mix for mastering.',actions:cta('Mixing','#mixing','solid')+cta('Mastering','#mastering'),variant:'mixes-hero'})}
  <div class="wrap service-detail">
    <section id="mixing"><h2>Mixing</h2><p>Balance the vocals and instruments, clean up edits, and shape the track with EQ, compression and effects.</p><h3>Send for mixing</h3><p>Send named WAV tracks that all start at the same point, a rough mix, and any reference songs. Include a dry vocal if you’ve printed effects onto a take.</p><a class="pill solid" href="/contact/?type=mix#booking">Enquire about mixing</a></section>
    <section id="mastering"><h2>Mastering</h2><p>Work from your approved stereo mix to refine tonal balance, control peaks and prepare the track for release.</p><h3>Send for mastering</h3><p>Send your approved stereo WAV without clipping. Mention the intended release format and include a limited reference if it reflects a sound you want to keep.</p><a class="pill solid" href="/contact/?type=master#booking">Enquire about mastering</a></section>
  </div>`;

const beats = `<section class="wrap beats-intro" aria-labelledby="buy-beats-title">
  <h1 id="buy-beats-title">Buy Beats</h1>
  <p>Browse the catalog or get in touch for a custom beat.</p>
  <a class="pill free-beats-jump" href="#free-beats">Get Free Beats</a>
</section>
<iframe class="beats-catalog" src="${beatsPlayer}" title="Timi Blaze BeatStars player" width="100%" height="800" allow="autoplay; fullscreen; payment" allowfullscreen></iframe>
<section class="wrap beats-custom" aria-labelledby="custom-beat">
  <h2 id="custom-beat">Custom Beats</h2>
  <a class="pill solid" href="/contact/?type=beats#booking">Enquire About a Beat</a>
</section>
<section id="free-beats" class="free-beats" aria-labelledby="free-beats-title">
  <div class="wrap free-beats-grid">
    <div class="free-beats-copy">
      <h2 id="free-beats-title">Get Free Beats</h2>
      <p>Pick a style and leave your details. I’ll follow up with you about your request.</p>
      <a class="text-link" href="https://tally.so/r/${freeBeatsForm}">Open the form in Tally</a>
    </div>
    <iframe class="free-beats-form" data-tally-src="https://tally.so/embed/${freeBeatsForm}?alignLeft=1&amp;hideTitle=1&amp;dynamicHeight=1" src="https://tally.so/embed/${freeBeatsForm}?alignLeft=1&amp;hideTitle=1&amp;dynamicHeight=1" loading="lazy" width="100%" height="728" title="Request free beats from Timi Blaze"></iframe>
  </div>
</section>`;

const live = `${editorialHero({title:'Live Bookings',label:'Performance',description:'Book Timi Blaze for a live performance or MC appearance.',actions:cta('Enquire about a show',booking,'solid'),art:artistArt,variant:'live-hero'})}
  <div class="wrap service-detail">
    <section><h2>Booking enquiries</h2><p>Include your event date, city, venue, set length and the sound setup. Mention whether you’re booking a performance or an MC.</p></section>
    <section><h2>Listen before booking</h2><p>Hear Timi Blaze’s freestyles and projects.</p><a class="text-link" href="/music/">My Music</a></section>
  </div>`;

const about = `${editorialHero({title:'Timi Blaze',label:'About Me',description:'Nigerian music producer, rapper, singer and performer.',art:artistArt,variant:'about-hero'})}
<section class="artist-story paper"><div class="wrap artist-editorial-grid"><span class="microlabel">About me</span><div><h2>Creative thinker &amp; maker</h2><p>Timi Dawodu, known as Timi Blaze, is a Nigerian recording artist and music producer based in Lagos. As a rapper, singer and MC, he brings his own records to the stage. His releases include <em>Young Boy With A Dream</em>, <em>The Genius Tape 2</em> and the freestyle “Dues.”</p><p>In the studio, under the producer alias TimiBlaze On The Beat Tho, he makes original instrumentals and custom beats and helps artists finish their records through mixing and mastering.</p><div class="button-group">${cta('My Music','/music/','solid')}${cta('Productions','/studio/')}</div></div></div></section>`;

const contact = `<section class="wrap contact-layout" aria-labelledby="contact-title">
  <div class="contact-direct">
    <p class="inner-label">Bookings &amp; studio enquiries</p><h1 id="contact-title">Contact</h1>
    <div class="contact-ways">
      <a href="${chatLink(contactMessage)}" aria-label="WhatsApp Timi Blaze"><span>WhatsApp</span><strong>Message me</strong></a>
      <a href="tel:${profile.bookingInternational}"><span>Phone</span><strong>${profile.bookingPhone}</strong></a>
      <a href="${emailLink}"><span>Email</span><strong>${profile.email}</strong></a>
    </div>
  </div>
  <form id="booking" class="contact-form" data-whatsapp="${whatsapp}" data-email="${profile.email}"><h2>Tell me about your project</h2><label for="type">What are you planning?</label><select id="type" name="type" required><option value="">Choose an enquiry type</option><option value="live">Live performance</option><option value="recording">Recording session</option><option value="beats">Beat or license enquiry</option><option value="mix">Mixing</option><option value="master">Mastering</option><option value="studio">Mixing &amp; mastering</option><option value="collab">Collaboration or other</option></select>
  <div class="form-row"><div><label for="name">Your name</label><input id="name" name="name" autocomplete="name" required maxlength="120"></div><div><label for="email">Your email</label><input id="email" name="email" type="email" autocomplete="email" required maxlength="160"></div></div>
  <label for="message">Project details</label><textarea id="message" name="message" rows="5" maxlength="2000" required placeholder="Tell me about the project, date or venue."></textarea>
  <button class="pill solid" type="submit">Prepare message</button><div class="draft" hidden><label for="draft-copy">Your message</label><textarea id="draft-copy" readonly rows="6"></textarea>
  <div class="button-group"><button type="button" class="pill" data-copy>Copy message</button><a class="pill solid" href="${chatLink(contactMessage)}" data-draft-whatsapp>Open WhatsApp</a><a class="pill" href="${emailLink}" data-draft-email>Open email</a></div><p role="status"></p></div></form></section>`;

const credits = `${pageHeading('Credits','Media credits','','')}
  <section class="wrap credits"><p>Artist photographs and release artwork are sourced from <a href="${profile.audiomack}">Timi Blaze on Audiomack</a>.</p></section>`;

const pages = [
  {path:'/',title:'Timi Blaze | Rapper, Performer & Music Producer',body:home},
  {path:'/music/',title:'My Music | Timi Blaze',body:musicIntro()+releaseRows(releases,true)},
  {path:'/live/',title:'Live | Timi Blaze',body:live},
  {path:buyBeats,title:'Beats | Timi Blaze',body:beats,description:'Listen to beats by Timi Blaze and visit his BeatStars store.'},
  {path:'/studio/',title:productionTitle,description:productionDescription,structuredData:productionSchema,body:studio},
  {path:legacyBuyBeats,title:'Buy Beats | Timi Blaze',body:beats},
  {path:'/studio/mixes-masters/',title:'Mixes & Masters | Timi Blaze',body:mixes,theme:'light'},
  {path:servicePaths.recording,title:'Recording | Timi Blaze',body:recording,theme:'light'},
  {path:'/me/',title:'About | Timi Blaze',body:about,theme:'light'},
  {path:'/about/',title:'About | Timi Blaze',body:about,theme:'light'},
  {path:'/contact/',title:'Bookings & Contact | Timi Blaze',body:contact,theme:'light'},
  {path:'/credits/',title:'Media Credits | Timi Blaze',body:credits,theme:'light'},
  ...releases.map((r,i)=>{
    const following=releases[(i+1)%releases.length];
    return {path:'/music/'+r.slug+'/',title:r.title+' | Timi Blaze',theme:'light',description:r.note,
      body:`<div class="wrap back"><a href="/music/">All releases</a></div>
      <section class="wrap release-detail"><div class="album-art"><img src="${cover(r)}" alt="${r.title} cover artwork" width="768" height="768"></div>
      <div class="album-info"><p class="microlabel">${r.type}${r.year?' / '+r.year:''}</p><h1>${r.title}</h1><p>${r.note}</p><a class="pill solid" href="${listen(r)}">Listen on Audiomack</a></div></section>
      <div class="wrap next-release"><span class="microlabel">Next release</span><a href="/music/${following.slug}/">${following.title}</a></div>`};
  })
];

await rm('dist',{recursive:true,force:true});
await cp('static','dist',{recursive:true});
for (const page of pages) {
  const target='dist'+page.path;
  await mkdir(target,{recursive:true});
  await writeFile(target+'index.html',shell(page));
}
await writeFile('dist/404.html',shell({path:'/404',title:'Page unavailable | Timi Blaze',body:pageHeading('404','Page unavailable.','')+'<div class="wrap section-cta">'+cta('Go to the homepage','/','solid')+'</div>'}));
console.log(`Built ${pages.length} pages and a 404 page.`);
