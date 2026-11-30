'use client';

import { useCallback, useEffect, useRef, useState } from 'react';

/*
  UDBHAV — main-page opening intro: "Cinematic 3D"
  ------------------------------------------------
  0.00  deep space; stars drift
  0.20  "KBN College presents" glows in and holds (about 1.5 s), then dissolves
  1.00  the stars accelerate into light-speed streaks (pink / violet / gold / cyan)
  1.50  the UDBHAV logo flies in from far away in 3D, tumbling, and settles in front of the camera
  2.60  an anamorphic lens-flare streak and glint sweep across it; the logo floats with a gentle 3D sway
  2.75  "National Level Student Fest" flips in word by word, then the dates
  3.40  the logo and text dissolve into a bright point of light
  3.90  a glowing portal ring opens from that light and sweeps outward, revealing the website through it
  4.90  intro is removed

  The logo, text, flare and flash are CSS (run from the first paint). The star field is a light <canvas> loop.
  Plays once per page load (not again when navigating back to the home page inside the site).
*/

const INTRO_MS = 4950;
const SKIP_MS = 600;
const REDUCED_MS = 1300;
const LOGO = '/attachments/udbhav_img/udbhav-logo-';
const PALETTE = ['255,255,255', '255,255,255', '255,45,122', '183,148,255', '255,200,61', '56,198,255'];
let playedThisLoad = false;

