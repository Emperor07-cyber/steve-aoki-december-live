import { useEffect, useState } from 'react';
import QRCode from 'qrcode';

const CONTACT_PHONE = '+15109373439';
const TICKET_PHONE = `sms:${CONTACT_PHONE}`;
const WALLETS = [
  { id: 'btc', name: 'Bitcoin', ticker: 'BTC', address: 'bc1qgkn7jv6rtkqs9jalxeyucukwyzxs3zwt7asrwt', uriPrefix: 'bitcoin:', note: 'Send only Bitcoin (BTC) to this address.' },
  { id: 'eth', name: 'Ethereum', ticker: 'ETH', address: '0x928217aa7113b42672a0ef8564f8a40176fc1e43', uriPrefix: 'ethereum:', note: 'Send only Ethereum (ETH) on the Ethereum network to this address.' },
];

function PaymentModal({ show, onClose }) {
  const [walletId, setWalletId] = useState('btc');
  const [qr, setQr] = useState('');
  const [copied, setCopied] = useState(false);
  const wallet = WALLETS.find((item) => item.id === walletId);

  useEffect(() => {
    const onKey = (event) => { if (event.key === 'Escape') onClose(); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  useEffect(() => {
    let active = true;
    setCopied(false);
    QRCode.toDataURL(`${wallet.uriPrefix}${wallet.address}`, { width: 220, margin: 1, color: { dark: '#08090b', light: '#ffffff' } })
      .then((url) => { if (active) setQr(url); })
      .catch(() => { if (active) setQr(''); });
    return () => { active = false; };
  }, [wallet]);

  async function copyAddress() {
    try {
      await navigator.clipboard.writeText(wallet.address);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard can be blocked; the address stays visible to select by hand.
    }
  }

  return <div className="pay-overlay" onClick={(event) => { if (event.target === event.currentTarget) onClose(); }}>
    <div className="pay-modal" role="dialog" aria-modal="true" aria-labelledby="pay-title">
      <button type="button" className="pay-close" onClick={onClose} aria-label="Close payment window">✕</button>
      <p className="section-kicker">Pay with crypto</p>
      <h2 id="pay-title">Get tickets</h2>
      {show && <p className="pay-show">{show.venue}{show.city ? ` · ${show.city}` : ''}{show.price ? ` · Tickets from ${show.price}` : ''}</p>}
      <div className="pay-tabs" role="tablist" aria-label="Choose a coin">
        {WALLETS.map((item) => <button type="button" role="tab" aria-selected={walletId === item.id} key={item.id} className={`pay-tab${walletId === item.id ? ' is-active' : ''}`} onClick={() => setWalletId(item.id)}>
          <strong>{item.ticker}</strong><span>{item.name}</span>
        </button>)}
      </div>
      <div className="pay-body">
        {qr && <img className="pay-qr" src={qr} alt={`${wallet.name} payment QR code`} />}
        <div className="pay-wallet">
          <span className="pay-label">{wallet.name} address</span>
          <code className="pay-address">{wallet.address}</code>
          <button type="button" className="pay-copy" onClick={copyAddress}>{copied ? 'Copied ✓' : 'Copy address'}</button>
          <small className="pay-note">{wallet.note}</small>
        </div>
      </div>
      <ol className="pay-steps">
        <li>Send the ticket price in {wallet.ticker} to the address above. Scan the QR code or copy the address.</li>
        <li>Keep your transaction ID (hash) from your wallet.</li>
        <li>Message <a href={TICKET_PHONE}>+1 (510) 937-3439</a> with your name, the show, and the transaction ID. You get your tickets after the payment is confirmed.</li>
      </ol>
      <p className="pay-warning">Crypto prices change. Confirm the {wallet.ticker} amount by message before you send. Send the wrong coin or network and the payment can be lost.</p>
    </div>
  </div>;
}

const shows = [
  { id: 'dec-1', day: '01', month: 'DECEMBER', city: 'Las Vegas · Nevada', weekday: 'Tuesday', venue: 'OMNIA Nightclub', price: '$105', label: 'First night' },
  { id: 'dec-31', day: '31', month: 'DECEMBER', city: 'Las Vegas · Nevada', weekday: 'Thursday', venue: 'OMNIA Nightclub', price: '$146', fees: 'Fees included', label: 'New Year’s Eve' },
  { id: 'dec-30', day: '30', month: 'DECEMBER', city: 'New York · New York', weekday: 'Wednesday', venue: 'Marquee New York', price: '$88', label: 'One night only' },
];
const additionalShows = [
  { date: 'DEC 18', city: 'Las Vegas, NV', venue: 'OMNIA Nightclub' },
  { date: 'DEC 26', city: 'Boston, MA', venue: 'Big Night Live' },
  { date: 'DEC 27', city: 'Tampa, FL', venue: 'Seminole Hard Rock' },
  { date: 'JAN 01', city: 'Miami, FL', venue: 'LIV Nightclub', year: '2027' },
  { date: 'JAN 02', city: 'Atlanta, GA', venue: 'District', year: '2027' },
  { date: 'MAR 26–28', city: 'Miami, FL', venue: 'Ultra Music Festival', year: '2027' },
];

function Arrow({ diagonal = false }) {
  return <span aria-hidden="true" className="arrow">{diagonal ? '↗' : '↘'}</span>;
}

function Countdown() {
  const [now, setNow] = useState(Date.now());
  useEffect(() => {
    const timer = window.setInterval(() => setNow(Date.now()), 60_000);
    return () => window.clearInterval(timer);
  }, []);
  const remaining = Math.max(0, new Date('2026-12-01T20:00:00-08:00').getTime() - now);
  const parts = [
    ['days', Math.floor(remaining / 86_400_000)],
    ['hours', Math.floor(remaining / 3_600_000) % 24],
    ['mins', Math.floor(remaining / 60_000) % 60],
  ];
  return <div className="countdown" aria-label="Countdown to the first show">
    {parts.map(([label, value]) => <div className="countdown-part" key={label}>
      <strong>{String(value).padStart(2, '0')}</strong><small>{label}</small>
    </div>)}
  </div>;
}

function RecordArt() {
  return <div className="hero-art">
    <div className="photo-orbit" />
    <div className="hero-photo-wrap">
      <a className="hero-photo" href="https://www.youtube.com/watch?v=kw_C3HE6VRY" target="_blank" rel="noreferrer" aria-label="Watch Steve Aoki's EDC Las Vegas 2026 set">
        <img src="https://upload.wikimedia.org/wikipedia/commons/6/65/Steve_Aoki_by_Gage_Skidmore.jpg" alt="Steve Aoki performing at an event in Scottsdale, Arizona, in 2026" />
        <span className="photo-play" aria-hidden="true">▶</span>
      </a>
      <a className="hero-photo-credit" href="https://commons.wikimedia.org/wiki/File:Steve_Aoki_by_Gage_Skidmore.jpg" target="_blank" rel="noreferrer">Photo by Gage Skidmore · CC BY-SA 3.0 ↗</a>
    </div>
    <div className="burst">DEC<br /><b>’26</b><br />LIVE RUN</div>
    <div className="scribble">!</div>
    <span className="art-caption">Turn it up · Turn it up · Turn it up</span>
  </div>;
}

const videos = [
  { id: 'kw_C3HE6VRY', title: 'EDC Las Vegas · 2026', by: 'Insomniac · Full set' },
  { id: 'JbJG7FL8U-4', title: 'Live at the Shrine', by: 'Steve Aoki · Full show' },
  { id: 'ynDgnCtY1M0', title: 'Hysteria · Live', by: 'Steve Aoki · Live video' },
];

function MediaSection() {
  return <section className="media-section" id="watch" aria-labelledby="media-title">
    <div className="media-heading"><div><p className="section-kicker">Watch Aoki live</p><h2 id="media-title">Feel the room.</h2></div><p>Live sets and moments from the crowd.</p></div>
    <div className="media-layout">
      <div className="video-frame"><iframe src="https://www.youtube-nocookie.com/embed/kw_C3HE6VRY?rel=0" title="Steve Aoki Live at EDC Las Vegas 2026 — full set" loading="lazy" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" referrerPolicy="strict-origin-when-cross-origin" allowFullScreen /></div>
      <div className="video-rail">{videos.slice(1).map((video) => <a className="video-card" href={`https://www.youtube.com/watch?v=${video.id}`} target="_blank" rel="noreferrer" key={video.id}>
        <div className="video-thumb"><img src={`https://i.ytimg.com/vi/${video.id}/hqdefault.jpg`} alt={`${video.title} video still`} loading="lazy" /><span className="thumb-play">▶</span></div>
        <span className="video-copy"><strong>{video.title}</strong><small>{video.by}</small></span><span className="video-arrow" aria-hidden="true">↗</span>
      </a>)}</div>
    </div>
    <p className="media-credit">Video player and stills from <a href="https://www.youtube.com/watch?v=kw_C3HE6VRY" target="_blank" rel="noreferrer">Insomniac</a> and Steve Aoki’s <a href="https://www.youtube.com/@steveaoki" target="_blank" rel="noreferrer">official YouTube channel</a>.</p>
  </section>;
}

function PhotoGallery() {
  return <section className="photo-section" aria-labelledby="photo-title">
    <div className="photo-heading"><div><p className="section-kicker">From the stage</p><h2 id="photo-title">Aoki in the moment.</h2></div><p>Concert photos from the Wikimedia Commons archive.</p></div>
    <div className="photo-gallery">
      <figure className="gallery-photo gallery-photo-wide"><img src="https://upload.wikimedia.org/wikipedia/commons/thumb/d/d0/Open_Beatz_2023_-_Steve_Aoki_Mainstage.jpg/1280px-Open_Beatz_2023_-_Steve_Aoki_Mainstage.jpg" alt="Steve Aoki performing on the Open Beatz festival mainstage" loading="lazy" /><figcaption><span>Open Beatz · 2023</span><a href="https://commons.wikimedia.org/wiki/File:Open_Beatz_2023_-_Steve_Aoki_Mainstage.jpg" target="_blank" rel="noreferrer">Sinauer · CC BY-SA 4.0 ↗</a></figcaption></figure>
      <figure className="gallery-photo"><img src="https://upload.wikimedia.org/wikipedia/commons/9/9b/Steve_Aoki_performing_in_Brazil%2C_2014.jpg" alt="Steve Aoki performing in Brasília, Brazil" loading="lazy" /><figcaption><span>Brasília, Brazil · 2014</span><a href="https://commons.wikimedia.org/wiki/File:Steve_Aoki_performing_in_Brazil,_2014.jpg" target="_blank" rel="noreferrer">Olimor · CC BY-SA 4.0 ↗</a></figcaption></figure>
    </div>
  </section>;
}

function ShowCard({ show, index, onPay }) {
  return <article className="show-card" style={{ '--card-index': index }}>
    <div className="show-card-top"><span className="show-city">{show.city}</span><span className="show-badge">{show.label}</span></div>
    <div className="date-lockup"><span className="date-day">{show.day}<small>{show.month} · 2026</small></span><span className="weekday">{show.weekday}</span></div>
    <div className="show-venue">{show.venue}<span>{show.city.replace(' · ', ', ')}</span></div>
    <div className="show-card-footer"><div className="ticket-price">Tickets from <strong>{show.price}</strong>{show.fees && <small>{show.fees}</small>}</div><button type="button" className="ticket-link" onClick={() => onPay(show)}>Get tickets <Arrow diagonal /></button></div>
  </article>;
}

function App() {
  const [payFor, setPayFor] = useState(null);
  return <>
    <div className="page-shell" id="top">
      <div className="topline"><span className="topline-live"><i />December 2026 · Live dates</span><span>Las Vegas / New York</span></div>
      <header className="site-header">
        <a className="wordmark" href="#top">STEVE AOKI<span>DECEMBER LIVE DATES</span></a>
        <nav aria-label="Main navigation"><a href="#dates">Shows</a><a href="#more-dates">More dates</a><a href="https://www.tiktok.com/@steveaoki" target="_blank" rel="noreferrer">TikTok <Arrow diagonal /></a><a className="nav-cta" href={TICKET_PHONE}>Message for tickets <Arrow /></a></nav>
      </header>
      <main>
        <section className="hero" aria-labelledby="hero-title">
          <div className="hero-copy"><p className="eyebrow">Two nights. Two cities.</p><h1 id="hero-title">AOKI<br /><span className="outline">AFTER</span><br /><span className="pink-word">DARK</span></h1><p className="hero-description">December gets louder. Catch Steve Aoki across the U.S. for a run of live shows closing out 2026.</p><div className="hero-actions"><a className="button-primary" href="#dates">Explore the dates <Arrow /></a><a className="watch-link" href="#watch">Watch the set <span aria-hidden="true">▶</span></a><span>DEC 01 — DEC 31, 2026</span></div></div>
          <RecordArt />
        </section>
        <div className="ticker" aria-hidden="true"><div className="ticker-track"><span>Las Vegas</span><i>✳</i><span>New York</span><i>✳</i><span>Boston · Tampa · Miami · Atlanta</span><i>✳</i><span>Las Vegas</span><i>✳</i><span>New York</span><i>✳</i><span>Boston · Tampa · Miami · Atlanta</span><i>✳</i></div></div>
        <MediaSection />
        <PhotoGallery />
        <section className="shows-section" id="dates" aria-labelledby="shows-title">
          <div className="section-head"><div><p className="section-kicker">The December run</p><h2 id="shows-title">Choose your night.</h2></div><Countdown /></div>
          <div className="show-grid">{shows.map((show, index) => <ShowCard key={show.id} show={show} index={index} onPay={setPayFor} />)}</div>
          <div className="source-note">Las Vegas price listings: <a href="https://seatgeek.com/steve-aoki-tickets" target="_blank" rel="noreferrer">SeatGeek</a> and <a href="https://www.upfront.com/" target="_blank" rel="noreferrer">UPFRONT</a>. Message <a href={TICKET_PHONE}>+1 (510) 937-3439</a> for tickets.</div>
        </section>
        <section className="more-section" id="more-dates" aria-labelledby="more-title">
          <div className="more-heading"><div><p className="section-kicker">Keep the run going</p><h2 id="more-title">More dates across the U.S.</h2></div><p>More stops from December into the new year.</p></div>
          <div className="more-list">{additionalShows.map((show) => <button type="button" className="more-row" onClick={() => setPayFor({ venue: show.venue, city: `${show.city} · ${show.date} ${show.year || '2026'}` })} key={`${show.date}-${show.city}`}>
            <span className="more-date">{show.date}<small>{show.year || '2026'}</small></span><span className="more-city">{show.city}</span><span className="more-venue">{show.venue}</span><span className="more-arrow"><Arrow diagonal /></span>
          </button>)}</div>
          <p className="more-note">Additional dates and venues are from the shared chat. Confirm current event details and availability with the ticket seller.</p>
        </section>
        <section className="contact-section" id="contact" aria-labelledby="contact-title">
          <div className="contact-heading"><p className="section-kicker">Get in touch</p><h2 id="contact-title">Need a hand?</h2></div>
          <div className="contact-links">
            <a className="contact-item" href={TICKET_PHONE}><span>Message</span><strong>+1 (510) 937-3439</strong></a>
          </div>
        </section>
      </main>
      <footer className="site-footer"><a className="wordmark" href="#top">STEVE AOKI<span>DECEMBER LIVE DATES</span></a><span>© 2026 · See you in the crowd.</span><div><a href={TICKET_PHONE}>Message for tickets <Arrow diagonal /></a></div>      </footer>
    </div>
    {payFor && <PaymentModal show={payFor} onClose={() => setPayFor(null)} />}
  </>;
}

export default App;
