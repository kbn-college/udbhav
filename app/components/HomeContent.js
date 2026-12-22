'use client';

import { useCallback, useEffect, useReducer, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import Link from 'next/link';
import { SpeedInsights } from "@vercel/speed-insights/next"
import LiveCount from './LiveCount';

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

  /* ---------- countdown section ---------- */
  .countdown{
    background:linear-gradient(180deg,#06060a 0%,#0a0915 100%);
    padding:48px 6vw 52px;display:flex;gap:76px;align-items:center;justify-content:center;
    flex-wrap:wrap;
  }
  /* when the countdown video is missing, drop the empty left column and
     stack the label + tiles + caption centered so there's no dead space */
  .countdown.no-video{flex-direction:column;justify-content:center;align-items:center;gap:20px;text-align:center}
  .countdown.no-video .cc-left{flex:0 1 auto;text-align:center}
  .countdown.no-video .cc-grid{justify-content:center}
  .cc-left{flex:0 1 auto;min-width:280px}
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
    padding: 14px 18px;
    background: #ffffff;
    border-radius: 14px;
    overflow: hidden;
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
    max-width: 100%;
    max-height: 100%;
    width: auto;
    height: auto;
    object-fit: contain;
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
    .bd-brand { width: 200px; height: 116px; padding: 10px 12px; border-radius: 12px; }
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

  .tk-notch { display: none; }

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
    color: var(--text-color, #15121a);
    text-transform: uppercase;
    text-align: center;
  }

  @keyframes tkRise {
    from { opacity: 0; transform: translateY(24px); }
    to   { opacity: 1; transform: none; }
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
    width: min(440px, 100%);
    height: min(640px, calc(100vh - 40px));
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

  .bk-doc-list{display:flex;flex-direction:column;gap:10px;margin:12px 0 8px;}
  .bk-doc-list .bk-doc{margin:0;}
  .bk-doc-dl{margin-left:auto;white-space:nowrap;}
  .bk-doc-btns{margin-left:auto;display:flex;flex-wrap:wrap;gap:8px;}
  .bk-doc-btns .bk-doc-dl{margin-left:0;}

  /* ---------- Book text: bold and high-contrast on every page ---------- */
  .bk-content, .bk-content * { font-weight: 700 !important; }
  .bk-content { color: #000; }
  .bk-kicker { color: #000; font-weight: 800 !important; font-size: 12px; }
  .bk-title { color: #000; font-weight: 900 !important; }
  .bk-desc, .bk-desc2, .bk-desc3 { color: #000; font-size: clamp(16px, 1.5vw, 19px); line-height: 1.6; }
  .bk-list li { color: #000; border: 2px solid #000; font-weight: 800 !important; font-size: 12px; }
  .bk-hint { color: #5a0d0d; font-weight: 800 !important; font-size: 11px; }
  .bk-doc-caption strong { color: #000; font-size: 16px; }
  .bk-doc-caption span { color: #000; font-size: 11px; }
  .bk-btn { color: #000; border: 2px solid #000; font-weight: 800 !important; font-size: 12px; }
  .bk-btn-primary { color: #fff; border-color: #000; background: #000; }
  .bk-btn-primary:hover { background: #1a1a22; }
  .bk-doc { border: 2px solid #000; background: #fff; }
  .bk-doc-icon { font-weight: 900 !important; }
  .bk-cover-name, .bk-cover-tag, .bk-cover-top { font-weight: 900 !important; }

  /* ---------- Latest tweaks ---------- */
  .cc-grid{flex-wrap:nowrap !important}
  @media (max-width:560px){
    .cc-grid{gap:8px}
    .cc-tile{flex:1 1 0;max-width:none;min-width:0;padding:14px 4px 12px}
    .cc-num{font-size:clamp(24px,8vw,38px)}
    .cc-cap{font-size:8px;letter-spacing:.14em}
  }

  /* nav Instagram icon */
  .nav .r a{display:inline-flex;align-items:center;gap:6px}
  .nav .r svg{width:18px;height:18px;display:block}

  /* bigger "Brand Partners" heading */
  .bd-head{font-size:clamp(13px,1.5vw,16px);letter-spacing:.26em}
  @media (max-width:560px){
    .bd-head{font-size:12px;letter-spacing:.2em}
  }

  /* ticket: horizontal-style layout on mobile, stub along the bottom */
  @media (max-width:720px){
    .tk-section{padding:32px 14px 40px}
    .tk-face{flex-direction:column;border-radius:20px}
    .tk-main{flex:0 0 auto;width:100%;padding:24px 22px 18px;justify-content:flex-start}
    .tk-admit{font-size:10px;letter-spacing:.18em}
    .tk-title{font-size:clamp(34px,11vw,52px);margin-top:8px}
    .tk-tagline{font-size:9px;letter-spacing:.12em;line-height:1.5}
    .tk-info{gap:12px 24px;margin-top:16px}
    .tk-label{font-size:9px}
    .tk-value{font-size:15px}
    .tk-actions{margin-top:18px;gap:8px}
    .tk-pill{height:40px;padding:0 12px;font-size:13px}
    .tk-divider{display:none}
    .tk-stub{
      flex:0 0 auto;flex-direction:row;justify-content:space-between;
      padding:14px 22px;gap:14px;
      border-top:2px dashed #cfc3b4;
    }
    .tk-qr{padding:6px;border-radius:12px}
    .tk-qr img{width:60px;height:60px}
    .tk-stub small{font-size:8px;letter-spacing:.14em;text-align:right}
  }


  /* ---------- Auto-fit guideline cards to the book width ---------- */
  .bk-doc{flex-wrap:wrap;gap:12px;padding:12px;}
  .bk-doc-icon{flex:none;width:44px;height:56px;}
  .bk-doc-caption{flex:1 1 140px;min-width:0;}
  .bk-doc-caption strong{overflow-wrap:anywhere;word-break:break-word;line-height:1.2;font-size:clamp(13px,3.6vw,16px);}
  .bk-doc-caption span{white-space:normal;}
  .bk-doc-btns{margin-left:0;width:100%;flex-direction:column;gap:8px;}
  .bk-doc-btns .bk-btn,.bk-doc-dl{width:100%;margin-left:0;text-align:center;white-space:normal;line-height:1.3;}
  .bk-btn{overflow-wrap:anywhere;}

  /* ---------- Event lists: one item per line ---------- */
  .bk-list{flex-direction:column;flex-wrap:nowrap;gap:8px;}
  .bk-list li{align-self:flex-start;max-width:100%;overflow-wrap:anywhere;}

  /* ---------- Take the Stage: square grid (no sliding) ---------- */
  .stage .stage-grid{
    display:grid;grid-template-columns:repeat(4,minmax(0,1fr));
    gap:20px;max-width:1200px;margin:0 auto;padding:0 6vw;
  }
  .stage .stage-grid .card{
    width:100%;height:auto;aspect-ratio:1 / 1;margin:0;
    opacity:1;transform:none;
  }
  .stage .stage-grid .card:hover{transform:translateY(-6px) scale(1.02);}
  .stage .stage-grid .card__name{font-size:clamp(18px,2.2vw,28px);}
  .stage .stage-grid .card__no{font-size:clamp(40px,5vw,64px);}
  .stage .stage-grid .card__foot{height:52px;}
  /* always 4 columns; cards shrink on small screens instead of stacking */
  @media (max-width:760px){
    .stage .stage-grid{gap:10px;padding:0 4vw;}
    .stage .stage-grid .card__name{font-size:clamp(11px,3.2vw,16px);}
    .stage .stage-grid .card__tag{font-size:10px;}
    .stage .stage-grid .card__top{font-size:8px;}
    .stage .stage-grid .card__no{display:none;}
    .stage .stage-grid .card__art{padding:10px;}
    .stage .stage-grid .card__foot{height:40px;padding:0 8px;}
    .stage .stage-grid .card__foot small{font-size:8px;letter-spacing:.06em;}
    .stage .stage-grid .card__btn{width:22px;height:22px;}
    .stage .stage-grid .card__btn svg{width:10px;height:10px;}
  }

  /* ---------- Bigger play icons on the stage cards ---------- */
  .card__btn{width:52px;height:52px;}
  .card__btn svg{width:22px;height:22px;}
  .stage .stage-grid .card__btn{width:52px;height:52px;}
  .stage .stage-grid .card__btn svg{width:22px;height:22px;}
  .stage .stage-grid .card__foot{height:64px;}
  @media (max-width:760px){
    .stage .stage-grid .card__btn{width:34px;height:34px;}
    .stage .stage-grid .card__btn svg{width:14px;height:14px;}
    .stage .stage-grid .card__foot{height:52px;}
  }

  /* ---------- Phones: bigger stage cards (2 per row) ---------- */
  @media (max-width:560px){
    .stage .stage-grid{grid-template-columns:repeat(2,minmax(0,1fr));gap:16px;padding:0 5vw;}
    .stage .stage-grid .card__name{font-size:clamp(20px,6.2vw,28px);}
    .stage .stage-grid .card__tag{font-size:13px;}
    .stage .stage-grid .card__top{font-size:11px;}
    .stage .stage-grid .card__no{display:block;font-size:56px;}
    .stage .stage-grid .card__art{padding:14px;}
    .stage .stage-grid .card__foot{height:60px;padding:0 12px 0 14px;}
    .stage .stage-grid .card__foot small{font-size:11px;}
    .stage .stage-grid .card__btn{width:42px;height:42px;}
    .stage .stage-grid .card__btn svg{width:17px;height:17px;}
  }

  /* ---------- Book page 1 & 2: new design ---------- */
  .bk-p1{background:radial-gradient(120% 60% at 0% 0%,rgba(255,45,122,.14),transparent 60%),#f7f1e4;}
  .bk-p1-top{display:flex;justify-content:space-between;align-items:center;font-family:var(--font-space-mono),monospace;font-size:11px;letter-spacing:.24em;text-transform:uppercase;color:#7a1418;margin-bottom:12px;}
  .bk-p1-no{font-family:var(--font-archivo-black),sans-serif;font-stretch:75%;font-size:30px;color:#000;opacity:.22;}
  .bk-p1-title{font-size:clamp(32px,6vw,54px);line-height:.95;margin-bottom:14px;}
  .bk-p1-bar{width:72px;height:5px;border-radius:5px;background:linear-gradient(90deg,var(--pink),var(--yellow));margin:0 0 20px;}
  .bk-p1-list{list-style:none;display:grid;gap:10px;margin:0;padding:0;}
  .bk-p1-list li{display:flex;align-items:center;gap:12px;padding:10px 12px;border-radius:10px;background:#fff;border:2px solid #000;font-family:var(--font-space-mono),monospace;font-size:12px;letter-spacing:.06em;text-transform:uppercase;font-weight:800;}
  .bk-p1-idx{flex:none;width:32px;height:32px;border-radius:8px;background:#000;color:#fff;display:grid;place-items:center;font-size:11px;}
  .bk-p2{display:flex;flex-direction:column;gap:6px;}
  .bk-guide-btn{margin-top:22px;cursor:pointer;padding:14px 22px;font-size:12px;}
  .bk-guide-btn:hover{background:#1a1a22;}

  /* ---------- Guideline webpage (opened from page 2) ---------- */
  .gw-overlay{position:fixed;inset:0;z-index:300;background:#06060a;overflow-y:auto;-webkit-overflow-scrolling:touch;}
  .gw-page{max-width:820px;margin:0 auto;padding:0 0 64px;color:#f5f5f7;font-family:var(--font-inter),system-ui,sans-serif;}
  .gw-hero{padding:24px 24px 40px;background:linear-gradient(160deg,var(--c1),var(--c2));}
  .gw-back{background:rgba(0,0,0,.35);color:#fff;border:1px solid rgba(255,255,255,.45);border-radius:30px;padding:10px 16px;font-family:var(--font-space-mono),monospace;font-size:11px;letter-spacing:.14em;text-transform:uppercase;cursor:pointer;}
  .gw-back:hover{background:var(--pink);border-color:var(--pink);}
  .gw-eyebrow{margin-top:34px;font-family:var(--font-space-mono),monospace;font-size:11px;letter-spacing:.3em;text-transform:uppercase;opacity:.9;}
  .gw-title{margin-top:8px;font-family:var(--font-archivo-black),sans-serif;font-stretch:75%;font-size:clamp(36px,8vw,68px);line-height:.95;text-transform:uppercase;text-shadow:0 4px 18px rgba(0,0,0,.35);}
  .gw-tag{margin-top:10px;opacity:.92;font-size:16px;}
  .gw-sec{margin:20px 20px 0;padding:22px 24px;background:#11121d;border:1px solid #1c1d2b;border-radius:14px;border-left:4px solid var(--pink);}
  .gw-sec h2{font-family:var(--font-space-mono),monospace;font-size:13px;letter-spacing:.2em;text-transform:uppercase;color:var(--yellow);margin-bottom:12px;}
  .gw-sec ul{list-style:none;display:grid;gap:10px;}
  .gw-sec li{position:relative;padding-left:20px;font-size:16px;line-height:1.6;color:#e6e6ee;}
  .gw-sec li::before{content:"";position:absolute;left:0;top:.62em;width:8px;height:8px;border-radius:50%;background:var(--pink);}
  .gw-foot{margin:30px 20px 0;text-align:center;}
  .gw-reg{display:inline-block;background:var(--pink);color:#fff;padding:15px 30px;border-radius:40px;text-decoration:none;font-family:var(--font-space-mono),monospace;font-size:12px;letter-spacing:.18em;text-transform:uppercase;box-shadow:0 8px 30px rgba(255,45,122,.4);}
  @media (max-width:560px){
    .gw-sec{margin:14px 12px 0;padding:18px 18px;}
    .gw-hero{padding:20px 18px 32px;}
  }

  /* ---------- Colourful event page ---------- */
  .gx-overlay{position:fixed;inset:0;z-index:300;background:#07060f;overflow-y:auto;-webkit-overflow-scrolling:touch;}
  .gx-page{position:relative;min-height:100%;padding-bottom:70px;color:#f5f5f7;font-family:var(--font-inter),system-ui,sans-serif;}
  .gx-hero{position:relative;overflow:hidden;padding:26px 24px 44px;background:linear-gradient(135deg,var(--c1) 0%,var(--c2) 100%);}
  .gx-blob{position:absolute;border-radius:50%;filter:blur(40px);opacity:.55;pointer-events:none;}
  .gx-blob-a{width:280px;height:280px;background:#ff2d7a;top:-80px;right:-60px;}
  .gx-blob-b{width:220px;height:220px;background:#ffc83d;bottom:-90px;left:-40px;}
  .gx-close{position:relative;z-index:1;background:rgba(0,0,0,.35);color:#fff;border:1px solid rgba(255,255,255,.5);border-radius:30px;padding:10px 18px;font-family:var(--font-space-mono),monospace;font-size:11px;letter-spacing:.14em;text-transform:uppercase;cursor:pointer;}
  .gx-close:hover{background:#ff2d7a;border-color:#ff2d7a;}
  .gx-close-bottom{position:relative;z-index:1;background:rgba(244, 233, 233, 0.35);color:#fff;border:1px solid rgba(255,255,255,.5);border-radius:30px;margin:10px;padding:15px 18px;font-family:var(--font-space-mono),monospace;font-size:11px;letter-spacing:.14em;text-transform:uppercase;cursor:pointer;}
  .gx-close-bottom:hover{background:#ff2d7a;border-color:#ff2d7a;}
  .gx-eyebrow{position:relative;z-index:1;margin-top:34px;font-family:var(--font-space-mono),monospace;font-size:11px;letter-spacing:.3em;text-transform:uppercase;color:#fff;opacity:.9;}
  .gx-title{position:relative;z-index:1;margin-top:10px;font-family:var(--font-archivo-black),sans-serif;font-stretch:75%;font-size:clamp(38px,9vw,78px);line-height:.92;text-transform:uppercase;text-shadow:0 6px 24px rgba(0,0,0,.35);}
  .gx-dept{position:relative;z-index:1;margin-top:12px;font-size:16px;opacity:.95;}
  .gx-subtitle{position:relative;z-index:1;margin-top:8px;font-family:var(--font-archivo-black),sans-serif;font-stretch:75%;font-size:clamp(20px,3vw,32px);letter-spacing:.08em;text-transform:uppercase;color:#fff;text-shadow:0 4px 18px rgba(120,0,60,.35);}
  .gx-chips{position:relative;z-index:1;display:flex;flex-wrap:wrap;gap:12px;margin-top:22px;}
  .gx-chip{background:rgba(0,0,0,.28);border:2px solid var(--ac);border-radius:14px;padding:10px 14px;min-width:120px;}
  .gx-chip span{display:block;font-family:var(--font-space-mono),monospace;font-size:10px;letter-spacing:.18em;text-transform:uppercase;color:var(--ac);}
  .gx-chip strong{display:block;margin-top:4px;font-size:14px;font-weight:700;color:#fff;}
  .gx-body{padding:10px 16px 0;display:grid;gap:18px;max-width:900px;margin:0 auto;}
  .gx-sec{position:relative;background:#11101c;border:1px solid #23203a;border-radius:18px;padding:22px 22px 20px 26px;overflow:hidden;}
  .gx-sec::before{content:"";position:absolute;left:0;top:0;bottom:0;width:6px;background:var(--ac);}
  .gx-sec::after{content:"";position:absolute;right:-40px;top:-40px;width:140px;height:140px;border-radius:50%;background:var(--ac);opacity:.12;pointer-events:none;}
  .gx-sec-head{display:flex;align-items:flex-start;gap:14px;margin-bottom:14px;}
  .gx-num{flex:none;width:46px;height:46px;border-radius:12px;background:var(--ac);color:#0b0a14;display:grid;place-items:center;font-family:var(--font-archivo-black),sans-serif;font-stretch:75%;font-size:18px;}
  .gx-sec h2{font-family:var(--font-archivo-black),sans-serif;font-stretch:75%;font-size:clamp(20px,3.6vw,26px);line-height:1.1;text-transform:uppercase;color:#fff;}
  .gx-meta{margin-top:6px;font-family:var(--font-space-mono),monospace;font-size:11px;letter-spacing:.12em;text-transform:uppercase;color:var(--ac);}
  .gx-rules{list-style:none;display:grid;gap:10px;counter-reset:r;}
  .gx-rules li{position:relative;padding:10px 14px 10px 44px;border-radius:10px;background:rgba(255,255,255,.04);font-size:15.5px;line-height:1.6;color:#e8e6f2;}
  .gx-rules li::before{counter-increment:r;content:counter(r);position:absolute;left:12px;top:50%;transform:translateY(-50%);width:22px;height:22px;border-radius:50%;background:var(--ac);color:#0b0a14;font-family:var(--font-space-mono),monospace;font-size:11px;font-weight:700;display:grid;place-items:center;}
  .gx-coords{display:flex;flex-wrap:wrap;gap:10px;}
  .gx-coord{background:var(--ac);color:#0b0a14;border-radius:30px;padding:10px 16px;font-weight:700;font-size:15px;}
  .gx-foot{text-align:center;margin-top:12px;display:flex;justify-content:center;align-items:center;gap:14px;flex-wrap:wrap;}
  .gx-close-foot{margin:0;padding:16px 30px;border-radius:40px;font-size:13px;letter-spacing:.18em;font-weight:700;}
  .gx-reg{display:inline-block;background:linear-gradient(90deg,#ff2d7a,#9d6bff 50%,#ffc83d);color:#0b0a14;padding:16px 34px;border-radius:40px;text-decoration:none;font-family:var(--font-space-mono),monospace;font-weight:700;font-size:13px;letter-spacing:.18em;text-transform:uppercase;box-shadow:0 10px 36px rgba(255,45,122,.35);}
  .gx-reg:hover{transform:translateY(-2px);}
  @media (max-width:560px){
    .gx-hero{padding:20px 18px 34px;}
    .gx-body{padding:8px 10px 0;}
    .gx-sec{padding:18px 16px 16px 20px;}
    .gx-rules li{font-size:14.5px;padding:9px 12px 9px 40px;}
    .gx-chip{min-width:0;flex:1 1 40%;}
  }

  /* ---------- Event page: no black background, colourful instead ---------- */
  .gx-overlay{background:linear-gradient(160deg,#ff2d7a 0%,#9d6bff 45%,#3ddbd9 100%) !important;}
  .gx-page{background:transparent;color:#15121a;}
  .gx-hero{background:linear-gradient(135deg,#ff2d7a 0%,#9d6bff 55%,#ffc83d 100%);}
  .gx-chip{background:rgba(255,255,255,.22);border-color:#fff;}
  .gx-chip span{color:#fff;}
  .gx-sec{background:rgba(255,255,255,.95);border-color:transparent;box-shadow:0 14px 40px rgba(20,0,40,.25);}
  .gx-sec::after{opacity:.18;}
  .gx-sec h2{color:#15121a;}
  .gx-meta{color:#5b2a86;}
  .gx-rules li{background:#f4f0ff;color:#15121a;}
  .gx-contact{background:rgba(255,255,255,.95);}
  .gx-table{width:100%;border-collapse:collapse;background:#fff;border-radius:12px;overflow:hidden;margin-top:4px;font-size:15px;color:#15121a;}
  .gx-table th,.gx-table td{padding:11px 14px;text-align:left;vertical-align:top;border-bottom:1px solid #e4dcf5;}
  .gx-table th{background:#f4f0ff;font-family:var(--font-space-mono),monospace;font-size:11px;letter-spacing:.14em;text-transform:uppercase;color:#5b2a86;}
  .gx-table tr:last-child td{border-bottom:0;}
  .gx-sub-h{margin:16px 0 8px;font-family:var(--font-space-mono),monospace;font-size:11px;letter-spacing:.14em;text-transform:uppercase;color:#5b2a86;}
  .gx-sub-list{background:#f4f0ff;color:#15121a;border-radius:10px;padding:12px 14px 12px 32px;font-size:15px;line-height:1.5;display:grid;gap:6px;}
  @media (max-width:560px){.gx-table{font-size:13px}.gx-table th,.gx-table td{padding:9px 10px}}

  /* ---------- Event header: centred, white text (no black) ---------- */
  .gx-hero{text-align:center;}
  .gx-close{display:inline-block;}
  .gx-eyebrow,.gx-title,.gx-dept{color:#fff;}
  .gx-title{text-shadow:0 6px 24px rgba(120,0,60,.35);}
  .gx-chips{justify-content:center;}
  .gx-chip{text-align:left;}

  /* ---------- Hero: sponsor logos above the UDBHAV title ---------- */
  .hero-sponsor-logos{display:flex;justify-content:center;align-items:center;flex-wrap:wrap;gap:clamp(12px,3vw,36px);margin-bottom:clamp(14px,2.5vw,26px);}
  .hero-sponsor-logos img{height:clamp(44px,6.5vw,72px);width:auto;max-width:clamp(120px,22vw,220px);object-fit:contain;background:#fff;border-radius:12px;padding:8px 14px;box-shadow:0 8px 24px rgba(0,0,0,.35);}
  @media (max-width:560px){
    .hero-sponsor-logos{gap:10px;}
    .hero-sponsor-logos img{height:40px;padding:6px 10px;}
  }

  /* ---------- Hero: bring the logo row down into view ---------- */
  .hero{padding-top:110px;}
  .hero-inner{transform:translateY(0);}
  .hero-sponsor-logos{margin-top:8px;}
  @media (max-width:560px){
    .hero{padding-top:110px;}
    .hero-inner{transform:none;}
  }

  /* ---------- Mobile: smaller top logos, bigger UDBHAV title ---------- */
  @media (max-width:560px){
    .hero-sponsor-logos{gap:8px;margin-bottom:12px;}
    .hero-sponsor-logos img{height:26px;max-width:84px;padding:4px 7px;border-radius:8px;}
    .hero-title{width:84vw;}
  }

  /* ---------- Hero date pill: violet background ---------- */
  .btn.btn-outline.btn-date{background:#9d6bff;border-color:#9d6bff;color:#fff;box-shadow:0 8px 30px rgba(157,107,255,.45);}
  .btn.btn-outline.btn-date1{background:#008080;border-color:#9d6bff;color:#fff;box-shadow:0 8px 30px rgba(157,107,255,.45);}

  /* ---------- REGISTER pill: hover state (lift, brighter teal, glowing violet ring) ---------- */
  .btn.btn-outline.btn-date1{
    transition:transform .25s ease,background-color .25s ease,border-color .25s ease,box-shadow .25s ease;
  }
  .btn.btn-outline.btn-date1:hover{
    background:#0fa3a3;
    border-color:#c9b3ff;
    transform:translateY(-3px) scale(1.04);
    box-shadow:0 14px 40px rgba(157,107,255,.7),0 0 0 3px rgba(157,107,255,.35);
  }
  .btn.btn-outline.btn-date1:focus-visible{outline:2px solid #fff;outline-offset:4px;}

  /* ---------- Date pill hover (same feel as REGISTER, shows "Schedule Dates") ---------- */
  .btn.btn-outline.btn-date{
    transition:transform .25s ease,background-color .25s ease,border-color .25s ease,box-shadow .25s ease;
  }
  .btn.btn-outline.btn-date:hover{
    background:#b48cff;
    border-color:#e0d2ff;
    transform:translateY(-3px) scale(1.04);
    box-shadow:0 14px 40px rgba(157,107,255,.7),0 0 0 3px rgba(157,107,255,.35);
  }
  .btn.btn-outline.btn-date:focus-visible{outline:2px solid #fff;outline-offset:4px;}

  /* ---------- White background: countdown and "Udbhav means" sections ---------- */
  .countdown{background:#ffffff;}
  .countdown .cc-label{color:#7a3cff;}
  .countdown .cc-sub{color:#444;}
  .countdown .cc-tile{background:#ffffff;border-color:#e3e3ec;box-shadow:0 6px 20px rgba(0,0,0,.08);}
  .countdown .cc-tile:nth-child(4)::before{background:#15121a;}
  .countdown .cc-tile:nth-child(4) .cc-num{color:#15121a;}
  .countdown .cc-cap{color:#555;}
  /* seconds counter: orange */
  .countdown .cc-tile:nth-child(4) .cc-num{color:#ff8a3d;}
  .about{background:#ffffff;}
  .about-eyebrow{color:#c2335e;}
  .about-title{color:#15121a;}
  .about-body{color:#333;}

  /* ---------- All sections white (hero video and top nav unchanged) ---------- */
  .infobar{background:#ffffff;color:#15121a;border-top-color:#e3e3ec;border-bottom-color:#e3e3ec;}
  .stage{background:#ffffff;}
  .stage__eyebrow{color:#555;}
  .stage__title{color:#15121a;}
  .stage__title span{color:#ff2d7a;}
  .stage .stage-grid .card{box-shadow:0 14px 34px rgba(20,0,40,.18);}
  .tk-section{background:#ffffff;}
  .tk-face{box-shadow:0 14px 40px rgba(20,0,40,.12);border:1px solid #ece6dc;}
  .tk-hint{color:var(--text-color,#15121a);}
  footer{background:#ffffff;color:#15121a;border-top:1px solid #e3e3ec;}
  footer a{color:#15121a;}

  /* ---------- Take the Stage: fill the section, bigger and a little taller boxes ---------- */
  .stage .stage-grid{max-width:none;padding:0 3vw;gap:28px;}
  .stage .stage-grid .card{aspect-ratio:1 / 1.15;}
  .stage .stage-grid .card__name{font-size:clamp(22px,2.6vw,38px);}
  .stage .stage-grid .card__tag{font-size:15px;}
  .stage .stage-grid .card__foot{height:64px;}
  .stage .stage-grid .card__foot small{font-size:13px;}
  .stage .stage-grid .card__btn{width:56px;height:56px;}
  .stage .stage-grid .card__btn svg{width:24px;height:24px;}
  @media (max-width:560px){
    .stage .stage-grid{gap:14px;padding:0 4vw;}
    .stage .stage-grid .card{aspect-ratio:1 / 1.2;}
  }

  /* ---------- Desktop: smaller stage cards ---------- */
  @media (min-width:761px){
    .stage .stage-grid{max-width:1040px;margin:0 auto;padding:0 2vw;gap:22px;}
    .stage .stage-grid .card{aspect-ratio:1 / 1.05;}
    .stage .stage-grid .card__name{font-size:clamp(17px,1.7vw,24px);}
    .stage .stage-grid .card__tag{font-size:13px;}
    .stage .stage-grid .card__foot{height:52px;}
    .stage .stage-grid .card__foot small{font-size:11px;}
    .stage .stage-grid .card__btn{width:44px;height:44px;}
    .stage .stage-grid .card__btn svg{width:18px;height:18px;}
  }

  /* ---------- Bigger stage boxes (desktop) ---------- */
  @media (min-width:761px){
    .stage .stage-grid{max-width:1340px;gap:26px;}
    .stage .stage-grid .card{aspect-ratio:1 / 1.2;}
    .stage .stage-grid .card__name{font-size:clamp(22px,2.2vw,32px);}
    .stage .stage-grid .card__tag{font-size:15px;}
    .stage .stage-grid .card__foot{height:60px;}
    .stage .stage-grid .card__foot small{font-size:13px;}
    .stage .stage-grid .card__btn{width:52px;height:52px;}
    .stage .stage-grid .card__btn svg{width:22px;height:22px;}
  }

  /* ---------- Background colour: driven by the colour swatches ---------- */
  html,body{background:var(--page-bg,#0B1A3D) !important;transition:background-color .5s ease;}
  .nav{background:var(--nav-bg,#11285C) !important;border-bottom-color:var(--page-bg,#0B1A3D);transition:background-color .5s ease;}
  .countdown,.about,.stage,.tk-section,.infobar{background:var(--page-bg,#0B1A3D) !important;transition:background-color .5s ease;}
  .countdown{background:var(--page-bg,#0B1A3D) !important;}
  footer{background:var(--page-bg,#0B1A3D) !important;color:#fff;border-top:1px solid rgba(255,255,255,.1);}
  footer a{color:#fff;}
  .countdown .cc-tile{background:var(--tile-bg,#11285C);border-color:rgba(255,255,255,.12);}
  /* text colour follows the chosen background */
  body,.about-title,.about-body,.stage__eyebrow,.stage__title,.cc-sub,.cc-cap,.infobar,footer,footer a{color:var(--text-color,#f5f5f7) !important;}
  .stage__title span{color:var(--pink) !important;}
  .nav,.nav .r a{color:var(--text-color,#fff) !important;}
  /* info bar: background uses the theme's text colour, with the page colour as its text */
  .infobar{background:var(--text-color,#f5f5f7) !important;color:var(--page-bg,#0B1A3D) !important;border-top-color:var(--text-color,#f5f5f7) !important;border-bottom-color:var(--text-color,#f5f5f7) !important;}
  /* footer: same treatment as the info bar */
  footer{background:var(--text-color,#f5f5f7) !important;color:var(--page-bg,#0B1A3D) !important;border-top:1px solid var(--text-color,#f5f5f7) !important;}
  footer a{color:var(--page-bg,#0B1A3D) !important;}

  /* colour swatches inside the top nav, beside the Instagram icon */
  /* colour dropdown in the nav */
  .bg-dd{position:relative;display:flex;align-items:center;}
  .bg-dd-btn{display:flex;align-items:center;gap:7px;height:24px;padding:0 9px;border-radius:14px;border:1px solid rgba(255,255,255,.3);background:rgba(255,255,255,.06);color:#fff;font-family:var(--font-space-mono),monospace;font-size:10px;letter-spacing:.12em;text-transform:uppercase;cursor:pointer;}
  .bg-dd-btn:hover{border-color:#fff;}
  .bg-dd-btn:focus-visible{outline:2px solid #fff;outline-offset:2px;}
  .bg-dd-dot{width:12px;height:12px;border-radius:50%;border:1px solid rgba(128,128,128,.7);flex-shrink:0;display:inline-block;}
  .bg-dd-caret{font-size:9px;opacity:.7;}
  .bg-dd-menu{position:absolute;top:calc(100% + 8px);right:0;min-width:160px;background:#0b0b12;border:1px solid rgba(255,255,255,.18);border-radius:10px;padding:6px;display:flex;flex-direction:column;gap:2px;box-shadow:0 12px 30px rgba(0,0,0,.5);z-index:60;}
  .bg-dd-item{display:flex;align-items:center;gap:10px;padding:7px 10px;border-radius:6px;border:0;background:transparent;color:#fff;font-family:var(--font-space-mono),monospace;font-size:11px;letter-spacing:.12em;text-transform:uppercase;cursor:pointer;text-align:left;}
  .bg-dd-item:hover{background:rgba(255,255,255,.08);}
  .bg-dd-item.is-active{background:rgba(255,255,255,.16);}
  .bg-dd-item:focus-visible{outline:2px solid #fff;outline-offset:-2px;}
  /* (legacy swatch rules below are no longer used) */
  .nav-swatches{display:none;}
  .bg-swatch{width:14px;height:14px;border-radius:50%;border:1px solid rgba(255,255,255,.5);cursor:pointer;padding:0;flex-shrink:0;transition:transform .2s ease,border-color .2s ease,box-shadow .2s ease;}
  .bg-swatch:hover{transform:scale(1.2);}
  .bg-swatch:focus-visible{outline:2px solid #fff;outline-offset:2px;}
  .bg-swatch.is-active{border-color:#fff;box-shadow:0 0 0 2px rgba(255,255,255,.35);}
  @media (max-width:560px){ .bg-dd-btn{height:22px;padding:0 7px;font-size:9px;} .bg-dd-menu{min-width:140px;} }

  /* ---------- Desktop: hero video, brand strip and info bar fit on one screen ---------- */
  @media (min-width:769px) and (min-height:600px){
    .hero{height:calc(100vh - 250px);min-height:420px;padding-top:84px;padding-bottom:20px;}
    .hero-title{width:clamp(280px,44vw,700px);}
    .hero-sponsor-logos{margin-bottom:12px;}
    .bd-strip{padding:14px 0 16px;}
    .bd-head{margin-bottom:12px;}
    .bd-brand{width:220px;height:120px;}
  }

  /* ---------- REGISTER hover tooltip ---------- */
  .reg-wrap{position:relative;display:inline-block;text-decoration:none;}
  .reg-tip{
    position:absolute;left:50%;bottom:calc(100% + 14px);
    transform:translate(-50%,6px);
    opacity:0;pointer-events:none;white-space:nowrap;
    background:#ffffff;color:#000;
    font-family:var(--font-space-mono),monospace;font-size:12px;font-weight:700;
    letter-spacing:.14em;text-transform:uppercase;
    padding:9px 16px;border-radius:8px;
    box-shadow:0 8px 24px rgba(0,0,0,.35);
    transition:opacity .2s ease,transform .2s ease;
    z-index:5;
  }
  .reg-tip::after{
    content:"";position:absolute;left:50%;top:100%;transform:translateX(-50%);
    border:7px solid transparent;border-top-color:#ffffff;
  }
  .reg-wrap:hover .reg-tip,
  .reg-wrap:focus-visible .reg-tip{opacity:1;transform:translate(-50%,0);}

  /* ---------- Common guidelines: one box, fee on the left, rules on the right ---------- */
  .cg-section{
    background:var(--page-bg,#ffffff);
    color:var(--text-color,#15121a);
    padding:64px 6vw 72px;
  }
  .cg-head{text-align:center;margin-bottom:36px;}
  .cg-eyebrow{
    font-family:var(--font-space-mono),monospace;font-size:11px;letter-spacing:.34em;
    text-transform:uppercase;color:var(--pink);margin-bottom:12px;
  }
  .cg-title{
    font-family:var(--font-archivo-black),sans-serif;font-stretch:75%;
    font-size:clamp(30px,5vw,56px);line-height:.95;letter-spacing:-.02em;
    text-transform:uppercase;color:inherit;
  }
  .cg-title span{color:var(--yellow-deep);}
  .cg-box{
    position:relative;overflow:hidden;
    max-width:1000px;margin:0 auto;
    display:grid;grid-template-columns:minmax(240px,300px) 1fr;gap:32px;
    background:rgba(127,127,127,.07);
    border:1px solid rgba(127,127,127,.25);
    border-radius:20px;padding:32px;
    box-shadow:0 18px 44px rgba(0,0,0,.14);
  }
  .cg-box::before{
    content:"";position:absolute;left:0;right:0;top:0;height:4px;
    background:linear-gradient(90deg,var(--pink),var(--purple),var(--yellow),#3ddbd9);
  }
  .cg-fee{
    padding-right:32px;border-right:1px dashed rgba(127,127,127,.4);
  }
  .cg-fee h3{
    font-family:var(--font-archivo-black),sans-serif;font-stretch:75%;
    font-size:clamp(20px,2.2vw,26px);line-height:1.05;text-transform:uppercase;
    color:inherit;margin-bottom:16px;
  }
  .cg-fees{list-style:none;display:grid;gap:10px;}
  .cg-fees li{
    display:flex;justify-content:space-between;align-items:center;gap:12px;
    padding:12px 14px;border-radius:12px;background:rgba(127,127,127,.1);font-size:15px;
  }
  .cg-fees strong{
    font-family:var(--font-inter),system-ui,sans-serif;
    font-stretch:normal;
    font-weight:300;
    font-size:16px;
    letter-spacing:.02em;
    color:var(--pink);
    white-space:nowrap;
  }
  .cg-list{list-style:none;display:grid;gap:12px;counter-reset:cg;}
  .cg-item{
    display:flex;align-items:flex-start;gap:14px;
    padding:12px 14px;border-radius:12px;background:rgba(127,127,127,.06);
    font-size:15.5px;line-height:1.55;
  }
  .cg-num{
    flex:none;display:inline-grid;place-items:center;width:34px;height:34px;border-radius:9px;
    background:var(--ac,var(--pink));color:#0b0a14;
    font-family:var(--font-archivo-black),sans-serif;font-stretch:75%;font-size:13px;
  }
  .cg-item p{padding-top:6px;}
  @media (max-width:760px){
    .cg-box{grid-template-columns:1fr;gap:24px;padding:24px 20px;}
    .cg-fee{padding-right:0;padding-bottom:22px;border-right:0;border-bottom:1px dashed rgba(127,127,127,.4);}
  }
  @media (max-width:560px){
    .cg-section{padding:44px 5vw 50px;}
    .cg-item{font-size:14.5px;padding:10px 12px;}
    .cg-num{width:30px;height:30px;font-size:12px;}
    .cg-item p{padding-top:5px;}
  }

  /* ---------- General rules button (under the date pill) ---------- */
  .btn.btn-outline.btn-rules{
    margin-top:14px;background:#ffc83d;border-color:#ffc83d;color:#000;
    font-weight:700;box-shadow:0 8px 30px rgba(255,200,61,.35);
  }
  .cg-section{scroll-margin-top:48px;}

  /* ---------- Accommodation date + tap-to-call button ---------- */
  .cg-date{font-weight:800;color:var(--pink);}
  .cg-call{
    display:inline-flex;align-items:center;gap:6px;margin-left:6px;margin-top:6px;
    padding:7px 14px;border-radius:30px;background:#000;color:#fff;
    font-family:var(--font-space-mono),monospace;font-size:11px;letter-spacing:.08em;
    text-transform:uppercase;text-decoration:none;white-space:nowrap;
    transition:background .2s ease;
  }
  .cg-call:hover{background:var(--pink);}

  /* ---------- Hero: grow to fit the rules button on every screen size ---------- */
  .hero{height:auto;min-height:680px;padding-bottom:56px;}
  @media (min-width:769px) and (min-height:600px){
    .hero{height:auto;min-height:calc(100vh - 250px);padding-top:84px;padding-bottom:56px;}
  }
  @media (max-width:560px){
    .hero{height:auto;min-height:auto;padding:68px 0 56px;}
  }
  .btn.btn-outline.btn-rules{position:relative;z-index:3;display:inline-block;}

  /* ---------- Schedule tables (opened from the hero date pill) ---------- */
  .sch-section{
    scroll-margin-top:48px;
    background:var(--page-bg,#ffffff);
    color:var(--text-color,#15121a);
    padding:64px 6vw 72px;
  }
  .sch-head{text-align:center;margin-bottom:36px;}
  .sch-eyebrow{
    font-family:var(--font-space-mono),monospace;font-size:11px;letter-spacing:.34em;
    text-transform:uppercase;color:var(--pink);margin-bottom:12px;
  }
  .sch-title{
    font-family:var(--font-archivo-black),sans-serif;font-stretch:75%;
    font-size:clamp(30px,5vw,56px);line-height:.95;letter-spacing:-.02em;
    text-transform:uppercase;color:inherit;
  }
  .sch-title span{color:var(--pink);}
  .sch-days{
    display:grid;grid-template-columns:repeat(auto-fit,minmax(320px,1fr));
    gap:28px;max-width:1100px;margin:0 auto;
  }
  .sch-day{
    position:relative;overflow:hidden;
    background:rgba(127,127,127,.07);
    border:1px solid rgba(127,127,127,.25);
    border-radius:18px;padding:24px 22px 18px;
    box-shadow:0 18px 44px rgba(0,0,0,.14);
  }
  .sch-day::before{
    content:"";position:absolute;left:0;right:0;top:0;height:4px;
    background:linear-gradient(90deg,var(--pink),var(--purple),var(--yellow),#3ddbd9);
  }
  .sch-day h3{
    font-family:var(--font-archivo-black),sans-serif;font-stretch:75%;
    font-size:clamp(18px,2.2vw,24px);line-height:1.1;text-transform:uppercase;
    color:inherit;margin-bottom:16px;
  }
  .sch-table{width:100%;border-collapse:collapse;font-size:15px;}
  .sch-table th,.sch-table td{
    padding:11px 12px;text-align:left;vertical-align:middle;
    border-bottom:1px solid rgba(127,127,127,.25);
  }
  .sch-table th{
    font-family:var(--font-space-mono),monospace;font-size:10.5px;letter-spacing:.16em;
    text-transform:uppercase;color:var(--pink);
  }
  .sch-table tbody tr:nth-child(odd){background:rgba(127,127,127,.06);}
  .sch-table td.sch-no{width:52px;font-weight:800;}
  .sch-table td.sch-time{white-space:nowrap;font-weight:800;color:var(--pink);text-align:right;}
  .sch-table th:last-child{text-align:right;}
  @media (max-width:560px){
    .sch-section{padding:44px 5vw 50px;}
    .sch-table{font-size:13px;}
    .sch-table th,.sch-table td{padding:9px 6px;}
    .sch-table td.sch-no{width:36px;}
    .sch-day{padding:20px 14px 14px;}
  }
`;

/* ============================================================
   PASTE YOUR ORIGINAL HERO_POSTER_INLINE BASE64 STRING HERE.
   Replace the whole placeholder string below with your existing
   'data:image/webp;base64,...' value (it is unchanged by this fix).
   ============================================================ */
const HERO_POSTER_INLINE = 'PASTE_YOUR_ORIGINAL_BASE64_STRING_HERE';

// Default registration form. Used by any event whose regUrl is empty, and by the hero REGISTER button.
const REGISTER_URL = 'https://hackathon.futureskillsindia.com/udbhav/register.php';
const INSTAGRAM_URL = 'https://www.instagram.com/kbn_udbhav?fqnt=MXg3dWM4cDB1dDdvZQ%3D%3D';

// Background colour themes for the swatch bar.
// `text` is a light tint of each background's own hue, so the text stays readable and matches the theme.
const BG_THEMES = [
  { name: 'Charcoal', page: '#2a2a2e', nav: '#3a3a40', tile: '#3a3a40', text: '#ececf0' },
  { name: 'Purple',   page: '#241045', nav: '#352062', tile: '#352062', text: '#e9dfff' },
  { name: 'Teal',     page: '#06363a', nav: '#0c4c52', tile: '#0c4c52', text: '#d2f6f6' },
  { name: 'White',    page: '#ffffff', nav: '#e4e4ea', tile: '#ffffff', text: '#15121a' },
];

// Coordinators shown on each event page. Each entry is [name, phone].
const COORDINATORS = {
  'UDBHAV HACKATHON': [['Mr. P. Ravindra', '7981064500']],
  'UDBHAV PRABANDH': [['Dr. K. Siva Prakash', '9866696277']],
  'UDBHAV RASAYAN': [
    ['Dr. O. Sailaja', '9985019882'],
    ['Dr. M. Teja', '9704090851'],
  ],
  'UDBHAV SYNTRON': [['Mr. R. Uday Kumar', '9491543772']],
  'UDBHAV SYNAPSE': [
    ['Dr. O. Sailaja', '9985019882'],
    ['Dr. M. Teja', '9704090851'],
    ['Mr. R. Uday Kumar', '9491543772'],
  ],
  'UDBHAV PRAGNA': [['Mr. M. Jayavardhan', '7382011557']],
  'UDBHAV KALA': [['Dr. S. Venkatesh', '9885766676']],
  'UDBHAV YUKTHI': [['Dr. V. T. Ram Pavan Kumar', '9985103102']],
};

const hideOnError = (e) => {
  e.currentTarget.style.display = 'none';
};

// Brand partners. Logos live in public/attachments/udbhav_img/. Add a website in `url` to make a logo clickable.
const BRANDS = [
  { src: '/attachments/udbhav_img/kc.png', label: 'kc', url: '' },
  { src: '/attachments/udbhav_img/tg.webp', label: 'tg', url: '' },
  { src: '/attachments/udbhav_img/exccell.png', label: 'exccell', url: '' },
  { src: '/attachments/udbhav_img/kvyb.png', label: 'kvb', url: '' },
  { src: '/attachments/udbhav_img/eagle.png', label: 'Eagle Coats', url: '' },
  { src: '/attachments/udbhav_img/pf.png', label: 'pf', url: '' },
  { src: '/attachments/udbhav_img/se.png', label: 'se', url: '' },
  { src: '/attachments/udbhav_img/cb.png', label: 'canara bank', url: '' },
  { src: '/attachments/udbhav_img/sbi.png', label: 'sbi bank', url: '' },
  { src: '/attachments/udbhav_img/nrc.png', label: 'naredco', url: '' },
  { src: '/attachments/udbhav_img/vxlit.png', label: 'vxl', url: '' },
  { src: '/attachments/udbhav_img/crown.png', label: 'crown', url: '' },
  { src: '/attachments/udbhav_img/so.png', label: 'so', url: '' },
  { src: '/attachments/udbhav_img/sa.png', label: 'sa', url: '' },
  { src: '/attachments/udbhav_img/rs.png', label: 'rs', url: '' },
  { src: '/attachments/udbhav_img/ex.png', label: 'ex', url: '' },
  { src: '/attachments/udbhav_img/vawe.png', label: 'ex', url: '' },
  { src: '/attachments/udbhav_img/vgs.png', label: 'ex', url: '' },
];
// These three are shown above the UDBHAV title, so they are left out of the scrolling strip.
const TOP_LOGO_SRCS = [
  '/attachments/udbhav_img/kc.png',
  '/attachments/udbhav_img/exccell.png',
  '/attachments/udbhav_img/tg.webp',
];
const SCROLL_BRANDS = BRANDS.filter((b) => !TOP_LOGO_SRCS.includes(b.src));
const BRAND_ROW = [...SCROLL_BRANDS, ...SCROLL_BRANDS];

const EVENTS = [
  {
    name: 'UDBHAV HACKATHON',
    tag: 'Computer Science & Applications',
    regUrl: 'https://hackathon.futureskillsindia.com/',
    cardUrl: 'https://hackathon.futureskillsindia.com/',
    c1: '#2a2a2e',
    c2: '#7a1418',
    img: 'https://images.unsplash.com/photo-1758873268745-dd2cf0d677b5?q=80&w=1332&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=NHwxMjA3fDA%3D',
    info: {
      dept: 'Department of Computer Science & Applications',
      subsKicker: 'CODESPARK Themes',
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
      pdfs: [
        { label: 'Hackathon Guidelines', url: '/attachments/udbhav_img/udbhav hackthon ..pdf' },
      ],
    },
  },
  {
    name: 'UDBHAV PRABANDH',
    tag: 'Commerce Management',
    regUrl: 'https://hackathon.futureskillsindia.com/udbhav/register.php',
    c1: '#3b1d6e',
    c2: '#1e7a3a',
    img: 'https://images.unsplash.com/photo-1552664730-d307ca884978?auto=format&fit=crop&w=400&q=60',
    info: {
      dept: 'Department of Commerce & Management',
      list: ['Business Quiz', 'Stock Game', 'Idea Generation', 'Market Makers', 'Young Manager'],
      subs: ['Business Quiz', 'Stock Game', 'Idea Generation', 'Market Makers', 'Young Manager'],
      pdfs: [
        { label: 'Prabandh Guidelines', url: '/attachments/udbhav_img/UDBHAV PRABANDH.pdf' },
      ],
    },
  },
  {
    name: 'UDBHAV RASAYAN',
    tag: 'Bio-Technology & Chemistry',
    regUrl: 'https://hackathon.futureskillsindia.com/udbhav/register.php',
    c1: '#1f6fc2',
    c2: '#b9dcff',
    img: 'https://images.unsplash.com/photo-1532187863486-abf9dbad1b69?auto=format&fit=crop&w=400&q=60',
    info: {
      dept: 'Biotechnology & Chemistry',
      subsKicker: 'Competitions',
      subs: [
        'Molecule Master',
        'Machine Periodic Table',
        'Cell Creation Challenge',
        'Microworld Explorer',
      ],
      pdfs: [
        { label: 'Rasayan Competition Booklet', url: '/attachments/udbhav_img/Udhbav Rasayan.pdf' },
      ],
    },
  },
  {
    name: 'UDBHAV SYNTRON',
    tag: 'Electronics',
    regUrl: 'https://hackathon.futureskillsindia.com/udbhav/register.php',
    c1: '#1a0508',
    c2: '#c4202a',
    img: 'https://images.unsplash.com/photo-1517077304055-6e89abbf09b0?auto=format&fit=crop&w=400&q=60',
    info: {
      dept: 'Department of Electronics',
      subsKicker: 'Events',
      subs: ['Circuit Making (Circuitrix)', 'AI Humanoid Robotics: RoboWarz'],
      pdfs: [
        { label: 'Electronics Fest Guidelines', url: '/attachments/udbhav_img/udbhav syntron.pdf' },
      ],
    },
  },
  {
    name: 'UDBHAV SYNAPSE',
    tag: 'Bio-Tech, Chemistry & Electronics',
    regUrl: 'https://hackathon.futureskillsindia.com/udbhav/register.php',
    c1: '#4a2a10',
    c2: '#f0a040',
    img: 'https://plus.unsplash.com/premium_photo-1663100735245-51b57fe1e24a?w=500&auto=format&fit=crop&q=60&ixlib=rb-4.1.0&ixid=NHwxMjA3fDA%3D',
    info: {
      dept: 'Bio-Tech, Chemistry & Electronics',
      desc: 'The science Expo',
      pdfs: [
        { label: 'Synapse Science Expo Guidelines', url: '/attachments/udbhav_img/udbhav synapse.pdf' },
      ],
    },
  },
  {
    name: 'UDBHAV PRAGNA',
    tag: 'Debating & Quiz Club',
    regUrl: 'https://hackathon.futureskillsindia.com/udbhav/register.php',
    c1: '#2a0a0e',
    c2: '#8c1c22',
    img: 'https://images.unsplash.com/photo-1524178232363-1fb2b075b655?auto=format&fit=crop&w=400&q=60',
    info: {
      dept: 'Debating & Quiz Club',
      subsKicker: 'Events',
      subs: ['CREATIVE EXPRESSIONS', 'MIND MASTERS', 'STORY SPARKS '],
      pdfs: [
        { label: 'Fine & Literary Arts Guidelines', url: '/attachments/udbhav_img/udbhav pragna.pdf' },
      ],
    },
  },
  {
    name: 'UDBHAV KALA',
    tag: 'Dramatic Association',
    regUrl: 'https://hackathon.futureskillsindia.com/udbhav/register.php',
    c1: '#ffbf00',
    c2: '#2b7fb8',
    img: 'https://images.unsplash.com/photo-1503095396549-807759245b35?auto=format&fit=crop&w=400&q=60',
    info: {
      dept: 'Dramatic',
      subs: [
        'MOVIE & SPORTS QUIZ',
        'TREASURE HUNT',
        '',
        'SOLO AND GROUP DANCE',
        'SOLO AND GROUP SINGING',
        'RAMP WALK',
      ],
      pdfs: [
        { label: 'Kala Guidelines', url: '/attachments/udbhav_img/UDBHAV KALA.pdf' },
      ],
    },
  },
  {
    name: 'UDBHAV YUKTHI',
    tag: ' Computer Science & Applications',
    regUrl: 'https://hackathon.futureskillsindia.com/udbhav/register.php',
    c1: '#f4f1ea',
    c2: '#7b2fb0',
    img: 'https://images.unsplash.com/photo-1504384308090-c894fdcc538d?auto=format&fit=crop&w=400&q=60',
    info: {
      dept: ' Computer Science',
      subsKicker: 'Events',
      subs: ['UI/UX Design Challenge', 'Code Clash', 'Tech Quiz'],
      pdfs: [
        { label: 'Yukthi Guidelines', url: '/attachments/udbhav_img/Udbhav Yukthi.pdf' },
      ],
    },
  },
];

/* Content for each event page, taken from the event PDFs. */
const ACCENTS = ['#ff2d7a', '#9d6bff', '#ffc83d', '#3ddbd9', '#7cff6b', '#ff8a3d'];

const EVENT_PAGES = {
  'UDBHAV HACKATHON': {
    subtitle: 'CODESPARK-2027',
    dept: 'Department of Computer Science & Applications',
    quick: [
      ['Team size', '3 per group'],
      ['Who can join', 'Students, innovators & entrepreneurs, same or different college'],
      
    ],
    sections: [
      {
        title: 'How to take part',
        rules: ['Form a group of 3 and choose one of the themes below.'],
      },
      {
        title: 'Technology & Intelligent Systems',
        rules: [
          'AI & Machine Learning: smart systems, predictive models and neural networks.',
          'Internet of Things (IoT): smart campus solutions, wearables and waste tracking.',
          'Quantum Cryptography: quantum-safe encryption and secure communication.',
        ],
      },
      {
        title: 'Digital Security & Financial Innovation',
        rules: [
          'Cybersecurity & Privacy: secure applications, phishing protection and threat detection.',
          'Blockchain & FinTech: smart contracts, decentralised applications and digital trust systems.',
        ],
      },
      {
        title: 'Software, Data & Innovation',
        rules: [
          'Web & App Development: user-friendly applications, portals and offline-first mobile experiences.',
          'Data Science & Analytics: data visualisation, dashboards, social media analysis and predictions.',
          'Open to All New Ideas: creative, out-of-the-box solutions for real-world challenges.',
        ],
      },
    ],
  },

  'UDBHAV PRABANDH': {
    dept: 'Department of Commerce & Management',
    quick: [
      ['Team size', '3 per team '],
      
    
    ],
    sections: [
      {
        title: 'Business Quiz',
        meta: 'Team of 3',
        rules: [
          '3 members per a team',
          
          'Malpractice of teams can lead to disqualify.',
          'College Identity is compulsory.',
          'Electronic gadgets are strictly prohibited.',
          'Quiz master decision will be final.',
          
          'Questions related to CEO,BUSINESS,BRAND LOG',
        ],
      },
      {
        title: 'Stock Game',
        meta: 'Team of 3',
        rules: [
          ' 3 members per a team',
          
          'Malpractice of teams can lead to disqualify.',
          'College Identity is compulsory.',
          'Judge decision will be final.',
          
        ],
      },
      {
        title: 'Idea Generation',
        meta: 'Team of 3',
        rules: [
          '3 members per a team',
          
          'Specific time will be provided for each team',
          'College Identity is compulsory.',
          'PPTs is Allowed and Charts will arrange by Participants themself ',
          'Judge decision will be final.',
          
        ],
      },
      {
        title: 'Market Makers',
        meta: 'Team of 3',
        rules: [
          ' 3 members per a team',
          
          'Specific time will be provided for each team',
          'College Identity is compulsory.',
          
          'Judge decision will be final.',
          
        ],
      },
      {
        title: 'Young Manager',
        meta: 'Individual',
        rules: [
          '1 members per a team',        
          'College Identity is compulsory.',
          'Judge decision will be final.',
          
        ],
      },
    ],
  },

  'UDBHAV RASAYAN': {
    dept: 'Biotechnology & Chemistry',
    quick: [
      ['Format', 'Group & Individual Events'],
  
    ],
    sections: [
      {
        title: 'Molecule Master',
        meta: 'Group of 3 · Make molecules with ball-and-stick models',
        rules: [
          'Each participant or team must prepare molecular models using ball-and-stick materials.',
          'Participants can select molecules from organic, inorganic, and bioinorganic chemistry.',
          ' Models must represent the correct molecular geometry and bonding arrangements.',
          'Participants should complete their models within the allotted time.',
          'Participants should label the name of the molecule.',
        ],
      },
      {
        title: 'Machine Periodic Table',
        meta: 'Group of 3 · Form words using element symbols',
        rules: [
          'Participants must form meaningful words using the symbols of chemical elements from the periodic table within the given time.',
          'Each word must be made by combining two or more element symbols.',
          'Only officially recognised chemical element symbols are allowed.',
          'Element symbols must be written with the correct capitalization (e.g., H, He, Na, Cl).',
          'Participants must display the formed word along with the corresponding element names and symbols.',
        ],
      },
      {
        title: 'Cell Creation Challenge',
        meta: 'Team of up to 3 · Build a cell model on site',
        rules: [
          'Each team shall consist of a maximum of three participants.',
          'Participants must construct a model of a plant, animal, or microbial cell on-site within the stipulated time, ensuring accurate representation and labelling of cellular components.',
          'Participants must bring their own craft materials and other necessary accessories.',
          'Ready-made or pre-assembled commercial models are strictly prohibited.',
        ],
      },
      {
        title: 'Microworld Explorer',
        meta: 'Individual · Identify microscopic specimens',
        rules: [
          'Participation is strictly individual',
          'Microscopes and prepared microscopic slides will be provided by the organizers.',
          'Participants must observe and identify the given specimens within the stipulated time.',
          'Participants must record the name of each specimen and its identifying feature.',
        ],
      },
    ],
  },

  'UDBHAV SYNTRON': {
    dept: 'Physics & Electronics',
    quick: [
      
   
    ],
    sections: [
      {
        title: 'CIRCUIT MAKING COMPETITION (Circuitrix)',
        meta: 'Objective: To test students: practical knowledge, creativity and troubleshooting skills in designing and assembling electronic circuits',
        rules: [
          'Students can participate individually or in teams of 3 members',
          'Participants must complete the circuit within the allotted time.',
          'Participants must explain the working principle of their circuit.',
          'Ready-made circuits are not permitted.',
          'Any unsafe electrical connections will lead to disqualification',
        ],
      },
      {
        title: 'ROBOX CHALLENGES',
        meta: 'ROBOWARZ (Physical Robot Challenges) · Physical AI Humanoid Hackathon (BonicBot AI)',
        tables: [
          {
            head: ['ROBOWARZ · Physical Robot Challenges'],
            rows: [['Robo Race'], ['Robo Football'], ['Line Following Robot (LFR) Challenge']],
          },
          {
            head: ['Physical AI Humanoid Hackathon (BonicBot AI)'],
            rows: [
              ['Programming Platforms: A. Visual Programming – Blockly · B. Python Programming'],
              ['Problem Statements A. Industrial Warehouse: Smart Inventory & QR/ArUco Shelf Auditor; Gesture-Controlled Material Assistant'],
              ['Problem Statements B. Healthcare: Autonomous Patient Sorting & Reception Bot; Fall Detection & Emergency Alert Companion; Visual Medication Reminder Assistant'],
              ['Problem Statements C. Domestic: Smart Home Guest Verification; Interactive Fitness & Posture Coach; Assistive Gesture-to-Speech Companion'],
              ['Camera Vision Focus Areas: Detection, Recognition, and Autonomous Response (Face, Gesture, Pose, Color, and QR/ArUco Tracking)'],
            ],
          },
        ],
      },
      {
        title: 'GUIDELINES FOR ROBOWARZ (DIY Robot Specifications)',
        meta: 'Robot Specifications · Rules & Regulations',
        tables: [
          {
            head: ['Specification', 'Details'],
            rows: [
              ['Max Dimensions', '30 cm (L) × 25 cm (W) × 25 cm (H)'],
              ['Max Weight', '3 kg'],
              ['Battery Capacity', 'Max 12V, 5000 mAh'],
              ['Power Source', 'Rechargeable Battery'],
              ['Control', 'Remote or Onboard Controller'],
              ['Drive System', '2-Wheel / 4-Wheel Drive'],
              ['Safety', 'No sharp edges / exposed wires'],
            ],
          },
        ],
        subList: {
          title: 'Rules & Regulations',
          items: [
            'Follow arena boundaries and event rules.',
            'Use an approved robot within battery and dimension limits.',
            'No harmful or dangerous components.',
            'Team size: 1–3 members.',
            'Fair play – no remote interference.',
          ],
        },
      },
    ],
  },

  'UDBHAV SYNAPSE': {
    dept: 'Bio-Tech, Chemistry & Electronics',
    quick: [
      ['Team size', '3 participants'],
      ['Eligible', 'Degree & PG students'],
    
    ],
    sections: [
      {
        title: 'Science Expo: rules',
        rules: [
          'Register your project before the deadline.',
          'Projects must be original and show scientific creativity.',
          'Build your own models and presentations; ready-made commercial models are not encouraged.',
          'Bring all materials needed to display your project.',
          'Models must be safe, eco-friendly and cost-effective.',
          'Hazardous chemicals, open flames, explosives and unsafe electrical setups are strictly prohibited.',
          'Keep discipline and keep your exhibition area clean.',
        ],
      },
      {
        title: 'Categories of participation',
        rules: [
          'Chemistry Innovations: green chemistry, water purification, natural products, chemical sensors, sustainable materials.',
          'Physics & Electronics: renewable energy, smart devices, magnetism, smart agriculture, automation and digital applications.',
          'Life Sciences & Biotechnology: human health awareness, biotechnology, microbiology, agriculture, biodiversity.',
          'Environmental Science: waste management, vermicomposting, pollution control, water conservation, eco-friendly technologies.',
        ],
      },
    ],
  },

  'UDBHAV PRAGNA': {
    dept: 'Debating & Quiz Club',
    quick: [
      ['Type', 'Individual events'],
      ['Language', 'English only (speaking & writing)'],
    ],
    /* num: a number shows in the badge of the first section of each pair;
       num: 0 leaves the badge of the second section of each pair empty. */
    sections: [
      {
        title: 'Creative Expressions:JAM (Just A Minute)  (Round-1)',
        num: 1,
        meta: 'Individual · English only',
        rules: [
          'Each participant will be given a topic on the spot.',
          'Participants will get 15 minutes for preparation',
          'Each participant must speak for one minute on the given topic.',
          'Participants should speak continuously without unnecessary pauses or repetition.',
          'Avoid grammatical errors, irrelevant points and lengthy introductions.',
          'The use of mobile phones or written notes is not permitted.',
          'The decision of the judges will be final.',
          'Medium of preferable language is English only.',
        ],
      },
      {
        title: 'News Decode(Round-2 )',
        num: 0,
        meta: 'Individual · English only',
        rules: [
          'Each participant will be provided with a newspaper article or a selected newspaper clipping.',
          'Participants will be given 10 minutes to read and understand the article',
          'Each participant must explain the article in their own words within 3 minutes.',
          'The explanation should cover: ❖ What is the news about?❖ Who is involved?❖ When and where did it happen?  ❖ Why is it important?   ❖ What is its impact on society?',
          'Participants should present the main facts without simply reading the article.',
          'Personal opinions or suggestions may be added wherever relevant.',
          'Participants must maintain clarity, accuracy and originality.',
          'The use of mobile phones or external assistance is not permitted.',
          'The decision of the judges will be final.',
          'Medium of preferable language is English only',
        ],
      },
      {
        title: 'Mind Masters: Sudoku (Round 1)',
        num: 2,
        meta: 'Individual',
        rules: [
          'Solve the puzzles independently within the allotted time.',
          'Sudoku puzzles will be given to each participant by the organisers only',
          'The grid must be filled with the numbers 1 to 9. Each row, each column and each 3×3 box must contain every number from 1 to 9 without repetition.',
          'The puzzle must be completed within the allotted time.',
          'The winner will be decided on accuracy and the time taken to complete the grid.',
          'Mobile phones, calculators and electronic devices are prohibited.',
          'In case of a tie, a tie-breaker puzzle will be given.',
          'Participants will be disqualified for malpractice.',
          'The decision of the judges is final.',
        ],
      },
      {
        title: 'Maths Puzzles (Round-2)',
        num: 0,
        meta: 'Individual',
        rules: [
          'This is an individual event. Teams or groups are not allowed.',
          'The organisers will give the puzzles to each participant.',
          'Participants must solve the puzzles independently within the allotted time.',
          'Answers must be written clearly on the paper provided.',
          'Electronic gadgets, calculators and phones are not allowed.',
          'The winner will be decided on correctness, logical reasoning and completion on time.',
          'In case of a tie, an additional puzzle will be given.',
          'Participants will be disqualified for malpractice.',
          'The decision of the judges is final.',
        ],
      },
      {
        title: 'Story Sparks: Storytelling (Round-1)',
        num: 3,
        meta: 'Individual · 3–5 minutes',
        rules: [
          'Participants will be given a theme or may choose their own story, as decided by the organisers.',
          'The story must be original or presented in the participants own narrative style',
          'Each participant will be given 3–5 minutes to narrate the story.',
          'The story should have a clear beginning, middle and conclusion.',
          'Participants may use voice modulation, facial expressions and appropriate gestures.',
          'Props and visual aids may be permitted only with prior approval.',
          'Reading directly from a paper or mobile phone is not encouraged.',
          'The story should convey an interesting message, idea or takeaway.',
          'Inappropriate, offensive or discriminatory content is not permitted.',
          'Exceeding the time limit may result in deduction of marks.',
          'The judges decision will be final.',
        ],
      },
      {
        title: 'Headline Challenge (Round -2)',
        num: 0,
        meta: 'Individual · 3-5 minutes',
        rules: [
          'Participants will be provided with a news report, photograph or brief description of an incident.',
          'Each participant must create an appropriate and attractive headline based on the given content.',
          'Participants will be given 3-5  minutes to complete the task.',
          'A maximum of three alternative headlines may be submitted for each given item.',
          'Headlines must be short, meaningful, catchy and relevant.',
          'Participants should ensure that headlines accurately reflect the given information.',
          'Misleading, exaggerated or offensive headlines are not permitted.',
          'Participants must create headlines independently.',
          'The use of mobile phones and internet is not permitted',
          'The judges decision will be final.',
        ],
      },
    ],
  },

  'UDBHAV KALA': {
    dept: 'Dramatic Association',
    quick: [
      ['Team size', 'Varies by event'],
     
    
    ],
    sections: [
      {
        title: 'Movie & Sports Quiz',
        meta: 'Team of 3 ',
        rules: [
          'Questions are on movies and sports.',
          'Electronic gadgets are strictly prohibited.',
          'College identity is compulsory.',
          'The quiz master’s decision is final.',
        ],
      },
      {
        title: 'Treasure Hunt',
        meta: 'Team of 3',
        rules: [
          'Every team receives the first clue from the organisers.',
          'Solve each clue in order to find the next location.',
          'Complete the hunt within the allotted time.',
          'Do not damage or disturb any property, and do not take clues from other teams.',
          'Mobile phones and the internet are not allowed unless the organisers permit them.',
        ],
      },
      {
        title: 'Reel IT',
        meta: '3 members per team ·  own smartphones, cameras - their own internet connectivity',
        rules: [
          'Team Size: Each team must consist of 3 members.',
          'Theme: College Event Vibe.',
          'Duration: The final reel must be between 30 and 60 seconds.',
          'Time Limit: Participants will be given approximately 24 hours to shoot and edit their reels.',
          'Competition Rounds: The competition will have only one round.',
          'Original Content: Participants must create original content during the event.',
          'Shooting Equipment: Participants are free to use smartphones or cameras.',
          'Same-Day Production: Both shooting and editing must be completed on the event day.',
          'Prohibited Content: Previously created videos, downloaded clips or AI content are strictly prohibited',
                  ],
      },
      {
        title: 'Solo & Group Dance',
        meta: 'Group of 4 or 6 ',
        rules: ['Performance time is 4 to 6 minutes.', 'College identity is compulsory.', 'The judge’s decision is final.'],
      },
      {
        title: 'Ramp Walk',
        meta: '1 member per team ',
        rules: ['College identity is compulsory.', 'The judge’s decision is final.'],
      },
      {
        title: 'Solo & Group Singing',
        meta: 'Group of 2 or 3 · ',
        rules: ['Performance time is 3 or 5 minutes.', 'College identity is compulsory.', 'The judge’s decision is final.'],
      },
    ],
  },

  'UDBHAV YUKTHI': {
    dept: 'Department of Computer Science',
    quick: [
      ['Eligibility', 'UG & PG students'],
    
    ],
    sections: [
      {
        title: 'UI/UX Design Challenge',
        meta: 'Imagine • Design • Create • Innovate',
        rules: [
          'Team Size 3 Participants (Group Event)',
          
          'Number of Rounds 2',
          'Eligibility UG & PG Students',
        ],
      },
      {
        title: 'Code Clash',
        meta: 'Hack • Solve • Win',
        rules: [
          'Team Size 1 Participant (Individual event)',
          
          'Number of Rounds 1',
          'Eligibility UG & PG Students',
        ],
      },
      {
        title: 'Tech Quiz',
        meta: 'Think • Answer • Excel',
        rules: [
          'Team Size 3 Participants (Group Event)',
          
          'Number of Rounds 4',
          'Eligibility UG & PG Students',
        ],
      },
    ],
  },
};

const getEventContent = (ev) => EVENT_PAGES[ev.name] || { dept: ev.tag, quick: [], sections: [] };

/* Fades its section in once it scrolls into view. */
function Reveal({ className = '', id, children }) {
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
    <section id={id} ref={ref} className={`reveal${inView ? ' in' : ''} ${className}`}>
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
    // Target: 7 January 2027, 00:00 IST.
    const target = new Date('2027-01-07T00:00:00+05:30');
    const pad = (n) => (n < 10 ? '0' + n : '' + n);
    let id;
    const tick = () => {
      const raw = target - new Date();
      if (raw <= 0) {
        clearInterval(id);
        setT({ d: '00', h: '00', m: '00', s: '00' });
        return;
      }
      let diff = Math.floor(raw / 1000);
      const d = Math.floor(diff / 86400);
      diff -= d * 86400;
      const h = Math.floor(diff / 3600);
      diff -= h * 3600;
      const m = Math.floor(diff / 60);
      diff -= m * 60;
      setT({ d, h: pad(h), m: pad(m), s: pad(diff) });
    };
    tick();
    id = setInterval(tick, 1000);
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
        <source data-src="/attachments/udbhav_img/lights_up.mp4" type="video/mp4" />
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
          href="/attachments/udbhav_img/lights_up.mp4"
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

/* Full colourful page for one event (opened when a card is clicked). */
function GuidelinePage({ ev, onClose }) {
  const page = getEventContent(ev);
  const coords = COORDINATORS[ev.name] || [];
  const regLink = ev.regUrl || REGISTER_URL;

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [onClose]);

  return createPortal(
    <div className="gx-overlay" role="dialog" aria-modal="true" aria-label={ev.name}>
      <div className="gx-page" style={{ '--c1': ev.c1, '--c2': ev.c2 }}>
        <header className="gx-hero">
          <div className="gx-blob gx-blob-a" aria-hidden="true" />
          <div className="gx-blob gx-blob-b" aria-hidden="true" />
          <button className="gx-close" type="button" onClick={onClose}>&times; Back To Events</button>
          <p className="gx-eyebrow">UDBHAV 2027 · {ev.tag}</p>
          <h1 className="gx-title">{ev.name}</h1>
          {page.subtitle && <h3 className="gx-subtitle">{page.subtitle}</h3>}
          {page.dept && <p className="gx-dept">{page.dept}</p>}
          {page.quick && page.quick.length > 0 && (
            <div className="gx-chips">
              {page.quick.map(([k, v], i) => (
                <div className="gx-chip" key={k} style={{ '--ac': ACCENTS[i % ACCENTS.length] }}>
                  <span>{k}</span>
                  <strong>{v}</strong>
                </div>
              ))}
            </div>
          )}
        </header>

        <main className="gx-body">
          {page.sections.map((sec, i) => {
            // sec.num undefined → show the section's position; num 0 → leave the badge empty.
            const numLabel =
              sec.num === undefined
                ? String(i + 1).padStart(2, '0')
                : sec.num
                  ? String(sec.num).padStart(2, '0')
                  : '';
            return (
              <section className="gx-sec" key={sec.title} style={{ '--ac': ACCENTS[(i + 1) % ACCENTS.length] }}>
                <div className="gx-sec-head">
                  <span className="gx-num">{numLabel}</span>
                  <div>
                    <h2>{sec.title}</h2>
                    {sec.meta && <p className="gx-meta">{sec.meta}</p>}
                  </div>
                </div>
                {(sec.tables || []).map((t, ti) => (
                  <table className="gx-table" key={ti}>
                    <thead>
                      <tr>{t.head.map((h, j) => <th key={j}>{h}</th>)}</tr>
                    </thead>
                    <tbody>
                      {t.rows.map((row, k) => (
                        <tr key={k}>{row.map((c, j) => <td key={j}>{c}</td>)}</tr>
                      ))}
                    </tbody>
                  </table>
                ))}
                {sec.rules && sec.rules.length > 0 && (
                  <ol className="gx-rules">
                    {sec.rules.map((r, k) => (
                      <li key={k}>{r}</li>
                    ))}
                  </ol>
                )}
                {sec.subList && (
                  <>
                    <p className="gx-sub-h">{sec.subList.title}</p>
                    <ul className="gx-sub-list">
                      {sec.subList.items.map((r, k) => (
                        <li key={k}>{r}</li>
                      ))}
                    </ul>
                  </>
                )}
              </section>
            );
          })}

          {coords.length > 0 && (
            <section className="gx-sec gx-contact" style={{ '--ac': '#ffc83d' }}>
              <div className="gx-sec-head">
                <span className="gx-num">★</span>
                <div>
                  <h2>{coords.length > 1 ? 'Coordinators' : 'Coordinator'}</h2>
                </div>
              </div>
              <div className="gx-coords">
                {coords.map(([name, phone]) => (
                  <span key={name} className="gx-coord">
                    {name} · {phone}
                  </span>
                ))}
              </div>
            </section>
          )}

          <div className="gx-foot">
            <button className="gx-close gx-close-foot" type="button" onClick={onClose}>&times; Back TO Events</button>
            <a className="gx-reg" href={regLink} target="_blank" rel="noopener">Register now &rarr;</a>
          </div>
        </main>
      </div>
    </div>,
    document.body
  );
}

function EventSlider() {
  const stageRef = useRef(null);
  const [visible, setVisible] = useState(false);
  const [openIdx, setOpenIdx] = useState(null); // index of the event shown on its page

  useEffect(() => {
    const stage = stageRef.current;
    if (!stage) return;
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
    return () => io.disconnect();
  }, []);

  // Stop the page behind from scrolling while an event page is open.
  useEffect(() => {
    document.documentElement.classList.toggle('bk-lock', openIdx !== null);
    return () => document.documentElement.classList.remove('bk-lock');
  }, [openIdx]);

  // Browser Back while an event is open closes the event instead of leaving the site.
  useEffect(() => {
    const onPop = () => setOpenIdx(null);
    window.addEventListener('popstate', onPop);
    return () => window.removeEventListener('popstate', onPop);
  }, []);

  const openEvent = (i) => {
    window.history.pushState({ udbhavEvent: true }, '');
    setOpenIdx(i);
  };

  // Close via the page's buttons or Escape. Removes the history entry we added.
  const closeEvent = useCallback(() => {
    if (window.history.state && window.history.state.udbhavEvent) {
      window.history.back(); // popstate listener above clears openIdx
    } else {
      setOpenIdx(null);
    }
  }, []);

  const renderCard = (ev, i) => (
    <button
      key={ev.name}
      type="button"
      className="card"
      style={{ '--c1': ev.c1, '--c2': ev.c2, '--i': i }}
      aria-label={`${ev.name} — open details`}
      onClick={() =>
        ev.cardUrl
          ? window.open(ev.cardUrl, '_blank', 'noopener,noreferrer')
          : openEvent(i)
      }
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

        <div className="stage-grid" id="stage-grid">
          {EVENTS.map((ev, i) => renderCard(ev, i))}
        </div>
      </section>

      {openIdx !== null && EVENTS[openIdx] && (
        <GuidelinePage ev={EVENTS[openIdx]} onClose={closeEvent} />
      )}
    </>
  );
}

/* Common rules that apply to every event. Shown between "Take the Stage" and the admit ticket.
   A plain string is a rule; an object adds a highlighted date and a tap-to-call contact. */
const COMMON_GUIDELINES = [
  'Online / spot registration will be allowed.',
  'College ID card is compulsory.',
  'Participants should strictly follow the rules and regulations.',
  {
    text: 'Accommodation will be provided to outstation participants on prior information, on or before',
    date: '4/01/2027.',
    contact: { name: 'Sri. D. Pavan Kumar', phone: '8885140866' },
  },
  'Participants taking part in multiple events should ensure that event timings do not clash.',
  'Lunch will be provided.',
  'Judge’s decision is final.',
];

const REGISTRATION_FEES = [
  { label: 'Individual event', fee: '₹100' },
  { label: 'Group event', fee: '₹150' },
  { label: 'Hackathon (CodeSpark)', fee: '₹600' },
];

function CommonGuidelines() {
  const accents = ['#ff2d7a', '#9d6bff', '#ffc83d', '#3ddbd9', '#7cff6b', '#ff8a3d', '#ff5fa2', '#b794ff'];
  return (
    <Reveal id="guidelines" className="cg-section">
      <div className="cg-head">
        <p className="cg-eyebrow">Before you register</p>
        <h2 className="cg-title">
        <span>Guidelines</span>
        </h2>
      </div>

      <div className="cg-box">
        <div className="cg-fee">
          <h3>Registration fee</h3>
          <ul className="cg-fees">
            {REGISTRATION_FEES.map((f) => (
              <li key={f.label}>
                <span>{f.label}</span>
                <strong>{f.fee}</strong>
              </li>
            ))}
          </ul>
        </div>

        <ol className="cg-list">
          {COMMON_GUIDELINES.map((g, i) => {
            const item = typeof g === 'string' ? { text: g } : g;
            return (
              <li className="cg-item" key={item.text}>
                <span className="cg-num" style={{ '--ac': accents[i % accents.length] }}>
                  {String(i + 1).padStart(2, '0')}
                </span>
                <p>
                  {item.text}
                  {item.date && <strong className="cg-date"> {item.date}</strong>}
                  {item.contact && (
                    <>
                      {' '}
                      <a className="cg-call" href={`tel:${item.contact.phone}`}>
                        ☎ {item.contact.name} · {item.contact.phone}
                      </a>
                    </>
                  )}
                </p>
              </li>
            );
          })}
        </ol>
      </div>
    </Reveal>
  );
}

/* Event schedule for both days. Opened from the "7 & 8 January 2027" pill in the hero. */
const SCHEDULE_DAYS = [
  {
    date: '7th January 2027',
    rows: [
       ['Reel It', '10.30 AM'],
      ['Young Managers', '11.00 AM'],
      ['Molecular Master', '11.00 AM'],
      ['Code Spark - 2027', '11.00 AM'],
      ['AI Humanoid Robotics Challenges', '11.00 AM'],
      ['Science Expo', '11.00 AM'],
      ['Idea Generation', '12.00 PM'],
      ['Market Markers', '01.30 PM'],
      ['Machine Periodic Table', '02.00 PM'],
      ['Business Quiz', '03.00 PM'],
      ['Mind Masters', '04.00 PM'],
      ['Solo Singing', '06.00 PM'],
      ['Group Singing', '06.00 PM'],
      ['Solo & Group Dance', '06.00 PM'],
    ],
  },
  {
    date: '8th January 2027',
    rows: [
      ['Stock Game', '10.00 AM'],
      ['UI/UX Design Challenge', '10.00 AM'],
      ['Reel It', '10.30 AM'],
      ['Cell Creation Challenge', '11.00 AM'],
      ['Code Clash', '11.30 AM'],
      ['Circuit Making', '12.00 PM'],
      ['Creative Expressions', '12.00 PM'],
      ['Tech Quiz', '01.30 PM'],
      ['Microworld Explorer', '02.00 PM'],
      ['Story Sparks', '03.00 PM'],
      ['Movie and Sports Quiz', '04.00 PM'],
      ['Treasure Hunt', '05.00 PM'],
      ['Group Dance', '06.00 PM'],
    ],
  },
];

function Schedule() {
  return (
    <Reveal id="schedule" className="sch-section">
      <div className="sch-head">
        <p className="sch-eyebrow">Plan your days</p>
        <h2 className="sch-title">
          Event <span>Schedule</span>
        </h2>
      </div>

      <div className="sch-days">
        {SCHEDULE_DAYS.map((day) => (
          <div className="sch-day" key={day.date}>
            <h3>UDBHAV 2027 · {day.date}</h3>
            <table className="sch-table">
              <thead>
                <tr>
                  <th>S.No</th>
                  <th>Event Name</th>
                  <th>Starting Time</th>
                </tr>
              </thead>
              <tbody>
                {day.rows.map(([name, time], i) => (
                  <tr key={name}>
                    <td className="sch-no">{i + 1}</td>
                    <td>{name}</td>
                    <td className="sch-time">{time}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ))}
      </div>
    </Reveal>
  );
}

/* Ticket face. Rendered once for the ticket and once per cut piece (pieces are decorative copies). */
function TicketFace({ inert = false }) {
  return (
    <div className="tk-face" aria-hidden={inert ? 'true' : undefined}>
      <div className="tk-main">
        <p className="tk-admit">ADMIT CARD · EVENT ACCESS</p>
        <h2 className="tk-title">
          UDBHAV <span>2027</span>
        </h2>
        <p className="tk-tagline">National Level Student Fest · #kbncollege</p>

        <div className="tk-info">
          <div>
            <span className="tk-label">Date</span>
            <span className="tk-value">7 &amp; 8 January 2027</span>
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

      <div className="tk-stub">
        <div className="tk-qr">
          <img src="/attachments/udbhav_img/qrcode.png" alt="Scan to register QR code" width={200} height={200} loading="lazy" />
        </div>
        <small>FOR MORE UPDATES</small>
      </div>
    </div>
  );
}

/* Admit ticket you cut by swiping across it. Every swipe adds a cut where it crossed;
   after 15 cuts the ticket resets. Keyboard: Enter / Space adds a cut. */
const TK_MAX_CUTS = 15;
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
      <p className="tk-hint">Swipe any direction to cut it · 15 cuts and it resets</p>
    </section>
  );
}

const eventJsonLd = {
  '@context': 'https://schema.org',
  '@type': 'Event',
  name: 'UDBHAV 2027 – National Level Student Fest',
  startDate: '2027-01-07',
  endDate: '2027-01-08',
  eventStatus: 'https://schema.org/EventScheduled',
  eventAttendanceMode: 'https://schema.org/OfflineEventAttendanceMode',
  location: {
    '@type': 'Place',
    name: 'KBN College',
    address: {
      '@type': 'PostalAddress',
      addressLocality: 'Vijayawada',
      addressRegion: 'Andhra Pradesh',
      addressCountry: 'IN',
    },
  },
  organizer: {
    '@type': 'EducationalOrganization',
    name: 'KBN College',
    url: 'https://udbhav.kbncollege.ac.in',
  },
  description:
    'National level student fest with hackathon, science expo, robotics, business quiz, debating, dance, singing, drama and design challenges.',
  url: 'https://udbhav.kbncollege.ac.in',
  image: 'https://udbhav.kbncollege.ac.in/attachments/udbhav_img/udbhav-logo.webp',
};

export default function Home() {
  const heroVideo = useRef(null);
  const [heroReady, setHeroReady] = useState(false);
  const [videoMissing, setVideoMissing] = useState(false);
  const markVideoMissing = useCallback(() => setVideoMissing(true), []);
  const [themeIdx, setThemeIdx] = useState(0);
  const theme = BG_THEMES[themeIdx];
  const [menuOpen, setMenuOpen] = useState(false);
  const ddRef = useRef(null);

  // Close the colour dropdown on outside click or Escape.
  useEffect(() => {
    if (!menuOpen) return undefined;
    const onDown = (e) => {
      if (ddRef.current && !ddRef.current.contains(e.target)) setMenuOpen(false);
    };
    const onKey = (e) => {
      if (e.key === 'Escape') setMenuOpen(false);
    };
    document.addEventListener('mousedown', onDown);
    document.addEventListener('touchstart', onDown, { passive: true });
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onDown);
      document.removeEventListener('touchstart', onDown);
      document.removeEventListener('keydown', onKey);
    };
  }, [menuOpen]);

  // Push the chosen colours into CSS variables on <html>.
  useEffect(() => {
    const root = document.documentElement.style;
    root.setProperty('--page-bg', theme.page);
    root.setProperty('--nav-bg', theme.nav);
    root.setProperty('--tile-bg', theme.tile);
    root.setProperty('--text-color', theme.text);
  }, [theme]);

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
      <style dangerouslySetInnerHTML={{ __html: css }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(eventJsonLd) }} />

      <div className="nav">
        <div className="l">
          <span className="dot" />
          <span className="sep">·</span>
          <span>#KBNCOLLEGE</span>
          <span className="sep">·</span>
        </div>
        <div className="r">
          <div className="bg-dd" ref={ddRef}>
            <button
              type="button"
              className="bg-dd-btn"
              aria-haspopup="listbox"
              aria-expanded={menuOpen}
              aria-label="Choose background colour"
              onClick={() => setMenuOpen((o) => !o)}
            >
              <span className="bg-dd-dot" style={{ background: theme.page }} />
              <span className="bg-dd-name">{theme.name}</span>
              <span className="bg-dd-caret" aria-hidden="true">▾</span>
            </button>
            {menuOpen && (
              <div className="bg-dd-menu" role="listbox" aria-label="Background colours">
                {BG_THEMES.map((t, i) => (
                  <button
                    key={t.name}
                    type="button"
                    role="option"
                    aria-selected={i === themeIdx}
                    className={`bg-dd-item${i === themeIdx ? ' is-active' : ''}`}
                    onClick={() => {
                      setThemeIdx(i);
                      setMenuOpen(false);
                    }}
                  >
                    <span className="bg-dd-dot" style={{ background: t.page }} />
                    {t.name}
                  </button>
                ))}
              </div>
            )}
          </div>
          <a
            href={INSTAGRAM_URL}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Instagram"
            title="Instagram"
          >
            <svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <rect x="3" y="3" width="18" height="18" rx="5" />
              <circle cx="12" cy="12" r="4" />
              <circle cx="17.5" cy="6.5" r="0.9" fill="currentColor" stroke="none" />
            </svg>
          </a>
        </div>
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
          <div className="hero-sponsor-logos">
            <img src="/attachments/udbhav_img/kc.png" alt="KC Overseas Education" loading="eager" />
            <img src="/attachments/udbhav_img/exccell.png" alt="Excell Broadband" loading="eager" />
            <img src="/attachments/udbhav_img/tg.webp" alt="Garini Satyanarayana Charities" loading="eager" />
          </div>
          <h1 style={{ position: 'absolute', width: 1, height: 1, overflow: 'hidden', clip: 'rect(0 0 0 0)', whiteSpace: 'nowrap' }}>
            UDBHAV 2027 – National Level Student Fest at KBN College, Vijayawada
          </h1>
          <img
            className="hero-title"
            src="/attachments/udbhav_img/udbhav-logo.webp"
            srcSet="/attachments/udbhav_img/udbhav-logo.webp 640w, /attachments/udbhav_img/udbhav-logo.webp 1100w, /attachments/udbhav_img/udbhav-logo.webp 1600w, /attachments/udbhav_img/udbhav-logo.webp 2200w"
            sizes="(max-width: 560px) 58vw, min(68vw, 1100px)"
            width={2200}
            height={1142}
            alt="UDBHAV 2027 National Level Student Fest logo"
          />
          <div className="btns">
            <a className="btn btn-primary" href="#stage">EVENTS</a>
            <a className="btn btn-outline btn-date reg-wrap" href="#schedule">
              7 &amp; 8 January 2027 Schedule 
              <span className="reg-tip" role="tooltip">Schedule Dates</span>
            </a>
            <a className="btn btn-outline btn-date1 reg-wrap" href={REGISTER_URL} target="_blank" rel="noopener">
              REGISTER
              <span className="reg-tip" role="tooltip">Register now</span>
            </a>
          </div>
          <a className="btn btn-outline btn-rules" href="#guidelines">General rules and guidelines</a>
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

      <Reveal className={videoMissing ? 'countdown no-video' : 'countdown'}>
        <div className="cc-left">
          <div className="cc-label">The Premiere</div>
          <CountdownVideo onMissing={markVideoMissing} />
          <p className="cc-sub">Opening day: 7 &amp; 8 January 2027</p>
        </div>
        <Countdown />
      </Reveal>

      <EventSlider />

      <CommonGuidelines />

      <Schedule />

      <Ticket />

      </main>

      <footer>
        <span>UDBHAV · 2027</span>
        <span>#KBNCOLLEGE</span>
        <span>7 &amp; 8 January 2027</span>
        <LiveCount />
      </footer>
    </>
  );
}