const css = `
@property --ci-r { syntax: '<length>'; inherits: false; initial-value: 0px; }
.ci-root{position:fixed;inset:0;z-index:2147483000;overflow:hidden;color:#f5f1e8;
  background:radial-gradient(ellipse at 50% 55%,#160d26 0%,#07060d 55%,#030306 100%);
  -webkit-tap-highlight-color:transparent;
  --ci-r:-6vmax; /* fully closed until the portal opens */
  -webkit-mask-image:radial-gradient(circle at 50% 47%,transparent var(--ci-r),#000 calc(var(--ci-r) + 4vmax));
          mask-image:radial-gradient(circle at 50% 47%,transparent var(--ci-r),#000 calc(var(--ci-r) + 4vmax));
  animation:ci-portal 1s cubic-bezier(.65,0,.25,1) 3.9s forwards, ci-out .25s ease 4.65s forwards}
/* glowing rim of the portal (outside the masked layer) */
.ci-ring{position:fixed;left:50%;top:47%;z-index:2147483001;pointer-events:none;border-radius:50%;
  --ci-r:0px;width:calc(var(--ci-r) * 2 + 4vmax);aspect-ratio:1;transform:translate(-50%,-50%);
  border:2px solid rgba(255,240,250,.95);
  box-shadow:0 0 18px 4px rgba(255,45,122,.75),0 0 60px 14px rgba(157,107,255,.55),inset 0 0 26px 6px rgba(255,200,61,.45);
  opacity:0;animation:ci-ringopen 1s cubic-bezier(.65,0,.25,1) 3.9s forwards}
/* the point of light the logo dissolves into */
.ci-core{position:absolute;left:50%;top:47%;width:min(60vmin,520px);aspect-ratio:1;border-radius:50%;pointer-events:none;
  transform:translate(-50%,-50%) scale(0);opacity:0;mix-blend-mode:screen;
  background:radial-gradient(circle,#fff 0%,#ffe6f2 12%,rgba(255,95,162,.75) 30%,rgba(157,107,255,.35) 55%,transparent 72%);
  animation:ci-core .95s cubic-bezier(.3,.7,.2,1) 3.42s forwards}
.ci-root *{box-sizing:border-box}
.ci-stars{position:absolute;inset:0;width:100%;height:100%}
.ci-nebula{position:absolute;inset:-20%;pointer-events:none;opacity:0;mix-blend-mode:screen;
  background:
    radial-gradient(40% 30% at 30% 40%,rgba(157,107,255,.22),transparent 70%),
    radial-gradient(35% 28% at 72% 62%,rgba(255,45,122,.18),transparent 70%),
    radial-gradient(30% 25% at 55% 30%,rgba(255,200,61,.10),transparent 70%);
  animation:ci-in 1.6s ease .2s forwards, ci-drift 6s ease-in-out infinite alternate}
.ci-vignette{position:absolute;inset:0;pointer-events:none;background:radial-gradient(ellipse at center,transparent 45%,rgba(0,0,0,.7) 100%)}

.ci-scene{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;
  perspective:1100px;perspective-origin:50% 45%;padding:0 4vw}

.ci-pres{position:absolute;top:50%;left:0;right:0;transform:translateY(-50%);text-align:center;
  font-family:var(--font-space-mono),monospace;font-size:clamp(12px,1.35vw,16px);letter-spacing:.55em;text-transform:uppercase;
  color:#fff;opacity:0;text-shadow:0 0 18px rgba(183,148,255,.8);
  animation:ci-pres 1.65s ease .2s forwards}
.ci-pres span{display:block;margin-top:14px;font-size:.62em;letter-spacing:.6em;color:rgba(255,200,61,.85)}

.ci-fly{position:relative;transform-style:preserve-3d;
  width:min(76vw,760px,98vh);aspect-ratio:2200/1142;
  transform:translate3d(0,0,-2600px) rotateX(38deg) rotateY(-55deg) rotateZ(-10deg);opacity:0;
  animation:ci-flyin 1.35s cubic-bezier(.12,.78,.18,1) 1.5s forwards,
            ci-dissolve .42s cubic-bezier(.3,0,.4,1) 3.4s forwards}
.ci-sway{position:absolute;inset:0;transform-style:preserve-3d;animation:ci-sway 1.6s ease-in-out 2.7s infinite alternate}
.ci-logo{position:absolute;inset:0;width:100%;height:100%;object-fit:contain;
  filter:drop-shadow(0 0 26px rgba(255,45,122,.45)) drop-shadow(0 0 60px rgba(157,107,255,.35))}
.ci-depth{position:absolute;inset:0;width:100%;height:100%;object-fit:contain;opacity:.35;filter:blur(2px) brightness(.5);
  transform:translateZ(-18px)}
.ci-halo{position:absolute;left:50%;top:50%;width:130%;aspect-ratio:2.2;transform:translate(-50%,-50%) translateZ(-60px);
  background:radial-gradient(closest-side,rgba(255,45,122,.35),rgba(157,107,255,.18) 55%,transparent 75%);
  filter:blur(30px);opacity:0;animation:ci-in .8s ease 2.3s forwards}

.ci-flare{position:absolute;left:50%;top:50%;width:150vw;height:2px;margin-top:-1px;transform:translateX(-50%) scaleX(0);
  background:linear-gradient(90deg,transparent,rgba(56,198,255,.0) 10%,rgba(56,198,255,.9) 42%,#fff 50%,rgba(255,45,122,.9) 58%,transparent 90%);
  box-shadow:0 0 18px 3px rgba(120,190,255,.55);opacity:0;pointer-events:none;
  animation:ci-flare .85s cubic-bezier(.2,.7,.2,1) 2.6s forwards}
.ci-glint{position:absolute;left:50%;top:50%;width:min(16vw,150px);aspect-ratio:1;border-radius:50%;margin:calc(min(16vw,150px)/-2) 0 0 calc(min(16vw,150px)/-2);
  background:radial-gradient(circle,#fff 0,rgba(255,255,255,.75) 6%,rgba(183,148,255,.35) 22%,transparent 62%);
  mix-blend-mode:screen;opacity:0;pointer-events:none;animation:ci-glint .9s cubic-bezier(.3,.6,.3,1) 2.6s forwards}

.ci-sub{margin-top:clamp(14px,3vh,30px);display:flex;gap:.55em;flex-wrap:wrap;justify-content:center;perspective:600px;
  font-family:var(--font-space-mono),monospace;font-weight:700;font-size:clamp(11px,1.5vw,17px);letter-spacing:.32em;text-transform:uppercase;
  animation:ci-fade .3s ease 3.35s forwards}
.ci-sub span{display:inline-block;opacity:0;transform:rotateX(-90deg) translateY(10px);transform-origin:50% 100%;
  background:linear-gradient(90deg,#ffc83d,#ff5fa2,#b794ff);-webkit-background-clip:text;background-clip:text;color:transparent;
  animation:ci-word .6s cubic-bezier(.2,.8,.2,1) calc(2.75s + var(--i) * .09s) forwards}
.ci-date{margin-top:clamp(8px,1.4vh,14px);font-family:var(--font-space-mono),monospace;font-size:clamp(9.5px,1vw,12px);
  letter-spacing:.42em;text-transform:uppercase;color:rgba(245,241,232,.75);opacity:0;text-align:center;
  animation:ci-in .5s ease 3.05s forwards, ci-fade .3s ease 3.35s forwards}


.ci-skip{position:absolute;right:14px;bottom:calc(8px + env(safe-area-inset-bottom));z-index:3;
  font-family:var(--font-space-mono),monospace;font-size:10px;letter-spacing:.3em;text-transform:uppercase;
  color:rgba(245,241,232,.7);background:transparent;border:0;padding:12px 8px;cursor:pointer;
  opacity:0;animation:ci-in .4s ease .5s forwards, ci-fade .2s ease 3.45s forwards}
.ci-skip:hover,.ci-skip:focus-visible{color:#ff5fa2;outline:none}

.ci-root.ci-skipping{animation:ci-portal2 .6s cubic-bezier(.65,0,.25,1) forwards, ci-out .2s ease .5s forwards}
.ci-root.ci-skipping .ci-ring{animation:ci-ringopen2 .6s cubic-bezier(.65,0,.25,1) forwards}
@keyframes ci-portal2{to{--ci-r:150vmax}}
@keyframes ci-ringopen2{0%{opacity:0;--ci-r:0px}10%{opacity:1}100%{opacity:0;--ci-r:150vmax}}

@keyframes ci-in{to{opacity:1}}
@keyframes ci-fade{to{opacity:0}}
@keyframes ci-out{to{opacity:0;visibility:hidden;pointer-events:none}}
@keyframes ci-drift{to{transform:translate3d(3%,-2%,0) scale(1.08)}}
@keyframes ci-pres{0%{opacity:0;letter-spacing:.9em;filter:blur(6px)}22%{opacity:1;letter-spacing:.55em;filter:blur(0)}80%{opacity:1;letter-spacing:.5em;filter:blur(0)}100%{opacity:0;letter-spacing:.35em;filter:blur(8px)}}
@keyframes ci-flyin{
  0%{opacity:0;transform:translate3d(0,0,-2600px) rotateX(38deg) rotateY(-55deg) rotateZ(-10deg);filter:blur(10px)}
  25%{opacity:1}
  75%{filter:blur(0)}
  100%{opacity:1;transform:translate3d(0,0,0) rotateX(0) rotateY(0) rotateZ(0);filter:blur(0)}}
@keyframes ci-dissolve{
  from{opacity:1;transform:translate3d(0,0,0);filter:blur(0) brightness(1)}
  to{opacity:0;transform:translate3d(0,0,160px) scale(.6);filter:blur(10px) brightness(2.6)}}
@keyframes ci-core{0%{opacity:0;transform:translate(-50%,-50%) scale(0)}35%{opacity:1;transform:translate(-50%,-50%) scale(1)}65%{opacity:1;transform:translate(-50%,-50%) scale(.85)}100%{opacity:0;transform:translate(-50%,-50%) scale(2.4)}}
@keyframes ci-portal{to{--ci-r:150vmax}}
@keyframes ci-ringopen{0%{opacity:0;--ci-r:0px}8%{opacity:1}80%{opacity:1}100%{opacity:0;--ci-r:150vmax}}
@keyframes ci-sway{from{transform:rotateY(-7deg) rotateX(3deg)}to{transform:rotateY(7deg) rotateX(-2deg)}}
@keyframes ci-flare{0%{opacity:0;transform:translateX(-50%) scaleX(0)}30%{opacity:1;transform:translateX(-50%) scaleX(1)}100%{opacity:0;transform:translateX(-50%) scaleX(1.2)}}
@keyframes ci-glint{0%{opacity:0;transform:translateX(-42vw) scale(.6)}40%{opacity:1}100%{opacity:0;transform:translateX(42vw) scale(1.1)}}
@keyframes ci-word{to{opacity:1;transform:none}}

@media (max-width:560px){
  .ci-fly{width:88vw}
  .ci-sub{font-size:11px;letter-spacing:.2em;gap:.4em;max-width:86vw}
  .ci-date{letter-spacing:.24em;line-height:1.9;padding:0 12px}
  .ci-pres{letter-spacing:.35em}
}
@media (max-height:480px) and (orientation:landscape){
  .ci-fly{width:min(62vw,120vh)}
  .ci-sub{margin-top:8px}
}
@media (prefers-reduced-motion: reduce){
  .ci-root{animation:ci-out .5s ease .9s forwards}
  .ci-root *{animation:none !important}
  .ci-fly{transform:none;opacity:1}
  .ci-sub span{opacity:1;transform:none}
  .ci-date,.ci-skip,.ci-halo{opacity:1}
  .ci-stars,.ci-flare,.ci-glint,.ci-core,.ci-ring,.ci-pres{display:none}
  .ci-root{-webkit-mask-image:none;mask-image:none}
}
`;

