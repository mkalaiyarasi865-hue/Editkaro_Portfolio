/* script.js
   Data-driven portfolio with:
   - category filters
   - search
   - hover video preview (muted)
   - lightbox modal for playback & details
   - simple sorting and "load more" (demonstrative)
*/

/* --- Configuration & sample video sources --- */
// Two stable demo video sources used (public sample clips)
const SAMPLE_VIDEOS = [
  "https://interactive-examples.mdn.mozilla.net/media/cc0-videos/flower.mp4",
  "https://media.w3.org/2010/05/sintel/trailer.mp4"
];

// Data: one entry per work. Add/modify entries easily.
const VIDEOS = [
  { id: 'v1', title: "Cinematic Short — Urban Vlog", category: "short-form", src: SAMPLE_VIDEOS[0], duration: "0:30", desc: "30s cinematic short-form edit for social platforms." },
  { id: 'v2', title: "Long-Form Documentary Teaser", category: "long-form", src: SAMPLE_VIDEOS[1], duration: "1:45", desc: "Documentary-style teaser with textured grading." },
  { id: 'v3', title: "Gaming Montage — Pro Plays", category: "gaming", src: SAMPLE_VIDEOS[0], duration: "0:55", desc: "High-energy gaming cuts and motion design." },
  { id: 'v4', title: "Football Highlights Reel", category: "football", src: SAMPLE_VIDEOS[1], duration: "1:10", desc: "Fast-paced football edit for highlights." },
  { id: 'v5', title: "eCommerce Product Ad", category: "ecommerce", src: SAMPLE_VIDEOS[0], duration: "0:35", desc: "Short ad for product launch (eCommerce-ready format)." },
  { id: 'v6', title: "Documentary — Street Stories", category: "documentary", src: SAMPLE_VIDEOS[1], duration: "2:05", desc: "Documentary edit with interview cuts & b-roll." },
  { id: 'v7', title: "Color Grading Reel", category: "color-grading", src: SAMPLE_VIDEOS[0], duration: "0:50", desc: "Showcase of color grades — teal & orange, cinematic looks." },
  { id: 'v8', title: "Anime Style Short Edit", category: "anime", src: SAMPLE_VIDEOS[1], duration: "0:40", desc: "Anime inspired pacing and transitions." },
  { id: 'v9', title: "Social Ad — Brand Campaign", category: "ads", src: SAMPLE_VIDEOS[0], duration: "0:25", desc: "15–30s social ad formatted for mobile." }
];

/* --- Derived constants --- */
const categories = ["all", ...Array.from(new Set(VIDEOS.map(v => v.category)))];

// DOM refs
const filtersEl = document.getElementById('filters');
const gridEl = document.getElementById('grid');
const searchInput = document.getElementById('search');
const shownCountEl = document.getElementById('shownCount');
const totalCountEl = document.getElementById('totalCount');
const sortSelect = document.getElementById('sortSelect');
const showAllBtn = document.getElementById('showAll');
const loadMoreBtn = document.getElementById('loadMore');
const lightbox = document.getElementById('lightbox');
const lbVideo = document.getElementById('lbVideo');
const lbTitle = document.getElementById('lbTitle');
const lbTags = document.getElementById('lbTags');
const lbDesc = document.getElementById('lbDesc');
const lbClose = document.getElementById('lbClose');
const lbBackdrop = document.getElementById('lbBackdrop');

let activeCategory = 'all';
let shownItems = 9; // how many to show initially (supports "load more")

