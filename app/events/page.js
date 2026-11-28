'use client';

import { useEffect } from 'react';
import Link from 'next/link';

const css = `
  :root{
    --pink:#ff2d7a; --pink-soft:#ff5fa2;
    --purple:#9d6bff; --purple-soft:#b794ff;
    --yellow:#ffc83d; --yellow-deep:#f5a623;
    --bg:#06060a; --ink:#0d0e1a; --txt:#f5f5f7; --muted:#8a8a96;
  }
  *{box-sizing:border-box;margin:0;padding:0}
  html{scroll-behavior:smooth;-webkit-text-size-adjust:100%;text-size-adjust:100%}
  body{
    background:var(--bg);color:var(--txt);
    font-family:var(--font-inter),system-ui,sans-serif;line-height:1.5;
    -webkit-tap-highlight-color:transparent;
    overflow-x:hidden;
  }
  a{color:inherit}

  /* ---------- top bar ---------- */
  .topbar{
    position:fixed;top:0;left:0;right:0;z-index:50;
    display:flex;align-items:center;justify-content:space-between;
    padding:14px max(20px,env(safe-area-inset-left)) 14px max(20px,env(safe-area-inset-right));
    padding-top:calc(14px + env(safe-area-inset-top));
    background:rgba(6,6,10,.82);
    -webkit-backdrop-filter:blur(10px);backdrop-filter:blur(10px);
    border-bottom:1px solid rgba(255,255,255,.08);
    font-family:var(--font-space-mono),monospace;font-size:11px;letter-spacing:.22em;text-transform:uppercase;
  }
  .topbar .back{display:inline-flex;align-items:center;gap:8px;text-decoration:none;color:var(--txt);
    transition:color .2s ease}
  .topbar .back:hover{color:var(--pink)}
  .topbar .back .arr{transition:transform .2s ease}
  .topbar .back:hover .arr{transform:translateX(-4px)}
  .topbar .crumb{color:var(--muted)}
  .topbar .crumb b{color:#fff;font-weight:400}

  /* ---------- page header ---------- */
  .ehead{
    padding:120px 6vw 40px;
    background:linear-gradient(180deg,#0a0915 0%,#06060a 100%);
  }
  .ehead .eyebrow{font-family:var(--font-space-mono),monospace;font-size:11px;letter-spacing:.34em;
    text-transform:uppercase;color:var(--purple);margin-bottom:16px}
  .ehead h1{font-family:var(--font-archivo-black),sans-serif;font-stretch:75%;
    font-size:clamp(56px,10vw,150px);line-height:.86;letter-spacing:-.03em;color:#fff}
  .ehead .sub{margin-top:18px;color:var(--muted);font-size:clamp(14px,1.4vw,17px);max-width:620px;line-height:1.55}

  /* ---------- quick nav chips ---------- */
  .chips{
    display:flex;flex-wrap:wrap;gap:10px;padding:8px 6vw 28px;
    border-bottom:1px solid rgba(255,255,255,.08);
  }
  .chips a{
    text-decoration:none;font-family:var(--font-space-mono),monospace;font-size:11px;letter-spacing:.14em;
    text-transform:uppercase;color:var(--muted);
    padding:8px 14px;border-radius:30px;border:1px solid rgba(255,255,255,.14);
    transition:color .2s ease,border-color .2s ease,background .2s ease;
  }
  .chips a:hover{color:#fff;border-color:rgba(255,255,255,.4);background:rgba(255,255,255,.05)}

  /* ---------- event detail sections ---------- */
  .edetail{
    position:relative;max-width:1100px;margin:0 auto;
    padding:64px 6vw 64px calc(6vw + 16px);
    border-bottom:1px solid rgba(255,255,255,.07);
    scroll-margin-top:84px;
  }
  .edetail::before{
    content:"";position:absolute;left:6vw;top:32px;bottom:32px;width:4px;border-radius:4px;
  }
  .edetail.e1::before{background:linear-gradient(180deg,var(--pink),var(--pink-soft))}
  .edetail.e2::before{background:linear-gradient(180deg,var(--purple),var(--purple-soft))}
  .edetail.e3::before{background:linear-gradient(180deg,var(--yellow),var(--yellow-deep))}
  .edetail.e4::before{background:linear-gradient(180deg,var(--purple),var(--purple-soft))}
  .edetail.e5::before{background:linear-gradient(180deg,var(--yellow),var(--yellow-deep))}
  .edetail.e6::before{background:linear-gradient(180deg,var(--pink),var(--pink-soft))}

  .ed-head{display:flex;align-items:flex-start;gap:18px;flex-wrap:wrap}
  .ed-num{font-family:var(--font-archivo-black),sans-serif;font-stretch:75%;
    font-size:clamp(40px,6vw,72px);line-height:.9;letter-spacing:-.03em;
    color:transparent;-webkit-text-stroke:1.5px rgba(255,255,255,.5)}
  .edetail.e3 .ed-num,.edetail.e5 .ed-num{-webkit-text-stroke-color:rgba(20,12,4,.55)}
  .ed-head .titles{flex:1;min-width:220px}
  .ed-dept{font-family:var(--font-space-mono),monospace;font-size:11px;letter-spacing:.22em;
    text-transform:uppercase;color:var(--muted);margin-bottom:8px;display:block}
  .ed-name{font-family:var(--font-archivo-black),sans-serif;font-stretch:75%;
    font-size:clamp(30px,4.6vw,60px);line-height:.92;letter-spacing:-.02em;color:#fff}

  .ed-body{margin-top:22px;max-width:760px}
  .ed-contest{
    display:inline-block;font-family:var(--font-space-mono),monospace;font-size:11px;letter-spacing:.18em;
    text-transform:uppercase;color:#fff;background:rgba(255,255,255,.08);
    border:1px solid rgba(255,255,255,.16);padding:6px 12px;border-radius:30px;margin-bottom:18px;
  }
  .ed-desc{font-size:clamp(15px,1.4vw,18px);line-height:1.65;color:#d6d4e0}
  .ed-list{
    list-style:none;display:flex;flex-wrap:wrap;gap:10px;margin:18px 0 8px;
  }
  .ed-list li{
    font-family:var(--font-space-mono),monospace;font-size:12px;letter-spacing:.08em;text-transform:uppercase;
    color:#f0eef8;background:rgba(255,255,255,.05);border:1px solid rgba(255,255,255,.12);
    padding:8px 12px;border-radius:8px;
  }
  .edetail.e3 .ed-list li,.edetail.e5 .ed-list li{color:#231a06;background:rgba(0,0,0,.06);border-color:rgba(0,0,0,.18)}

  .ed-actions{display:flex;flex-wrap:wrap;gap:12px;margin-top:26px}
  .ebtn{
    display:inline-flex;align-items:center;justify-content:center;flex:1;min-width:130px;
    font-family:var(--font-space-mono),monospace;font-size:11px;letter-spacing:.14em;text-transform:uppercase;
    text-decoration:none;padding:12px 18px;border-radius:30px;border:1px solid rgba(255,255,255,.22);
    transition:transform .2s ease,background .2s ease,color .2s ease,border-color .2s ease;
  }
  .ebtn:hover{transform:translateY(-2px)}
  .eb-pdf{background:rgba(255,255,255,.06);color:#fff}
  .eb-pdf:hover{background:rgba(255,255,255,.14);border-color:rgba(255,255,255,.4)}
  .eb-reg{background:var(--pink);color:#fff;border-color:var(--pink)}
  .eb-reg:hover{background:var(--pink-soft);border-color:var(--pink-soft)}

  /* highlight the section arrived at via #hash */
  .edetail.target{animation:targetPulse 1.4s ease 2}
  .edetail.target::before{box-shadow:0 0 24px 4px rgba(255,45,122,.55)}
  @keyframes targetPulse{
    0%{box-shadow:inset 0 0 0 0 rgba(255,255,255,0)}
    50%{box-shadow:inset 0 0 0 3px rgba(255,255,255,.18)}
    100%{box-shadow:inset 0 0 0 0 rgba(255,255,255,0)}
  }

  .efoot{
    padding:60px 6vw 90px;text-align:center;color:var(--muted);
    font-family:var(--font-space-mono),monospace;font-size:11px;letter-spacing:.2em;text-transform:uppercase;
  }
  .efoot a{color:#fff;text-decoration:none}
  .efoot a:hover{color:var(--pink)}

  /* filmstrip divider */
  .filmstrip{height:22px;background:#000;
    background-image:repeating-linear-gradient(90deg,#000 0 14px,#1a1a22 14px 22px,#000 22px 28px);
    border-top:1px solid #15151d;border-bottom:1px solid #15151d}

  @media (max-width:560px){
    .ehead{padding:104px 6vw 30px}
    .edetail{padding:48px 6vw 48px calc(6vw + 14px)}
    .edetail::before{left:6vw;top:24px;bottom:24px;width:3px}
    .ed-head{gap:14px}
    .chips{padding:8px 6vw 22px}
  }
`;

