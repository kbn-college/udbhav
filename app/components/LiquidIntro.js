'use client';

import { useCallback, useEffect, useState } from 'react';
import localFont from 'next/font/local';

/*
  UDBHAV — opening intro: "Liquid Colour Morph"   (used on /home1)
  ----------------------------------------------
  0.15  glossy liquid blobs (pink, violet, gold, cyan, coral) drift in and merge / split like ink in water
  1.40  the blobs pour into the centre and melt into the word UDBHAV
  1.90  the word sharpens into a gradient title; tagline and dates float up; a few drops fall
  2.85  the whole dark screen melts and drips downward, uncovering the website from the top
  3.90  intro is removed

  The "liquid" look is an SVG goo filter (blur + alpha threshold), applied only while the intro runs.
  Everything is CSS-animated, so it starts from the first paint. Plays once per page load.
*/

const anton = localFont({
  src: '../fonts/anton-latin-400-normal.woff2',
  weight: '400',
  variable: '--font-anton',
  display: 'block',
});
const serif = localFont({
  src: '../fonts/instrument-serif-latin-400-italic.woff2',
  weight: '400',
  style: 'italic',
  variable: '--font-serif-italic',
  display: 'swap',
});

const INTRO_MS = 3900;
const SKIP_MS = 700;
const REDUCED_MS = 1300;
let playedThisLoad = false;

// Blob paths (percent of the word box). Each ends under one letter of UDBHAV.
const BLOBS = [
  { c: '#ff2d7a', s: 24, x0: -30, y0: -60, x1: 40, y1: 140, x2: 70, y2: -40 },
  { c: '#9d6bff', s: 29, x0: 120, y0: 160, x1: 20, y1: -50, x2: 30, y2: 120 },
  { c: '#ffc83d', s: 22, x0: 50, y0: -120, x1: 85, y1: 60, x2: 10, y2: 30 },
  { c: '#38c6ff', s: 23, x0: 130, y0: -40, x1: -10, y1: 80, x2: 95, y2: 110 },
  { c: '#ff8a65', s: 20, x0: -40, y0: 120, x1: 70, y1: -30, x2: 45, y2: 150 },
  { c: '#b794ff', s: 26, x0: 60, y0: 190, x1: 110, y1: 10, x2: -15, y2: 60 },
];
const EXTRA = [
  { c: '#ff5fa2', s: 13, x0: 10, y0: 200, x1: 60, y1: -80, x2: 50, y2: 50 },
  { c: '#7b4dff', s: 16, x0: 100, y0: -110, x1: 0, y1: 20, x2: 50, y2: 50 },
  { c: '#ffd76e', s: 12, x0: -50, y0: 30, x1: 120, y1: 120, x2: 50, y2: 50 },
];
const DROPS = [
  { x: 14, d: 0, c: '#38c6ff' },
  { x: 47, d: 0.18, c: '#ffc83d' },
  { x: 79, d: 0.09, c: '#ff2d7a' },
];
const COLS = 9;