/* Utility: create an attractive SVG poster with category text (data URL) */
function makePoster(title, tag){
  const colorMap = {
    "short-form":"#ff6a00","long-form":"#00a3ff","gaming":"#8b5cf6","football":"#10b981",
    "ecommerce":"#f97316","documentary":"#ef4444","color-grading":"#06b6d4","anime":"#f472b6","ads":"#f59e0b","default":"#94a3b8"
  };
  const bg = colorMap[tag] || colorMap.default;
  const svg = `<svg xmlns='http://www.w3.org/2000/svg' width='1280' height='720'>
    <defs><linearGradient id='g' x1='0' x2='1'><stop offset='0' stop-color='${bg}' stop-opacity='0.95'/><stop offset='1' stop-color='#0b1220' stop-opacity='0.25'/></linearGradient></defs>
    <rect width='100%' height='100%' fill='url(#g)'/>
    <g font-family='Inter, Arial, sans-serif' fill='#fff'>
      <text x='48' y='120' font-weight='700' font-size='54'>${escapeXml(title)}</text>
      <rect x='48' y='150' rx='8' ry='8' width='220' height='36' fill='rgba(255,255,255,0.08)'></rect>
      <text x='60' y='176' font-size='16'>${escapeXml(tag.toUpperCase())}</text>
    </g>
  </svg>`;
  return 'data:image/svg+xml;utf8,' + encodeURIComponent(svg);
}
function escapeXml(s){ return String(s).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;"); }

/* Render category buttons */
function renderFilters(){
  filtersEl.innerHTML = '';
  categories.forEach(cat => {
    const btn = document.createElement('button');
    btn.textContent = (cat === 'all') ? 'All' : prettify(cat);
    btn.dataset.cat = cat;
    btn.setAttribute('aria-pressed', cat === activeCategory ? 'true' : 'false');
    btn.addEventListener('click', () => { activeCategory = cat; updateFiltersUI(); renderGrid(); });
    filtersEl.appendChild(btn);
  });
}
function updateFiltersUI(){
  Array.from(filtersEl.children).forEach(btn => btn.setAttribute('aria-pressed', btn.dataset.cat === activeCategory ? 'true' : 'false'));
}

/* Render grid cards (data-driven) */
function renderGrid(){
  // get visible items
  const q = searchInput.value.trim().toLowerCase();
  let list = VIDEOS.filter(v => {
    if(activeCategory !== 'all' && v.category !== activeCategory) return false;
    if(!q) return true;
    return v.title.toLowerCase().includes(q) || v.category.toLowerCase().includes(q) || (v.desc && v.desc.toLowerCase().includes(q));
  });

  // sort
  const sortBy = sortSelect.value;
  if(sortBy === 'title') list.sort((a,b)=>a.title.localeCompare(b.title));
  else if(sortBy === 'newest') list = list.slice().reverse(); // simple demo sort

  totalCountEl.textContent = VIDEOS.length;
  shownCountEl.textContent = Math.min(list.length, shownItems);

  gridEl.innerHTML = '';
  list.slice(0, shownItems).forEach(video => {
    const card = document.createElement('article');
    card.className = 'card';
    card.tabIndex = 0;
    card.setAttribute('role', 'article');
    card.innerHTML = `
      <div class="card-media">
        <video muted preload="metadata" poster="${makePoster(video.title, video.category)}" src="${video.src}" playsinline></video>
      </div>
      <div class="card-body">
        <div>
          <div class="card-title">${video.title}</div>
          <div class="card-meta">
            <div class="tags"><span class="tag">${prettify(video.category)}</span></div>
            <div class="duration">${video.duration}</div>
          </div>
        </div>
      </div>
    `;
    // interactions
    const vidEl = card.querySelector('video');
    // Hover preview (only when device supports hover). Use pointer media query check.
    card.addEventListener('mouseenter', () => { if(canHover()) tryPlayPreview(vidEl); });
    card.addEventListener('mouseleave', () => stopPreview(vidEl));
    // On click open lightbox (also supports keyboard Enter)
    card.addEventListener('click', () => openLightbox(video));
    card.addEventListener('keydown', (e) => { if(e.key === 'Enter') openLightbox(video); });

    gridEl.appendChild(card);
  });

  // If no results
  if(gridEl.children.length === 0){
    const empty = document.createElement('div');
    empty.style.padding = '2rem';
    empty.style.color = 'var(--muted)';
    empty.textContent = 'No results found. Try another search or category.';
    gridEl.appendChild(empty);
  }
}

/* Hover play helper */
function tryPlayPreview(videoEl){
  if(!videoEl) return;
  videoEl.currentTime = 0;
  videoEl.muted = true;
  const p = videoEl.play();
  if(p && p.catch) p.catch(()=>{/* autoplay blocked on some devices */});
}
function stopPreview(videoEl){
  try{
    videoEl.pause();
    videoEl.currentTime = 0;
  }catch(e){}
}
function canHover(){
  return window.matchMedia('(hover: hover) and (pointer: fine)').matches;
}

/* Lightbox */
function openLightbox(video){
  lbVideo.src = video.src;
  lbVideo.poster = makePoster(video.title, video.category);
  lbTitle.textContent = video.title;
  lbDesc.textContent = video.desc || '';
  lbTags.innerHTML = `<span class="tag">${prettify(video.category)}</span> <span class="tag">${video.duration}</span>`;
  lightbox.setAttribute('aria-hidden', 'false');
  lightbox.style.display = 'flex';
  try{ lbVideo.play(); }catch(e){}
  // accessibility: focus on close button
  lbClose.focus();
  document.body.style.overflow = 'hidden';
}
function closeLightbox(){
  lbVideo.pause();
  lbVideo.src = '';
  lightbox.setAttribute('aria-hidden', 'true');
  lightbox.style.display = 'none';
  document.body.style.overflow = '';
}

/* Helpers */
function prettify(tag){
  return tag.split(/[-_ ]/).map(s => s[0]?.toUpperCase() + s.slice(1)).join(' ');
}

/* Event wiring */
searchInput.addEventListener('input', debounce(()=>{ renderGrid(); }, 220));
sortSelect.addEventListener('change', renderGrid);
showAllBtn.addEventListener('click', () => { activeCategory = 'all'; updateFiltersUI(); searchInput.value = ''; renderGrid(); window.scrollTo({top:document.querySelector('.portfolio').offsetTop-20, behavior:'smooth'});});
loadMoreBtn.addEventListener('click', () => { shownItems += 6; renderGrid(); });

lbClose.addEventListener('click', closeLightbox);
lbBackdrop.addEventListener('click', closeLightbox);
document.addEventListener('keydown', (e) => { if(e.key === 'Escape') closeLightbox(); });

/* Contact form (demo only) */
document.getElementById('contactForm').addEventListener('submit', (e)=>{
  e.preventDefault();
  alert('Thanks — form demo. For real projects, wire to your backend or email service.');
});

/* Download portfolio (simple zip stub) */
document.getElementById('downloadBtn').addEventListener('click', (e)=>{
  e.preventDefault();
  alert('To deploy, push these three files to a GitHub repository and enable GitHub Pages OR upload to Netlify/Vercel — see README in your project folder.');
});

/* Initial render */
function init(){
  renderFilters();
  renderGrid();
  document.getElementById('year').textContent = new Date().getFullYear();
  totalCountEl.textContent = VIDEOS.length;
}

/* Small utility: debounce */
function debounce(fn, wait=200){
  let t;
  return (...args)=>{clearTimeout(t);t=setTimeout(()=>fn(...args), wait);};
}

/* Kick things off */
init();
