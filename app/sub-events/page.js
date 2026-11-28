'use client';

import { useEffect, useRef } from 'react';
import Link from 'next/link';

const css = `
  :root{
    --pink:#ff2d7a;
    --pink-soft:#ff5fa2;
    --purple:#9d6bff;
    --purple-soft:#b794ff;
    --yellow:#ffc83d;
    --yellow-deep:#f5a623;
    --bg:#06060a;
    --ink:#0d0e1a;
    --txt:#f5f5f7;
    --muted:#8a8a96;
  }
  *{box-sizing:border-box;margin:0;padding:0}
  html,body{background:var(--bg);color:var(--txt);}
  body{
    font-family:var(--font-inter),sans-serif;
    overflow-x:hidden;
    width:100%;
    -webkit-font-smoothing:antialiased;
  }
  ::selection{background:var(--pink);color:#fff;}
  a{color:inherit;text-decoration:none}

  /* ---------- Top fixed nav ---------- */
  .nav{
    position:fixed;top:0;left:0;right:0;height:34px;
    background:#000;z-index:50;
    display:flex;align-items:center;justify-content:space-between;
    padding:0 22px;
    font-family:var(--font-space-mono),monospace;font-size:10.5px;
    letter-spacing:.18em;text-transform:uppercase;color:#fff;
    border-bottom:1px solid #16161c;
  }
  .nav .l{display:flex;align-items:center;gap:10px}
  .nav .dot{width:7px;height:7px;border-radius:50%;background:var(--pink);
    box-shadow:0 0 8px var(--pink);animation:blink 1.1s infinite;}
  @keyframes blink{0%,60%{opacity:1}80%{opacity:.2}100%{opacity:1}}
  .nav .sep{opacity:.5}
  .nav .r{display:flex;gap:18px}
  .nav .r a{color:#fff;text-decoration:none;opacity:.85;cursor:pointer}
  .nav .r a.active{color:var(--pink);opacity:1}
  @media (max-width:560px){
    .nav{font-size:9.5px;padding:0 14px;gap:8px}
    .nav .l .sep,.nav .l span:nth-child(n+5){display:none}
    .nav .r{gap:14px}
    .nav .r a:nth-child(3){display:none}
  }

  /* ---------- info bar ---------- */
  .infobar{
    position:fixed;top:34px;left:0;right:0;z-index:48;
    height:38px;background:#000;
    display:flex;align-items:center;justify-content:space-between;
    padding:0 22px;font-family:var(--font-space-mono),monospace;font-size:10.5px;
    letter-spacing:.2em;text-transform:uppercase;color:#fff;
    border-bottom:1px solid #16161c;
    gap:12px;
  }
  .infobar a{color:#fff;opacity:.85;cursor:pointer}
  .infobar a.back{display:inline-flex;align-items:center;gap:8px;opacity:1;white-space:nowrap}
  .infobar .center{flex:1;text-align:center;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
  .infobar .reg{white-space:nowrap}
  @media (max-width:560px){
    .infobar{font-size:9px;padding:0 12px;letter-spacing:.14em;gap:8px}
    .infobar .center{display:none}
    .infobar .reg{display:none}
  }

  /* ---------- page header ---------- */
  .page-hero{
    position:relative;
    padding:140px 6vw 56px;
    background:linear-gradient(180deg,#06060a 0%,#0a0915 100%);
    overflow:hidden;
  }
  .page-hero .blob{position:absolute;filter:blur(80px);opacity:.4;border-radius:50%;pointer-events:none}
  .page-hero .b1{width:380px;height:380px;background:var(--pink);left:-90px;top:-80px;animation:float1 18s ease-in-out infinite}
  .page-hero .b2{width:420px;height:420px;background:var(--purple);right:-110px;top:-120px;animation:float2 21s ease-in-out infinite}
  @keyframes float1{0%,100%{transform:translate(0,0) scale(1)}50%{transform:translate(40px,30px) scale(1.08)}}
  @keyframes float2{0%,100%{transform:translate(0,0) scale(1)}50%{transform:translate(-30px,40px) scale(1.1)}}
  .page-eyebrow{
    position:relative;z-index:2;
    font-family:var(--font-space-mono),monospace;font-size:11px;letter-spacing:.34em;
    text-transform:uppercase;color:var(--yellow);margin-bottom:16px;
  }
  .page-title{
    position:relative;z-index:2;
    font-family:var(--font-archivo-black),sans-serif;font-stretch:75%;
    font-size:clamp(48px,12vw,180px);line-height:.88;letter-spacing:-.03em;color:#fff;
  }
  .page-title .grad{
    background:linear-gradient(90deg,var(--pink) 0%,#ff7a3d 50%,var(--yellow) 100%);
    -webkit-background-clip:text;background-clip:text;-webkit-text-fill-color:transparent;
  }
  .page-sub{
    position:relative;z-index:2;max-width:560px;
    margin-top:24px;color:var(--muted);font-size:clamp(14px,1.4vw,17px);line-height:1.55;
  }
  @media (max-width:560px){
    .page-hero{padding:108px 7vw 48px}
    .page-eyebrow{font-size:10px;letter-spacing:.24em;margin-bottom:12px}
    .page-title{font-size:clamp(34px,13.5vw,60px);line-height:.9;letter-spacing:-.04em}
    .page-sub{margin-top:18px;font-size:14px}
    .page-meta{margin-top:26px;gap:18px 22px;font-size:10px;letter-spacing:.16em}
  }
  .page-meta{
    position:relative;z-index:2;
    margin-top:34px;display:flex;gap:26px;flex-wrap:wrap;
    font-family:var(--font-space-mono),monospace;font-size:11px;letter-spacing:.2em;
    text-transform:uppercase;color:var(--muted);
  }
  .page-meta b{color:#fff;font-weight:700;margin-right:8px}

  /* ---------- events grid ---------- */
  .events-section{background:#06060a;padding:70px 6vw 100px}
  .events-head{display:flex;align-items:flex-end;justify-content:space-between;flex-wrap:wrap;gap:18px;margin-bottom:46px}
  .events-eyebrow{font-family:var(--font-space-mono),monospace;font-size:11px;letter-spacing:.34em;
    text-transform:uppercase;color:var(--purple);margin-bottom:12px}
  .events-title{font-family:var(--font-archivo-black),sans-serif;font-stretch:75%;
    font-size:clamp(34px,5vw,72px);line-height:.9;letter-spacing:-.03em;color:#fff}
  .events-sub{color:var(--muted);font-size:14px;max-width:340px}
  @media (max-width:560px){
    .events-section{padding:48px 7vw 70px}
    .events-head{margin-bottom:30px;gap:12px}
    .events-eyebrow{font-size:10px;letter-spacing:.24em;margin-bottom:10px}
    .events-title{font-size:clamp(30px,9vw,48px)}
    .events-sub{font-size:13px;max-width:none}
  }

  .grid{
    display:grid;
    grid-template-columns:repeat(4,1fr);
    gap:18px;
  }
  @media (max-width:1000px){.grid{grid-template-columns:repeat(3,1fr)}}
  @media (max-width:700px){.grid{grid-template-columns:repeat(2,1fr);gap:14px}}
  @media (max-width:380px){.grid{grid-template-columns:1fr}}

  .box{
    position:relative;aspect-ratio:1/1;
    border-radius:14px;overflow:hidden;
    padding:18px;display:flex;flex-direction:column;justify-content:space-between;
    transition:transform .35s cubic-bezier(.2,.8,.2,1),box-shadow .35s;
    cursor:pointer;
    opacity:0;transform:translateY(28px);
  }
  .box.in{opacity:1;transform:translateY(0)}
  .box:hover{transform:translateY(-6px);box-shadow:0 18px 40px rgba(0,0,0,.5)}
  .box .tag{
    align-self:flex-start;background:rgba(0,0,0,.45);color:#fff;
    font-family:var(--font-space-mono),monospace;font-size:9.5px;letter-spacing:.18em;
    padding:5px 9px;border-radius:30px;text-transform:uppercase;
    backdrop-filter:blur(4px);
  }
  .box .num{
    position:absolute;right:-8px;bottom:-30px;
    font-family:var(--font-archivo-black),sans-serif;font-stretch:75%;
    font-size:150px;line-height:1;opacity:.14;pointer-events:none;
  }
  .box .name{
    font-family:var(--font-archivo-black),sans-serif;font-stretch:75%;
    font-size:clamp(15px,2.2vw,26px);line-height:1;letter-spacing:-.02em;
    position:relative;z-index:2;
    overflow-wrap:normal;word-break:keep-all;hyphens:none;
  }
  @media (max-width:700px){
    .box .name{font-size:clamp(9px,3.2vw,14px);letter-spacing:-.04em}
    .box .num{font-size:110px}
    .box .tag{font-size:8.5px;padding:4px 8px}
  }
  .box .meta{
    position:relative;z-index:2;
    font-family:var(--font-space-mono),monospace;font-size:9px;letter-spacing:.16em;
    text-transform:uppercase;opacity:.8;margin-top:8px;
  }

  /* color variants — cycle through 6 brand gradients */
  .c1{background:linear-gradient(135deg,#ff2d7a 0%,#b81466 100%);color:#fff}
  .c1 .num{color:#000}
  .c2{background:linear-gradient(135deg,#9d6bff 0%,#5a36c9 100%);color:#fff}
  .c2 .num{color:#000}
  .c3{background:linear-gradient(135deg,#ffc83d 0%,#f5a623 100%);color:#000}
  .c3 .num{color:#fff}
  .c4{background:linear-gradient(135deg,#2ad8ff 0%,#1e7bb8 100%);color:#fff}
  .c4 .num{color:#000}
  .c5{background:linear-gradient(135deg,#34d399 0%,#0f8a5f 100%);color:#000}
  .c5 .num{color:#fff}
  .c6{background:linear-gradient(135deg,#f87171 0%,#b91c1c 100%);color:#fff}
  .c6 .num{color:#000}

  /* footer CTA */
  .cta{
    background:#ffc83d;color:#000;padding:80px 6vw 90px;text-align:center;
  }
  .cta h2{
    font-family:var(--font-archivo-black),sans-serif;font-stretch:75%;
    font-size:clamp(40px,7vw,108px);line-height:.9;letter-spacing:-.03em;
  }
  .cta p{margin:18px auto 30px;max-width:520px;font-size:15px;line-height:1.55}
  .cta .btn{
    font-family:var(--font-space-mono),monospace;font-size:12px;letter-spacing:.18em;
    text-transform:uppercase;padding:15px 28px;border-radius:40px;cursor:pointer;
    display:inline-block;background:#000;color:#fff;border:1px solid #000;
    transition:transform .2s;
  }
  .cta .btn:hover{transform:translateY(-2px)}
  .cta .btn.out{background:transparent;color:#000;border:1px solid #000;margin-left:10px}

  /* footer */
  .foot{background:#000;color:#8a8a96;padding:30px 6vw;
    font-family:var(--font-space-mono),monospace;font-size:10px;letter-spacing:.2em;text-transform:uppercase;
    display:flex;justify-content:space-between;flex-wrap:wrap;gap:10px}
  .foot a{cursor:pointer}
`;

