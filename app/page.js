'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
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

  /* ---------- marquee ---------- */
  .marquee{
    overflow:hidden;background:#000;white-space:nowrap;padding:14px 0;
    border-bottom:1px solid #16161c;
  }
  .marquee-track{display:inline-block;animation:scrollX 26s linear infinite;}
  .marquee-track span{
    font-family:var(--font-archivo-black),sans-serif;font-stretch:75%;
    font-size:clamp(28px,3.6vw,52px);letter-spacing:-.01em;
    margin:0 26px;vertical-align:middle;
  }
  .dia{font-size:.8em;vertical-align:middle;margin:0 6px;}
  @keyframes scrollX{0%{transform:translateX(0)}100%{transform:translateX(-50%)}}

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

  .mp-strip {
    background: #000;
    border-bottom: 1px solid #16161c;
    padding: 18px 0 20px;
    overflow: hidden;
    position: relative;
  }
  .mp-label {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 12px;
    margin-bottom: 14px;
    font-family: var(--font-space-mono), monospace;
    font-size: 10px;
    letter-spacing: .3em;
    text-transform: uppercase;
    color: #8a8a96;
  }
  .mp-label .mp-pip {
    width: 6px;
    height: 6px;
    border-radius: 50%;
    background: var(--yellow);
    box-shadow: 0 0 8px var(--yellow);
  }
  .mp-label em {
    font-style: normal;
    color: var(--yellow);
  }

  .mp-viewport {
    overflow: hidden;
    width: 100%;
    -webkit-mask-image: linear-gradient(90deg, transparent 0, #000 80px, #000 calc(100% - 80px), transparent 100%);
            mask-image: linear-gradient(90deg, transparent 0, #000 80px, #000 calc(100% - 80px), transparent 100%);
  }

  /* left -> right: the track starts shifted left and slides to 0 */
  .mp-track {
    display: flex;
    width: max-content;
    animation: mpScrollLeftToRight 22s linear infinite;
  }
  .mp-strip:hover .mp-track,
  .mp-strip:focus-within .mp-track {
    animation-play-state: paused;
  }

  .mp-group {
    display: flex;
    align-items: center;
    gap: 22px;
    padding-right: 22px;
  }

  .mp-item {
    flex: 0 0 auto;
    display: flex;
    align-items: center;
    justify-content: center;
    width: 170px;
    height: 84px;
    padding: 12px 18px;
    background: #ffffff;
    border-radius: 12px;
    box-shadow: 0 6px 18px rgba(0,0,0,.4);
    transition: transform .25s ease, box-shadow .25s ease;
  }
  .mp-item:hover {
    transform: translateY(-3px) scale(1.03);
    box-shadow: 0 12px 28px rgba(255,200,61,.25);
  }
  .mp-item img {
    max-width: 100%;
    max-height: 100%;
    width: auto;
    height: auto;
    object-fit: contain;
    display: block;
  }
  .mp-item .mp-fallback {
    display: none;
    font-family: var(--font-archivo-black), sans-serif;
    font-stretch: 75%;
    font-size: 15px;
    text-transform: uppercase;
    color: #111;
    text-align: center;
    line-height: 1.1;
  }
  .mp-item.no-img img { display: none; }
  .mp-item.no-img .mp-fallback { display: block; }

  @keyframes mpScrollLeftToRight {
    from { transform: translateX(-50%); }
    to   { transform: translateX(0); }
  }

  @media (max-width: 560px) {
    .mp-item { width: 130px; height: 66px; padding: 8px 12px; }
    .mp-group { gap: 14px; padding-right: 14px; }
    .mp-viewport {
      -webkit-mask-image: linear-gradient(90deg, transparent 0, #000 30px, #000 calc(100% - 30px), transparent 100%);
              mask-image: linear-gradient(90deg, transparent 0, #000 30px, #000 calc(100% - 30px), transparent 100%);
    }
    .mp-label { font-size: 9px; letter-spacing: .2em; }
  }

  @media (prefers-reduced-motion: reduce) {
    .mp-track { animation: none; }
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
    opacity: 0.55;
    z-index: 0;
    pointer-events: none;
  }
  .card__art::after {
    content: "";
    position: absolute;
    inset: 0;
    background: linear-gradient(to bottom, rgba(0,0,0,.22) 0%, rgba(0,0,0,.78) 100%);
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

  /* tear halves */
  .tk-half {
    position: absolute;
    top: 0;
    bottom: 0;
    left: 0;
    right: 0;
    pointer-events: none;
    opacity: 0;
    transition: transform 1s cubic-bezier(.2,.8,.2,1), opacity .4s ease;
  }
  .tk-half .tk-face {
    height: 100%;
    box-shadow: none;
  }
  .tk-half-left {
    clip-path: inset(0 23.5% 0 0 round 28px 0 0 28px);
    transform-origin: 100% 0;
  }
  .tk-half-right {
    clip-path: inset(0 0 0 76.5% round 0 28px 28px 0);
    transform-origin: 0 0;
  }
  .tk-ticket.is-split > .tk-half { opacity: 1; }
  .tk-ticket.is-split > .tk-half-left {
    transform: translate(-3%, -4px) rotate(-3.5deg);
  }
  .tk-ticket.is-split > .tk-half-right {
    transform: translate(4%, 22px) rotate(6deg);
  }
  .tk-ticket.is-split > .tk-face {
    opacity: 0;
  }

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
    .tk-half, .tk-face { transition-duration: .01s; }
  }
`;

const HERO_POSTER_INLINE =
  'data:image/webp;base64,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';

const REGISTER_URL = 'https://forms.gle/FRtR15uw3GDFC2N57';
const hideOnError = (e) => {
  e.currentTarget.style.display = 'none';
};

const PARTNERS = [
  { src: '/attachments/udbhav_img/partner-prasad.webp', alt: 'Prasad Film Labs', label: 'Prasad Film Labs' },
  { src: '/attachments/udbhav_img/partner-yk.webp', alt: 'YK Network', label: 'YK Network' },
  { src: '/attachments/udbhav_img/partner-etv.webp', alt: 'ETV', label: 'ETV' },
];

const EVENTS = [
  {
    name: 'UDBHAV HACKATHON',
    tag: 'UG Computer Science',
    c1: '#2a2a2e',
    c2: '#7a1418',
    href: '/events#hackathon',
    img: 'https://images.unsplash.com/photo-1518770660439-4636190af475?auto=format&fit=crop&w=400&q=60',
  },
  {
    name: 'UDBHAV PRABANDH',
    tag: 'Commerce Management',
    c1: '#3b1d6e',
    c2: '#1e7a3a',
    href: '/events#prabandh',
    img: 'https://images.unsplash.com/photo-1552664730-d307ca884978?auto=format&fit=crop&w=400&q=60',
  },
  {
    name: 'UDBHAV RASAYAN',
    tag: 'Bio-Technology & Chemistry',
    c1: '#1f6fc2',
    c2: '#b9dcff',
    href: '/events#rasayam',
    img: 'https://images.unsplash.com/photo-1532187863486-abf9dbad1b69?auto=format&fit=crop&w=400&q=60',
  },
  {
    name: 'UDBHAV SYNTRON',
    tag: 'Electronics',
    c1: '#1a0508',
    c2: '#c4202a',
    href: '/events#syntron',
    img: 'https://images.unsplash.com/photo-1517077304055-6e89abbf09b0?auto=format&fit=crop&w=400&q=60',
  },
  {
    name: 'UDBHAV SYNAPSE',
    tag: 'Bio-Tech, Chemistry & Electronics',
    c1: '#4a2a10',
    c2: '#f0a040',
    href: '/events#cine-synapse',
    img: 'https://images.unsplash.com/photo-1581091226825-a6a2a5aee158?auto=format&fit=crop&w=400&q=60',
  },
  {
    name: 'UDBHAV PRAGNA',
    tag: 'Debating & Quiz Club',
    c1: '#2a0a0e',
    c2: '#8c1c22',
    href: '/events#pragna',
    img: 'https://images.unsplash.com/photo-1524178232363-1fb2b075b655?auto=format&fit=crop&w=400&q=60',
  },
  {
    name: 'UDBHAV KALA',
    tag: 'Dramatic Association',
    c1: '#f2c230',
    c2: '#2b7fb8',
    href: '/events#kala',
    img: 'https://images.unsplash.com/photo-1503095396549-807759245b35?auto=format&fit=crop&w=400&q=60',
  },
  {
    name: 'UDBHAV YUKTHI',
    tag: 'PG Computer Science',
    c1: '#f4f1ea',
    c2: '#7b2fb0',
    href: '/events#yukthi',
    img: 'https://images.unsplash.com/photo-1504384308090-c894fdcc538d?auto=format&fit=crop&w=400&q=60',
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

/* Media-partner tile; swaps to a text label if the image is missing. */
function Partner({ src, alt, label }) {
  const [failed, setFailed] = useState(false);
  return (
    <div className={`mp-item${failed ? ' no-img' : ''}`}>
      <img src={src} alt={alt} width={145} height={200} loading="lazy" decoding="async" onError={() => setFailed(true)} />
      <span className="mp-fallback">{label}</span>
    </div>
  );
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
      if (!state.paused && !state.dragging && !reduceMotion) state.x -= SPEED * dt;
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
    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch (_) {}
  };
  const onPointerMove = (e) => {
    const st = s.current;
    if (!st.dragging) return;
    const dx = e.clientX - st.startX;
    if (Math.abs(dx) > 6) st.didDrag = true;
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
    <a
      key={`${clone ? 'clone' : 'main'}-${i}`}
      className="card"
      href={ev.href}
      style={{ '--c1': ev.c1, '--c2': ev.c2, '--i': i }}
      aria-hidden={clone ? 'true' : undefined}
      tabIndex={clone ? -1 : 0}
      draggable={false}
    >
      <div className="card__art">
        {ev.img && (
          <img
            className="card__img"
            src={ev.img}
            alt={ev.name}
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
          <h3 className="card__name">{ev.name}</h3>
          <p className="card__tag">{ev.tag}</p>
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
    </a>
  );

  return (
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
  );
}

/* Admit ticket that tears in half on click or tap. */
function Ticket() {
  const ticketRef = useRef(null);
  const [split, setSplit] = useState(false);

  useEffect(() => {
    const ticket = ticketRef.current;
    if (!ticket) return;
    const face = ticket.querySelector('.tk-face');
    if (!face) return;

    const halves = ['left', 'right'].map((side) => {
      const half = document.createElement('div');
      half.className = `tk-half tk-half-${side}`;
      half.setAttribute('aria-hidden', 'true');
      const copy = face.cloneNode(true);
      copy.querySelectorAll('a').forEach((a) => (a.tabIndex = -1));
      half.appendChild(copy);
      ticket.appendChild(half);
      return half;
    });

    return () => halves.forEach((h) => h.remove());
  }, []);

  const toggle = () => setSplit((v) => !v);

  return (
    <section className="tk-section" aria-label="UDBHAV 2027 admit ticket">
      <div
        ref={ticketRef}
        className={`tk-ticket${split ? ' is-split' : ''}`}
        id="tkTicket"
        role="button"
        tabIndex={0}
        aria-pressed={split}
        aria-label="Tap to tear the ticket"
        onClick={(e) => {
          if (e.target.closest('a, button')) return;
          toggle();
        }}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            toggle();
          }
        }}
      >
        <div className="tk-face">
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
              <a className="tk-pill tk-pill-primary" target="_blank" rel="noopener">
                <svg className="tk-ico" viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M22 10V6a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2v4a2 2 0 0 1 0 4v4a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-4a2 2 0 0 1 0-4zm-2-1.46a4 4 0 0 0 0 2.92V16H4v-1.54a4 4 0 0 0 0-2.92V8h16z" />
                </svg>
                CONTACT NO <img src="/attachments/udbhav_img/white-arrow-sm.webp" alt="" width={25} height={25} loading="lazy" />
              </a>
              <a className="tk-pill" href="tel:+918328292287">
                <svg viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M6.6 10.8a15.1 15.1 0 0 0 6.6 6.6l2.2-2.2a1 1 0 0 1 1-.25 11.4 11.4 0 0 0 3.6.57 1 1 0 0 1 1 1V20a1 1 0 0 1-1 1A17 17 0 0 1 3 4a1 1 0 0 1 1-1h3.5a1 1 0 0 1 1 1c0 1.25.2 2.45.57 3.57a1 1 0 0 1-.25 1z" />
                </svg>
                8328292287
              </a>
              <a className="tk-pill" href="tel:+919866696277">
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
      </div>
      <p className="tk-hint">Tap the ticket to tear it · tap again to restore</p>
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

        {/* Phones: a tiny poster embedded in the HTML, so it paints with the page (no extra download).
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
          <div className="kvb-pair">
            <img className="kvb-logo" src="/attachments/udbhav_img/kc-overseas-sm.webp" width={280} height={104} alt="KC Overseas" onError={hideOnError} />
            <img className="kvb-logo" src="/attachments/udbhav_img/telugu-charity-emblem-sm.webp" width={280} height={102} alt="Telugu charity trust emblem" onError={hideOnError} />
          </div>
          <img
            className="hero-title"
            src="/attachments/udbhav_img/udbhav-logo-1100.webp"
            srcSet="/attachments/udbhav_img/udbhav-logo-640.webp 640w, /attachments/udbhav_img/udbhav-logo-1100.webp 1100w, /attachments/udbhav_img/udbhav-logo-1600.webp 1600w, /attachments/udbhav_img/udbhav-logo-2200.webp 2200w"
            sizes="(max-width: 560px) 58vw, min(68vw, 1100px)"
            width={2200}
            height={1142}
            alt="UDBHAV 2027"
          />
          <p className="kvb-sponsor">
            Karur Vysya Bank <span>Sponsors</span>
          </p>
          <div className="btns">
            <Link className="btn btn-primary" href="/events">EVENTS</Link>
            <span className="btn btn-outline">7 &amp; 8 January 2027</span>
          </div>
        </div>
      </section>

      {/* MEDIA PARTNERS MARQUEE (left -> right, seamless loop) */}
      <section className="mp-strip" aria-label="Media partners">
        <div className="mp-label">
          <span className="mp-pip" />
          <span>
            Media <em>Partners</em>
          </span>
          <span className="mp-pip" />
        </div>
        <div className="mp-viewport">
          <div className="mp-track">
            <div className="mp-group">
              {PARTNERS.map((p) => (
                <Partner key={`a-${p.label}`} src={p.src} alt={p.alt} label={p.label} />
              ))}
            </div>
            <div className="mp-group" aria-hidden="true">
              {PARTNERS.map((p) => (
                <Partner key={`b-${p.label}`} src={p.src} alt="" label={p.label} />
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