// Light-speed star field. Speed follows the same timeline as the CSS animation.
function useStarfield(canvasRef) {
  useEffect(() => {
    const cv = canvasRef.current;
    if (!cv) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const ctx = cv.getContext('2d');
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    let w = 0;
    let h = 0;
    const resize = () => {
      w = cv.clientWidth;
      h = cv.clientHeight;
      cv.width = Math.round(w * dpr);
      cv.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    window.addEventListener('resize', resize);

    const count = w < 600 ? 260 : 520;
    const stars = Array.from({ length: count }, () => ({
      x: (Math.random() * 2 - 1) * 1.6,
      y: (Math.random() * 2 - 1) * 1.6,
      z: Math.random(),
      c: PALETTE[(Math.random() * PALETTE.length) | 0],
    }));
    // speed profile (seconds since navigation start)
    const speedAt = (t) => {
      if (t < 1.0) return 0.06;
      if (t < 1.95) return 0.06 + ((t - 1.0) / 0.95) ** 2 * 1.5; // accelerate into light speed
      if (t < 2.8) return 1.56 - ((t - 1.95) / 0.85) * 1.46; // logo arrives, slow down
      if (t < 3.5) return 0.1;
      return 0.1 + Math.min(1, (t - 3.5) / 0.6) * 2.6; // rush outward through the portal
    };

    let raf;
    let last = performance.now();
    const frame = (now) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      const t = now / 1000;
      const v = speedAt(t);
      const f = Math.min(w, h) * 0.9;
      const cx = w / 2;
      const cy = h * 0.47;
      ctx.clearRect(0, 0, w, h);
      ctx.globalCompositeOperation = 'lighter';
      for (const s of stars) {
        const pz = s.z;
        s.z -= v * dt;
        if (s.z <= 0.02) {
          s.x = (Math.random() * 2 - 1) * 1.6;
          s.y = (Math.random() * 2 - 1) * 1.6;
          s.z = 1;
          continue;
        }
        const sx = cx + (s.x / s.z) * f * 0.5;
        const sy = cy + (s.y / s.z) * f * 0.5;
        const px = cx + (s.x / Math.min(1.2, pz + v * 0.045)) * f * 0.5;
        const py = cy + (s.y / Math.min(1.2, pz + v * 0.045)) * f * 0.5;
        const a = Math.min(1, (1 - s.z) * 1.4);
        ctx.strokeStyle = `rgba(${s.c},${a})`;
        ctx.lineWidth = Math.max(0.6, (1 - s.z) * 2.4);
        ctx.beginPath();
        ctx.moveTo(px, py);
        ctx.lineTo(sx, sy);
        ctx.stroke();
      }
      if (t < 5.2) raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', resize);
    };
  }, [canvasRef]);
}

