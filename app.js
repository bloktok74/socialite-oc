const main = document.querySelector('main');
const dialog = document.querySelector('dialog');
const dialogContent = document.querySelector('#dialog-content');
const toast = document.querySelector('.toast');
const header = document.querySelector('.header');
const menu = document.querySelector('.menu');
const tiers = ['Individual', 'Company', 'Premiere'];
const regions = ['Los Angeles', 'Orange County', 'Inland Empire'];
const events = [
  { id:'rooftop', name:'Leadership Speaker Series', date:'Jan 28', city:regions[0], venue:'West Hollywood', image:'speaker.webp', seats:18, copy:'A keynote on leading growing teams, followed by audience questions and introductions.', dress:'Business professional' },
  { id:'founders', name:'Founders Coffee Exchange', date:'Feb 11', city:regions[1], venue:'Newport Beach', image:'network.webp', seats:12, copy:'A morning roundtable for founders, operators and the people building alongside them.', dress:'Business casual' },
  { id:'afterhours', name:'After Hours', date:'Feb 25', city:regions[2], venue:'Riverside', image:'reception.webp', seats:24, copy:'Meet local professionals over drinks and small plates, with space for genuine conversation.', dress:'Business casual' }
];
const members = [
  ['Alexandra Reyes','Partnerships · Los Angeles'],
  ['Jordan Whitfield','Hospitality · Orange County'],
  ['Marcus Ellington','Real estate · Inland Empire']
];
const products = [
  ['Guest Pass','Bring a guest to a Socialite event.'],
  ['Gift Membership','Introduce someone to the network.'],
  ['Socialite Event Bundle','Explore a series of Socialite events.']
];
const matchReasons = ['Meet a partnerships lead looking for new collaborators.', 'Connect with a hospitality operator who works with local venues.', 'Compare notes with a real estate professional building regional relationships.'];
const perkList = ['Rooftop venue access · Los Angeles','Partner dining privileges · Orange County','Event space introductions · Inland Empire'];

let saved = { reservations:[], basket:[], ledger:[] };
try {
  saved = { ...saved, ...JSON.parse(localStorage.getItem('socialite-demo') || '{}') };
} catch {}
const save = () => {
  try { localStorage.setItem('socialite-demo', JSON.stringify(saved)); } catch {}
};
const escape = value => String(value).replace(/[&<>"']/g, character => ({
  '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;'
})[character]);
const link = (route, label, style = 'button') => `<a class="${style}" href="#${route}">${label}</a>`;
const action = (name, label, style = 'button', id = '') => `<button type="button" class="${style}" data-action="${name}" data-id="${id}">${label}</button>`;
const photo = (name, alt) => `<img src="assets/${name}" alt="${alt}" loading="lazy">`;
const intro = (label, title, copy) => `<section class="intro wrap"><span class="eyebrow">${label}</span><h1>${title}</h1><p>${copy}</p></section>`;
const content = html => `<section class="block"><div class="wrap">${html}</div></section>`;
const title = (label, heading) => `<div><span class="eyebrow">${label}</span><h2>${heading}</h2></div>`;
const row = (label, detail, control = '') => `<div class="row"><div><strong>${label}</strong><br><small>${detail}</small></div>${control}</div>`;
const choices = (items, current, name) => `<div class="filters" aria-label="${name}">${items.map(item => `<button type="button" data-action="${name}" data-id="${item}" aria-pressed="${item === current}">${item}</button>`).join('')}</div>`;
let region = 'All';
let loungeTab = 'Overview';
let application = { tier:'Individual', step:1 };
let timer;

