'use client';

import { useCallback, useEffect, useState } from 'react';

/*
  UDBHAV opening intro
  --------------------
  A full-screen "stage" that plays once whenever the site is opened or reloaded
  (not again when coming back to this page through in-site links). Used on /home.

  Timeline (seconds):
  0.0  dark stage, film grain, corner frame draws in, labels + loading counter
  0.2  spotlight beams sweep in, glow breathes, light rings pulse outwards
  0.55 UDBHAV logo reveals from the centre (blur -> sharp)
  1.3  light glint sweeps across the logo, sparks burst from it
  1.45 tagline + dates
  2.55 light leaks through the centre seam
  2.75 the curtains part to reveal the website
  3.8  intro is removed

  All motion is CSS (GPU-friendly transforms / opacity), so it starts with the first paint,
  even before JavaScript loads. JavaScript only adds "Skip" and removes the layer at the end.
*/

const INTRO_MS = 3900;
const SKIP_MS = 950;
const REDUCED_MS = 1300;
const LOGO = '/attachments/udbhav_img/udbhav-logo-';
let playedThisLoad = false;

// Deterministic spark layout (same on server and client).
const SPARKS = Array.from({ length: 30 }, (_, i) => {
  const angle = i * 12 + ((i * 7) % 5) * 3;
  const dist = 20 + ((i * 37) % 19);
  const size = 2 + ((i * 5) % 4);
  const delay = 1.22 + ((i * 3) % 8) * 0.035;
  const tone = ['#ff2d7a', '#b794ff', '#ffc83d'][i % 3];
  return { angle, dist, size, delay, tone };
});