const REGISTER_URL = 'https://forms.gle/FRtR15uw3GDFC2N57';

const SECTIONS = [
  {
    id: 'hackathon',
    cls: 'e1',
    num: '01',
    dept: 'Department of Computer Science (UG)',
    name: 'UDBHAV HACKATHON',
    contest: 'Flagship contest · CODE SPARK-2027',
    desc: 'CODE SPARK-2027 is the flagship coding hackathon of UDBHAV, presented by the Department of Computer Science (UG). Form a team, pick a problem statement, and race the clock to design, build, and demo a working prototype in front of the judges. Bring your laptops, your sharpest idea, and your fastest build speed — the team that ships and convinces the panel takes the crown.',
    pdf: { href: '/attachments/udbhav_img/Hackathon2027   COMP UG.pdf', label: 'View PDF' },
  },
  {
    id: 'prabandh',
    cls: 'e2',
    num: '02',
    dept: 'Department of Commerce & Management',
    name: 'UDBHAV PRABANDH',
    list: ['Business Quiz', 'Stock Game', 'Idea Generation', 'Market Makers', 'Young Manager'],
    desc: 'UDBHAV PRABANDH is the commerce & management arena, presented by the Department of Commerce & Management. Five back-to-back contests test how sharply you think on your feet — from reading the room in the Business Quiz to managing risk in the Stock Game and Market Makers, pitching in Idea Generation, and proving your judgement in Young Manager. Read fast, decide faster.',
    pdf: null,
  },
  {
    id: 'rasayam',
    cls: 'e3',
    num: '03',
    dept: 'Department of Chemistry',
    name: 'UDBHAV RASAYAN',
    list: ['Molecule Master', 'Mission', 'Periodic Table', 'Cell Creation Challenge'],
    desc: 'UDBHAV RASAYAN is the chemistry track, presented by the Department of Chemistry. The lab becomes a scoreboard across Molecule Master, Mission, Periodic Table, and the Cell Creation Challenge — speed, precision, and a little daring with the elements decide who comes out on top.',
    pdf: { href: '/attachments/udbhav_img/Udbhav Rasayan Competition Programme Booklet.pdf', label: 'View GuideLiness' },
  },
  {
    id: 'electronics',
    cls: 'e4',
    num: '04',
    dept: 'Department of Electronics',
    name: 'UDBHAV SYNTRON',
    desc: 'The Electronics segment is presented by the Department of Electronics. Expect circuits, quick-fire hardware builds, and innovation challenges set against the clock — wire it, test it, and make it work before the buzzer. (Full contest line-up to be confirmed by the department.)',
    pdf: null,
  },
  {
    id: 'informal',
    cls: 'e5',
    num: '05',
    dept: 'Dramatic',
    name: 'UDBHAV KALA',
    desc: 'INFORMAL EVENTS are the open, anything-goes side of UDBHAV — games, surprise contests, and on-the-spot fun open to every student across classes and crews. No prep required: show up, jump in, and keep the energy up between the main stages. (Full line-up of informal games to be announced.)',
    pdf: null,
  },
  {
    id: 'finearts',
    cls: 'e6',
    num: '06',
    dept: 'Debating & Quiz Club',
    name: 'UDBHAV PRAGNA',
    desc: 'FINE ARTS & LITERARY is where story leads and craft follows — writing, art, and stage pieces that tell a whole story in a few minutes or a single scene. Bring the words, the brush, and the voice; the best work here is the work that makes the room stop and listen.',
    pdf: null,
  },
];

