import { access, cp, mkdir, rm, writeFile } from 'node:fs/promises';
import { producedTracks, profile, releases } from './catalog.mjs';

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
const yorubaParty = profile.audiomack + '/song/yoruba-party-free-beat-by-timi-blaze-0703-326-8460';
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
    ['WhatsApp', 'whatsapp', chatLink(contactMessage)],
  ];

function socialNav(extraClass = '', label = 'Social media') {
  return `<nav class="social-nav ${extraClass}" aria-label="${label}">${socials.map(([name,icon,url])=>`<a href="${url}" aria-label="${name}" title="${name}" class="social-${icon}"><span></span></a>`).join('')}</nav>`;
}

function header(path) {
  const links = nav.map(([name,url],index) => {
    const current = path.startsWith(url) || (path === legacyBuyBeats && url === buyBeats) || (path === '/about/' && url === '/me/');
    return `<a href="${url}"${current?` aria-current="${path===url?'page':'location'}"`:''}${index<3?` data-nav-chord="${index}"`:''}>${name}</a>`;
  }).join('');
  return `<a class="skip" href="#main">Skip to content</a><header class="site-header site-masthead">
    <div class="masthead-inner wrap">
      ${socialNav()}
      <a class="masthead-mark" href="/" aria-label="Timi Blaze, home"><span class="wordmark-text"><canvas class="wordmark-fire" data-wordmark-fire aria-hidden="true"></canvas>Timi Blaze</span></a>
      <button type="button" class="menu-toggle masthead-toggle" aria-expanded="false" aria-controls="mobile-menu"><span>Menu</span><span class="menu-lines" aria-hidden="true"></span></button>
    </div>
    <dialog id="mobile-menu" class="menu-dialog" aria-label="Site menu">
      <div class="menu-dialog-inner wrap">
        <div class="menu-dialog-header"><a href="/" class="menu-wordmark" aria-label="Timi Blaze, home">Timi Blaze</a><button type="button" class="menu-close" aria-label="Close menu" autofocus></button></div>
        <nav class="menu-dialog-nav" aria-label="Main navigation">${links}</nav>
        <div class="menu-dialog-footer">${socialNav()}<a class="pill solid" href="${booking}">Book Timi Blaze</a></div>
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
      ${socialNav('footer-socials','Find Timi Blaze on social media')}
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

function shell({path,title,body,theme='dark',description='Timi Blaze, rapper, performer and music producer from Lagos, Nigeria.',structuredData}) {
  const pageTitle = escapeHtml(title);
  const pageDescription = escapeHtml(description);
  const searchMetadata = structuredData ? `
    <meta property="og:title" content="${pageTitle}">
    <meta property="og:description" content="${pageDescription}">
    <script type="application/ld+json">${JSON.stringify(structuredData).replace(/</g,'\\u003c')}</script>` : '';
  return `<!doctype html><html lang="en" data-theme="${theme}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${pageTitle}</title>
    <meta name="description" content="${pageDescription}">${searchMetadata}<meta name="theme-color" content="${theme==='light'?'#edede7':'#161615'}">
    <link rel="icon" type="image/png" sizes="64x64" href="/assets/flame-icon.png"><link rel="stylesheet" href="/fonts.css"><link rel="stylesheet" href="/styles.css"><script type="module" src="/app.js"></script></head>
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
      <div class="inner-hero-copy"><p class="inner-label">${label}</p><h1 id="inner-title">${title}</h1><p class="inner-intro">${description}</p>${actions?`<div class="button-group">${actions}</div>`:''}</div>
      ${art}
    </div>
  </section>`;
}

const artistArt = `<div class="inner-hero-art portrait-art"><img src="/assets/timi-blaze-portrait.webp" alt="Timi Blaze" width="768" height="432" fetchpriority="high"></div>`;

const audioPath = (name) => '/assets/audio/' + encodeURIComponent(name);
const escapeHtml = (value) => value.replace(/[&<>"']/g, char => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));

function originalPlayer() {
  if (!producedTracks.length) return '';
  const tracks = producedTracks.map(({title,artist,file})=>({
    title:escapeHtml(title), artist:escapeHtml(artist), url:audioPath(file),
  }));
  const first = tracks[0];
  return `<section class="wrap original-player" aria-labelledby="original-player-title" data-original-player>
    <h2 id="original-player-title">Listen to my productions</h2>
    <div class="original-player-current">
      <p aria-live="polite"><strong data-current-title>${first.title}</strong><span data-current-artist>${first.artist}</span></p>
      <audio controls preload="none" src="${first.url}" aria-label="Audio player"></audio>
      <p data-player-error role="status"></p>
    </div>
    <ol class="original-tracklist">${tracks.map(({title,artist,url},index)=>`<li>
      <a class="original-track" href="${url}" ${index===0?'aria-current="true"':''}><span><strong data-track-title>${title}</strong><span data-track-artist>${artist}</span></span><span class="track-action">Play</span></a>
    </li>`).join('')}</ol>
  </section>`;
}

for (const {file} of producedTracks) {
  if (!file || /[/\\]/.test(file) || !/\.(mp3|m4a|ogg|wav)$/i.test(file)) throw new Error('Use an audio filename with a supported extension in producedTracks.');
  await access('static/assets/audio/' + file);
}

const productionPlaylist = '3bcUdtnyR7WVcoVITuXguc';
function spotifyProductions() {
  return `<div class="production-playlist">
    <iframe src="https://open.spotify.com/embed/playlist/${productionPlaylist}?theme=0" title="Timi Blaze productions on Spotify" width="100%" height="352" loading="lazy" allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture"></iframe>
    <a class="text-link" href="https://open.spotify.com/playlist/${productionPlaylist}">Open playlist on Spotify</a>
  </div>`;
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
    <img class="photo-hero-image" src="/assets/releases/young-boy-with-a-dream.webp" alt="Young Boy With A Dream cover artwork" width="768" height="768" fetchpriority="high">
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
  actions:cta('Hear my productions','#past-productions','solid')+cta('Studio services','#production-services'),
  art:artistArt,variant:'studio-hero',
})}
  <section class="studio-service-band"><div class="wrap studio-production" aria-labelledby="production-services">
    <h2 id="production-services">Studio services</h2>${serviceLinks()}
  </div></section>
  ${originalPlayer()}
  <div class="studio-work-band paper"><section class="wrap selected-credits editorial-split studio-listen" aria-labelledby="past-productions">
    <div class="credits-heading">
      <h2 id="past-productions">Past productions</h2>
      <a class="pill" href="/studio/past-productions/">View production credits</a>
    </div>${spotifyProductions()}
  </section></div>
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

const past = `${editorialHero({title:'Past Productions',label:'Production credits',description:'Tracks produced by Timi Blaze.',actions:cta('Listen on Spotify','#production-playlist','solid'),variant:'credits-hero'})}
  <div id="production-playlist" class="wrap production-credits-playlist">${spotifyProductions()}</div>
  <section class="wrap credits-list" aria-label="Selected production credits">
    <article><img src="/assets/releases/yoruba-party.webp" width="384" height="384" alt=""><div><p class="microlabel">Producer / Timi Blaze</p><h2>Yoruba Party</h2><a class="text-link" href="${yorubaParty}">Listen on Audiomack</a></div></article>
    <article><img src="${cover(releases[0])}" width="384" height="384" alt=""><div><p class="microlabel">Artist &amp; producer / Timi Blaze</p><h2>Dues</h2><a class="text-link" href="${listen(releases[0])}">Listen on Audiomack</a></div></article>
  </section><div class="wrap section-cta"><a class="pill" href="/studio/">Back to productions</a></div>`;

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
</section>
<script async src="https://tally.so/widgets/embed.js"></script>`;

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
  {path:'/studio/past-productions/',title:'Past Productions | Timi Blaze',body:past,theme:'light'},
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