function notify(message) {
  window.clearTimeout(timer);
  toast.textContent = message;
  toast.hidden = false;
  timer = window.setTimeout(() => { toast.hidden = true; }, 3800);
}
function showDialog(html) {
  dialogContent.innerHTML = html;
  if (!dialog.open) dialog.showModal();
}
function eventCards(list) {
  return `<div class="cards">${list.map(event => `
    <article class="card">${photo(event.image,'Guests in conversation at an evening reception')}
      <div class="card-info"><span class="meta">${event.date} · ${event.city}</span><h3>${event.name}</h3>
      <p>${event.venue} · ${event.seats - Number(saved.reservations.includes(event.id))} sample seats</p>
      ${link('event/' + event.id, 'View event', 'text-link')}</div>
    </article>`).join('')}</div>`;
}
function tierCards() {
  const details = [
    ['For individual professionals','Member events','Directory and digital member card','Curated introductions'],
    ['For teams building a local presence','Multiple team seats','Company account management','Member event access'],
    ['For members seeking a closer circle','Private dinners','Priority ticket releases','Invitation-only access']
  ];
  return `<div class="cards tiers">${tiers.map((tier,index) => `<article class="card"><div class="card-info"><span class="meta">${tier === 'Premiere' ? 'By invitation' : 'Membership'}</span><h3>${tier}</h3><p>${details[index][0]}</p><ul>${details[index].slice(1).map(item => `<li>${item}</li>`).join('')}</ul>${link('join/' + tier, tier === 'Premiere' ? 'Request consideration' : 'Select membership', 'button gold')}</div></article>`).join('')}</div>`;
}
function faq(questions) {
  return questions.map(([question,answer]) => `<details><summary>${question}</summary><p>${answer}</p></details>`).join('');
}
function home() {
  return `<section class="hero"><div class="wrap">
    <span class="eyebrow">A corporate social club in Southern California</span>
    <h1>Meet the people<br><i>behind the ideas.</i></h1>
    <p>Hear from business leaders, exchange ideas over coffee and meet fellow professionals at evening receptions across Southern California.</p>
    <div class="actions">${link('events','Explore events','button gold')}${link('membership','Discover membership','button outline')}</div>
    </div><img class="coastal" src="assets/speaker.webp" alt="Keynote speaker addressing business leaders"><div class="hero-caption">Los Angeles &nbsp; ✳ &nbsp; Orange County &nbsp; ✳ &nbsp; Inland Empire</div>
  </section>
  <section class="block"><div class="wrap"><div class="section-head">${title('The calendar','On the social calendar')}${link('events','View all events','text-link')}</div>${eventCards(events)}</div></section>
  <section class="block dark"><div class="wrap split">${photo('reception.webp','Professionals at an evening reception')}
  <div>${title('Membership','Beyond the first hello.')}<p>Every event is a chance to meet someone new. Membership gives you the introductions, directory and private community to take it further.</p><div class="actions">${link('membership','Explore memberships','button gold')}${link('members','Preview the Member Lounge','button outline')}</div></div>
  </div></section>
  <section class="block band"><div class="wrap split"><div>${title('Giving Back','Around our table.')}<p>A portion of event proceeds supports local causes. See how members and partners can give back across Southern California.</p>${link('giving','Explore Giving Back','text-link')}</div>${photo('network.webp','Networking over coffee')}</div></section>`;
}
function eventPage(event) {
  const reserved = saved.reservations.includes(event.id);
  return intro('Sample event · ' + event.date, event.name, event.copy) + content(`
    <div class="split">${photo(event.image,'Evening reception concept')}<div class="stack">
      ${row('Where', event.venue + ' · ' + event.city)}${row('Dress code', event.dress)}
      ${row('Availability', (event.seats - Number(reserved)) + ' sample seats')}
      <div class="actions">${action('reserve',reserved ? 'View reservation' : 'Reserve my place','button',event.id)}${link('events','Back to the calendar','text-link')}</div>
    </div></div>`);
}
function renderLounge() {
  const tabs = ['Overview','Directory','Matches','Ledger','Perks'];
  const reservations = events.filter(event => saved.reservations.includes(event.id));
  const views = {
    Overview: `<div class="stack"><div class="panel"><h2>Upcoming RSVPs</h2>${reservations.length ? reservations.map(event => row(event.name,event.date + ' · ' + event.venue, action('reserve','View RSVP','button soft',event.id))).join('') : '<p>Your reservations appear here.</p>'}${link('events','Browse events','text-link')}</div><div class="panel"><h3>The Socialite Heartbeat</h3><p>Continue the conversation in member channels for local events and professional interests.</p>${action('community','Preview community','button soft')}</div></div>`,
    Directory: `<div class="panel stack"><h2>Member directory</h2><label>Find a member<input id="directory-search" type="search" placeholder="Name, industry or city"></label><div class="list" id="directory-results">${members.map(([name,detail])=>row(name,detail)).join('')}</div></div>`,
    Matches: `<div class="panel stack"><h2>The Socialite Match</h2><p>Sample pre-event introductions for Leadership Speaker Series.</p>${members.map(([name],index)=>row(name,matchReasons[index])).join('')}</div>`,
    Ledger: `<div class="panel stack"><h2>Social Capital Ledger</h2><p>Record introductions, referrals and outcomes from your events.</p>${saved.ledger.map(entry => row(escape(entry.name),escape(entry.kind))).join('')}<form id="ledger"><label>Connection<input name="name" required maxlength="90"></label><label>Outcome<select name="kind"><option>Introduction</option><option>Referral</option><option>Deal</option></select></label><div><button class="button">Save outcome</button></div></form></div>`,
    Perks: `<div class="panel stack"><h2>Venue privileges</h2><p>Sample partner perks across the network.</p>${perkList.map(perk=>row(perk,'Illustrative partner benefit')).join('')}</div>`
  };
  return intro('Member Lounge','Welcome, Taylor.','Explore this sample member account.') + content(`
    ${choices(tabs,loungeTab,'lounge-tab')}
    <div class="lounge">${views[loungeTab]}<aside class="stack"><div class="wallet"><span class="logo">THE SOCIALITE NETWORK</span><div><strong>Taylor Morgan</strong><p>Individual membership</p></div></div>
    ${action('wallet','Preview wallet pass','button soft')}${action('billing','View membership settings','button soft')}</aside></div>`);
}
function join() {
  const steps = [
    `<fieldset><legend>Choose a membership</legend><label>Membership tier<select name="tier">${tiers.map(tier=>`<option ${tier===application.tier?'selected':''}>${tier}</option>`).join('')}</select></label></fieldset>`,
    '<fieldset><legend>Tell us about yourself</legend><label>Full name<input name="name" autocomplete="name" required></label><label>Email<input name="email" type="email" autocomplete="email" required></label><label>Industry<input name="industry" autocomplete="organization-title"></label></fieldset>',
    `<fieldset><legend>Review your request</legend><p>Membership: <strong>${escape(application.tier)}</strong></p><p>This is a demo invitation request. No application will be transmitted.</p></fieldset>`
  ];
  if (application.step === 4) return intro('Invitation preview','Request complete.','You’ve reached the end of the sample application.') + content(link('members','Preview the Member Lounge'));
  return intro('Join The Socialite Network','Request an invitation.','Choose the membership that fits the way you want to connect.') + content(`
    <div class="panel"><form id="application"><p class="form-step">Step ${application.step} of 3</p>${steps[application.step-1]}<div class="actions"><button class="button">${application.step === 3 ? 'Complete demo request' : 'Continue'}</button>${application.step > 1 ? action('application-back','Back','button soft') : ''}</div></form></div>`);
}
const pages = {
  home,
  events: () => intro('The calendar','Upcoming events.','Example events across Los Angeles, Orange County and the Inland Empire.') + content(choices(['All',...regions],region,'event-region') + eventCards(events.filter(event=>region==='All'||event.city===region))),
  membership: () => intro('Membership','Find your place in the room.','Three ways to become part of a year-round network.') + content(tierCards()) +
    `<section class="block band"><div class="wrap split"><div>${title('Member experience','The room stays open.')}<p>Carry your membership card, meet your next connection and keep your event plans in one place.</p>${link('members','Preview the Member Lounge','text-link')}</div><div>${faq([['Which tier fits me?','Choose Individual for yourself, Company for multiple team seats, or request consideration for Premiere.'],['How do I check in?','Show your event ticket or digital membership card at the door.']])}</div></div></section>`,
  'our-story': () => intro('Our story','Network. Connect. Socialize.','The Socialite Network brings like-minded professionals together at Southern California venues.') + content(`<div class="split">${photo('reception.webp','Business reception')}<div>${title('Southern California','Make the introduction matter.')}<p>From keynote talks to business mixers, our events make it easier to meet people who share your interests and ambitions.</p><p>Connect with the community between gatherings and support local causes through the events you attend.</p>${link('events','Explore events')}</div></div>`),
  partners: () => intro('Partners & sponsors','Take your place in the room.','Meet a regional professional audience through event booths, naming opportunities and annual partnerships.') + content(`<div class="cards">${['Event booth','Event naming','Annual partner'].map((name,index)=>`<article class="card"><div class="card-info"><h3>${name}</h3><p>${['Meet attendees face to face.','Bring your brand into a signature evening.','Be part of the network throughout the year.'][index]}</p>${action('partner','Partner enquiry','button soft',name)}</div></article>`).join('')}</div><div class="panel" style="margin-top:20px"><h3>Sponsor ROI Studio</h3><p>Preview badge-scan lead capture and a sponsor’s post-event report.</p>${action('sponsor-report','View sample report','button')}</div>`),
  giving: () => intro('Giving Back','Make an impact together.','A portion of event proceeds supports local causes. The Giving Counter shows how that impact adds up.') + content(`<div class="split"><div class="panel"><span class="eyebrow">Sample Giving Counter</span><h2>Community impact</h2><div class="stats"><div><strong>3</strong>Events</div><div><strong>2</strong>Example causes</div><div><strong>24</strong>Contributors</div></div></div>${photo('network.webp','Guests at a community reception')}</div>`),
  journal: () => intro('Journal & Socialite TV','See the room before you arrive.','Event recaps, galleries and a place for press and member stories.') + content(`<div class="cards">${events.map(event=>`<article class="card">${photo(event.image,'Socialite event concept')}<div class="card-info"><span class="meta">Sample gallery</span><h3>${event.name}</h3><p>${event.city}</p>${action('gallery','View gallery','button soft',event.id)}</div></article>`).join('')}</div><div class="panel" style="margin-top:20px"><h3>Press room</h3><p>For press and media enquiries, contact the Concierge.</p>${link('concierge','Contact the Concierge','text-link')}</div>`),
  shop: () => intro('The Socialite Shop','Bring someone along.','Preview guest passes, gift memberships and event bundles.') + content(`<div class="cards">${products.map(([name,details],index)=>`<article class="card"><div class="card-info"><h3>${name}</h3><p>${details}</p>${action('add','Add to demo basket','button soft',index)}</div></article>`).join('')}</div><div style="margin-top:24px">${action('basket','View demo basket (' + saved.basket.length + ')')}</div>`),
  members: renderLounge,
  join,
  concierge: () => intro('Concierge','How can we help?','Find help with events, member access and partnership enquiries.') + content(`<div class="split"><div>${faq([['How do I reserve a place?','Open an event in the calendar and choose Reserve my place.'],['How do I join?','Start with the membership page and request an invitation.'],['How do I sponsor an event?','Open Partners and select a partnership enquiry.']])}</div><form id="concierge"><label>Your question<textarea name="question" required placeholder="Ask about events, membership or partnerships"></textarea></label><button class="button">Try the demo Concierge</button><p id="answer" role="status"></p></form></div>`),
  legal: () => intro('Policies','Membership and event policies.','Preview the policy categories planned for the platform.') + content(faq([['Privacy','Where future members will find information on the handling of their data.'],['Membership and event terms','Where renewal, cancellation, eligibility and event terms will appear.'],['Refund policy','Where purchase and event refund terms will appear.'],['SMS consent','Where messaging consent and opt-out information will appear.']]))
};
let route = 'home';
let parameter = '';
function render() {
  const event = events.find(item => item.id === parameter);
  main.innerHTML = route === 'event' && event ? eventPage(event) : (pages[route] || home)();
}
function navigate() {
  [route,parameter] = location.hash.slice(1).split('/');
  route ||= 'home';
  if (route === 'join') application = {tier:tiers.includes(parameter) ? parameter : 'Individual',step:1};
  document.querySelectorAll('.header a').forEach(anchor => {
    if (anchor.hash === '#' + route) anchor.setAttribute('aria-current','page');
    else anchor.removeAttribute('aria-current');
  });
  header.classList.remove('open');
  menu.setAttribute('aria-expanded','false');
  render();
  window.scrollTo(0,0);
}
window.addEventListener('hashchange', () => {
  if (location.hash === '#content') return;
  navigate();
  main.focus({preventScroll:true});
});
menu.addEventListener('click', () => menu.setAttribute('aria-expanded', String(header.classList.toggle('open'))));
dialog.querySelector('.close').addEventListener('click', () => dialog.close());
dialog.addEventListener('click', event => { if (event.target === dialog) dialog.close(); });
function refreshFilter(name,id) {
  render();
  main.querySelector(`[data-action="${name}"][data-id="${CSS.escape(id)}"]`)?.focus({preventScroll:true});
}
function basket() {
  showDialog(`<h2>Demo basket</h2>${saved.basket.length ? `<div class="list">${saved.basket.map((product,index) => row(products[product][0],'Sample item',action('remove','Remove','button soft',index))).join('')}</div><br>${action('checkout','Preview checkout')}` : '<p>Your basket is empty.</p>'}`);
}
document.addEventListener('click', event => {
  const control = event.target.closest('[data-action]');
  if (!control) return;
  const { action:name,id } = control.dataset;
  const item = events.find(entry=>entry.id===id);
  if (name === 'event-region') { region=id; refreshFilter(name,id); }
  if (name === 'lounge-tab') { loungeTab=id; refreshFilter(name,id); }
  if (name === 'reserve' && item) {
    const reserved = saved.reservations.includes(id);
    showDialog(`<h2>${item.name}</h2><p>${item.date} · ${item.venue}</p><p>${reserved ? 'Your demo RSVP is saved in the Member Lounge.' : 'Preview a reservation for one guest.'}</p>${reserved ? action('cancel','Cancel demo RSVP','button soft',id) : action('confirm','Confirm demo RSVP','button',id)}</div>`);
  }
  if (name === 'confirm' || name === 'cancel') {
    saved.reservations = name === 'confirm' ? [...new Set([...saved.reservations,id])] : saved.reservations.filter(entry=>entry!==id);
    save(); dialog.close(); render(); main.focus({preventScroll:true});
    notify(name === 'confirm' ? 'Demo RSVP saved in the Member Lounge.' : 'Demo RSVP canceled.');
  }
  if (name === 'add') { saved.basket.push(Number(id));save();render();notify('Added to the demo basket.'); }
  if (name === 'basket') basket();
  if (name === 'remove') { saved.basket.splice(Number(id),1);save();render();basket(); }
  if (name === 'checkout') showDialog('<h2>Checkout preview</h2><p>A production checkout would create the order through WooCommerce. This mockup collects no payment details.</p>');
  if (name === 'gallery' && item) showDialog(`<h2>${item.name}</h2>${photo(item.image,'Illustrative event photo')}<p>Concept imagery for the event gallery.</p>`);
  if (name === 'partner') showDialog(`<h2>${escape(id)}</h2><form id="partner-form"><label>Company<input required name="company"></label><label>Work email<input required type="email" name="email"></label><button class="button">Preview enquiry</button><p class="form-note">Demo only. No information will be sent.</p></form>`);
  if (name === 'sponsor-report') showDialog('<h2>Sponsor ROI Studio</h2><p>Sample report for Leadership Speaker Series.</p><div class="stats"><div><strong>24</strong>Badge scans</div><div><strong>19</strong>Unique leads</div><div><strong>8</strong>Follow-ups</div></div>');
  if (name === 'wallet') showDialog('<h2>Digital member card</h2><div class="wallet"><span class="logo">THE SOCIALITE NETWORK</span><strong>Taylor Morgan</strong><p>Individual · Sample pass</p></div><p>Apple Wallet and Google Wallet delivery are represented in this preview.</p>');
  if (name === 'billing') showDialog('<h2>Membership settings</h2><p>Individual membership · Sample account</p><p>The live Member Lounge would show renewal and billing preferences here.</p>');
  if (name === 'community') showDialog('<h2>The Socialite Heartbeat</h2><div class="list">' + ['Event conversations','Los Angeles introductions','Orange County founders'].map(channel=>row(channel,'Sample member channel')).join('') + '</div>');
  if (name === 'application-back') { application.step--;render();main.querySelector('form input, form select')?.focus(); }
});
document.addEventListener('input', event => {
  if (event.target.id !== 'directory-search') return;
  const query = event.target.value.trim().toLowerCase();
  const results = members.filter(member => member.join(' ').toLowerCase().includes(query));
  document.querySelector('#directory-results').innerHTML = results.map(([name,detail])=>row(name,detail)).join('') || '<p>No members match this search.</p>';
});
document.addEventListener('submit', event => {
  const form = event.target;
  if (!['application','ledger','concierge','partner-form'].includes(form.id)) return;
  event.preventDefault();
  const data = new FormData(form);
  if (form.id === 'application') {
    if (application.step === 1 && tiers.includes(data.get('tier'))) application.tier = data.get('tier');
    application.step++;render();(main.querySelector('form input, form button') || main).focus();
  }
  if (form.id === 'ledger') { saved.ledger.push({name:data.get('name'),kind:data.get('kind')});save();render();notify('Outcome saved in this demo.'); }
  if (form.id === 'partner-form') showDialog('<h2>Enquiry preview complete.</h2><p>Your sample enquiry was not transmitted.</p>');
  if (form.id === 'concierge') {
    const question = data.get('question').toLowerCase();
    const destination = /sponsor|partner/.test(question) ? ['partners','Explore partnership options'] : /member|join/.test(question) ? ['membership','See membership options'] : ['events','Explore the calendar'];
    document.querySelector('#answer').innerHTML = link(destination[0],destination[1],'text-link');
  }
});
navigate();