const WORDS = ['National', 'Level', 'Student', 'Fest'];

export default function CinematicIntro() {
  const [done, setDone] = useState(playedThisLoad);
  const [skipping, setSkipping] = useState(false);
  const canvasRef = useRef(null);
  useStarfield(canvasRef);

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

  const srcSet = `${LOGO}640.webp 640w, ${LOGO}1100.webp 1100w, ${LOGO}1600.webp 1600w`;
  const sizes = '(max-width: 560px) 88vw, min(76vw, 760px)';

  return (
    <div className={`ci-root${skipping ? ' ci-skipping' : ''}`} role="presentation">
      <style dangerouslySetInnerHTML={{ __html: css }} />
      <canvas className="ci-stars" ref={canvasRef} aria-hidden="true" />
      <div className="ci-nebula" aria-hidden="true" />
      <div className="ci-vignette" aria-hidden="true" />

      <div className="ci-scene" aria-hidden="true">
        <p className="ci-pres">
          KBN College presents
          <span>a national level student fest</span>
        </p>

        <div className="ci-fly">
          <div className="ci-sway">
            <span className="ci-halo" />
            <img className="ci-depth" src={`${LOGO}640.webp`} alt="" width={2200} height={1142} />
            <img className="ci-logo" src={`${LOGO}1100.webp`} srcSet={srcSet} sizes={sizes} alt="UDBHAV 2027" width={2200} height={1142} />
          </div>
        </div>

        <p className="ci-sub">
          {WORDS.map((wd, i) => (
            <span key={wd} style={{ '--i': i }}>
              {wd}
            </span>
          ))}
        </p>
        <p className="ci-date">07 &amp; 08 January 2027 · KBN College</p>

        <span className="ci-core" />
        <span className="ci-flare" />
        <span className="ci-glint" />
      </div>


      <span className="ci-ring" aria-hidden="true" />

      <button type="button" className="ci-skip" onClick={skip}>
        Skip intro →
      </button>
    </div>
  );
}