const CHIPS = [
  { href: '#hackathon', label: 'Hackathon' },
  { href: '#prabandh', label: 'Prabandh' },
  { href: '#rasayam', label: 'Rasayam' },
  { href: '#electronics', label: 'Electronics' },
  { href: '#informal', label: 'Informal' },
  { href: '#finearts', label: 'Fine Arts & Literary' },
];

export default function EventsPage() {
  // Highlight the section reached through a #hash and scroll it below the top bar.
  useEffect(() => {
    const highlight = () => {
      const h = window.location.hash.replace('#', '');
      if (!h) return;
      const el = document.getElementById(h);
      if (!el) return;
      const prev = document.querySelector('.edetail.target');
      if (prev) prev.classList.remove('target');
      el.classList.add('target');
      try {
        const top = el.getBoundingClientRect().top + window.scrollY - 78;
        const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        window.scrollTo({ top, behavior: reduce ? 'auto' : 'smooth' });
      } catch (e) {}
      setTimeout(() => el.classList.remove('target'), 4200);
    };
    highlight();
    window.addEventListener('hashchange', highlight);
    return () => window.removeEventListener('hashchange', highlight);
  }, []);

  return (
    <>
      <title>Udbhav — Events</title>
      <style dangerouslySetInnerHTML={{ __html: css }} />

      <div className="topbar">
        <Link className="back" href="/">
          <span className="arr">←</span> Back to UDBHAV
        </Link>
        <span className="crumb">
          UDBHAV &apos;27 · <Link href="/sub-events"><b>Events</b></Link>
        </span>
      </div>

      <header className="ehead" id="top">
        <div className="eyebrow">Udbhav &apos;27 · National Student Fest</div>
        <h1>EVENTS</h1>
        <p className="sub">
          Every event below lives on this single page. Pick an arena from the fest page or jump straight to it — each
          section opens to its full brief, department, and line-up.
        </p>
      </header>

      <main>

      <nav className="chips" aria-label="Jump to event">
        {CHIPS.map((c) => (
          <a key={c.href} href={c.href}>
            {c.label}
          </a>
        ))}
      </nav>

      <div className="filmstrip" />

      {SECTIONS.map((s) => (
        <section key={s.id} className={`edetail ${s.cls}`} id={s.id}>
          <div className="ed-head">
            <span className="ed-num">{s.num}</span>
            <div className="titles">
              <span className="ed-dept">{s.dept}</span>
              <h2 className="ed-name">{s.name}</h2>
            </div>
          </div>

          <div className="ed-body">
            {s.contest && <span className="ed-contest">{s.contest}</span>}
            {s.list && (
              <ul className="ed-list">
                {s.list.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            )}
            <p className="ed-desc">{s.desc}</p>
          </div>

          <div className="ed-actions">
            {s.pdf && (
              <a className="ebtn eb-pdf" href={s.pdf.href} target="_blank" rel="noopener">
                {s.pdf.label}
              </a>
            )}
            <a className="ebtn eb-reg" href={REGISTER_URL}>
              Register Here
            </a>
          </div>
        </section>
      ))}

      <div className="filmstrip" />

      </main>

      <footer className="efoot">
        <p>
          7 &amp; 8 January 2027 · KBN College · <Link href="/">Return to UDBHAV</Link>
        </p>
      </footer>
    </>
  );
}