const REGISTER_URL = 'https://forms.gle/FRtR15uw3GDFC2N57';

const EVENTS = [
  { tag: 'Dance', name: 'RHYTHM', meta: 'Solo & Crew', c: 'c1' },
  { tag: 'Music', name: 'RESONANCE', meta: 'Vocal & Band', c: 'c2' },
  { tag: 'Theatre', name: 'RANGASTHALAM', meta: 'Stage Acts', c: 'c3' },
  { tag: 'Art & Design', name: 'CANVAS', meta: 'Ad-Mad & Design', c: 'c4' },
  { tag: 'Tech', name: 'CIRCUIT', meta: 'Robotics & Code', c: 'c5' },
  { tag: 'Film & Photo', name: 'FRAMES', meta: 'Short Film', c: 'c6' },
  { tag: 'Literary', name: 'QUILL', meta: 'Poetry Slam', c: 'c2' },
  { tag: 'Fashion', name: 'Vogue Vortex', meta: 'Runway Show', c: 'c3' },
  { tag: 'Gaming', name: 'PIXEL PIT', meta: 'Esports Arena', c: 'c1' },
  { tag: 'Debate', name: 'VERBATIM', meta: 'Parliamentary', c: 'c5' },
  { tag: 'Quiz', name: 'BRAINBANK', meta: 'General & Tech', c: 'c4' },
  { tag: 'Comedy', name: 'PUNCHLINE', meta: 'Stand-Up Open Mic', c: 'c6' },
  { tag: 'Culinary', name: 'FLAME & FROST', meta: 'Cook-Off Challenge', c: 'c3' },
  { tag: 'Aero', name: 'SKYLINE', meta: 'Drone Racing', c: 'c1' },
  { tag: 'Treasure', name: 'HUNT RELOADED', meta: 'Campus Clue Run', c: 'c2' },
  { tag: 'Mystery', name: 'CIPHER LOCK', meta: 'Escape Room', c: 'c5' },
  { tag: 'Finale', name: 'AFTERGLOW', meta: 'DJ & Live Night', c: 'c4' },
];

