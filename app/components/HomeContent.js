'use client';

import { useCallback, useEffect, useReducer, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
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
  html{scroll-behavior:smooth;}
  body{
    font-family:var(--font-inter),sans-serif;
    overflow-x:hidden;
    width:100%;
    -webkit-font-smoothing:antialiased;
  }
  ::selection{background:var(--pink);color:#fff;}

  /* ---------- Top fixed nav ---------- */
  .nav{
    position:fixed;top:0;left:0;right:0;height:34px;
    background:#000;z-index:50;
    display:flex;align-items:center;justify-content:space-between;
    padding:0 22px;
    font-family:var(--font-space-mono),monospace;font-size:10.5px;
    letter-spacing:.18em;text-transform:uppercase;color:#fff;
    border-bottom:1px solid #16161c;
    gap:12px;
  }
  .nav .l{display:flex;align-items:center;gap:10px;min-width:0}
  .nav .l span{white-space:nowrap}
  .nav .dot{width:7px;height:7px;border-radius:50%;background:var(--pink);
    box-shadow:0 0 8px var(--pink);animation:blink 1.1s infinite;flex-shrink:0;}
  @keyframes blink{0%,60%{opacity:1}80%{opacity:.2}100%{opacity:1}}
  .nav .sep{opacity:.5}
  .nav .r{display:flex;gap:22px;flex-shrink:0}
  .nav .r a{color:#fff;text-decoration:none;opacity:.85;cursor:pointer;white-space:nowrap}
  .nav .r a:last-child{color:#fff;opacity:1}
  @media (max-width:560px){
    .nav{font-size:9.5px;letter-spacing:.14em;padding:0 14px;gap:10px}
    .nav .l{gap:8px}
    /* collapse the scene tags on small screens so the brand links don't crowd */
    .nav .l .sep,.nav .l span:nth-child(n+5){display:none}
    .nav .r{gap:16px}
    .nav .r a:nth-child(2){display:none}
  }

  /* ---------- Hero ---------- */
  .hero{
    position:relative;height:100vh;min-height:680px;
    overflow:hidden;display:flex;flex-direction:column;
    align-items:center;justify-content:center;
    padding-bottom:70px;             /* hero base padding */
  }
  @media (max-width:560px){
    .hero{min-height:auto;height:auto;padding:68px 0 36px;}
  }
  /* ---------- Hero background: KBN drone video ---------- */
  .hero-video{
    position:absolute;inset:0;width:100%;height:100%;
    object-fit:cover;z-index:0;pointer-events:none;background:#000;
  }
  .hero-poster{z-index:0}
  video.hero-video{opacity:0;transition:opacity .8s ease;background:transparent}
  /* The video is kept a touch shorter than the poster (fading into it at the bottom, under the dark shade),
     so browsers keep the instant poster as the page's LCP instead of waiting for the video. */
  video.hero-video{height:94%;bottom:auto;
    -webkit-mask-image:linear-gradient(180deg,#000 88%,transparent);mask-image:linear-gradient(180deg,#000 88%,transparent)}
  @media (min-width:769px){
    video.hero-video{height:100%;-webkit-mask-image:none;mask-image:none}
  }
  video.hero-video.is-ready{opacity:1}
  .hero-video-shade{
    position:absolute;inset:0;z-index:1;pointer-events:none;
    background:linear-gradient(180deg,rgba(6,6,10,.55) 0%,rgba(6,6,10,.12) 35%,rgba(6,6,10,.30) 70%,rgba(6,6,10,.92) 100%);
  }

  .hero-inner{position:relative;z-index:2;text-align:center;padding:0 16px;transform:translateY(-30px);}

  /* hero corner logos (KBN college badge, left & right) */
  .hero-logo{
    position:absolute;top:46px;z-index:4;
    width:clamp(64px,7vw,92px);height:auto;
    object-fit:contain;
    filter:drop-shadow(0 4px 14px rgba(0,0,0,.55));
    animation:fadeUp .9s ease .15s both;
    transition:transform .25s ease;
  }
  .hero-logo:hover{transform:translateY(-2px) scale(1.04)}
  .hero-logo--left{left:clamp(16px,4vw,48px)}
  .hero-logo--right{right:clamp(16px,4vw,48px)}
  @media (max-width:560px){
    .hero-logo{width:clamp(46px,11vw,60px);top:42px}
    .hero-logo--left{left:14px}
    .hero-logo--right{right:14px}
  }

  /* banking-partner logos directly under the hero title (SBI + Union) */
  .hero-banks{
    position:relative;z-index:2;margin-top:22px;
    display:flex;align-items:center;justify-content:center;gap:24px;
    animation:fadeUp .9s ease .8s both;
  }
  .hero-banks .lbl{
    font-family:var(--font-space-mono),monospace;font-size:9.5px;letter-spacing:.28em;
    text-transform:uppercase;color:var(--muted);
  }
  .hero-banks .bank{
    display:flex;align-items:center;justify-content:center;
    min-height:40px;min-width:76px;
    background:rgba(255,255,255,.96);border-radius:9px;
    padding:7px 13px;
    box-shadow:0 5px 16px rgba(0,0,0,.4);
    transition:transform .25s ease;
  }
  .hero-banks .bank:hover{transform:translateY(-2px)}
  .hero-banks .bank img{
    max-height:34px;width:auto;object-fit:contain;display:block;
  }
  .hero-banks .bank .fallback{display:none}
  .hero-banks .bank.no-img img{display:none}
  .hero-banks .bank.no-img .fallback{
    display:inline-block;
    font-family:var(--font-archivo-black),sans-serif;font-stretch:75%;
    font-size:clamp(14px,1.5vw,20px);letter-spacing:.04em;color:#111;
    text-transform:uppercase;
  }
  .hero-banks .bank:hover img,.hero-banks .bank:hover .fallback{opacity:1;transform:translateY(-2px)}
  @media (max-width:560px){
    .hero-banks{gap:14px;margin-top:16px}
    .hero-banks .lbl{display:none}
  }

  /* ---------- hero sponsor strip (new design) ---------- */
  .hero-sponsors{
    position:absolute;left:0;right:0;bottom:0;z-index:3;
    padding:16px clamp(16px,4vw,40px) 20px;
    background:linear-gradient(180deg, rgba(6,6,10,0) 0%, rgba(6,6,10,.72) 28%, rgba(6,6,10,.94) 100%);
    -webkit-backdrop-filter:blur(6px);backdrop-filter:blur(6px);
    border-top:1px solid rgba(255,255,255,.08);
    display:flex;flex-direction:column;gap:12px;
    animation:fadeUp .9s ease 1.1s both;
  }
  .hero-sponsors-head{
    display:flex;align-items:center;gap:12px;
    font-family:var(--font-space-mono),monospace;font-size:10px;letter-spacing:.3em;
    text-transform:uppercase;color:var(--muted);
  }
  .hero-sponsors-head .pip{width:6px;height:6px;border-radius:50%;background:var(--pink);
    box-shadow:0 0 8px var(--pink);flex-shrink:0}
  .hero-sponsors-head .line{flex:1;height:1px;
    background:linear-gradient(90deg,rgba(255,255,255,.18),rgba(255,255,255,0))}
  .hero-sponsors-head span:last-child{color:#c9c9d4;opacity:.8}
  .hero-sponsors-grid{display:grid;grid-template-columns:repeat(6,1fr);gap:10px}
  .sp{
    display:flex;align-items:center;justify-content:center;gap:6px;
    min-height:52px;padding:8px 10px;border-radius:10px;
    background:rgba(255,255,255,.04);border:1px solid rgba(255,255,255,.10);
    font-family:var(--font-archivo-black),sans-serif;font-stretch:75%;
    font-size:clamp(11px,1.25vw,15px);letter-spacing:.02em;color:#c9c9d4;
    text-transform:uppercase;text-align:center;line-height:1.05;
    transition:transform .25s ease,color .25s ease,border-color .25s ease,background .25s ease;
  }
  .sp:hover{transform:translateY(-3px);color:#fff;border-color:rgba(255,255,255,.32);background:rgba(255,255,255,.07)}
  .sp img{max-height:24px;width:auto;object-fit:contain;display:block;background:rgba(255,255,255,.95);border-radius:5px;padding:3px 7px;box-sizing:content-box}
  .sp .fallback{display:none}
  .sp.no-img img{display:none}
  .sp.no-img .fallback{display:block}
  .sp.named{color:#fff}
  .sp.named.s-kiaa{border-color:rgba(255,45,122,.5);background:rgba(255,45,122,.10)}
  .sp.named.s-tvs{border-color:rgba(157,107,255,.5);background:rgba(157,107,255,.12)}
  .sp.open{
    border-style:dashed;border-color:rgba(255,255,255,.16);color:var(--muted);
    font-family:var(--font-space-mono),monospace;font-size:10px;letter-spacing:.16em;
  }
  .sp.open .plus{font-size:13px;opacity:.6}
  @media (max-width:760px){.hero-sponsors-grid{grid-template-columns:repeat(3,1fr)}}
  @media (max-width:560px){
    .hero-sponsors{padding:14px 14px 18px}
    .hero-sponsors-grid{grid-template-columns:repeat(3,1fr);gap:8px}
    .sp{min-height:44px;font-size:11px}
  }

  /* ---------- mobile (iOS / Android) safe-area + touch ---------- */
  html{ -webkit-text-size-adjust:100%; text-size-adjust:100%; }
  body{ -webkit-tap-highlight-color:transparent; }
  .nav{
    padding-top:env(safe-area-inset-top);
    height:calc(34px + env(safe-area-inset-top));
    padding-left:max(22px, env(safe-area-inset-left));
    padding-right:max(22px, env(safe-area-inset-right));
  }
  .hero-logo{ top:calc(46px + env(safe-area-inset-top)); }
  .hero-sponsors{ padding-bottom:calc(20px + env(safe-area-inset-bottom)); }
  .infobar{
    padding-left:max(22px, env(safe-area-inset-left));
    padding-right:max(22px, env(safe-area-inset-right));
  }
  .btn,.vc-btn,.cta-btn,.sp{ touch-action:manipulation; }
  @media (max-width:560px){
    .hero-logo{ top:calc(42px + env(safe-area-inset-top)); }
    .hero-sponsors{ padding-bottom:calc(18px + env(safe-area-inset-bottom)); }
  }


  .eyebrow{position:relative;z-index:2;
    font-family:var(--font-space-mono),monospace;font-size:12px;letter-spacing:.4em;
    text-transform:uppercase;color:var(--yellow);margin-bottom:18px;
    animation:fadeUp .9s ease .2s both;
  }
  .hero-title{
    display:block;
    width:clamp(280px,68vw,1100px);
    height:auto;
    margin:0 auto 0;
    position:relative;
    mix-blend-mode:screen;
    animation:heroIn 1.1s cubic-bezier(.2,.8,.2,1) both;
  }
  @media (max-width:560px){
    .hero-inner{transform:none}
    .hero-title{width:58vw;margin-top:0}
    .eyebrow{font-size:10px;letter-spacing:.28em;margin-bottom:14px}
    .tagline{margin-top:18px}
    .btns{margin-top:24px;gap:10px}
    .btn{padding:11px 17px;font-size:10px}
  }
  @keyframes heroIn{0%{opacity:0;transform:scale(1.4)}100%{opacity:1;transform:scale(1)}}
  @keyframes glitch{
    0%,92%,100%{text-shadow:3px 0 var(--pink),-3px 0 #2ad8ff;}
    93%{text-shadow:6px 0 var(--pink),-6px 0 #2ad8ff;transform:translate(1px,0);}
    95%{text-shadow:-3px 0 var(--pink),3px 0 #2ad8ff;transform:translate(-1px,0);}
    97%{text-shadow:3px 0 var(--pink),-3px 0 #2ad8ff;}
  }
  .tagline{
    position:relative;z-index:2;
    margin-top:22px;font-family:var(--font-inter),serif;font-style:italic;font-weight:300;
    font-size:clamp(15px,1.6vw,20px);color:#fff;opacity:.95;
    animation:fadeUp .9s ease .7s both;
  }
  .btns{position:relative;z-index:2;margin-top:34px;display:flex;gap:16px;justify-content:center;flex-wrap:wrap;
    animation:fadeUp .9s ease .9s both;}
  .btn{
    font-family:var(--font-space-mono),monospace;font-size:12px;letter-spacing:.18em;
    text-transform:uppercase;padding:15px 26px;border-radius:40px;cursor:pointer;
    text-decoration:none;display:inline-block;transition:transform .2s,background .2s;
  }
  .btn:hover{transform:translateY(-2px)}
  .btn-primary{background:var(--pink);color:#fff;border:1px solid var(--pink);
    box-shadow:0 8px 30px rgba(255,45,122,.4);}
  .btn-outline{background:transparent;color:#fff;border:1px solid rgba(255,255,255,.55);}
  @media (max-width:560px){
    .btns{margin-top:24px;gap:8px;flex-wrap:nowrap}
    .btn{padding:10px 14px;font-size:9px;letter-spacing:.14em;white-space:nowrap}
  }
  @keyframes fadeUp{0%{opacity:0;transform:translateY(20px)}100%{opacity:1;transform:translateY(0)}}

  .events{scroll-margin-top:56px}
  /* ---------- info bar ---------- */
  .infobar{
    position:relative;z-index:3;height:38px;background:#000;
    display:flex;align-items:center;justify-content:space-between;
    padding:0 22px;font-family:var(--font-space-mono),monospace;font-size:10.5px;
    letter-spacing:.2em;text-transform:uppercase;color:#fff;
    border-top:1px solid #16161c;border-bottom:1px solid #16161c;
  }

  /* ---------- text marquee (scrolls right to left, seamless loop) ---------- */
  .marquee{
    overflow:hidden;background:#000;white-space:nowrap;padding:14px 0;
    border-bottom:1px solid #16161c;
  }
  .marquee-track{
    display:inline-flex;align-items:center;width:max-content;
    animation:scrollX 26s linear infinite;will-change:transform;
  }
  .marquee:hover .marquee-track{animation-play-state:paused}
  .marquee-track span{
    font-family:var(--font-archivo-black),sans-serif;font-stretch:75%;
    font-size:clamp(28px,3.6vw,52px);letter-spacing:-.01em;text-transform:uppercase;
    margin:0 26px;line-height:1;color:#fff;
  }
  .marquee-track span:nth-child(3n+1){color:var(--pink)}
  .marquee-track span:nth-child(3n+2){color:var(--yellow)}
  .marquee-track span:nth-child(3n){color:var(--purple-soft)}
  .dia{font-size:.8em;vertical-align:middle;margin:0 6px;color:#fff;opacity:.6}
  @keyframes scrollX{0%{transform:translateX(0)}100%{transform:translateX(-50%)}}
  @media (prefers-reduced-motion: reduce){
    .marquee-track{animation:none}
  }

  /* ---------- countdown section ---------- */
  .countdown{
    background:linear-gradient(180deg,#06060a 0%,#0a0915 100%);
    padding:48px 6vw 52px;display:flex;gap:40px;align-items:center;justify-content:space-between;
    flex-wrap:wrap;
  }
  /* when the countdown video is missing, drop the empty left column and
     stack the label + tiles + caption centered so there's no dead space */
  .countdown.no-video{flex-direction:column;justify-content:center;align-items:center;gap:20px;text-align:center}
  .countdown.no-video .cc-left{flex:0 1 auto;text-align:center}
  .countdown.no-video .cc-grid{justify-content:center}
  .cc-left{flex:1;min-width:280px}
  .cc-label{font-family:var(--font-space-mono),monospace;font-size:11px;letter-spacing:.34em;
    text-transform:uppercase;color:var(--purple);margin-bottom:14px}
  .cc-title{
    font-family:var(--font-archivo-black),sans-serif;font-stretch:75%;
    font-size:clamp(48px,7vw,108px);line-height:.9;letter-spacing:-.03em;color:#fff;
  }
  .cc-title-video{display:block;width:100%;height:auto;background:#000;}
  /* video wrapper + custom controls (play/pause, audio, forward, download, seek) */
  .video-wrap{
    position:relative;display:block;width:100%;max-width:520px;
    border-radius:12px;overflow:hidden;background:#000;
    box-shadow:0 12px 40px rgba(0,0,0,.55);
  }
  /* tap-to-play overlay: shown only when a mobile browser blocks muted autoplay.
     One tap on it calls play() inside the user-gesture handler, which mobile allows. */
  .vc-overlay{position:absolute;inset:0;z-index:3;display:none;align-items:center;justify-content:center;
    background:linear-gradient(180deg,rgba(6,6,12,.25) 0%,rgba(6,6,12,.6) 100%);cursor:pointer}
  .vc-overlay.is-visible{display:flex}
  .vc-play-big{width:72px;height:72px;border-radius:50%;background:rgba(255,45,122,.92);
    display:flex;align-items:center;justify-content:center;box-shadow:0 8px 30px rgba(255,45,122,.55);
    transition:transform .2s ease}
  .vc-overlay:hover .vc-play-big,.vc-overlay:focus-visible .vc-play-big{transform:scale(1.06)}
  .vc-play-big::before{content:"";border-style:solid;border-width:15px 0 15px 25px;
    border-color:transparent transparent transparent #fff;margin-left:7px}
  .vctrl{
    position:absolute;left:0;right:0;bottom:0;
    display:flex;align-items:center;gap:7px;
    padding:9px 10px 10px;
    background:linear-gradient(0deg, rgba(0,0,0,.88) 0%, rgba(0,0,0,.5) 65%, rgba(0,0,0,0) 100%);
    font-family:var(--font-space-mono),monospace;color:#fff;
  }
  .vc-btn{
    appearance:none;-webkit-appearance:none;
    border:1px solid rgba(255,255,255,.28);background:rgba(255,255,255,.08);color:#fff;
    font-family:var(--font-space-mono),monospace;font-size:11px;letter-spacing:.04em;
    padding:7px 9px;border-radius:7px;cursor:pointer;white-space:nowrap;line-height:1;
    transition:background .15s,border-color .15s,color .15s,transform .1s;text-decoration:none;
  }
  .vc-btn:hover{background:var(--pink);border-color:var(--pink);color:#fff;}
  .vc-btn:active{transform:translateY(1px);}
  .vc-play{min-width:42px;text-align:center;}
  .vc-play.is-paused{background:var(--yellow);border-color:var(--yellow);color:#000;}
  .vc-play.is-paused:hover{background:var(--yellow);border-color:var(--yellow);color:#000;}
  #vcMute:hover{background:var(--purple);border-color:var(--purple);}
  .vc-dl:hover{background:#fff;border-color:#fff;color:#000;}
  .vc-seek{
    flex:1;min-width:0;-webkit-appearance:none;appearance:none;
    height:5px;border-radius:5px;background:rgba(255,255,255,.3);cursor:pointer;outline:none;
  }
  .vc-seek::-webkit-slider-thumb{
    -webkit-appearance:none;appearance:none;width:14px;height:14px;border-radius:50%;
    background:var(--pink);border:none;box-shadow:0 0 6px rgba(255,45,122,.7);cursor:pointer;
  }
  .vc-seek::-moz-range-thumb{width:14px;height:14px;border-radius:50%;background:var(--pink);border:none;cursor:pointer;}
  .vc-time{font-size:10px;letter-spacing:.06em;color:#fff;opacity:.92;white-space:nowrap;}
  @media (max-width:560px){
    .vc-btn{font-size:10px;padding:7px 7px;}
    .vc-time{display:none;}
  }
  .cc-sub{margin-top:18px;color:var(--muted);font-size:14px;letter-spacing:.04em}
  .cc-grid{display:flex;gap:18px;flex-wrap:wrap}
  /* mobile / tablet: stack the video ABOVE the countdown tiles so the player is
     full-width and never squeezed into a sliver beside the grid. Desktop (side by
     side) is untouched. Fixes the video being tiny/invisible on phones. */
  @media (max-width:760px){
    .countdown{flex-direction:column;align-items:stretch;gap:28px}
    .cc-left{width:100%;max-width:560px;margin:0 auto;min-width:0;flex:0 1 auto}
    .video-wrap{max-width:100%}
    .cc-grid{width:100%;max-width:560px;margin:0 auto;justify-content:center}
  }
  .cc-tile{
    background:#11121d;border:1px solid #1c1d2b;border-radius:10px;
    padding:16px 18px 14px;min-width:96px;text-align:center;position:relative;
  }
  .cc-tile::before{content:"";position:absolute;left:18px;right:18px;top:0;height:3px;border-radius:3px;}
  .cc-tile:nth-child(1)::before{background:var(--pink)}
  .cc-tile:nth-child(2)::before{background:var(--purple)}
  .cc-tile:nth-child(3)::before{background:var(--yellow)}
  .cc-tile:nth-child(4)::before{background:#fff}
  .cc-num{font-family:var(--font-archivo-black),sans-serif;font-stretch:75%;font-size:clamp(34px,4vw,52px);line-height:1;letter-spacing:-.02em}
  .cc-tile:nth-child(1) .cc-num{color:var(--pink)}
  .cc-tile:nth-child(2) .cc-num{color:var(--purple)}
  .cc-tile:nth-child(3) .cc-num{color:var(--yellow)}
  .cc-tile:nth-child(4) .cc-num{color:#fff}
  .cc-cap{margin-top:8px;font-family:var(--font-space-mono),monospace;font-size:10px;
    letter-spacing:.24em;color:var(--muted);text-transform:uppercase}

  /* ---------- about ---------- */
  .about{background:#06060a;padding:52px 6vw 44px}
  .about-eyebrow{font-family:var(--font-space-mono),monospace;font-size:11px;letter-spacing:.34em;
    text-transform:uppercase;color:var(--yellow);margin-bottom:12px}
  .about-title{
    font-family:var(--font-archivo-black),sans-serif;font-stretch:75%;
    font-size:clamp(28px,4.2vw,56px);line-height:.98;letter-spacing:-.02em;color:#fff;
  }
  .about-title .grad{
    background:linear-gradient(90deg,var(--pink) 0%,#ff7a3d 50%,var(--yellow) 100%);
    -webkit-background-clip:text;background-clip:text;color:transparent;
    text-shadow:0 0 60px rgba(255,80,120,.25);
  }
  .about-body{margin-top:22px;max-width:560px;color:#c9c9d4;font-size:15px;line-height:1.6}

  /* ---------- events ---------- */
  .events{background:linear-gradient(180deg,#06060a 0%,#0a0915 100%);padding:48px 6vw 56px}
  .events-head{display:flex;align-items:flex-end;justify-content:space-between;flex-wrap:wrap;gap:16px;margin-bottom:30px}
  .events-eyebrow{font-family:var(--font-space-mono),monospace;font-size:11px;letter-spacing:.34em;
    text-transform:uppercase;color:var(--purple);margin-bottom:14px}
  .events-title{font-family:var(--font-archivo-black),sans-serif;font-stretch:60%;
    font-size:clamp(30px,4.4vw,60px);line-height:.92;letter-spacing:-.02em;color:#fff}
  .events-sub{color:var(--muted);font-size:14px;max-width:330px;line-height:1.55}
  .events-grid{display:grid;grid-template-columns:repeat(3,1fr);gap:20px}
  @media (max-width:860px){.events-grid{grid-template-columns:repeat(2,1fr)}}
  @media (max-width:560px){.events-grid{grid-template-columns:1fr}}
  .ecard{
    display:flex;flex-direction:column;gap:8px;position:relative;
    height:340px;padding:22px 22px 20px;border-radius:16px;overflow:hidden;
    text-decoration:none;color:#fff;isolation:isolate;
    transition:transform .3s ease,box-shadow .3s ease;
  }
  @media (max-width:560px){.ecard{height:auto;min-height:220px}}
  .ecard:hover{transform:translateY(-6px);box-shadow:0 18px 42px rgba(0,0,0,.5)}
  .ecard .enum{position:absolute;right:18px;top:14px;font-family:var(--font-space-mono),monospace;
    font-size:11px;letter-spacing:.2em;opacity:.7}
  .ecard .etag{align-self:flex-start;font-family:var(--font-space-mono),monospace;font-size:15px;
    letter-spacing:.18em;text-transform:uppercase;background:rgba(0,0,0,.26);
    padding:5px 10px;border-radius:30px}
  .ecard .ename{font-family:var(--font-archivo-black),sans-serif;font-stretch:75%;
    font-size:clamp(22px,2.3vw,32px);line-height:1;letter-spacing:-.02em;margin:8px 0 2px}
  .ecard .edesc{font-size:17px;line-height:1.5;opacity:.94}
  .ecard ul.edesc{margin:0;padding-left:1.15em;list-style:disc}
  .ecard ul.edesc li{margin:2px 0}
  .ecard .ego{font-family:var(--font-space-mono),monospace;font-size:11px;letter-spacing:.16em;
    text-transform:uppercase;display:inline-flex;align-items:center;gap:8px;margin-top:auto}
  .ecard .ego i{font-style:normal;transition:transform .3s ease}
  .ecard:hover .ego i{transform:translateX(6px)}
  .ecard.e1{background:linear-gradient(135deg,#ff2d7a 0%,#ff0080 100%)}
  .ecard.e2{background:linear-gradient(135deg,#9d6bff 0%,#3f00fc 100%)}
  .ecard.e3{background:linear-gradient(135deg,#ff2d7a 0%,#ff0080 100%);color:#fff}
  .ecard.e4{background:linear-gradient(135deg,#9d6bff 0%,#3f01f8 100%)}
  .ecard.e5{background:linear-gradient(135deg,#ff2d7a 0%,#ff0080 100%);color:#fff}
  .ecard.e6{background:linear-gradient(135deg,#ff2d7a 0%,#ff0080 100%)}
  /* 9th cell — Register Now CTA, fills the last grid slot */
  .ecard-cta{background:linear-gradient(135deg,#f5a623 0%,#ff7a3d 100%);color:#000}
  .ecard-cta .etag{background:rgba(0,0,0,.22);color:#000}
  .ecard-cta .enum{color:rgba(0,0,0,.55)}
  .ecard-cta .ename{color:#000}
  .ecard-cta .ego{color:#000}
  @media (max-width:860px){.ecard-cta{grid-column:span 2}}
  @media (max-width:560px){.ecard-cta{grid-column:auto}}

  /* filmstrip divider */
  .filmstrip{
    height:22px;background:#000;
    background-image:repeating-linear-gradient(90deg,#000 0 14px,#1a1a22 14px 22px,#000 22px 28px);
    background-size:42px 100%;
    border-top:1px solid #1c1d2b;border-bottom:1px solid #1c1d2b;
  }

  /* ---------- three beats ---------- */
  .beats{background:#0d0d14;padding:52px 6vw 52px}
  .beats-eyebrow{font-family:var(--font-space-mono),monospace;font-size:11px;letter-spacing:.34em;
    text-transform:uppercase;color:#8b7fd4;margin-bottom:18px}
  .beats-title{font-family:var(--font-archivo-black),sans-serif;font-stretch:75%;
    font-size:clamp(28px,4.2vw,56px);line-height:.98;letter-spacing:-.02em;color:#f0eef8;margin-bottom:34px}
  .beats-grid{display:grid;grid-template-columns:repeat(3,1fr);gap:36px}
  @media (max-width:760px){.beats-grid{grid-template-columns:1fr;gap:42px}}
  .beat{position:relative;padding-top:0}
  /* colored top rule */
  .beat::before{content:"";position:absolute;top:0;left:0;right:0;height:2px}
  .beat:nth-child(1)::before{background:var(--pink)}
  .beat:nth-child(2)::before{background:var(--purple)}
  .beat:nth-child(3)::before{background:var(--yellow)}
  /* tally-mark outlined rectangles */
  .beat{padding-top:26px}
  .beat .bars{display:flex;gap:10px;margin-bottom:24px;margin-top:4px}
  .beat .bars i{display:block;width:25px;height:105px;border:2px solid;border-radius:3px;background:transparent}
  .beat:nth-child(1) .bars i{border-color:var(--pink)}
  .beat:nth-child(2) .bars i{border-color:var(--purple)}
  .beat:nth-child(3) .bars i{border-color:var(--yellow)}
  .beat h3{font-family:var(--font-archivo-black),sans-serif;font-stretch:75%;font-size:clamp(28px,3vw,44px);letter-spacing:-.02em;color:#f0eef8;margin-bottom:16px;text-transform:uppercase}
  .beat .mono{
    font-family:var(--font-archivo-black),sans-serif;font-stretch:75%;
    font-size:clamp(56px,7vw,96px);line-height:1;letter-spacing:-.04em;
    color:transparent;-webkit-text-stroke:2px;margin-bottom:22px;
    display:inline-block;
  }
  .beat:nth-child(1) .mono{-webkit-text-stroke-color:var(--pink)}
  .beat:nth-child(2) .mono{-webkit-text-stroke-color:var(--purple)}
  .beat:nth-child(3) .mono{-webkit-text-stroke-color:var(--yellow)}
  .beat p{color:#c9c6d6;font-size:clamp(15px,1.2vw,18px);line-height:1.55}
  .beat .meta{margin-top:20px;font-family:var(--font-space-mono),monospace;font-size:11px;letter-spacing:.18em;
    text-transform:uppercase}
  .beat .meta .sep{opacity:.45}
  .beat:nth-child(1) .meta{color:var(--pink)}
  .beat:nth-child(1) .meta .sep{color:var(--pink)}
  .beat:nth-child(2) .meta{color:var(--purple)}
  .beat:nth-child(2) .meta .sep{color:var(--purple)}
  .beat:nth-child(3) .meta{color:var(--yellow)}
  .beat:nth-child(3) .meta .sep{color:var(--yellow)}
  .beat .meta .sep{opacity:.4}

  /* ---------- yellow CTA ---------- */
  .cta{background:#f5a623;color:#000;padding:56px 6vw 64px;display:flex;flex-direction:column;gap:22px}
  .cta-eyebrow{font-family:var(--font-space-mono),monospace;font-size:11px;letter-spacing:.34em;text-transform:uppercase;color:#000}
  .cta-title{font-family:var(--font-archivo-black),sans-serif;font-stretch:75%;
    font-size:clamp(32px,5.5vw,72px);line-height:.92;letter-spacing:-.03em;color:#000}
  .cta-body{max-width:540px;font-size:16px;line-height:1.6}
  .cta-actions{display:flex;align-items:center;gap:20px;flex-wrap:wrap;margin-top:10px}
  .cta-btn{background:#000;color:#fff;font-family:var(--font-space-mono),monospace;font-size:12px;
    letter-spacing:.18em;text-transform:uppercase;padding:15px 28px;border-radius:40px;cursor:pointer;border:1px solid #000}
  .cta-btn:hover{background:#1a1a22}
  .cta-meta{font-family:var(--font-space-mono),monospace;font-size:11px;letter-spacing:.18em;text-transform:uppercase;color:#000}

  /* footer */
  footer{background:#000;color:#fff;padding:40px 6vw;display:flex;justify-content:space-between;
    flex-wrap:wrap;gap:16px;font-family:var(--font-space-mono),monospace;font-size:10.5px;letter-spacing:.2em;text-transform:uppercase}
  footer a{color:#fff;text-decoration:none;opacity:.8}

  /* reveal-on-scroll */
  .reveal{opacity:0;transform:translateY(40px);transition:opacity .9s ease,transform .9s ease}
  .reveal.in{opacity:1;transform:translateY(0)}

  /* mobile: tighten section spacing, fix countdown alignment, contact styles */
  .contact-cta{background:linear-gradient(180deg,#06060a 0%,#0a0915 100%);color:#fff}
  .contact-phones{display:flex;gap:14px;flex-wrap:wrap;margin-top:8px}
  .cphone{font-family:var(--font-space-mono),monospace;font-size:18px;letter-spacing:.04em;color:#fff;
    text-decoration:none;border:1px solid rgba(255,255,255,.3);padding:10px 16px;border-radius:30px;
    transition:background .15s,border-color .15s,color .15s;white-space:nowrap}
  .cphone:hover{background:rgba(255,255,255,.12);border-color:#fff}
  .contact-social{display:flex;gap:24px;flex-wrap:wrap;align-items:center;margin-top:20px}
  .contact-social a{display:inline-flex;align-items:center;gap:10px;color:#fff;text-decoration:none;
    font-family:var(--font-space-mono),monospace;font-size:12px;letter-spacing:.14em;text-transform:uppercase;
    transition:color .15s}
  .contact-social a:hover{color:var(--yellow)}
  @media (max-width:560px){
    .countdown{padding:40px 6vw 44px;gap:24px}
    .cc-left{min-width:0}
    .cc-grid{justify-content:center;gap:10px}
    .cc-tile{min-width:0;flex:1 1 120px;max-width:140px;padding:14px 10px 12px}
    .cc-num{font-size:clamp(30px,9vw,42px)}
    .about{padding:42px 6vw 34px}
    .events{padding:38px 6vw 46px}
    .beats{padding:44px 6vw 42px}
    .cta{padding:44px 6vw 52px}
    .contact-social{gap:18px}
    .contact-social img{height:40px;width:40px}
  }

  /* Karur Vysya Bank sponsor logo + caption (hero) */
  /* the two top hero logos (kc overseas + Telugu emblem) sit side-by-side */
  .kvb-pair{
    display:flex;justify-content:center;align-items:center;gap:24px;
    margin:0 auto 10px;flex-wrap:wrap;
  }
  .kvb-logo{
    display:block;width:clamp(88px,19vw,132px);height:auto;
    filter:drop-shadow(0 3px 12px rgba(0,0,0,.45));
  }
  .kvb-sponsor{
    margin:18px auto 0;display:inline-flex;align-items:center;gap:12px;
    font-family:var(--font-space-mono),monospace;font-size:11px;letter-spacing:.26em;
    text-transform:uppercase;color:#fff;
  }
  .kvb-sponsor::before,.kvb-sponsor::after{
    content:"";display:block;width:24px;height:1px;background:rgba(255,255,255,.4);
  }
  .kvb-sponsor span{color:var(--yellow)}
  @media (max-width:560px){
    .kvb-pair{gap:14px;margin-bottom:8px}
    .kvb-logo{width:clamp(76px,26vw,106px)}
    .kvb-sponsor{font-size:10px;letter-spacing:.2em;gap:9px}
    .kvb-sponsor::before,.kvb-sponsor::after{width:18px}
  }

  .bd-strip {
    background: #000;
    border-top: 1px solid #16161c;
    border-bottom: 1px solid #16161c;
    padding: 22px 0 24px;
    overflow: hidden;
  }
  .bd-head {
    display: flex; align-items: center; justify-content: center; gap: 14px;
    margin-bottom: 18px;
    font-family: var(--font-space-mono), monospace; font-size: 10px;
    letter-spacing: .32em; text-transform: uppercase; color: #8a8a96;
  }
  .bd-head .bd-pip {
    width: 6px; height: 6px; border-radius: 50%;
    background: var(--yellow); box-shadow: 0 0 8px var(--yellow);
  }
  .bd-head em { font-style: normal; color: var(--yellow); }

  .bd-viewport {
    overflow: hidden;
    -webkit-mask-image: linear-gradient(90deg, transparent 0, #000 90px, #000 calc(100% - 90px), transparent 100%);
            mask-image: linear-gradient(90deg, transparent 0, #000 90px, #000 calc(100% - 90px), transparent 100%);
  }

  /* two identical groups; sliding the track by exactly one group loops seamlessly */
  .bd-track {
    display: flex; width: max-content;
    animation: bdMarquee 70s linear infinite;
    will-change: transform;
  }
  .bd-strip:hover .bd-track { animation-play-state: paused; }

  .bd-group { display: flex; align-items: center; gap: 22px; padding-right: 22px; flex-shrink: 0; }

  .bd-brand {
    position: relative; flex: 0 0 auto;
    width: 260px; height: 150px;
    display: flex; align-items: center; justify-content: center;
    padding: 6px;
    background: #ffffff;
    border-radius: 14px;
    box-shadow: 0 8px 22px rgba(0, 0, 0, .45);
    transition: transform .3s ease, box-shadow .3s ease;
  }
  .bd-brand::after {
    content: ""; position: absolute; left: 22px; right: 22px; bottom: 0; height: 3px;
    border-radius: 3px; background: var(--pink); transform: scaleX(0);
    transition: transform .35s ease;
  }
  a.bd-brand { text-decoration: none; color: inherit; cursor: pointer; }
  .bd-brand:hover { transform: translateY(-4px) scale(1.04); box-shadow: 0 14px 30px rgba(255, 200, 61, .25); }
  .bd-brand:hover::after { transform: scaleX(1); }
  .bd-brand img {
    width: 100%; height: 100%;
    object-fit: contain; object-position: center;
    transform: scale(1.12);
    display: block;
  }
  .bd-fb {
    display: none;
    font-family: var(--font-archivo-black), sans-serif; font-stretch: 75%;
    font-size: 15px; line-height: 1.1; text-transform: uppercase; color: #111; text-align: center;
  }
  .bd-brand.no-img img { display: none; }
  .bd-brand.no-img .bd-fb { display: block; }

  @keyframes bdMarquee {
    from { transform: translateX(0); }
    to   { transform: translateX(-50%); }
  }

  @media (max-width: 560px) {
    .bd-strip { padding: 16px 0 18px; }
    .bd-head { font-size: 9px; letter-spacing: .2em; margin-bottom: 14px; }
    .bd-viewport {
      -webkit-mask-image: linear-gradient(90deg, transparent 0, #000 30px, #000 calc(100% - 30px), transparent 100%);
              mask-image: linear-gradient(90deg, transparent 0, #000 30px, #000 calc(100% - 30px), transparent 100%);
    }
    .bd-group { gap: 14px; padding-right: 14px; }
    .bd-track { animation-duration: 90s; }
    .bd-brand { width: 200px; height: 116px; padding: 4px; border-radius: 12px; }
  }

  :root {
    --bg: #050807;
    --red: #e3262f;
    --text: #f5f5f5;
    --muted: #9aa39e;
    --gap: 28px;
    --card-w: 260px;
    --card-h: 380px;
  }
  * { box-sizing: border-box; margin: 0; padding: 0; }
  html, body { background: var(--bg); color: var(--text); }
  body {
    font-family: "Segoe UI", system-ui, -apple-system, Roboto, Arial, sans-serif;
    min-height: 100vh;
    overflow-x: hidden;
  }

  .stage {
    padding: 80px 0 90px;
    position: relative;
    overflow: hidden;
    background:
      radial-gradient(ellipse at 50% 0%, rgba(227,38,47,.18), transparent 60%),
      var(--bg);
  }

  .stage__head {
    text-align: center;
    padding: 0 16px;
    margin-bottom: 48px;
    opacity: 0;
    transform: translateY(24px);
    transition: opacity .8s ease, transform .8s ease;
  }
  .stage.is-visible .stage__head { opacity: 1; transform: none; }

  .stage__eyebrow {
    letter-spacing: .35em;
    text-transform: uppercase;
    font-size: 12px;
    color: var(--muted);
    margin-bottom: 10px;
  }
  .stage__title {
    font-size: clamp(36px, 7vw, 72px);
    font-weight: 900;
    letter-spacing: .02em;
    text-transform: uppercase;
    line-height: 1;
  }
  .stage__title span { color: var(--red); }

  /* ---------- Slider ---------- */
  .slider {
    position: relative;
    width: 100%;
    cursor: grab;
    user-select: none;
    -webkit-user-select: none;
    touch-action: pan-y;
  }
  .slider.is-dragging { cursor: grabbing; }

  .track {
    display: flex;
    width: max-content;
    will-change: transform;
    padding-left: 16px;
  }

  .card {
    flex: 0 0 auto;
    width: var(--card-w);
    height: var(--card-h);
    margin-right: var(--gap);
    position: relative;
    border-radius: 14px;
    overflow: hidden;
    background: var(--art);
    box-shadow: 0 18px 40px rgba(0,0,0,.55);
    display: flex;
    flex-direction: column;
    transition: transform .45s cubic-bezier(.2,.8,.2,1), box-shadow .45s ease;
    text-decoration: none;
    color: var(--text);
    opacity: 0;
    transform: translateY(40px) scale(.96);
  }
  .stage.is-visible .card {
    opacity: 1;
    transform: none;
    transition:
      opacity .7s ease calc(var(--i) * 90ms),
      transform .7s cubic-bezier(.2,.8,.2,1) calc(var(--i) * 90ms),
      box-shadow .45s ease;
  }
  .card:hover { transform: translateY(-10px) scale(1.02); box-shadow: 0 26px 60px rgba(227,38,47,.35); }

  /* poster-style art area */
  .card__art {
    position: relative;
    flex: 1;
    padding: 18px;
    display: flex;
    flex-direction: column;
    justify-content: space-between;
    overflow: hidden;
    background:
      radial-gradient(circle at 30% 20%, rgba(255,255,255,.28), transparent 45%),
      linear-gradient(160deg, var(--c1), var(--c2));
  }
  .card__img {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
    object-fit: cover;
    opacity: 1;
    filter: saturate(1.65) brightness(1.15);
    z-index: 0;
    pointer-events: none;
  }
  .card__art::after {
    content: "";
    position: absolute;
    inset: 0;
    background: linear-gradient(to bottom, rgba(0,0,0,0) 35%, rgba(0,0,0,.6) 100%);
    z-index: 0;
    pointer-events: none;
  }
  .card__top, .card__body { position: relative; z-index: 1; }
  .card__top {
    display: flex; justify-content: space-between; align-items: center;
    font-size: 11px; letter-spacing: .15em; font-weight: 700; opacity: .9;
  }
  .card__no {
    font-size: 64px; font-weight: 900; line-height: .9; opacity: .24;
    position: absolute; right: 14px; top: 46px; z-index: 0;
  }
  .card__name {
    font-size: 34px; font-weight: 900; text-transform: uppercase; line-height: 1;
    text-shadow: 0 4px 18px rgba(0,0,0,.45);
  }
  .card__tag {
    margin-top: 8px; font-size: 13px; letter-spacing: .08em; color: #f2f2f2; opacity: .9;
  }

  .card__foot {
    height: 56px;
    background: #0b1410;
    display: flex; align-items: center; justify-content: space-between;
    padding: 0 16px 0 18px;
    border-top: 1px solid rgba(255,255,255,.06);
  }
  .card__foot small {
    font-size: 12px; font-weight: 700; letter-spacing: .14em; text-transform: uppercase;
  }
  .card__btn {
    width: 34px; height: 34px; border-radius: 50%;
    background: var(--red); display: grid; place-items: center;
    transition: transform .35s ease;
  }
  .card:hover .card__btn { transform: rotate(-45deg); }
  .card__btn svg { width: 14px; height: 14px; fill: #fff; }

  /* Arrow controls */
  .controls {
    display: flex; justify-content: center; gap: 14px; margin-top: 44px;
  }
  .controls button {
    width: 52px; height: 52px; border-radius: 50%;
    border: 1px solid rgba(255,255,255,.18);
    background: rgba(255,255,255,.04);
    color: var(--text); cursor: pointer;
    display: grid; place-items: center;
    transition: background .3s ease, border-color .3s ease, transform .3s ease;
  }
  .controls button:hover { background: var(--red); border-color: var(--red); transform: scale(1.06); }
  .controls button:focus-visible { outline: 2px solid var(--red); outline-offset: 3px; }
  .controls svg { width: 18px; height: 18px; fill: currentColor; }

  .hint {
    text-align: center; margin-top: 18px; font-size: 12px; color: var(--muted); letter-spacing: .12em; text-transform: uppercase;
  }

  /* Edge fade so cards glide in/out of view */
  .slider::before, .slider::after {
    content: ""; position: absolute; top: 0; bottom: 0; width: 90px; z-index: 2; pointer-events: none;
  }
  .slider::before { left: 0; background: linear-gradient(to right, var(--bg), transparent); }
  .slider::after  { right: 0; background: linear-gradient(to left, var(--bg), transparent); }

  @media (max-width: 640px) {
    :root { --card-w: 74vw; --card-h: 62vh; --gap: 18px; }
    .slider::before, .slider::after { width: 30px; }
    .card__name { font-size: 28px; }
  }

  @media (prefers-reduced-motion: reduce) {
    .stage__head, .card { transition: none !important; opacity: 1; transform: none; }
  }

  .tk-section {
    padding: 64px 16px 72px;
    background: radial-gradient(120% 80% at 50% 110%, #5a1446 0%, #22041c 40%, #07000a 80%);
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 18px;
    overflow: hidden;
  }

  .tk-ticket {
    position: relative;
    width: min(1024px, 100%);
    cursor: pointer;
    outline: none;
    -webkit-tap-highlight-color: transparent;
    animation: tkRise .9s cubic-bezier(.2,.7,.2,1) both;
  }
  .tk-ticket:focus-visible > .tk-face {
    outline: 2px solid var(--pink);
    outline-offset: 6px;
  }

  /* full ticket face */
  .tk-face {
    position: relative;
    display: flex;
    width: 100%;
    background: #f5efe4;
    border-radius: 28px;
    box-shadow: 0 30px 80px rgba(255,46,138,.12);
    color: #0b0a0f;
    font-family: var(--font-inter), sans-serif;
    transition: opacity .2s ease;
  }

  .tk-main {
    flex: 0 0 76.5%;
    padding: 44px 0 40px 44px;
    display: flex;
    flex-direction: column;
    justify-content: center;
  }

  .tk-admit {
    margin: 0;
    font-family: var(--font-space-mono), monospace;
    font-size: 12px;
    letter-spacing: .28em;
    color: #c2335e;
  }

  .tk-title {
    margin: 14px 0 0;
    font-family: var(--font-archivo), var(--font-inter), sans-serif;
    font-weight: 400;
    font-size: clamp(34px, 6.4vw, 94px);
    line-height: .95;
    letter-spacing: -.02em;
    color: #0b0a0f;
  }
  .tk-title span { color: var(--pink); }

  .tk-tagline {
    margin: 8px 0 0;
    font-family: var(--font-space-mono), monospace;
    font-size: 11px;
    letter-spacing: .2em;
    text-transform: uppercase;
    color: #8a8a96;
  }

  .tk-info {
    display: flex;
    flex-wrap: wrap;
    gap: 22px 40px;
    margin-top: 30px;
  }
  .tk-info > div {
    display: flex;
    flex-direction: column;
    gap: 6px;
  }
  .tk-label {
    font-family: var(--font-space-mono), monospace;
    font-size: 10px;
    letter-spacing: .2em;
    color: #8a8a96;
    text-transform: uppercase;
  }
  .tk-value {
    font-size: 16px;
    font-weight: 500;
  }

  .tk-actions {
    display: flex;
    flex-wrap: wrap;
    gap: 12px;
    margin-top: 28px;
  }
  .tk-pill {
    display: inline-flex;
    align-items: center;
    gap: 10px;
    height: 50px;
    padding: 0 22px;
    border-radius: 999px;
    border: 1px solid #cfc3b4;
    background: transparent;
    color: #0b0a0f;
    font-size: 16px;
    font-weight: 500;
    text-decoration: none;
    transition: background .2s ease, color .2s ease;
  }
  .tk-pill svg {
    width: 18px;
    height: 18px;
    fill: currentColor;
    flex-shrink: 0;
  }
  .tk-pill-primary {
    background: #0b0a0f;
    border-color: #0b0a0f;
    color: #fff;
    font-weight: 600;
  }
  .tk-pill-primary .tk-ico { fill: #ffb020; }
  .tk-pill:hover { background: #0b0a0f; color: #fff; }
  .tk-pill-primary:hover { background: #1a1a22; }

  .tk-divider {
    position: absolute;
    top: 26px;
    bottom: 26px;
    left: 76.5%;
    border-left: 2px dashed #cfc3b4;
    transform: translateX(-1px);
  }
  .tk-notch {
    position: absolute;
    left: 76.5%;
    width: 34px;
    height: 34px;
    border-radius: 50%;
    background: #22041c;
    transform: translateX(-50%);
  }
  .tk-notch.tk-top { top: -17px; }
  .tk-notch.tk-bottom { bottom: -17px; }

  .tk-stub {
    flex: 1;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: 10px;
    padding: 16px;
  }
  .tk-qr {
    background: #fff;
    border-radius: 18px;
    padding: 14px;
    box-shadow: 0 10px 30px rgba(0,0,0,.08);
  }
  .tk-qr img {
    display: block;
    width: 150px;
    height: 150px;
    object-fit: contain;
  }
  .tk-stub small {
    font-family: var(--font-space-mono), monospace;
    font-size: 10px;
    letter-spacing: .24em;
    color: #8a8a96;
  }

  /* cut by swiping */
  .tk-ticket { touch-action: none; cursor: crosshair; user-select: none; -webkit-user-select: none; }
  .tk-piece {
    position: absolute;
    top: 0; bottom: 0; left: 0; right: 0;
    pointer-events: none;
    animation: tkPieceIn .6s cubic-bezier(.2,.8,.2,1) both;
  }
  .tk-piece .tk-face { height: 100%; box-shadow: none; }
  @keyframes tkPieceIn {
    from { transform: translate(0, 0) rotate(0deg); }
    to   { transform: translate(var(--tx, 0), var(--ty, 0)) rotate(var(--r, 0deg)); }
  }
  .tk-ticket.is-split > .tk-face { opacity: 0; }

  .tk-hint {
    margin: 0;
    font-family: var(--font-space-mono), monospace;
    font-size: 12px;
    letter-spacing: .2em;
    color: #c79ab0;
    text-transform: uppercase;
    text-align: center;
  }

  @keyframes tkRise {
    from { opacity: 0; transform: translateY(24px); }
    to   { opacity: 1; transform: none; }
  }

  /* mobile */
  @media (max-width: 720px) {
    .tk-section { padding: 48px 12px 56px; }
    .tk-main { flex-basis: 76.5%; padding: 26px 0 26px 22px; }
    .tk-admit { font-size: 9px; letter-spacing: .2em; }
    .tk-title { font-size: clamp(28px, 9vw, 44px); }
    .tk-tagline { font-size: 8px; letter-spacing: .14em; }
    .tk-info { gap: 14px 18px; margin-top: 20px; }
    .tk-value { font-size: 13px; }
    .tk-label { font-size: 8px; }
    .tk-actions { margin-top: 20px; gap: 10px; }
    .tk-pill { height: 42px; padding: 0 14px; font-size: 13px; }
    .tk-stub { padding: 6px; gap: 6px; }
    .tk-qr { padding: 6px; border-radius: 12px; }
    .tk-qr img { width: 56px; height: 56px; }
    .tk-stub small { font-size: 6px; letter-spacing: .1em; text-align: center; }
  }

  @media (prefers-reduced-motion: reduce) {
    .tk-ticket { animation: none; }
    .tk-piece { animation: none; }
    .tk-face { transition-duration: .01s; }
  }

  /* cards are buttons now (open a book) */
  button.card {
    border: 0; padding: 0; font: inherit; text-align: left; color: var(--text);
    cursor: pointer; appearance: none; -webkit-appearance: none;
  }
  button.card:focus-visible { outline: 2px solid #fff; outline-offset: 4px; }

  /* ---------- Book pop-up ---------- */
  html.bk-lock, html.bk-lock body { overflow: hidden; }

  .bk-overlay {
    position: fixed; inset: 0; z-index: 200;
    display: none; align-items: center; justify-content: center;
    padding: 20px;
    background: rgba(4, 4, 8, .8);
    -webkit-backdrop-filter: blur(6px); backdrop-filter: blur(6px);
    opacity: 0; transition: opacity .45s ease;
  }
  .bk-overlay.is-visible { display: flex; }
  .bk-overlay.is-open { opacity: 1; }

  .bk-backdrop { position: absolute; inset: 0; border: 0; background: transparent; cursor: default; }

  .bk-stage {
    position: relative; z-index: 1;
    width: min(900px, 100%);
    height: min(600px, calc(100vh - 40px));
    perspective: 2200px;
  }

  .bk-close {
    position: absolute; top: -18px; right: -6px; z-index: 10;
    width: 44px; height: 44px; border-radius: 50%;
    border: 1px solid rgba(255, 255, 255, .35);
    background: #0b0b12; color: #fff;
    font-size: 26px; line-height: 1; cursor: pointer;
    transition: background .2s ease, transform .2s ease;
  }
  .bk-close:hover { background: var(--pink); transform: rotate(90deg); }
  .bk-close:focus-visible { outline: 2px solid #fff; outline-offset: 3px; }

  /* the book itself only opens; it does not rotate as a whole */
  .bk-book {
    position: absolute; top: 0; left: 0; right: 0; bottom: 64px;
    transform-style: preserve-3d;
    transform: translateY(24px) scale(.96);
    transition: transform .9s cubic-bezier(.2, .8, .2, 1);
  }
  .bk-overlay.is-open .bk-book { transform: none; }

  /* pages and cover hinge on their left edge */
  .bk-leaf, .bk-cover {
    position: absolute; inset: 0;
    transform-origin: left center;
    transform-style: preserve-3d;
  }
  .bk-leaf { transform: translateZ(var(--z, 0px)) rotateY(0deg); transition: transform 1.2s cubic-bezier(.6, 0, .3, 1); }
  .bk-content{max-height:100%;overflow-y:auto;}
  .bk-kicker--sub{margin-top:14px;}
  .bk-hint{margin-top:14px;font-family:var(--font-space-mono),monospace;font-size:10px;letter-spacing:.14em;text-transform:uppercase;color:#8a3a2a;}
  .bk-doc{display:flex;align-items:center;gap:14px;margin:12px 0 8px;padding:14px;border:1px solid rgba(0,0,0,.15);border-radius:10px;background:#fff;}
  .bk-doc-icon{flex:none;width:52px;height:64px;border-radius:4px;background:#c4202a;color:#fff;display:flex;align-items:flex-end;justify-content:center;padding-bottom:6px;font-family:var(--font-space-mono),monospace;font-size:11px;letter-spacing:.1em;}
  .bk-doc-caption{display:flex;flex-direction:column;gap:4px;min-width:0;}
  .bk-doc-caption strong{font-size:15px;color:#111;}
  .bk-doc-caption span{font-family:var(--font-space-mono),monospace;font-size:10px;letter-spacing:.12em;text-transform:uppercase;color:#6a5a50;}
  .bk-zoom{display:flex;flex-direction:column;gap:8px;}
  .bk-zoom-bar{display:flex;flex-wrap:wrap;align-items:center;gap:8px;font-family:var(--font-space-mono),monospace;font-size:11px;letter-spacing:.12em;color:#3a2a20;}
  .bk-zoom-bar button{width:36px;height:36px;border-radius:50%;border:1px solid #2a2a2a;background:#fff;color:#111;font-size:18px;line-height:1;cursor:pointer;}
  .bk-zoom-bar button:disabled{opacity:.35;cursor:default;}
  .bk-zoom-bar button.bk-zoom-reset{width:auto;border-radius:18px;padding:0 12px;font-size:10px;letter-spacing:.14em;text-transform:uppercase;}
  .bk-zoom-note{opacity:.7;font-size:9.5px;}
  .bk-zoom-placeholder{height:min(62vh,520px);}
  .bk-zoom-fullscreen{position:fixed;inset:0;z-index:100000;background:#06060a;display:flex;flex-direction:column;padding:calc(env(safe-area-inset-top,0px) + 14px) 14px calc(env(safe-area-inset-bottom,0px) + 14px);}
  .bk-zoom-fullscreen .bk-zoom{flex:1;min-height:0;}
  .bk-zoom-fullscreen .bk-zoom-view{flex:1;height:auto;min-height:0;}
  .bk-zoom-fullscreen .bk-zoom-bar{color:#f5f5f7;}
  .bk-zoom-view{position:relative;height:min(62vh,520px);overflow:hidden;display:flex;align-items:center;justify-content:center;border:1px solid rgba(0,0,0,.15);border-radius:6px;background:#0d0e1a;touch-action:none;cursor:grab;user-select:none;-webkit-user-select:none;}
  .bk-zoom-view img{display:block;width:100%;height:auto;max-width:none;flex:none;pointer-events:none;-webkit-user-drag:none;transform-origin:50% 50%;}
  .bk-leaf.is-turned { transform: translateZ(var(--z, 0px)) rotateY(-180deg); }

  .bk-face {
    position: absolute; inset: 0;
    border-radius: 4px 14px 14px 4px;
    backface-visibility: hidden; -webkit-backface-visibility: hidden;
    overflow: hidden;
  }
  .bk-front {
    background: linear-gradient(90deg, rgba(0, 0, 0, .14) 0, rgba(0, 0, 0, 0) 28px), #f7f1e4;
    color: #15121a;
    box-shadow: 0 30px 80px rgba(0, 0, 0, .5);
  }
  .bk-back { transform: rotateY(180deg); background: #efe6d2; }

  .bk-content {
    height: 100%; overflow-y: auto;
    padding: clamp(26px, 5vw, 56px);
    opacity: 0; transform: translateX(18px);
    transition: opacity .3s ease, transform .3s ease;
  }
  .bk-overlay.is-open .bk-content {
    opacity: 1; transform: none;
    transition: opacity .6s ease .6s, transform .6s ease .6s;
  }

  .bk-kicker {
    font-family: var(--font-space-mono), monospace; font-size: 11px;
    letter-spacing: .26em; text-transform: uppercase;
    color: #7a1418; margin-bottom: 14px;
  }
  .bk-title {
    font-family: var(--font-archivo-black), sans-serif; font-stretch: 75%;
    font-size: clamp(30px, 4.6vw, 52px); line-height: .95;
    text-transform: uppercase; letter-spacing: -.01em;
    margin-bottom: 18px;
  }
  .bk-desc, .bk-desc2, .bk-desc3 { font-size: clamp(15px, 1.3vw, 17px); line-height: 1.65; color: #2b2631; }
  .bk-list { list-style: none; display: flex; flex-wrap: wrap; gap: 8px; margin: 22px 0 0; }
  .bk-list li {
    font-family: var(--font-space-mono), monospace; font-size: 11px;
    letter-spacing: .08em; text-transform: uppercase;
    border: 1px solid rgba(0, 0, 0, .2); padding: 7px 10px; border-radius: 6px;
  }
  .bk-actions { display: flex; flex-wrap: wrap; gap: 12px; margin-top: 18px; }
  .bk-btn {
    font-family: var(--font-space-mono), monospace; font-size: 11px;
    letter-spacing: .14em; text-transform: uppercase;
    text-decoration: none; color: #15121a;
    border: 1px solid rgba(0, 0, 0, .35);
    padding: 12px 18px; border-radius: 30px;
  }
  .bk-btn-primary { background: #ff2d7a; border-color: #ff2d7a; color: #fff; }

  /* front cover: same look for every event, colored from the card */
  .bk-cover {
    z-index: 3;
    transform: translateZ(8px) rotateY(0deg);
    transition: transform 1.1s cubic-bezier(.65, 0, .35, 1);
    background: linear-gradient(135deg, var(--c1, #ff2d7a) 0%, var(--c2, #7a1418) 100%);
    color: #fff;
    padding: clamp(24px, 5vw, 48px);
    display: flex; flex-direction: column; justify-content: space-between;
    border-radius: 4px 14px 14px 4px;
    box-shadow: inset 22px 0 26px -16px rgba(0, 0, 0, .6), 0 30px 80px rgba(0, 0, 0, .6);
    overflow: hidden;
    backface-visibility: hidden; -webkit-backface-visibility: hidden;
  }
  .bk-cover::before {
    content: ""; position: absolute; inset: 0; pointer-events: none;
    background: radial-gradient(circle at 30% 20%, rgba(255, 255, 255, .24), transparent 50%);
  }
  .bk-overlay.is-open .bk-cover { transform: translateZ(8px) rotateY(-172deg); }

  .bk-cover-top {
    position: relative; display: flex; justify-content: space-between;
    font-family: var(--font-space-mono), monospace; font-size: 11px; letter-spacing: .22em;
  }
  .bk-cover-no {
    position: absolute; right: 22px; top: 40%;
    font-family: var(--font-archivo-black), sans-serif; font-stretch: 75%;
    font-size: clamp(120px, 22vw, 220px); line-height: 1;
    opacity: .16; pointer-events: none;
  }
  .bk-cover-body { position: relative; }
  .bk-cover-tag {
    font-family: var(--font-space-mono), monospace; font-size: 12px;
    letter-spacing: .2em; text-transform: uppercase; opacity: .9; margin-bottom: 14px;
  }
  .bk-cover-name {
    font-family: var(--font-archivo-black), sans-serif; font-stretch: 75%;
    font-size: clamp(34px, 6vw, 64px); line-height: .92;
    text-transform: uppercase; text-shadow: 0 4px 18px rgba(0, 0, 0, .45);
  }

  .bk-nav {
    position: absolute; left: 0; right: 0; bottom: 0; height: 52px;
    display: flex; align-items: center; justify-content: space-between; gap: 12px;
    opacity: 0; pointer-events: none;
    transition: opacity .3s ease;
  }
  .bk-overlay.is-open .bk-nav { opacity: 1; pointer-events: auto; transition: opacity .6s ease 1s; }
  .bk-nav-btn {
    font-family: var(--font-space-mono), monospace; font-size: 11px;
    letter-spacing: .16em; text-transform: uppercase;
    color: #fff; background: transparent;
    border: 1px solid rgba(255, 255, 255, .4);
    padding: 12px 20px; border-radius: 30px; cursor: pointer;
    transition: background .2s ease, border-color .2s ease, opacity .2s ease;
  }
  .bk-nav-btn:hover:not(:disabled) { background: var(--pink); border-color: var(--pink); }
  .bk-nav-btn:focus-visible { outline: 2px solid #fff; outline-offset: 3px; }
  .bk-nav-btn:disabled { opacity: .3; cursor: not-allowed; }
  .bk-pager {
    font-family: var(--font-space-mono), monospace; font-size: 12px;
    letter-spacing: .24em; color: #fff;
  }

  @media (max-width: 640px) {
    .bk-stage { height: min(560px, calc(100vh - 40px)); }
    .bk-close { top: -14px; right: 0; }
  }
  @media (prefers-reduced-motion: reduce) {
    .bk-book, .bk-leaf, .bk-cover, .bk-content, .bk-overlay { transition-duration: .01s !important; transition-delay: 0s !important; }
  }

`;

const HERO_POSTER_INLINE =
  'data:image/webp;base64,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';

const REGISTER_URL = 'https://forms.gle/FRtR15uw3GDFC2N57';
const hideOnError = (e) => {
  e.currentTarget.style.display = 'none';
};

// Brand partners. Logos live in public/attachments/udbhav_img/. Add a website in `url` to make a logo clickable.
const BRANDS = [
  { src: '/attachments/udbhav_img/01.webp', label: 'Eagle Coats', url: '' },
  { src: '/attachments/udbhav_img/02.webp', label: 'Karur Vysya Bank', url: '' },
  { src: '/attachments/udbhav_img/03.webp', label: 'KC Overseas Education', url: '' },
  { src: '/attachments/udbhav_img/04.webp', label: 'Telugu Charity Trust', url: '' },
  { src: '/attachments/udbhav_img/05.webp', label: 'Eagle Coats', url: '' },
  { src: '/attachments/udbhav_img/06.webp', label: 'Karur Vysya Bank', url: '' },
  { src: '/attachments/udbhav_img/07.webp', label: 'KC Overseas Education', url: '' },
  { src: '/attachments/udbhav_img/08.webp', label: 'Telugu Charity Trust', url: '' },
  { src: '/attachments/udbhav_img/09.webp', label: 'Eagle Coats', url: '' },
  { src: '/attachments/udbhav_img/10.webp', label: 'Karur Vysya Bank', url: '' },
  { src: '/attachments/udbhav_img/11.webp', label: 'KC Overseas Education', url: '' },
  { src: '/attachments/udbhav_img/12.webp', label: 'Telugu Charity Trust', url: '' },
];
const BRAND_ROW = [...BRANDS, ...BRANDS];

// Text ticker shown under the info bar.
const MARQUEE_ITEMS = ['UDBHAV 2027', 'Take the Stage', 'KBN College', '7 & 8 January 2027', 'Vijayawada'];
const MARQUEE_ROW = [...MARQUEE_ITEMS, ...MARQUEE_ITEMS];


const EVENTS = [
  {
    name: 'UDBHAV HACKATHON',
    tag: 'UG Computer Science',
    c1: '#2a2a2e',
    c2: '#7a1418',
    img: 'https://images.unsplash.com/photo-1518770660439-4636190af475?auto=format&fit=crop&w=400&q=60',
    info: {
      dept: 'Department of Computer Science & Applications',
      desc: 'Form a group of 3 and take part in the Hackathon. Students, innovators and entrepreneurs from the same college or different colleges can form a team. Choose one theme from the next page and build your solution.',
      facts: [
        'Event type: Group event',
        'Team size: 3 persons per group',
        'Eligibility: Students, innovators and entrepreneurs from the same or different colleges',
        'Number of prizes: 3',
      ],
      listKicker: 'Themes',
      subsKicker: 'Themes',
      subs: [
        'AI & Machine Learning',
        'Internet of Things (IoT)',
        'Quantum Cryptography',
        'Cybersecurity & Privacy',
        'Blockchain & FinTech',
        'Web & App Development',
        'Data Science & Analytics',
        'Open to All New Ideas',
      ],
      image: '/attachments/udbhav_img/hackathon-guidelines.webp',
      imageKicker: 'Guidelines',
      list: [
        'Technology & Intelligent Systems: AI & Machine Learning – smart systems, predictive models and neural networks',
        'Technology & Intelligent Systems: Internet of Things (IoT) – smart campus solutions, wearables and waste tracking',
        'Technology & Intelligent Systems: Quantum Cryptography – quantum-safe encryption and secure communication',
        'Digital Security & Financial Innovation: Cybersecurity & Privacy – secure applications, phishing protection and threat detection',
        'Digital Security & Financial Innovation: Blockchain & FinTech – smart contracts, decentralized applications and digital trust systems',
        'Software, Data & Innovation: Web & App Development – user-friendly applications, portals and offline-first mobile experiences',
        'Software, Data & Innovation: Data Science & Analytics – data visualization, dashboards, social media analysis and predictions',
        'Software, Data & Innovation: Open to All New Ideas – creative, out-of-the-box solutions for real-world challenges',
      ],
      pdf: '/attachments/udbhav_img/Hackathon2027%20%20%20COMP%20UG.pdf',
      pdfLabel: 'View PDF',
    },
  },
  {
    name: 'UDBHAV PRABANDH',
    tag: 'Commerce Management',
    c1: '#3b1d6e',
    c2: '#1e7a3a',
    img: 'https://images.unsplash.com/photo-1552664730-d307ca884978?auto=format&fit=crop&w=400&q=60',
    info: {
      dept: 'Department of Commerce & Management',
      list: ['Business Quiz', 'Stock Game', 'Idea Generation', 'Market Makers', 'Young Manager'],
      desc: 'UDBHAV PRABANDH is the commerce & management arena, presented by the Department of Commerce & Management. Five back-to-back contests test how sharply you think on your feet — from reading the room in the Business Quiz to managing risk in the Stock Game and Market Makers, pitching in Idea Generation, and proving your judgement in Young Manager. Read fast, decide faster.',
    },
  },
  {
    name: 'UDBHAV RASAYAN',
    tag: 'Bio-Technology & Chemistry',
    c1: '#1f6fc2',
    c2: '#b9dcff',
    img: 'https://images.unsplash.com/photo-1532187863486-abf9dbad1b69?auto=format&fit=crop&w=400&q=60',
    info: {
      dept: 'Biotechnology & Chemistry',
      desc: 'Competitions at UDBHAV RASAYAN 2027. Form a group and compete across five events, with 3 prizes per event.',
      facts: [
        'Prizes: 3 per event',
        'Synapse categories: Chemistry Innovations, Physics & Electronics, Life Sciences & Biotech, Environmental Science',
        'Safety first: no hazardous chemicals, open flames, explosives or unsafe electrical setups. Keep your exhibition area clean.',
      ],
      listKicker: 'Competitions',
      subsKicker: 'Competitions',
      subs: [
        'Molecule Master',
        'Machine Periodic Table',
        'Cell Creation Challenge',
        'Microworld Explorer',
        'Synapse Science Expo',
      ],
      list: [
        'Molecule Master (Group of 3): Build correct molecular geometry with ball-and-stick models. Organic, inorganic or bioinorganic.',
        'Machine Periodic Table (Group of 3): Form meaningful words from element symbols, such as H, He, Na and Cl. Show each element\'s name too.',
        'Cell Creation Challenge (Group of up to 3): Build a plant, animal or microbial cell on site with your own craft materials. Pre-made models are not allowed.',
        'Microworld Explorer (Individual): Observe prepared slides under organizer microscopes. Identify each specimen and note its key feature.',
        'Synapse Science Expo (Group of 2 to 4, Degree and PG students): Register your project before the deadline. Original, safe, eco-friendly models only.',
      ],
      image: '/attachments/udbhav_img/rasayan-guidelines.webp',
      imageKicker: 'Guidelines',
      pdf: '/attachments/udbhav_img/Udbhav%20Rasayan%20Competition%20Programme%20Booklet.pdf',
      pdfLabel: 'View Guidelines',
    },
  },
  {
    name: 'UDBHAV SYNTRON',
    tag: 'Electronics',
    c1: '#1a0508',
    c2: '#c4202a',
    img: 'https://images.unsplash.com/photo-1517077304055-6e89abbf09b0?auto=format&fit=crop&w=400&q=60',
    info: {
      dept: 'Department of Electronics',
      desc: 'The Electronics segment is presented by the Department of Electronics. Expect circuits, quick-fire hardware builds, and innovation challenges set against the clock — wire it, test it, and make it work before the buzzer. (Full contest line-up to be confirmed by the department.)',
    },
  },
  {
    name: 'UDBHAV SYNAPSE',
    tag: 'Bio-Tech, Chemistry & Electronics',
    c1: '#4a2a10',
    c2: '#f0a040',
    img: 'https://images.unsplash.com/photo-1581091226825-a6a2a5aee158?auto=format&fit=crop&w=400&q=60',
    info: {
      dept: 'Bio-Tech, Chemistry & Electronics',
      desc: 'Details for UDBHAV SYNAPSE will be announced soon. Register to get updates.',
    },
  },
  {
    name: 'UDBHAV PRAGNA',
    tag: 'Debating & Quiz Club',
    c1: '#2a0a0e',
    c2: '#8c1c22',
    img: 'https://images.unsplash.com/photo-1524178232363-1fb2b075b655?auto=format&fit=crop&w=400&q=60',
    info: {
      dept: 'Debating & Quiz Club',
      desc: 'FINE ARTS & LITERARY is where story leads and craft follows — writing, art, and stage pieces that tell a whole story in a few minutes or a single scene. Bring the words, the brush, and the voice; the best work here is the work that makes the room stop and listen.',
    },
  },
  {
    name: 'UDBHAV KALA',
    tag: 'Dramatic Association',
    c1: '#f2c230',
    c2: '#2b7fb8',
    img: 'https://images.unsplash.com/photo-1503095396549-807759245b35?auto=format&fit=crop&w=400&q=60',
    info: {
      dept: 'Dramatic',
      desc: 'INFORMAL EVENTS are the open, anything-goes side of UDBHAV — games, surprise contests, and on-the-spot fun open to every student across classes and crews. No prep required: show up, jump in, and keep the energy up between the main stages. (Full line-up of informal games to be announced.)',
    },
  },
  {
    name: 'UDBHAV YUKTHI',
    tag: 'PG Computer Science',
    c1: '#f4f1ea',
    c2: '#7b2fb0',
    img: 'https://images.unsplash.com/photo-1504384308090-c894fdcc538d?auto=format&fit=crop&w=400&q=60',
    info: {
      dept: 'PG Computer Science',
      desc: 'Details for UDBHAV YUKTHI will be announced soon. Register to get updates.',
    },
  },
];

/* Fades its section in once it scrolls into view. */
function Reveal({ className = '', children }) {
  const ref = useRef(null);
  const [inView, setInView] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      (entries) =>
        entries.forEach((en) => {
          if (en.isIntersecting) {
            setInView(true);
            io.unobserve(en.target);
          }
        }),
      { threshold: 0.18 }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <section ref={ref} className={`reveal${inView ? ' in' : ''} ${className}`}>
      {children}
    </section>
  );
}

/* Brand-partner tile; shows the brand name instead if the logo image is missing. */
function Brand({ src, label, url, hidden }) {
  const imgRef = useRef(null);
  const [failed, setFailed] = useState(false);
  // An image can fail before React hydrates (onError is then missed), so check once on mount too.
  useEffect(() => {
    const img = imgRef.current;
    if (img && img.complete && img.naturalWidth === 0) setFailed(true);
  }, []);
  const inner = (
    <>
      <img ref={imgRef} src={src} alt={hidden ? '' : label} loading="lazy" decoding="async" onError={() => setFailed(true)} />
      <span className="bd-fb">{label}</span>
    </>
  );
  const cls = `bd-brand${failed ? ' no-img' : ''}`;
  if (url && !hidden) {
    return (
      <a className={cls} href={url} target="_blank" rel="noopener noreferrer" aria-label={`${label} website`}>
        {inner}
      </a>
    );
  }
  return <div className={cls}>{inner}</div>;
}

/* Countdown to the opening day, pinned to IST. */
function Countdown() {
  const [t, setT] = useState({ d: 0, h: '00', m: '00', s: '00' });

  useEffect(() => {
    const target = new Date('2027-01-07T00:00:00+05:30');
    const pad = (n) => (n < 10 ? '0' + n : '' + n);
    const tick = () => {
      let diff = Math.max(0, Math.floor((target - new Date()) / 1000));
      const d = Math.floor(diff / 86400);
      diff -= d * 86400;
      const h = Math.floor(diff / 3600);
      diff -= h * 3600;
      const m = Math.floor(diff / 60);
      diff -= m * 60;
      setT({ d, h: pad(h), m: pad(m), s: pad(diff) });
    };
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, []);

  return (
    <div className="cc-grid">
      <div className="cc-tile"><div className="cc-num">{t.d}</div><div className="cc-cap">Days</div></div>
      <div className="cc-tile"><div className="cc-num">{t.h}</div><div className="cc-cap">Hours</div></div>
      <div className="cc-tile"><div className="cc-num">{t.m}</div><div className="cc-cap">Minutes</div></div>
      <div className="cc-tile"><div className="cc-num">{t.s}</div><div className="cc-cap">Seconds</div></div>
    </div>
  );
}

/* Premiere video with custom controls and a tap-to-play fallback for mobile. */
function CountdownVideo({ onMissing }) {
  const vRef = useRef(null);
  const userStarted = useRef(false);
  const [playing, setPlaying] = useState(false);
  const [muted, setMuted] = useState(true);
  const [overlay, setOverlay] = useState(false);
  const [time, setTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [missing, setMissing] = useState(false);

  useEffect(() => {
    const v = vRef.current;
    if (!v) return;
    v.muted = true;
    v.defaultMuted = true;
    v.playsInline = true;

    const tryPlay = () => {
      if (userStarted.current) return;
      const p = v.play();
      if (p && p.then) {
        p.then(() => {
          if (!userStarted.current) setOverlay(false);
        }).catch(() => setOverlay(true));
      }
    };
    const hide = () => {
      setMissing(true);
      onMissing && onMissing();
    };
    const onPlay = () => setPlaying(true);
    const onPause = () => setPlaying(false);
    const onVol = () => setMuted(v.muted);
    const onMeta = () => {
      if (v.duration && isFinite(v.duration)) setDuration(v.duration);
    };
    const onTime = () => setTime(v.currentTime || 0);
    const onPlaying = () => setOverlay(false);
    const onVis = () => {
      if (!document.hidden && v.paused) tryPlay();
    };

    v.addEventListener('canplay', tryPlay);
    v.addEventListener('loadeddata', tryPlay);
    v.addEventListener('playing', onPlaying);
    v.addEventListener('play', onPlay);
    v.addEventListener('pause', onPause);
    v.addEventListener('volumechange', onVol);
    v.addEventListener('loadedmetadata', onMeta);
    v.addEventListener('durationchange', onMeta);
    v.addEventListener('timeupdate', onTime);
    v.addEventListener('error', hide, true);
    document.addEventListener('visibilitychange', onVis);

    // Download the clip only when it is about to scroll into view.
    let timer;
    const start = () => {
      const srcEl = v.querySelector('source[data-src]');
      if (srcEl && !srcEl.src) {
        srcEl.src = srcEl.dataset.src;
        v.load();
      }
      tryPlay();
      // Hide the box only if nothing at all has loaded after 8 seconds.
      timer = setTimeout(() => {
        if (!v.videoWidth && v.readyState === 0) hide();
      }, 8000);
    };
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((en) => en.isIntersecting)) {
          io.disconnect();
          start();
        }
      },
      { rootMargin: '300px 0px' }
    );
    io.observe(v);

    return () => {
      io.disconnect();
      clearTimeout(timer);
      v.removeEventListener('canplay', tryPlay);
      v.removeEventListener('loadeddata', tryPlay);
      v.removeEventListener('playing', onPlaying);
      v.removeEventListener('play', onPlay);
      v.removeEventListener('pause', onPause);
      v.removeEventListener('volumechange', onVol);
      v.removeEventListener('loadedmetadata', onMeta);
      v.removeEventListener('durationchange', onMeta);
      v.removeEventListener('timeupdate', onTime);
      v.removeEventListener('error', hide, true);
      document.removeEventListener('visibilitychange', onVis);
    };
  }, [onMissing]);

  const startByTap = (e) => {
    e.preventDefault();
    const v = vRef.current;
    if (!v) return;
    userStarted.current = true;
    v.muted = true;
    v.playsInline = true;
    const p = v.play();
    if (p && p.then) p.then(() => setOverlay(false)).catch(() => {});
  };

  const togglePlay = () => {
    const v = vRef.current;
    if (!v) return;
    if (v.paused) v.play();
    else v.pause();
  };

  const toggleMute = () => {
    const v = vRef.current;
    if (!v) return;
    v.muted = !v.muted;
    // If audio is enabled on a paused clip, start it too.
    if (!v.muted && v.paused) v.play();
    setMuted(v.muted);
  };

  const skip = (delta) => {
    const v = vRef.current;
    if (!v) return;
    const max = v.duration || 0;
    v.currentTime = Math.max(0, Math.min(max, v.currentTime + delta));
  };

  const onKeyDown = (e) => {
    if (e.key === ' ' || e.key === 'k') {
      e.preventDefault();
      togglePlay();
    } else if (e.key === 'ArrowRight') {
      e.preventDefault();
      skip(10);
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      skip(-10);
    } else if (e.key === 'm') {
      toggleMute();
    }
  };

  const fmt = (t) => {
    if (isNaN(t) || t < 0) t = 0;
    const m = Math.floor(t / 60);
    const s = Math.floor(t % 60);
    return m + ':' + (s < 10 ? '0' + s : s);
  };

  return (
    <div className="video-wrap" style={missing ? { display: 'none' } : undefined}>
      <video
        ref={vRef}
        className="cc-title-video"
        autoPlay
        muted
        loop
        playsInline
        preload="none"
        width={1280}
        height={720}
        poster="/attachments/udbhav_img/lights-up-poster.webp"
        tabIndex={0}
        onKeyDown={onKeyDown}
      >
        <source data-src="/attachments/udbhav_img/lights-up-720.mp4" type="video/mp4" />
      </video>

      <div
        className={`vc-overlay${overlay ? ' is-visible' : ''}`}
        role="button"
        tabIndex={0}
        aria-label="Play video"
        onClick={startByTap}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') startByTap(e);
        }}
      >
        <span className="vc-play-big" aria-hidden="true" />
      </div>

      <div className="vctrl">
        <button className="vc-btn" type="button" title="Rewind 10s" aria-label="Rewind 10 seconds" onClick={() => skip(-10)}>
          {'↺'}&nbsp;10s
        </button>
        <button
          className={`vc-btn vc-play${playing ? '' : ' is-paused'}`}
          type="button"
          title={playing ? 'Pause' : 'Play'}
          aria-label="Play or pause"
          onClick={togglePlay}
        >
          {playing ? '❚❚' : '▶'}
        </button>
        <button className="vc-btn" type="button" title="Forward 10s" aria-label="Forward 10 seconds" onClick={() => skip(10)}>
          10s&nbsp;{'↻'}
        </button>
        <input
          className="vc-seek"
          type="range"
          min="0"
          max={duration || 100}
          step="0.1"
          value={time}
          aria-label="Seek through video"
          onChange={(e) => {
            const v = vRef.current;
            const val = parseFloat(e.target.value);
            if (v) v.currentTime = val;
            setTime(val);
          }}
        />
        <span className="vc-time">{fmt(time)} / {fmt(duration)}</span>
        <button
          className="vc-btn"
          type="button"
          title={muted ? 'Play audio (unmute)' : 'Mute'}
          aria-label="Toggle sound"
          onClick={toggleMute}
        >
          {muted ? '\u{1F507}' : '\u{1F50A}'}
        </button>
        <a
          className="vc-btn vc-dl"
          href="/attachments/udbhav_img/lights-up-720.mp4"
          download="lights-up.mp4"
          title="Download video"
          aria-label="Download video"
        >
          {'⬇'}
        </a>
      </div>
    </div>
  );
}

/* Auto-scrolling event carousel: drag, swipe, arrow keys and buttons. */
// Facts list, shared by the text pages.
function InfoBody({ info }) {
  if (!info.facts) return null;
  return (
    <ul className="bk-list">
      {info.facts.map((f) => (
        <li key={f}>{f}</li>
      ))}
    </ul>
  );
}

// Zoomable image: buttons, pinch, scroll wheel, drag to pan, and double-tap / double-click to zoom.
function GuidelineZoom({ src, alt }) {
  const boxRef = useRef(null);
  const imgRef = useRef(null);
  const V = useRef({ s: 1, x: 0, y: 0 }); // scale, and pan offset in px from the centre
  const [, redraw] = useReducer((n) => n + 1, 0);
  const pts = useRef(new Map());
  const last = useRef(null); // pinch state
  const tap = useRef({ t: 0, x: 0, y: 0 });
  const [full, setFull] = useState(false);

  // keep the image inside its box: no panning past the edges, no zoom below 1x
  const fit = (v) => {
    const el = boxRef.current;
    const img = imgRef.current;
    if (!el || !img) return v;
    const W = el.clientWidth;
    const H = el.clientHeight;
    const Hi = img.offsetHeight;
    const sc = Math.min(4, Math.max(1, v.s));
    const mx = Math.max(0, (W * sc - W) / 2);
    const my = Math.max(0, (Hi * sc - H) / 2);
    return { s: sc, x: Math.min(mx, Math.max(-mx, v.x)), y: Math.min(my, Math.max(-my, v.y)) };
  };
  const set = (v) => {
    V.current = fit(v);
    redraw();
  };
  const center = () => {
    const r = boxRef.current.getBoundingClientRect();
    return { x: r.left + r.width / 2, y: r.top + r.height / 2 };
  };
  // zoom to scale ns, keeping the point (fx, fy) under the same spot (offsets from the centre)
  const zoomAt = (ns, fx, fy) => {
    const v = V.current;
    const sc = Math.min(4, Math.max(1, ns));
    const k = sc / v.s;
    set({ s: sc, x: fx - k * (fx - v.x), y: fy - k * (fy - v.y) });
  };

  // scroll wheel zooms (native listener so the page does not scroll)
  useEffect(() => {
    const el = boxRef.current;
    if (!el) return undefined;
    const onWheel = (e) => {
      e.preventDefault();
      const r = el.getBoundingClientRect();
      zoomAt(V.current.s * (e.deltaY < 0 ? 1.15 : 1 / 1.15), e.clientX - (r.left + r.width / 2), e.clientY - (r.top + r.height / 2));
    };
    el.addEventListener('wheel', onWheel, { passive: false });
    return () => el.removeEventListener('wheel', onWheel);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [full]);

  const onDown = (e) => {
    e.currentTarget.setPointerCapture?.(e.pointerId);
    pts.current.set(e.pointerId, { x: e.clientX, y: e.clientY, sx: e.clientX, sy: e.clientY });
    if (pts.current.size === 2) {
      const [a, b] = [...pts.current.values()];
      last.current = { d: Math.hypot(a.x - b.x, a.y - b.y), mx: (a.x + b.x) / 2, my: (a.y + b.y) / 2 };
    }
  };
  const onMove = (e) => {
    const p = pts.current.get(e.pointerId);
    if (!p) return;
    const dx = e.clientX - p.x;
    const dy = e.clientY - p.y;
    p.x = e.clientX;
    p.y = e.clientY;
    if (pts.current.size >= 2) {
      // pinch: zoom about the midpoint between the two fingers, and follow the midpoint
      const [a, b] = [...pts.current.values()];
      const d = Math.hypot(a.x - b.x, a.y - b.y);
      const mx = (a.x + b.x) / 2;
      const my = (a.y + b.y) / 2;
      const L = last.current;
      if (L && L.d > 0) {
        const c = center();
        zoomAt(V.current.s * (d / L.d), mx - c.x, my - c.y);
        const v = V.current;
        set({ ...v, x: v.x + (mx - L.mx), y: v.y + (my - L.my) });
      }
      last.current = { d, mx, my };
    } else if (V.current.s > 1) {
      // drag to pan once zoomed in
      const v = V.current;
      set({ ...v, x: v.x + dx, y: v.y + dy });
    }
  };
  const onUp = (e) => {
    const p = pts.current.get(e.pointerId);
    const solo = pts.current.size === 1;
    pts.current.delete(e.pointerId);
    if (pts.current.size < 2) last.current = null;
    // a short tap, twice in quick succession, toggles zoom
    if (e.type === 'pointerup' && p && solo && Math.hypot(e.clientX - p.sx, e.clientY - p.sy) < 10) {
      const now = Date.now();
      const prev = tap.current;
      if (now - prev.t < 320 && Math.hypot(e.clientX - prev.x, e.clientY - prev.y) < 40) {
        tap.current = { t: 0, x: 0, y: 0 };
        if (V.current.s > 1) {
          zoomAt(1, 0, 0);
        } else {
          const c = center();
          zoomAt(2.5, e.clientX - c.x, e.clientY - c.y);
        }
      } else {
        tap.current = { t: now, x: e.clientX, y: e.clientY };
      }
    }
  };

  const v = V.current;
  const viewer = (
    <div className="bk-zoom">
      <div className="bk-zoom-bar">
        <button type="button" onClick={() => zoomAt(V.current.s - 0.5, 0, 0)} disabled={v.s <= 1} aria-label="Zoom out">&minus;</button>
        <span>{Math.round(v.s * 100)}%</span>
        <button type="button" onClick={() => zoomAt(V.current.s + 0.5, 0, 0)} disabled={v.s >= 4} aria-label="Zoom in">+</button>
        <button type="button" className="bk-zoom-reset" onClick={() => set({ s: 1, x: 0, y: 0 })} disabled={v.s === 1}>
          Reset
        </button>
        <button type="button" className="bk-zoom-reset bk-zoom-full-btn" onClick={() => setFull((f) => !f)}>
          {full ? 'Close full screen' : 'Full screen'}
        </button>
        {!full && <span className="bk-zoom-note">Pinch or scroll to zoom</span>}
      </div>
      <div
        ref={boxRef}
        className="bk-zoom-view"
        data-zoomed={v.s > 1 ? 'true' : 'false'}
        onPointerDown={onDown}
        onPointerMove={onMove}
        onPointerUp={onUp}
        onPointerCancel={onUp}
      >
        <img
          ref={imgRef}
          src={src}
          alt={alt}
          draggable={false}
          style={{ transform: `translate(${v.x}px, ${v.y}px) scale(${v.s})` }}
        />
      </div>
    </div>
  );
  if (!full) return viewer;
  // full screen: draw above the book, and keep touches from turning its pages
  const stop = (e) => e.stopPropagation();
  return (
    <>
      <div className="bk-zoom-placeholder" />
      {createPortal(
        <div className="bk-zoom-fullscreen" onTouchStart={stop} onTouchEnd={stop} onPointerDown={stop} onPointerUp={stop}>
          {viewer}
        </div>,
        document.body
      )}
    </>
  );
}

function EventSlider() {
  const stageRef = useRef(null);
  const sliderRef = useRef(null);
  const trackRef = useRef(null);
  const s = useRef({
    x: 0,
    loopWidth: 0,
    paused: false,
    dragging: false,
    startX: 0,
    startOffset: 0,
    didDrag: false,
    nudge: 0,
    last: 0,
    bookOpen: false,
  });
  const [visible, setVisible] = useState(false);
  const [dragging, setDraggingUI] = useState(false);

  useEffect(() => {
    const state = s.current;
    const track = trackRef.current;
    const stage = stageRef.current;
    if (!track || !stage) return;

    const SPEED = 60; // px per second
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let raf = 0;

    const measure = () => {
      state.loopWidth = track.scrollWidth / 2;
    };
    const wrap = () => {
      if (!state.loopWidth) return;
      while (state.x <= -state.loopWidth) state.x += state.loopWidth;
      while (state.x > 0) state.x -= state.loopWidth;
    };
    const apply = () => {
      track.style.transform = `translate3d(${state.x}px,0,0)`;
    };
    const frame = (now) => {
      const dt = Math.min((now - state.last) / 1000, 0.05);
      state.last = now;
      if (!state.paused && !state.bookOpen && !state.dragging && !reduceMotion) state.x -= SPEED * dt;
      if (state.nudge !== 0) {
        const step = state.nudge * 0.14;
        state.x += step;
        state.nudge -= step;
        if (Math.abs(state.nudge) < 0.5) state.nudge = 0;
      }
      wrap();
      apply();
      raf = requestAnimationFrame(frame);
    };

    const imgs = track.querySelectorAll('.card__img');
    imgs.forEach((img) => img.addEventListener('load', measure));
    window.addEventListener('resize', measure);
    window.addEventListener('load', measure);

    measure();
    apply();
    state.last = performance.now();
    raf = requestAnimationFrame(frame);

    const io = new IntersectionObserver(
      (entries) =>
        entries.forEach((en) => {
          if (en.isIntersecting) {
            setVisible(true);
            io.disconnect();
          }
        }),
      { threshold: 0.2 }
    );
    io.observe(stage);

    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
      imgs.forEach((img) => img.removeEventListener('load', measure));
      window.removeEventListener('resize', measure);
      window.removeEventListener('load', measure);
    };
  }, []);

  // Move one card left (dir -1) or right (dir 1).
  const stepBy = (dir) => {
    const card = trackRef.current?.querySelector('.card');
    if (!card) return;
    const w = card.offsetWidth + parseFloat(getComputedStyle(card).marginRight);
    s.current.nudge += dir * w;
  };

  const onPointerDown = (e) => {
    if (e.button !== 0 && e.pointerType === 'mouse') return;
    const st = s.current;
    st.dragging = true;
    st.didDrag = false;
    st.nudge = 0;
    st.startX = e.clientX;
    st.startOffset = st.x;
    setDraggingUI(true);
  };
  const onPointerMove = (e) => {
    const st = s.current;
    if (!st.dragging) return;
    const dx = e.clientX - st.startX;
    if (Math.abs(dx) > 6 && !st.didDrag) {
      st.didDrag = true;
      try {
        e.currentTarget.setPointerCapture(e.pointerId);
      } catch (_) {}
    }
    st.x = st.startOffset + dx;
  };
  const endDrag = (e) => {
    const st = s.current;
    if (!st.dragging) return;
    st.dragging = false;
    setDraggingUI(false);
    st.paused = false;
    try {
      e.currentTarget.releasePointerCapture(e.pointerId);
    } catch (_) {}
  };

  const renderCard = (ev, i, clone) => (
    <button
      key={`${clone ? 'clone' : 'main'}-${i}`}
      type="button"
      className="card"
      style={{ '--c1': ev.c1, '--c2': ev.c2, '--i': i }}
      aria-label={clone ? undefined : `${ev.name} — open details`}
      aria-hidden={clone ? 'true' : undefined}
      tabIndex={clone ? -1 : 0}
      draggable={false}
      onClick={() => {
        if (s.current.didDrag) return;
        openBook(i);
      }}
    >
      <div className="card__art">
        {ev.img && (
          <img
            className="card__img"
            src={ev.img}
            alt=""
            width={400}
            height={500}
            draggable={false}
            loading="lazy"
            decoding="async"
            onError={hideOnError}
          />
        )}
        <span className="card__no">{String(i + 1).padStart(2, '0')}</span>
        <div className="card__top">
          <span>UDBHAV</span>
          <span>2027</span>
        </div>
        <div className="card__body">
          <div className="card__name">{ev.name}</div>
          <div className="card__tag">{ev.tag}</div>
        </div>
      </div>
      <div className="card__foot">
        <small>{ev.name}</small>
        <span className="card__btn">
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="M7 4l10 8-10 8z" />
          </svg>
        </span>
      </div>
    </button>
  );

  /* ---- Book pop-up: the cover swings open, Prev / Next turn the pages ---- */
  const PAGES = 3;
  const [book, setBook] = useState(null); // index of the event shown in the book
  const [bookVisible, setBookVisible] = useState(false);
  const [bookOpen, setBookOpen] = useState(false);
  const [turned, setTurned] = useState(0); // pages turned over (0 = page 1 showing)
  const closeBtnRef = useRef(null);
  const lastFocus = useRef(null);
  const hideTimer = useRef(0);

  const openBook = (i) => {
    if (s.current.bookOpen) return;
    s.current.bookOpen = true;
    lastFocus.current = document.activeElement;
    clearTimeout(hideTimer.current);
    setBook(i);
    if (!bookVisible) setTurned(0);
    setBookVisible(true);
    document.documentElement.classList.add('bk-lock');
    // two frames so the closed book paints first, then the cover swings open
    requestAnimationFrame(() => requestAnimationFrame(() => setBookOpen(true)));
  };
  const closeBook = () => {
    if (!s.current.bookOpen) return;
    s.current.bookOpen = false;
    setBookOpen(false);
    document.documentElement.classList.remove('bk-lock');
    hideTimer.current = setTimeout(() => {
      setBookVisible(false);
      setTurned(0); // reset while hidden so nothing visibly flips back
    }, 1000);
    lastFocus.current?.focus?.({ preventScroll: true });
  };
  const nextPage = () => setTurned((t) => Math.min(PAGES - 1, t + 1));
  const prevPage = () => setTurned((t) => Math.max(0, t - 1));
  // swipe right-to-left turns forward, left-to-right turns back.
  // Touch events drive it on phones; the mouse uses pointer events. Swipes that start on a zoomed image pan instead.
  const swipeStart = useRef(null);
  const swipeBegin = (x, y, target) => {
    const zoomed = target.closest?.('.bk-zoom-view[data-zoomed="true"]');
    swipeStart.current = zoomed ? null : { x, y };
  };
  const swipeEnd = (x, y) => {
    const st = swipeStart.current;
    swipeStart.current = null;
    if (!st) return;
    const dx = x - st.x;
    const dy = y - st.y;
    if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.5) {
      if (dx < 0) nextPage();
      else prevPage();
    }
  };

  useEffect(() => {
    if (!bookOpen) return;
    closeBtnRef.current?.focus({ preventScroll: true });
    const onKey = (e) => {
      if (e.key === 'Escape') closeBook();
      else if (e.key === 'ArrowRight') nextPage();
      else if (e.key === 'ArrowLeft') prevPage();
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [bookOpen]);

  useEffect(
    () => () => {
      clearTimeout(hideTimer.current);
      document.documentElement.classList.remove('bk-lock');
    },
    []
  );

  const ev = book === null ? null : EVENTS[book];
  const info = ev?.info || {};
  const subs = info.subs || info.list || [];
  // markup order is bottom page first; reading order is page 1, 2, 3
  const leafClass = (page) => `bk-leaf${page < turned ? ' is-turned' : ''}`;

  return (
    <>
    <section
      ref={stageRef}
      className={`stage${visible ? ' is-visible' : ''}`}
      id="stage"
      aria-labelledby="stage-title"
    >
      <header className="stage__head">
        <p className="stage__eyebrow">Udbhav 2027</p>
        <h2 className="stage__title" id="stage-title">
          Take the <span>Stage</span>
        </h2>
      </header>

      <div
        ref={sliderRef}
        className={`slider${dragging ? ' is-dragging' : ''}`}
        id="slider"
        aria-roledescription="carousel"
        aria-label="Fest events"
        tabIndex={0}
        onMouseEnter={() => (s.current.paused = true)}
        onMouseLeave={() => {
          if (!s.current.dragging) s.current.paused = false;
        }}
        onFocus={() => (s.current.paused = true)}
        onBlur={() => {
          if (!s.current.dragging) s.current.paused = false;
        }}
        onKeyDown={(e) => {
          if (e.key === 'ArrowRight') {
            stepBy(-1);
            e.preventDefault();
          }
          if (e.key === 'ArrowLeft') {
            stepBy(1);
            e.preventDefault();
          }
        }}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={endDrag}
        onPointerCancel={endDrag}
        onPointerLeave={(e) => {
          if (e.pointerType === 'mouse') endDrag(e);
        }}
        onClickCapture={(e) => {
          if (s.current.didDrag) e.preventDefault();
        }}
      >
        <div className="track" ref={trackRef}>
          {EVENTS.map((ev, i) => renderCard(ev, i, false))}
          {EVENTS.map((ev, i) => renderCard(ev, i, true))}
        </div>
      </div>

      <nav className="controls" aria-label="Slider controls">
        <button type="button" id="prev" aria-label="Previous event" onClick={() => stepBy(1)}>
          <svg viewBox="0 0 24 24">
            <path d="M15.4 4.6 8 12l7.4 7.4 1.4-1.4L10.8 12l6-6z" />
          </svg>
        </button>
        <button type="button" id="next" aria-label="Next event" onClick={() => stepBy(-1)}>
          <svg viewBox="0 0 24 24">
            <path d="M8.6 4.6 16 12l-7.4 7.4-1.4-1.4 6-6-6-6z" />
          </svg>
        </button>
      </nav>
      <p className="hint">Hover or drag to pause</p>
    </section>

    <div
      className={`bk-overlay${bookVisible ? ' is-visible' : ''}${bookOpen ? ' is-open' : ''}`}
      aria-hidden={bookOpen ? 'false' : 'true'}
    >
      <button className="bk-backdrop" type="button" tabIndex={-1} aria-label="Close" onClick={closeBook} />
      <div className="bk-stage" role="dialog" aria-modal="true" aria-labelledby="bkTitle">
        <button ref={closeBtnRef} className="bk-close" type="button" aria-label="Close event" onClick={closeBook}>
          &times;
        </button>
        {ev && (
          <div
            className="bk-book"
            style={{ '--c1': ev.c1, '--c2': ev.c2, touchAction: 'pan-y' }}
            onTouchStart={(e) => {
              if (e.touches.length !== 1) {
                swipeStart.current = null;
                return;
              }
              swipeBegin(e.touches[0].clientX, e.touches[0].clientY, e.target);
            }}
            onTouchEnd={(e) => {
              const t = e.changedTouches[0];
              if (t) swipeEnd(t.clientX, t.clientY);
            }}
            onTouchCancel={() => (swipeStart.current = null)}
            onPointerDown={(e) => {
              if (e.pointerType === 'mouse') swipeBegin(e.clientX, e.clientY, e.target);
            }}
            onPointerUp={(e) => {
              if (e.pointerType === 'mouse') swipeEnd(e.clientX, e.clientY);
            }}
            onPointerCancel={() => (swipeStart.current = null)}
          >
            {/* page 3 (bottom of the stack) */}
            <div className={leafClass(2)} style={{ '--z': '2px' }}>
              <div className="bk-face bk-front">
                <div className="bk-content">
                  <div className="bk-kicker">Register</div>
                  <p className="bk-desc3">Secure your slot before registration closes on 5 February 2027.</p>
                  <div className="bk-actions">
                    {info.pdf && (
                      <a className="bk-btn" href={info.pdf} target="_blank" rel="noopener">
                        {info.pdfLabel || 'View PDF'}
                      </a>
                    )}
                    <a className="bk-btn bk-btn-primary" href={REGISTER_URL} target="_blank" rel="noopener">
                      Register Here
                    </a>
                  </div>
                </div>
              </div>
              <div className="bk-face bk-back" />
            </div>
            {/* page 2 */}
            <div className={leafClass(1)} style={{ '--z': '4px' }}>
              <div className="bk-face bk-front">
                <div className="bk-content">
                  <div className="bk-kicker">Guidelines</div>
                  <div className="bk-doc">
                    <div className="bk-doc-icon" aria-hidden="true">PDF</div>
                    <div className="bk-doc-caption">
                      <strong>{ev.name} Guidelines</strong>
                      <span>{info.pdf ? 'Document · PDF' : 'Will be shared soon'}</span>
                    </div>
                  </div>
                  {info.pdf ? (
                    <a className="bk-btn bk-btn-primary" href={info.pdf} download>
                      Download guidelines
                    </a>
                  ) : (
                    <span className="bk-btn" aria-disabled="true">Coming soon</span>
                  )}
                  {info.desc && <p className="bk-desc">{info.desc}</p>}
                  <InfoBody info={info} />
                </div>
              </div>
              <div className="bk-face bk-back" />
            </div>
            {/* page 1 (top of the stack, read first) */}
            <div className={leafClass(0)} style={{ '--z': '6px' }}>
              <div className="bk-face bk-front">
                <div className="bk-content">
                  <div className="bk-kicker">{info.dept || ev.tag}</div>
                  <h3 className="bk-title" id="bkTitle">{ev.name}</h3>
                  {subs.length > 0 ? (
                    <>
                      <div className="bk-kicker bk-kicker--sub">{info.subsKicker || 'Sub events'}</div>
                      <ul className="bk-list">
                        {subs.map((t) => (
                          <li key={t}>{t}</li>
                        ))}
                      </ul>
                    </>
                  ) : (
                    <p className="bk-desc">{info.desc || 'Details will be announced soon.'}</p>
                  )}
                  <p className="bk-hint">Turn the page for guidelines &rarr;</p>
                </div>
              </div>
              <div className="bk-face bk-back" />
            </div>
            {/* front cover */}
            <div className="bk-cover" style={{ '--z': '8px' }}>
              <div className="bk-cover-top">
                <span>UDBHAV</span>
                <span>2027</span>
              </div>
              <div className="bk-cover-no">{String(book + 1).padStart(2, '0')}</div>
              <div className="bk-cover-body">
                <div className="bk-cover-tag">{ev.tag}</div>
                <div className="bk-cover-name">{ev.name}</div>
              </div>
            </div>
          </div>
        )}
        <div className="bk-nav">
          <button className="bk-nav-btn bk-prev" type="button" onClick={prevPage} disabled={turned === 0}>
            &larr; Prev
          </button>
          <span className="bk-pager" aria-live="polite">
            {turned + 1} / {PAGES}
          </span>
          <button className="bk-nav-btn bk-next" type="button" onClick={nextPage} disabled={turned === PAGES - 1}>
            Next &rarr;
          </button>
        </div>
      </div>
    </div>
    </>
  );
}

/* Ticket face. Rendered once for the ticket and once per cut piece (pieces are decorative copies). */
function TicketFace({ inert = false }) {
  return (
    <div className="tk-face" aria-hidden={inert ? 'true' : undefined}>
      <div className="tk-main">
        <p className="tk-admit">ADMIT ONE · ALL ACCESS</p>
        <h2 className="tk-title">
          UDBHAV <span>2027</span>
        </h2>
        <p className="tk-tagline">National Level Student Fest · Scene 01 · Emergence</p>

        <div className="tk-info">
          <div>
            <span className="tk-label">Date</span>
            <span className="tk-value">7 &amp; 8 January 2027</span>
          </div>
          <div>
            <span className="tk-label">Venue</span>
            <span className="tk-value">KBN College, Vijayawada</span>
          </div>
          <div>
            <span className="tk-label">Venue</span>
            <span className="tk-value">KBN College, Vijayawada</span>
          </div>
        </div>

        <div className="tk-actions">
          <a className="tk-pill tk-pill-primary" target="_blank" rel="noopener" tabIndex={inert ? -1 : undefined}>
            <svg className="tk-ico" viewBox="0 0 24 24" aria-hidden="true">
              <path d="M22 10V6a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2v4a2 2 0 0 1 0 4v4a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-4a2 2 0 0 1 0-4zm-2-1.46a4 4 0 0 0 0 2.92V16H4v-1.54a4 4 0 0 0 0-2.92V8h16z" />
            </svg>
            CONTACT NO <img src="/attachments/udbhav_img/white-arrow-sm.webp" alt="" width={25} height={25} loading="lazy" />
          </a>
          <a className="tk-pill" tabIndex={inert ? -1 : undefined} href="tel:+918328292287">
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="M6.6 10.8a15.1 15.1 0 0 0 6.6 6.6l2.2-2.2a1 1 0 0 1 1-.25 11.4 11.4 0 0 0 3.6.57 1 1 0 0 1 1 1V20a1 1 0 0 1-1 1A17 17 0 0 1 3 4a1 1 0 0 1 1-1h3.5a1 1 0 0 1 1 1c0 1.25.2 2.45.57 3.57a1 1 0 0 1-.25 1z" />
            </svg>
            8328292287
          </a>
          <a className="tk-pill" tabIndex={inert ? -1 : undefined} href="tel:+919866696277">
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="M6.6 10.8a15.1 15.1 0 0 0 6.6 6.6l2.2-2.2a1 1 0 0 1 1-.25 11.4 11.4 0 0 0 3.6.57 1 1 0 0 1 1 1V20a1 1 0 0 1-1 1A17 17 0 0 1 3 4a1 1 0 0 1 1-1h3.5a1 1 0 0 1 1 1c0 1.25.2 2.45.57 3.57a1 1 0 0 1-.25 1z" />
            </svg>
            9866696277
          </a>
        </div>
      </div>

      <div className="tk-divider" />
      <span className="tk-notch tk-top" />
      <span className="tk-notch tk-bottom" />

      <div className="tk-stub">
        <div className="tk-qr">
          <img src="/attachments/udbhav_img/qr.jpeg" alt="Scan to register QR code" width={200} height={200} loading="lazy" />
        </div>
        <small>SCAN TO REGISTER</small>
      </div>
    </div>
  );
}

/* Admit ticket you cut by swiping across it. Every swipe adds a cut where it crossed;
   after 5 cuts the ticket resets. Keyboard: Enter / Space adds a cut. */
const TK_MAX_CUTS = 5;
const TK_MIN_SWIPE = 40; // px a pointer must travel to count as a swipe
const TK_RESET_DELAY = 1200;
const TK_SQUARE = [[0, 0], [1, 0], [1, 1], [0, 1]]; // ticket face in normalised (0-1) coordinates

// A cut is an infinite line through (mx, my) with direction (dx, dy), in normalised coordinates.
// Keep the part of polygon `pts` on the `sign` side of that line (Sutherland-Hodgman clipping).
function tkClip(pts, cut, sign) {
  const f = (q) => sign * (cut.dx * (q[1] - cut.my) - cut.dy * (q[0] - cut.mx));
  const out = [];
  for (let i = 0; i < pts.length; i++) {
    const a = pts[i];
    const b = pts[(i + 1) % pts.length];
    const fa = f(a);
    const fb = f(b);
    if (fa >= 0) out.push(a);
    if (fa >= 0 !== fb >= 0) {
      const t = fa / (fa - fb);
      out.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]);
    }
  }
  return out;
}

// Every region the cuts leave behind, with its polygon and centroid.
function tkPieces(cuts) {
  const pieces = [];
  for (let mask = 0; mask < 1 << cuts.length; mask++) {
    let poly = TK_SQUARE;
    cuts.forEach((c, i) => {
      if (poly.length) poly = tkClip(poly, c, mask & (1 << i) ? 1 : -1);
    });
    if (poly.length < 3) continue;
    let area = 0;
    let cx = 0;
    let cy = 0;
    poly.forEach((p, i) => {
      const q = poly[(i + 1) % poly.length];
      const cr = p[0] * q[1] - q[0] * p[1];
      area += cr;
      cx += (p[0] + q[0]) * cr;
      cy += (p[1] + q[1]) * cr;
    });
    area /= 2;
    if (Math.abs(area) < 1e-6) continue;
    pieces.push({ poly, cx: cx / (6 * area), cy: cy / (6 * area) });
  }
  return pieces;
}

function Ticket() {
  const ticketRef = useRef(null);
  const [cuts, setCuts] = useState([]); // list of cut lines (normalised coordinates)
  const busy = useRef(false); // true while the automatic reset is pending
  const track = useRef({ on: false, x: 0, y: 0 });
  const resetTimer = useRef(0);

  useEffect(() => () => clearTimeout(resetTimer.current), []);

  const addCut = (cut) => {
    if (busy.current) return;
    setCuts((prev) => {
      const next = [...prev, cut];
      if (next.length >= TK_MAX_CUTS) {
        busy.current = true;
        resetTimer.current = setTimeout(() => {
          setCuts([]);
          busy.current = false;
        }, TK_RESET_DELAY);
      }
      return next;
    });
  };

  const pieces = tkPieces(cuts);

  return (
    <section className="tk-section" aria-label="UDBHAV 2027 admit ticket">
      <div
        ref={ticketRef}
        className={`tk-ticket${cuts.length ? ' is-split' : ''}`}
        id="tkTicket"
        role="button"
        tabIndex={0}
        aria-label="Swipe across the ticket in any direction to cut it"
        onPointerDown={(e) => {
          const on = !e.target.closest('a, button') && !busy.current;
          track.current = { on, x: e.clientX, y: e.clientY };
          if (on) e.currentTarget.setPointerCapture?.(e.pointerId);
        }}
        onPointerUp={(e) => {
          const t = track.current;
          if (!t.on) return;
          t.on = false;
          if (Math.hypot(e.clientX - t.x, e.clientY - t.y) < TK_MIN_SWIPE) return;
          const r = ticketRef.current.getBoundingClientRect();
          const sx = (t.x - r.left) / r.width;
          const sy = (t.y - r.top) / r.height;
          const ex = (e.clientX - r.left) / r.width;
          const ey = (e.clientY - r.top) / r.height;
          addCut({ mx: (sx + ex) / 2, my: (sy + ey) / 2, dx: ex - sx, dy: ey - sy });
        }}
        onPointerCancel={() => {
          track.current.on = false;
        }}
        onKeyDown={(e) => {
          if (e.target.closest('a, button')) return;
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            // keyboard cuts are vertical, spaced evenly
            addCut({ mx: (cuts.length + 1) / (TK_MAX_CUTS + 1), my: 0.5, dx: 0, dy: 1 });
          }
        }}
      >
        <TicketFace />
        {cuts.length > 0 &&
          pieces.map((p, i) => (
            <div
              key={`${cuts.length}-${i}`}
              className="tk-piece"
              aria-hidden="true"
              style={{
                clipPath: `polygon(${p.poly
                  .map(([x, y]) => `${(x * 100).toFixed(2)}% ${(y * 100).toFixed(2)}%`)
                  .join(', ')})`,
                '--tx': `${(p.cx - 0.5) * 36}px`,
                '--ty': `${(p.cy - 0.5) * 24}px`,
                '--r': `${(p.cx - 0.5) * 6}deg`,
              }}
            >
              <TicketFace inert />
            </div>
          ))}
      </div>
      <p className="tk-hint">Swipe any direction to cut it · 5 cuts and it resets</p>
    </section>
  );
}

export default function Home() {
  const heroVideo = useRef(null);
  const [heroReady, setHeroReady] = useState(false);
  const [videoMissing, setVideoMissing] = useState(false);
  const markVideoMissing = useCallback(() => setVideoMissing(true), []);

  // Hero background video: fetched only after the page has finished loading (so it never delays
  // the first paint), smaller file on phones, skipped for data-saver / reduced-motion users.
  useEffect(() => {
    const v = heroVideo.current;
    if (!v) return;
    const conn = navigator.connection || {};
    if (conn.saveData || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    v.muted = true;
    const play = () => {
      const p = v.play();
      if (p && p.catch) p.catch(() => {});
    };
    const onPlaying = () => setHeroReady(true);
    const begin = () => {
      const small = window.matchMedia('(max-width: 768px)').matches;
      v.src = `/attachments/udbhav_img/hero-${small ? 480 : 720}.mp4`;
      v.load();
      play();
    };
    v.addEventListener('playing', onPlaying);
    v.addEventListener('loadeddata', play);
    const gestures = ['touchstart', 'click', 'scroll'];
    gestures.forEach((ev) => document.addEventListener(ev, play, { once: true, passive: true }));
    let idle;
    const schedule = () => {
      idle = 'requestIdleCallback' in window ? requestIdleCallback(begin, { timeout: 2000 }) : setTimeout(begin, 500);
    };
    if (document.readyState === 'complete') schedule();
    else window.addEventListener('load', schedule, { once: true });
    return () => {
      window.removeEventListener('load', schedule);
      if (idle) ('cancelIdleCallback' in window ? cancelIdleCallback(idle) : clearTimeout(idle));
      v.removeEventListener('playing', onPlaying);
      v.removeEventListener('loadeddata', play);
      gestures.forEach((ev) => document.removeEventListener(ev, play));
    };
  }, []);

  return (
    <>
      <title>UDBHAV — NATIONAL LEVEL Student Fest</title>
      <style dangerouslySetInnerHTML={{ __html: css }} />

      <div className="nav">
        <div className="l">
          <span className="dot" />
          <span className="sep">·</span>
          <span>#KBNCOLLEGE</span>
          <span className="sep">·</span>
        </div>
        <div className="r"></div> <a href={REGISTER_URL}>Register</a>
      </div>

      <main>
      <section className="hero" id="hero">
        <img className="hero-logo hero-logo--left" src="/attachments/udbhav_img/kbn.webp" width={192} height={202} alt="KBN College logo" onError={hideOnError} />
        <img className="hero-logo hero-logo--right" src="/attachments/udbhav_img/skpvv.webp" width={192} height={203} alt="SKPVV logo" onError={hideOnError} />

        {/* Phones: a soft full-size poster embedded in the HTML, so it paints with the page (no extra download).
            It is 854x480 so the video that fades in later is not counted as a new, larger LCP element.
            Larger screens: the sharper 1280px poster. The video fades in over it once loaded. */}
        <picture>
          <source media="(min-width: 769px)" srcSet="/attachments/udbhav_img/hero-poster-1280.webp" />
          <img
            className="hero-video hero-poster"
            src={HERO_POSTER_INLINE}
            width={1280}
            height={720}
            alt=""
            aria-hidden="true"
          />
        </picture>
        <video
          ref={heroVideo}
          className={`hero-video${heroReady ? ' is-ready' : ''}`}
          muted
          loop
          playsInline
          preload="none"
          aria-hidden="true"
        />
        <div className="hero-video-shade" aria-hidden="true" />

        <div className="hero-inner">
          <img
            className="hero-title"
            src="/attachments/udbhav_img/udbhav-logo-1100.webp"
            srcSet="/attachments/udbhav_img/udbhav-logo-640.webp 640w, /attachments/udbhav_img/udbhav-logo-1100.webp 1100w, /attachments/udbhav_img/udbhav-logo-1600.webp 1600w, /attachments/udbhav_img/udbhav-logo-2200.webp 2200w"
            sizes="(max-width: 560px) 58vw, min(68vw, 1100px)"
            width={2200}
            height={1142}
            alt="UDBHAV 2027"
          />
          <div className="btns">
            <Link className="btn btn-primary" href="/events">EVENTS</Link>
            <span className="btn btn-outline">7 &amp; 8 January 2027</span>
          </div>
        </div>
      </section>

      {/* BRAND PARTNERS MARQUEE (right -> left, seamless loop) */}
      <section className="bd-strip" aria-label="Brand partners">
        <div className="bd-head">
          <span className="bd-pip" />
          <span>
            Brand <em>Partners</em>
          </span>
          <span className="bd-pip" />
        </div>
        <div className="bd-viewport">
          <div className="bd-track">
            <div className="bd-group">
              {BRAND_ROW.map((b, i) => (
                <Brand key={`a-${i}`} src={b.src} label={b.label} url={b.url} />
              ))}
            </div>
            <div className="bd-group" aria-hidden="true">
              {BRAND_ROW.map((b, i) => (
                <Brand key={`b-${i}`} src={b.src} label={b.label} url={b.url} hidden />
              ))}
            </div>
          </div>
        </div>
      </section>

      <div className="infobar">
        <span>7 &amp; 8 January 2027</span>
        <span>Venue · KBN COLLEGE</span>
        <span>Scroll —</span>
      </div>

      {/* TEXT MARQUEE (right -> left, seamless loop) */}
      <div className="marquee" aria-label="Udbhav 2027 announcements">
        <div className="marquee-track">
          {MARQUEE_ROW.map((item, i) => (
            <span key={`m-${i}`}>
              {item}
              <span className="dia" aria-hidden="true">◆</span>
            </span>
          ))}
        </div>
      </div>

      <Reveal className={videoMissing ? 'countdown no-video' : 'countdown'}>
        <div className="cc-left">
          <div className="cc-label">The Premiere</div>
          <CountdownVideo onMissing={markVideoMissing} />
          <p className="cc-sub">Opening day: 7 &amp; 8 January 2027</p>
        </div>
        <Countdown />
      </Reveal>

      <Reveal className="about">
        <div className="about-eyebrow">#kbncollege</div>
        <h2 className="about-title">
          UDBHAV MEANS
          <br />
          <span className="grad">EMERGENCE</span>
        </h2>
        <p className="about-body">
          UDBHAV 2027, hosted by KBN College, is a vibrant celebration of student talent, creativity, innovation, and
          teamwork. Bringing together enthusiastic young minds, the fest provides a dynamic platform to showcase skills,
          explore talents, participate in exciting competitions, and create unforgettable memories.
        </p>
      </Reveal>

      <EventSlider />

      <Ticket />

      </main>

      <footer>
        <span>UDBHAV · 2027</span>
        <span>B12 · Scene 01 · Emergence</span>
        <span>7 &amp; 8 January 2027</span>
      </footer>
    </>
  );
}