const css = `
.lq-root{position:fixed;inset:0;z-index:2147483000;overflow:hidden;color:#f5f1e8;-webkit-tap-highlight-color:transparent;
  animation:lq-hide .01s linear 3.85s forwards}
.lq-root *{box-sizing:border-box}
.lq-svg{position:absolute;width:0;height:0}

/* melting backdrop */
.lq-melt{position:absolute;inset:-4vh -2vw -60vh;display:flex;filter:url(#lq-goo-big)}
.lq-col{flex:1;margin:0 -1px;background:#0b0912;border-radius:0 0 50% 50% / 0 0 12vh 12vh;
  animation:lq-drip var(--dur) cubic-bezier(.55,0,.35,1) var(--dl) forwards}
.lq-glow{position:absolute;inset:0;pointer-events:none;
  background:radial-gradient(50% 40% at 50% 48%,rgba(157,107,255,.18),transparent 70%),
             radial-gradient(30% 25% at 30% 70%,rgba(255,45,122,.10),transparent 70%);
  animation:lq-fade .4s ease 2.85s forwards}

.lq-stage{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;
  animation:lq-sink .45s cubic-bezier(.5,0,.75,0) 2.8s forwards}
.lq-box{--W:min(90vw,1000px,150vh);position:relative;width:var(--W);height:calc(var(--W) * .36)}

/* liquid layer (goo) */
.lq-goo{position:absolute;inset:-60% -10%;filter:url(#lq-goo);animation:lq-fade .35s ease 2.1s forwards}
.lq-goo-inner{position:absolute;inset:0 0 0 0;margin:auto;width:calc(100% / 1.2);height:calc(100% / 2.2);top:0;bottom:0;left:0;right:0}
.lq-blob{position:absolute;left:0;top:0;width:calc(var(--W) * var(--s) / 100);aspect-ratio:1;border-radius:50%;
  margin:calc(var(--W) * var(--s) / -200) 0 0 calc(var(--W) * var(--s) / -200);
  background:radial-gradient(circle at 35% 30%,color-mix(in srgb,var(--c) 70%,#fff),var(--c) 45%,color-mix(in srgb,var(--c) 75%,#000));
  opacity:0;transform:translate(calc(var(--W) * var(--x0) / 100),calc(var(--W) * .36 * var(--y0) / 100));
  animation:lq-swim 1.5s cubic-bezier(.45,.05,.35,1) .1s forwards, lq-pour .55s cubic-bezier(.6,0,.3,1) 1.45s forwards, lq-fade .3s ease 1.95s forwards}
.lq-blob.x{animation:lq-swim 1.5s cubic-bezier(.45,.05,.35,1) .2s forwards, lq-pourx .55s cubic-bezier(.6,0,.3,1) 1.45s forwards}
.lq-goo-word{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;
  font-family:var(--font-anton),Impact,sans-serif;font-size:calc(var(--W) * .335);line-height:1;
  background:linear-gradient(90deg,#38c6ff,#ffc83d 25%,#7be3a9 40%,#b794ff 58%,#ff2d7a 76%,#ff8a65);
  -webkit-background-clip:text;background-clip:text;color:transparent;
  opacity:0;transform:scale(.7);animation:lq-word .6s cubic-bezier(.2,.8,.2,1) 1.55s forwards}
.lq-drop{position:absolute;top:62%;left:calc(var(--x) * 1%);width:calc(var(--W) * .035);aspect-ratio:1;border-radius:50%;
  background:var(--c);opacity:0;box-shadow:0 0 12px var(--c);border-radius:50% 50% 50% 50% / 60% 60% 40% 40%;animation:lq-fall .9s cubic-bezier(.5,0,.8,.6) calc(2.1s + var(--d) * 1s) forwards}

/* crisp title on top, once the liquid has settled */
.lq-title{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;margin:0;
  font-family:var(--font-anton),Impact,sans-serif;font-size:calc(var(--W) * .335);line-height:1;letter-spacing:0;
  background:linear-gradient(90deg,#38c6ff,#ffc83d 25%,#7be3a9 40%,#b794ff 58%,#ff2d7a 76%,#ff8a65);
  background-size:200% 100%;-webkit-background-clip:text;background-clip:text;color:transparent;
  opacity:0;animation:lq-in .45s ease 1.95s forwards, lq-sheen 2s linear 1.95s forwards}

.lq-tag{margin-top:clamp(8px,2vh,20px);font-family:var(--font-serif-italic),Georgia,serif;font-style:italic;
  font-size:clamp(18px,2.6vw,34px);opacity:0;transform:translateY(14px);text-align:center;padding:0 16px;
  animation:lq-up .7s cubic-bezier(.2,.8,.2,1) 2.1s forwards}
.lq-tag em{font-style:italic;background:linear-gradient(90deg,#ff5fa2,#ffc83d);-webkit-background-clip:text;background-clip:text;color:transparent}
.lq-date{margin-top:clamp(8px,1.6vh,16px);font-family:var(--font-space-mono),monospace;font-size:clamp(9.5px,1vw,12px);
  letter-spacing:.4em;text-transform:uppercase;color:rgba(245,241,232,.72);opacity:0;text-align:center;padding:0 12px;
  animation:lq-in .5s ease 2.3s forwards}

.lq-skip{position:absolute;right:14px;bottom:calc(8px + env(safe-area-inset-bottom));z-index:3;
  font-family:var(--font-space-mono),monospace;font-size:10px;letter-spacing:.3em;text-transform:uppercase;
  color:rgba(245,241,232,.75);background:transparent;border:0;padding:12px 8px;cursor:pointer;
  opacity:0;animation:lq-in .4s ease .5s forwards, lq-fade .2s ease 2.8s forwards}
.lq-skip:hover,.lq-skip:focus-visible{color:#ffc83d;outline:none}

.lq-root.lq-skipping{animation:lq-hide .01s linear .66s forwards}
.lq-root.lq-skipping .lq-stage,.lq-root.lq-skipping .lq-glow,.lq-root.lq-skipping .lq-skip{animation:lq-fade .2s ease forwards}
.lq-root.lq-skipping .lq-col{animation:lq-drip2 .6s cubic-bezier(.55,0,.35,1) calc(var(--dl) - 2.75s + .05s) forwards}

@keyframes lq-hide{to{visibility:hidden;pointer-events:none}}
@keyframes lq-in{to{opacity:1}}
@keyframes lq-fade{to{opacity:0}}
@keyframes lq-up{to{opacity:1;transform:none}}
@keyframes lq-swim{
  0%{opacity:0;transform:translate(calc(var(--W) * var(--x0) / 100),calc(var(--W) * .36 * var(--y0) / 100)) scale(.4)}
  15%{opacity:1}
  50%{transform:translate(calc(var(--W) * var(--x1) / 100),calc(var(--W) * .36 * var(--y1) / 100)) scale(1)}
  100%{opacity:1;transform:translate(calc(var(--W) * var(--x2) / 100),calc(var(--W) * .36 * var(--y2) / 100)) scale(1.05)}}
@keyframes lq-pour{to{opacity:1;transform:translate(calc(var(--W) * var(--tx) / 100),calc(var(--W) * .36 * 50 / 100)) scale(.35)}}
@keyframes lq-pourx{to{opacity:0;transform:translate(calc(var(--W) * 50 / 100),calc(var(--W) * .36 * 50 / 100)) scale(.2)}}
@keyframes lq-word{to{opacity:1;transform:scale(1)}}
@keyframes lq-fall{0%{opacity:1;transform:translateY(0) scale(.6)}100%{opacity:1;transform:translateY(60vh) scale(1)}}
@keyframes lq-sheen{from{background-position:100% 0}to{background-position:0 0}}
@keyframes lq-sink{to{opacity:0;transform:translateY(14vh)}}
@keyframes lq-drip{to{transform:translateY(130vh)}}
@keyframes lq-drip2{to{transform:translateY(130vh)}}

@media (max-width:560px){
  .lq-box{--W:92vw}
  .lq-date{letter-spacing:.22em;line-height:1.9}
}
@media (max-height:480px) and (orientation:landscape){
  .lq-box{--W:min(64vw,120vh)}
  .lq-tag{font-size:17px;margin-top:4px}
}
@media (prefers-reduced-motion: reduce){
  .lq-root{animation:lq-calm .5s ease .9s forwards}
  .lq-root *{animation:none !important}
  .lq-goo,.lq-skip{display:none}
  .lq-title,.lq-date{opacity:1}
  .lq-tag{opacity:1;transform:none}
}
@keyframes lq-calm{to{opacity:0;visibility:hidden;pointer-events:none}}
`;