export default function SubEventsPage() {
  const gridRef = useRef(null);

  // Reveal each card as it scrolls into view, staggered by its position.
  useEffect(() => {
    const grid = gridRef.current;
    if (!grid) return;
    const boxes = Array.from(grid.querySelectorAll('.box'));
    const io = new IntersectionObserver(
      (es) => {
        es.forEach((e) => {
          if (e.isIntersecting) {
            const i = boxes.indexOf(e.target);
            setTimeout(() => e.target.classList.add('in'), (i % 8) * 70);
            io.unobserve(e.target);
          }
        });
      },
      { threshold: 0.12 }
    );
    boxes.forEach((b) => io.observe(b));
    return () => io.disconnect();
  }, []);

  return (
    <>
      <title>Events — UDBHAV 2027</title>
      <style dangerouslySetInnerHTML={{ __html: css }} />

      <div className="nav">
        <div className="l">
          <span className="dot" />
          <span>UDBHAV</span>
          <span className="sep">/</span>
          <span>2027</span>
        </div>
        <div className="r">
          <Link href="/">Home</Link>
          <a href={REGISTER_URL}>Register</a>
        </div>
      </div>

      <div className="infobar">
        <Link className="back" href="/">
          ← Back to Fest
        </Link>
        <span className="center">17 Events · 6 Stages · Spring &apos;27</span>
      </div>

      <main>
      <section className="page-hero">
        <div className="blob b1" />
        <div className="blob b2" />
        <div className="page-eyebrow">The Lineup · Spring &apos;27</div>
        <h1 className="page-title">
          SEVENTEEN
          <br />
          <span className="grad">STAGES OF FIRE.</span>
        </h1>
        <p className="page-sub">
          From the dance floor to the darkroom, from the debate stage to the robotics pit — every event at Udbhav 2027 is
          built by students, for students. Pick your arena, form your crew, and claim your slot.
        </p>
        <div className="page-meta">
          <span>
            <b>17</b>EVENTS
          </span>
          <span>
            <b>6</b>STAGES
          </span>
          <span>
            <b>3</b>DAYS
          </span>
          <span>
            <b>12–14 FEB</b>2027
          </span>
        </div>
      </section>

      <section className="events-section">
        <div className="events-head">
          <div>
            <div className="events-eyebrow">Full Lineup</div>
            <h2 className="events-title">NOW SHOWING</h2>
          </div>
          <p className="events-sub">
            Seventeen events. Six stages. Pick yours, or enter them all — every square below is an open door.
          </p>
        </div>

        <div className="grid" ref={gridRef}>
          {EVENTS.map((ev, i) => (
            <div key={ev.name} className={`box ${ev.c}`}>
              <span className="tag">{ev.tag}</span>
              <div>
                <div className="name">{ev.name}</div>
                <div className="meta">{ev.meta}</div>
              </div>
              <span className="num">{String(i + 1).padStart(2, '0')}</span>
            </div>
          ))}
        </div>
      </section>

      <section className="cta">
        <h2>READY TO ENTER?</h2>
        <p>
          Registration closes 5 February 2027. Pick your event, build your crew, and lock your slot before the stages fill.
        </p>
        <a className="btn" href={REGISTER_URL}>
          Register Now
        </a>
        <Link className="btn out" href="/">
          Back to Fest
        </Link>
      </section>

      </main>

      <div className="foot">
        <span>© 2027 UDBHAV · The Student Fest</span>
        <span>17 Events · 12–14 Feb 2027</span>
        <Link href="/">↑ Top</Link>
      </div>
    </>
  );
}
