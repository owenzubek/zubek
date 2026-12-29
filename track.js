// Visit and click tracking. Rows go to the "Activity" tab of the private "Zubek Website Inquiries" sheet.
// No cookies, names or IP addresses are recorded.
// To leave your own visits out, open the site once with ?notrack=1 (undo with ?notrack=0).
(function(){
  const ENDPOINT = 'https://script.google.com/macros/s/AKfycbyrSaC5PuXUr80ZY7EEnosyOSg3mOQcWF3PQworOSSCWhbat5eE7KLylfErvzIgnuTK/exec';
  const params = new URLSearchParams(location.search);
  let skip = navigator.webdriver;
  let visit = Math.random().toString(36).slice(2, 10);
  try{
    if(params.get('notrack') === '1') localStorage.setItem('notrack', '1');
    if(params.get('notrack') === '0') localStorage.removeItem('notrack');
    if(localStorage.getItem('notrack')) skip = true;
    visit = sessionStorage.getItem('visit') || visit;
    sessionStorage.setItem('visit', visit);
  }catch(e){}

  const page = location.pathname.startsWith('/contact') ? 'Contact' : 'Home';
  const device = innerWidth <= 720 ? 'Phone' : innerWidth < 1080 ? 'Tablet' : 'Desktop';

  function track(type, label){
    const data = { kind:'event', type, label: label || '', page, device, visit, source:'' };
    if(type === 'view'){
      let host = '';
      try{ host = document.referrer ? new URL(document.referrer).hostname : ''; }catch(e){}
      // Moving between our own pages is not a new source.
      data.source = params.get('utm_source') || (host === location.hostname ? '' : host || 'Direct');
    }
    // Local previews only print the event, so testing never adds rows.
    if(/^(localhost|127\.|\[::1\])/.test(location.hostname)){ console.log('[track]', type, data.label); return; }
    if(!skip) navigator.sendBeacon(ENDPOINT, new URLSearchParams(data));
  }
  window.zubekTrack = track;

  function labelFor(t){
    const video = t.closest('.yt-frame');
    if(video){
      const cap = video.parentElement.querySelector('.feed-client');
      return 'Video: ' + (cap ? cap.textContent.trim() : video.dataset.yt);
    }
    const chip = t.closest('.chip');
    if(chip) return 'Filter: ' + chip.dataset.filter;
    if(t.closest('.feed-item[data-tag="photography"]')) return 'Photo opened';
    const a = t.closest('a');
    if(!a) return '';
    const href = a.getAttribute('href') || '';
    if(a.matches('.hero-cta')) return 'Start a Project (banner)';
    if(a.matches('.contact-btn')) return 'Send inquiry (bottom of home)';
    if(href === '/contact/') return 'Start a Project (menu)';
    if(href.startsWith('mailto:')) return 'Email link';
    if(href.includes('instagram.com')) return 'Instagram link';
    if(a.closest('#navLinks')) return 'Menu: ' + a.textContent.replace(/[0-9.]/g, '').trim();
    if(href === '#work') return 'Scroll to work';
    return '';
  }

  document.addEventListener('click', e => {
    const label = labelFor(e.target);
    if(label) track('click', label);
  }, true);

  track('view', '');
})();