export default function LiquidIntro() {
  const [done, setDone] = useState(playedThisLoad);
  const [skipping, setSkipping] = useState(false);

  const finish = useCallback(() => {
    playedThisLoad = true;
    setDone(true);
  }, []);

  useEffect(() => {
    if (done) return;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const t = setTimeout(finish, reduce ? REDUCED_MS : INTRO_MS);
    return () => clearTimeout(t);
  }, [done, finish]);

  const skip = useCallback(() => setSkipping(true), []);
  useEffect(() => {
    if (!skipping) return;
    const t = setTimeout(finish, SKIP_MS);
    return () => clearTimeout(t);
  }, [skipping, finish]);

  useEffect(() => {
    if (done) return;
    const block = (e) => e.preventDefault();
    const onKey = (e) => {
      if (e.key === 'Escape') skip();
      if ([' ', 'ArrowDown', 'ArrowUp', 'PageDown', 'PageUp', 'Home', 'End'].includes(e.key)) e.preventDefault();
    };
    window.addEventListener('wheel', block, { passive: false });
    window.addEventListener('touchmove', block, { passive: false });
    window.addEventListener('keydown', onKey);
    return () => {
      window.removeEventListener('wheel', block);
      window.removeEventListener('touchmove', block);
      window.removeEventListener('keydown', onKey);
    };
  }, [done, skip]);

  if (done) return null;

  return (
    <div className={`lq-root ${anton.variable} ${serif.variable}${skipping ? ' lq-skipping' : ''}`} role="presentation">
      <style dangerouslySetInnerHTML={{ __html: css }} />
      <svg className="lq-svg" aria-hidden="true">
        <defs>
          <filter id="lq-goo" x="-20%" y="-20%" width="140%" height="140%" colorInterpolationFilters="sRGB">
            <feGaussianBlur in="SourceGraphic" stdDeviation="20" result="b" />
            <feColorMatrix in="b" mode="matrix" values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 26 -11" />
          </filter>
          <filter id="lq-goo-big" x="-5%" y="-5%" width="110%" height="110%">
            <feGaussianBlur in="SourceGraphic" stdDeviation="30" result="b" />
            <feColorMatrix in="b" mode="matrix" values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 32 -14" />
          </filter>
        </defs>
      </svg>

      <div className="lq-melt" aria-hidden="true">
        {Array.from({ length: COLS }, (_, i) => {
          const order = [4, 2, 6, 0, 8, 3, 5, 1, 7][i];
          return (
            <span
              key={i}
              className="lq-col"
              style={{ '--dl': `${2.85 + order * 0.045}s`, '--dur': `${0.8 + ((i * 7) % 4) * 0.06}s` }}
            />
          );
        })}
      </div>
      <div className="lq-glow" aria-hidden="true" />

      <div className="lq-stage" aria-hidden="true">
        <div className="lq-box">
          <div className="lq-goo">
            <div className="lq-goo-inner">
              {BLOBS.map((b, i) => (
                <span
                  key={i}
                  className="lq-blob"
                  style={{
                    '--c': b.c, '--s': b.s, '--x0': b.x0, '--y0': b.y0, '--x1': b.x1, '--y1': b.y1, '--x2': b.x2, '--y2': b.y2,
                    '--tx': ((i + 0.5) / 6) * 100,
                  }}
                />
              ))}
              {EXTRA.map((b, i) => (
                <span
                  key={`x${i}`}
                  className="lq-blob x"
                  style={{ '--c': b.c, '--s': b.s, '--x0': b.x0, '--y0': b.y0, '--x1': b.x1, '--y1': b.y1, '--x2': b.x2, '--y2': b.y2 }}
                />
              ))}
              <span className="lq-goo-word">UDBHAV</span>
            </div>
          </div>
          {DROPS.map((d, i) => (
            <span key={`d${i}`} className="lq-drop" style={{ '--x': d.x, '--d': d.d, '--c': d.c }} />
          ))}
          <h2 className="lq-title">UDBHAV</h2>
        </div>
        <p className="lq-tag">
          Where new ideas <em>take shape.</em>
        </p>
        <p className="lq-date">National Level Student Fest · 07 &amp; 08 Jan 2027 · KBN College</p>
      </div>

      <button type="button" className="lq-skip" onClick={skip}>
        Skip intro →
      </button>
    </div>
  );
}