const css = `
@property --il-p { syntax: '<integer>'; inherits: false; initial-value: 0; }

.il-root{
  position:fixed;inset:0;z-index:2147483000;overflow:hidden;
  color:#f5f5f7;pointer-events:auto;
  -webkit-tap-highlight-color:transparent;
  animation:il-hide .01s linear 3.8s forwards;
}
.il-root *{box-sizing:border-box}

/* ---------- curtains ---------- */
.il-curtain{
  position:absolute;top:0;bottom:0;width:50.5%;z-index:1;
  background:
    radial-gradient(120% 70% at var(--edge) 50%, rgba(157,107,255,.10), transparent 60%),
    linear-gradient(180deg,#0b0a12 0%,#06060a 55%,#0a0710 100%);
  will-change:transform;
}
.il-curtain.l{left:0;--edge:100%;animation:il-open-l 1s cubic-bezier(.77,0,.18,1) 2.75s forwards}
.il-curtain.r{right:0;--edge:0%;animation:il-open-r 1s cubic-bezier(.77,0,.18,1) 2.75s forwards}
.il-curtain::after{ /* glowing inner edge */
  content:"";position:absolute;top:0;bottom:0;width:2px;
  background:linear-gradient(180deg,transparent,#ff2d7a 30%,#ffc83d 50%,#9d6bff 70%,transparent);
  box-shadow:0 0 18px 2px rgba(255,45,122,.55),0 0 46px 6px rgba(157,107,255,.35);
  opacity:0;animation:il-seam .5s ease 2.5s forwards;
}
.il-curtain.l::after{right:0}
.il-curtain.r::after{left:0}

/* ---------- stage (everything that fades before the curtains open) ---------- */
.il-stage{
  position:absolute;inset:0;z-index:2;
  display:flex;flex-direction:column;align-items:center;justify-content:center;
  padding:env(safe-area-inset-top) 20px env(safe-area-inset-bottom);
  animation:il-stage-out .6s cubic-bezier(.55,0,.4,1) 2.68s forwards;
}

.il-grain{
  position:absolute;inset:-50%;pointer-events:none;opacity:.07;mix-blend-mode:overlay;
  background-image:url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='160' height='160'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='.9' numOctaves='2' stitchTiles='stitch'/></filter><rect width='100%' height='100%' filter='url(%23n)'/></svg>");
  animation:il-grain .6s steps(4) infinite;
}
.il-vignette{
  position:absolute;inset:0;pointer-events:none;
  background:radial-gradient(ellipse at center,transparent 35%,rgba(0,0,0,.75) 100%);
}

.il-glow{
  position:absolute;left:50%;top:50%;width:min(110vw,980px);aspect-ratio:1.6;
  transform:translate(-50%,-50%) scale(.6);opacity:0;filter:blur(40px);pointer-events:none;
  background:
    radial-gradient(closest-side at 38% 50%,rgba(255,45,122,.55),transparent 70%),
    radial-gradient(closest-side at 64% 46%,rgba(157,107,255,.55),transparent 70%),
    radial-gradient(closest-side at 50% 62%,rgba(255,200,61,.25),transparent 70%);
  animation:il-glow 2.4s cubic-bezier(.2,.7,.2,1) .15s forwards;
}

/* spotlight beams */
.il-beam{
  position:absolute;bottom:-12%;width:70vmax;height:130vmax;pointer-events:none;
  transform-origin:50% 100%;opacity:0;mix-blend-mode:screen;filter:blur(3px);
  background:conic-gradient(from -11deg at 50% 100%,
    transparent 0deg, rgba(255,95,162,.20) 6deg, rgba(255,240,250,.16) 11deg,
    rgba(183,148,255,.20) 16deg, transparent 22deg, transparent 360deg);
  -webkit-mask-image:linear-gradient(0deg,#000 10%,transparent 85%);
          mask-image:linear-gradient(0deg,#000 10%,transparent 85%);
}
.il-beam.l{left:calc(-35vmax + 6vw);animation:il-beam-l 2.4s cubic-bezier(.3,.6,.2,1) .2s forwards}
.il-beam.r{right:calc(-35vmax + 6vw);animation:il-beam-r 2.4s cubic-bezier(.3,.6,.2,1) .28s forwards}

/* light rings */
.il-ring{
  position:absolute;left:50%;top:50%;width:min(46vmin,420px);aspect-ratio:1;border-radius:50%;
  border:1px solid rgba(255,255,255,.22);
  box-shadow:0 0 40px rgba(157,107,255,.25),inset 0 0 30px rgba(255,45,122,.18);
  transform:translate(-50%,-50%) scale(.15);opacity:0;pointer-events:none;
  animation:il-ring 2.3s cubic-bezier(.15,.7,.2,1) var(--d) forwards;
}

/* frame + labels */
.il-corner{position:absolute;width:22px;height:22px;opacity:0;animation:il-corner .7s cubic-bezier(.2,.8,.2,1) .1s forwards}
.il-corner::before,.il-corner::after{content:"";position:absolute;background:rgba(255,255,255,.55)}
.il-corner::before{width:100%;height:1px}
.il-corner::after{width:1px;height:100%}
.il-corner.tl{top:calc(18px + env(safe-area-inset-top));left:18px}
.il-corner.tr{top:calc(18px + env(safe-area-inset-top));right:18px;transform:scaleX(-1)}
.il-corner.bl{bottom:calc(18px + env(safe-area-inset-bottom));left:18px;transform:scaleY(-1)}
.il-corner.br{bottom:calc(18px + env(safe-area-inset-bottom));right:18px;transform:scale(-1)}
.il-corner.tr::before,.il-corner.br::before{right:0}
.il-corner.bl::before,.il-corner.br::before{}

.il-label{
  position:absolute;font-family:var(--font-space-mono),monospace;font-size:10px;
  letter-spacing:.28em;text-transform:uppercase;color:rgba(245,245,247,.72);
  opacity:0;animation:il-fade-in .8s ease .35s forwards;white-space:nowrap;
}
.il-label.tl{top:calc(24px + env(safe-area-inset-top));left:52px}
.il-label.tr{top:calc(24px + env(safe-area-inset-top));right:52px}
.il-label .dot{display:inline-block;width:6px;height:6px;border-radius:50%;background:#ff2d7a;
  margin-right:9px;vertical-align:1px;box-shadow:0 0 10px #ff2d7a;animation:il-blink 1s steps(2) infinite}

.il-count{
  position:absolute;left:52px;bottom:calc(22px + env(safe-area-inset-bottom));
  font-family:var(--font-space-mono),monospace;font-size:11px;letter-spacing:.2em;color:#fff;
  counter-reset:il var(--il-p);opacity:0;
  animation:il-fade-in .5s ease .3s forwards, il-count 2.3s cubic-bezier(.65,0,.25,1) .25s forwards;
}
.il-count::after{content:counter(il) "%"}
.il-bar{
  position:absolute;left:50%;bottom:calc(28px + env(safe-area-inset-bottom));
  width:min(34vw,260px);height:1px;transform:translateX(-50%);background:rgba(255,255,255,.14);overflow:hidden;
}
.il-bar i{position:absolute;inset:0;transform-origin:0 50%;transform:scaleX(0);
  background:linear-gradient(90deg,#ff2d7a,#ffc83d,#9d6bff);
  animation:il-bar 2.3s cubic-bezier(.65,0,.25,1) .25s forwards}

.il-skip{
  position:absolute;right:46px;bottom:calc(14px + env(safe-area-inset-bottom));z-index:3;
  font-family:var(--font-space-mono),monospace;font-size:10px;letter-spacing:.28em;text-transform:uppercase;
  color:rgba(245,245,247,.8);background:transparent;border:0;padding:10px 6px;cursor:pointer;
  opacity:0;animation:il-fade-in .6s ease .6s forwards, il-fade-out .4s ease 2.6s forwards;
}
.il-skip:hover,.il-skip:focus-visible{color:#ff5fa2;outline:none}

/* logo */
.il-logo{
  position:relative;z-index:2;
  width:min(80vw,640px,88vh);aspect-ratio:2200/1142;
  animation:il-logo-in 1.25s cubic-bezier(.16,.84,.24,1) .55s both;
}
.il-logo img{
  display:block;width:100%;height:100%;object-fit:contain;
  filter:drop-shadow(0 0 22px rgba(255,45,122,.35)) drop-shadow(0 0 50px rgba(157,107,255,.25));
}
.il-shine{
  position:absolute;inset:0;pointer-events:none;mix-blend-mode:screen;
  background:linear-gradient(105deg,transparent 38%,rgba(255,255,255,.95) 49%,rgba(255,230,160,.6) 52%,transparent 62%);
  background-size:260% 100%;background-position:130% 0;background-repeat:no-repeat;
  -webkit-mask:url(${LOGO}640.webp) center/contain no-repeat;
          mask:url(${LOGO}640.webp) center/contain no-repeat;
  animation:il-shine 1s cubic-bezier(.4,0,.2,1) 1.3s forwards;
}

/* sparks */
.il-sparks{position:absolute;left:50%;top:50%;width:0;height:0;z-index:1;pointer-events:none}
.il-spark{
  position:absolute;left:0;top:0;border-radius:50%;opacity:0;
  width:var(--s);height:var(--s);background:var(--c);box-shadow:0 0 10px var(--c),0 0 22px var(--c);
  transform:rotate(var(--a)) translateX(0) scale(1);
  animation:il-spark 1.25s cubic-bezier(.12,.75,.25,1) var(--dl) forwards;
}

/* tagline */
.il-tag{
  position:relative;z-index:2;margin-top:clamp(14px,2.6vh,26px);text-align:center;
  font-family:var(--font-space-mono),monospace;text-transform:uppercase;
}
.il-tag .t1{
  display:block;font-size:clamp(9.5px,1.15vw,13px);letter-spacing:.34em;color:#fff;
  opacity:0;animation:il-track .95s cubic-bezier(.2,.8,.2,1) 1.45s forwards;
}
.il-tag .t2{
  display:inline-flex;align-items:center;gap:12px;margin-top:12px;
  font-size:clamp(9px,1vw,11.5px);letter-spacing:.3em;color:#ffc83d;
  opacity:0;animation:il-up .7s cubic-bezier(.2,.8,.2,1) 1.7s forwards;
}
.il-tag .t2::before,.il-tag .t2::after{content:"";width:26px;height:1px;background:rgba(255,200,61,.55)}

/* ---------- skip (restarts the exit immediately) ---------- */
.il-root.il-skipping{animation:il-hide .01s linear .9s forwards}
.il-root.il-skipping .il-stage,.il-root.il-skipping .il-skip{animation:il-stage-out2 .35s ease forwards}
.il-root.il-skipping .il-curtain.l{animation:il-open-l2 .8s cubic-bezier(.77,0,.18,1) .1s forwards}
.il-root.il-skipping .il-curtain.r{animation:il-open-r2 .8s cubic-bezier(.77,0,.18,1) .1s forwards}

/* ---------- keyframes ---------- */
@keyframes il-hide{to{visibility:hidden;pointer-events:none}}
@keyframes il-open-l{to{transform:translate3d(-101%,0,0)}}
@keyframes il-open-r{to{transform:translate3d(101%,0,0)}}
@keyframes il-open-l2{to{transform:translate3d(-101%,0,0)}}
@keyframes il-open-r2{to{transform:translate3d(101%,0,0)}}
@keyframes il-seam{0%{opacity:0}40%{opacity:1}100%{opacity:.85}}
@keyframes il-stage-out{to{opacity:0;transform:scale(1.07);filter:blur(6px)}}
@keyframes il-stage-out2{to{opacity:0;transform:scale(1.05)}}
@keyframes il-grain{0%{transform:translate(0,0)}25%{transform:translate(-3%,2%)}50%{transform:translate(2%,-3%)}75%{transform:translate(-2%,-1%)}100%{transform:translate(1%,3%)}}
@keyframes il-glow{0%{opacity:0;transform:translate(-50%,-50%) scale(.55)}55%{opacity:1}100%{opacity:.9;transform:translate(-50%,-50%) scale(1.05)}}
@keyframes il-beam-l{0%{opacity:0;transform:rotate(-42deg)}35%{opacity:1}100%{opacity:.9;transform:rotate(26deg)}}
@keyframes il-beam-r{0%{opacity:0;transform:rotate(42deg)}35%{opacity:1}100%{opacity:.9;transform:rotate(-26deg)}}
@keyframes il-ring{0%{opacity:0;transform:translate(-50%,-50%) scale(.15)}18%{opacity:.9}100%{opacity:0;transform:translate(-50%,-50%) scale(2.7)}}
@keyframes il-corner{from{opacity:0;width:0;height:0}to{opacity:1;width:22px;height:22px}}
@keyframes il-fade-in{to{opacity:1}}
@keyframes il-fade-out{from{opacity:1}to{opacity:0;visibility:hidden}}
@keyframes il-blink{50%{opacity:.25}}
@keyframes il-count{to{--il-p:100}}
@keyframes il-bar{to{transform:scaleX(1)}}
@keyframes il-logo-in{
  0%{opacity:0;transform:scale(1.18);filter:blur(16px);clip-path:inset(0 50% 0 50%)}
  45%{opacity:1}
  100%{opacity:1;transform:scale(1);filter:blur(0);clip-path:inset(-20% -20% -20% -20%)}
}
@keyframes il-shine{to{background-position:-60% 0}}
@keyframes il-spark{
  0%{opacity:0;transform:rotate(var(--a)) translateX(4vmin) scale(1.4)}
  12%{opacity:1}
  100%{opacity:0;transform:rotate(var(--a)) translateX(var(--d)) scale(.3)}
}
@keyframes il-track{from{opacity:0;letter-spacing:.9em;filter:blur(4px)}to{opacity:1;letter-spacing:.34em;filter:blur(0)}}
@keyframes il-up{from{opacity:0;transform:translateY(10px)}to{opacity:1;transform:none}}

/* ---------- tablet ---------- */
@media (max-width:900px){
  .il-logo{width:min(84vw,560px,88vh)}
}
/* ---------- phones ---------- */
@media (max-width:560px){
  .il-label{font-size:8.5px;letter-spacing:.22em}
  .il-label.tl{left:46px}
  .il-label.tr{right:46px}
  .il-count{left:46px;font-size:10px}
  .il-bar{display:none}
  .il-skip{right:36px}
  .il-logo{width:86vw}
  .il-tag .t1{letter-spacing:.24em;line-height:1.9;max-width:82vw;margin:0 auto}
  .il-tag .t2{letter-spacing:.22em;gap:9px}
  .il-tag .t2::before,.il-tag .t2::after{width:16px}
  .il-ring{width:62vmin}
  .il-beam{width:90vmax}
}
@media (max-width:360px){ .il-label.tr{display:none} }
/* ---------- short landscape phones ---------- */
@media (max-height:480px) and (orientation:landscape){
  .il-logo{width:min(60vw,92vh)}
  .il-tag{margin-top:8px}
  .il-tag .t2{margin-top:6px}
}

/* ---------- reduced motion: a calm fade only ---------- */
@media (prefers-reduced-motion: reduce){
  .il-root{animation:il-calm .5s ease .7s forwards}
  .il-root *,.il-root *::before,.il-root *::after{animation:none !important}
  .il-beam,.il-ring,.il-sparks,.il-shine,.il-grain,.il-bar,.il-count{display:none}
  .il-glow{opacity:.8;transform:translate(-50%,-50%)}
  .il-label,.il-corner,.il-skip,.il-tag .t1,.il-tag .t2{opacity:1}
}
@keyframes il-calm{to{opacity:0;visibility:hidden;pointer-events:none}}
`;

export default function IntroLoader() {
  const [done, setDone] = useState(playedThisLoad);
  const [skipping, setSkipping] = useState(false);

  // Remove the layer once the animation has finished.
  useEffect(() => {
    if (done) return;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const t = setTimeout(() => {
      playedThisLoad = true;
      setDone(true);
    }, reduce ? REDUCED_MS : INTRO_MS);
    return () => clearTimeout(t);
  }, [done]);

  const skip = useCallback(() => setSkipping(true), []);

  useEffect(() => {
    if (!skipping) return;
    const t = setTimeout(() => {
      playedThisLoad = true;
      setDone(true);
    }, SKIP_MS);
    return () => clearTimeout(t);
  }, [skipping]);

  // While the intro is on screen: Esc skips, and the page underneath can't be scrolled.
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
    <div className={`il-root${skipping ? ' il-skipping' : ''}`} role="presentation">
      <style dangerouslySetInnerHTML={{ __html: css }} />

      <div className="il-curtain l" aria-hidden="true" />
      <div className="il-curtain r" aria-hidden="true" />

      <div className="il-stage">
        <div className="il-grain" aria-hidden="true" />
        <div className="il-glow" aria-hidden="true" />
        <div className="il-beam l" aria-hidden="true" />
        <div className="il-beam r" aria-hidden="true" />
        <span className="il-ring" style={{ '--d': '.35s' }} aria-hidden="true" />
        <span className="il-ring" style={{ '--d': '.7s' }} aria-hidden="true" />
        <span className="il-ring" style={{ '--d': '1.15s' }} aria-hidden="true" />
        <div className="il-vignette" aria-hidden="true" />

        <span className="il-corner tl" aria-hidden="true" />
        <span className="il-corner tr" aria-hidden="true" />
        <span className="il-corner bl" aria-hidden="true" />
        <span className="il-corner br" aria-hidden="true" />
        <span className="il-label tl" aria-hidden="true">
          <span className="dot" />
          Udbhav · 2027
        </span>
        <span className="il-label tr" aria-hidden="true">
          KBN College
        </span>

        <div className="il-sparks" aria-hidden="true">
          {SPARKS.map((s, i) => (
            <span
              key={i}
              className="il-spark"
              style={{ '--a': `${s.angle}deg`, '--d': `${s.dist}vmin`, '--s': `${s.size}px`, '--c': s.tone, '--dl': `${s.delay}s` }}
            />
          ))}
        </div>

        <div className="il-logo">
          <img
            src={`${LOGO}1100.webp`}
            srcSet={`${LOGO}640.webp 640w, ${LOGO}1100.webp 1100w, ${LOGO}1600.webp 1600w`}
            sizes="(max-width: 560px) 86vw, (max-width: 900px) 84vw, 640px"
            width={2200}
            height={1142}
            alt="UDBHAV 2027"
          />
          <span className="il-shine" aria-hidden="true" />
        </div>

        <p className="il-tag" aria-hidden="true">
          <span className="t1">National Level Student Fest</span>
          <span className="t2">07 &amp; 08 · Jan · 2027</span>
        </p>

        <span className="il-count" aria-hidden="true" />
        <span className="il-bar" aria-hidden="true">
          <i />
        </span>
      </div>

      <button type="button" className="il-skip" onClick={skip}>
        Skip →
      </button>
    </div>
  );
}
