/**
 * TapeStream — Agent Services Archive
 * 3D Wireframe VHS archive + CRT TV interface
 * Uses: Three.js, Lenis, GSAP, Barba, AOS, SweetAlert2, Anime.js, Luxon
 */

(function() {
  'use strict';

  // Debug start
  console.log('📼 TapeStream initializing...');

  // Global error handler so we see errors in console
  window.addEventListener('error', e => console.error('TapeStream error:', e.error || e.message));
  window.addEventListener('unhandledrejection', e => console.error('Unhandled rejection:', e.reason));

  // ====================
  //  THREE.JS BACKGROUND
  // ====================
  const THREE_CDN = 'https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js';
  if (typeof THREE === 'undefined') {
    console.error('Three.js not loaded — include CDN script before app.js');
    return;
  }

  const canvas = document.getElementById('bg3d');
  if (!canvas) return console.error('Canvas #bg3d missing');

  const scene = new THREE.Scene();
  scene.fog = new THREE.FogExp2(0x050505, 0.015);

  const camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: 'high-performance' });
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  } catch (e) {
    console.error('Three.js WebGL renderer failed – hiding canvas and continuing:', e);
    canvas.classList.add('render-failed');
  }
  camera.position.z = 40;

  // Cyan/amber/magenta/green lights – VHS vibes
  const lights = [];
  const lightColors = [0x33ff00, 0x00eeff, 0xff00ff, 0xffb000];
  const positions = [
    [20, 20, 20], [-20, -20, 20], [0, 20, -20], [-15, 10, 30]
  ];

  // Ambient + Point lights
  scene.add(new THREE.AmbientLight(0x33ff00, 0.25));
  positions.forEach((pos, i) => {
    const light = new THREE.PointLight(lightColors[i], 0.8 + Math.random() * 0.4, 100);
    light.position.set(...pos);
    lights.push({ light, speed: 0.4 + Math.random() * 0.6, offset: Math.random() * Math.PI * 2 });
    scene.add(light);
  });

  // Create 60+ floating VHS-style wireframe boxes (servers → tapes)
  const tapes = [];
  const colors = [0x33ff00, 0x00eeff, 0xff00ff, 0xffb000];
  const isMobile = window.innerWidth <= 768;
  const gridSize = isMobile ? 5 : 8, spacing = 4.5;

  function createWireframeBox(x, y, z, colorIdx) {
    const w = 2.2, h = 1.4, d = 0.4;
    const group = new THREE.Group();

    // Solid black core
    const solidGeo = new THREE.BoxGeometry(w, h, d);
    const solidMat = new THREE.MeshBasicMaterial({ color: 0x0a0a0a });
    const solid = new THREE.Mesh(solidGeo, solidMat);
    group.add(solid);

    // Glowing wireframe edges
    const edges = new THREE.EdgesGeometry(solidGeo);
    const edgeMat = new THREE.LineBasicMaterial({ color: colors[colorIdx], transparent: true, opacity: 0.95 });
    const line = new THREE.LineSegments(edges, edgeMat);
    group.add(line);

    // Small sphere screws at top corners
    const screwGeo = new THREE.SphereGeometry(0.06, 8, 8);
    const screwMat = new THREE.MeshBasicMaterial({ color: colors[colorIdx] });
    [-0.9, 0.9].forEach(xoff => {
      const s = new THREE.Mesh(screwGeo, screwMat);
      s.position.set(xoff, 0.55, 0.2);
      group.add(s);
    });

    group.position.set(x, y, z);
    return group;
  }

  // Populate grid with floating tapes
  for (let i = 0; i < isMobile ? 25 : 62; i++) {
    const col = i % gridSize;
    const row = Math.floor(i / gridSize);
    const x = (col - gridSize / 2) * spacing + (Math.random() - 0.5) * 1.2;
    const y = (row - gridSize / 2) * spacing + (Math.random() - 0.5) * 1.2;
    const z = (Math.random() - 0.5) * 30;
    const tape = createWireframeBox(x, y, z, Math.floor(Math.random() * colors.length));
    tapes.push(tape);
    scene.add(tape);
  }

  // Scanline plane (subtle)
  const scanGeo = new THREE.PlaneGeometry(200, 200);
  const scanMat = new THREE.MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: 0.02, side: THREE.DoubleSide });
  const scanPlane = new THREE.Mesh(scanGeo, scanMat);
  scanPlane.position.z = -40;
  scene.add(scanPlane);

  // Animation loop
  let time = 0;
  function animate() {
    requestAnimationFrame(animate);
    time += 0.008;

    // Lights: breathe
    lights.forEach(({ light, speed, offset }) => {
      light.intensity = 0.6 + 0.4 * Math.sin(time * speed + offset);
    });

    // Tapes: gentle rotation + drift + reset far z
    tapes.forEach((t, i) => {
      t.rotation.x = Math.sin(time + i * 0.2) * 0.12;
      t.rotation.y = Math.cos(time * 0.7 + i * 0.3) * 0.2;
      t.position.y += Math.sin(time * 0.5 + i * 0.4) * 0.002;
      t.position.z += 0.006;
      if (t.position.z > 30) t.position.z = -30;
    });

    // Scanlines scroll
    scanPlane.position.y -= 0.05;
    if (scanPlane.position.y < -100) scanPlane.position.y = 100;

    if (renderer) renderer.render(scene, camera);
  }
  animate();

  // Mouse parallax (camera sway)
  let mouseTarget = { x: 0, y: 0 };
  document.addEventListener('mousemove', e => {
    mouseTarget.x = (e.clientX / window.innerWidth - 0.5) * 2;
    mouseTarget.y = (e.clientY / window.innerHeight - 0.5) * 2;
  });

  // Use GSAP for smooth camera follow
  if (typeof gsap !== 'undefined') {
    gsap.ticker.add(() => {
      camera.position.x += (mouseTarget.x * 5 - camera.position.x) * 0.05;
      camera.position.y += (-mouseTarget.y * 5 - camera.position.y) * 0.05;
    });
  } else {
    // Fallback: direct lerp without ticker
    camera.position.x = mouseTarget.x * 5;
    camera.position.y = -mouseTarget.y * 5;
  }

  // onResize
  window.addEventListener('resize', () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
  });

  // LENIS
  let lenis = null;
  if (typeof Lenis !== 'undefined') {
    lenis = new Lenis({ duration: 1.2, easing: t => Math.min(1, 1.001 - Math.pow(2, -10 * t)) });
    function raf(time) { lenis.raf(time); requestAnimationFrame(raf); }
    requestAnimationFrame(raf);

    // Nav anchor links
    document.querySelectorAll('nav a[href^="#"]').forEach(a => {
      a.addEventListener('click', e => {
        e.preventDefault();
        const el = document.querySelector(a.getAttribute('href'));
        if (el) lenis.scrollTo(el, { offset: 0 });
      });
    });
  } else {
    console.warn('Lenis not loaded – smooth scroll disabled.');
  }

  // ====================
  //  GSAP + AOS + ScrollTrigger
  // ====================
  if (typeof gsap === 'undefined' || typeof ScrollTrigger === 'undefined') {
    console.warn('GSAP or ScrollTrigger missing – scroll animations disabled.');
  } else {
    gsap.registerPlugin(ScrollTrigger, ScrollToPlugin);

    // Nav background appears on scroll
    ScrollTrigger.create({
      start: '100px top',
      onUpdate: self => {
        const nav = document.getElementById('nav');
        if (self.direction === 1) {
          gsap.to(nav, { backgroundColor: 'rgba(0,0,0,0.85)', backdropFilter: 'blur(12px)', duration: 0.3 });
        } else {
          gsap.to(nav, { backgroundColor: 'transparent', backdropFilter: 'none', duration: 0.3 });
        }
      }
    });

    // Home section titles entrance
    gsap.from('h2[data-aos="zoom-in"]', { duration: 2.2, opacity: 0, x: -100, ease: 'power4.out', delay: 0.6 });
  }

  // AOS init
  if (typeof AOS !== 'undefined') {
    AOS.init({ duration: 900, once: true, offset: 120, easing: 'ease-out-cubic' });
  } else {
    console.warn('AOS not loaded – scroll animations disabled');
    // Fallback: immediately show all elements
    document.querySelectorAll('[data-aos]').forEach(el => {
      el.style.opacity = 1;
      el.style.transform = 'none';
    });
  }

  // Safety net: after 1.5s, force-show any remaining hidden AOS elements
  setTimeout(() => {
    document.querySelectorAll('[data-aos]').forEach(el => {
      // Use element.style.opacity (inline value from AOS init) rather than
      // getComputedStyle – the page's own inline CSS forces opacity:1 !important
      // and would make getComputedStyle always report '1', masking hidden elements.
      if (el.style.opacity === '0' || el.dataset.aos) {
        el.style.opacity = 1;
        el.style.transform = 'none';
      }
    });
    // Same treatment for grid items that AOS didn't animate
    document.querySelectorAll('.grid-child:not(.visible)').forEach(item => {
      item.classList.add('visible');
      item.style.opacity = 1;
      item.style.transform = 'none';
    });
  }, 1500);

  // ====================
  //  DATA: All Services
  // ====================
  const categories = [
    {
      title: "📅 Calendar & Scheduling",
      id: "calendar",
      color: "amber",
      services: [
        { name: "Nylas Agent Accounts", desc: "Agent-owned calendars with email+calendar grant. Sends invites from agent@yourcompany.com, auto-RSVPs, webhook triggers.", pricing: "Usage-based" },
        { name: "Cronofy", desc: "Real-time availability across Google/Microsoft/Apple calendars. GDPR/SOC2 compliant, best for ATS/scheduling products.", pricing: "Tiered" },
        { name: "Calendly", desc: "Scheduling links + event management. MCP server available via Composio CLI.", pricing: "Free tier + paid" },
        { name: "Google Calendar API", desc: "Native Google Calendar access. Free but Google-only. Requires per-provider for Outlook/Exchange.", pricing: "Free" },
        { name: "Microsoft Graph Calendar", desc: "Full Outlook/Exchange integration. More complex OAuth, better for enterprise M365 environments.", pricing: "Free tier" }
      ]
    },
    {
      title: "🗺️ Maps & Geocoding",
      id: "maps",
      color: "cyan",
      services: [
        { name: "Mapbox", desc: "Geocoding, maps, navigation with S3-compatible storage. 100K free monthly geocodes, best cost/feature balance.", pricing: "$0.75/1K (first 100K)" },
        { name: "Google Maps Platform", desc: "94.2% rooftop accuracy best-in-class. Places API for POI, excellent outside cities but expensive.", pricing: "$5/1K + $200 credit/mo" },
        { name: "HERE Technologies", desc: "Batch processing, logistics, road-snapping. Dedicated batch API, enterprise delivery use-case ready.", pricing: "$0.83/1K (first 1M)" },
        { name: "OpenStreetMap", desc: "Fully open-source. You host tiles + Nominatim geocoder. No agent-native out-of-box, requires infra.", pricing: "Free (self-host)" }
      ]
    },
    {
      title: "🖋️ Document Signing",
      id: "signing",
      color: "magenta",
      services: [
        { name: "DocuSign IAM", desc: "Intelligent Agreement Management with Iris AI clause analysis, Maestro workflow engine, Salesforce Agentforce integration. MCP support coming 2026.", pricing: "Enterprise (custom)" },
        { name: "Penneo API", desc: "EU-focused eSignature platform, GDPR-compliant with document automation workflows. SMB friendly.", pricing: "Tiered" },
        { name: "SignWell API", desc: "Simple REST-based e-signatures with webhook callbacks. Lower scale, fewer agent-native integrations.", pricing: "Low-cost" }
      ]
    },
    {
      title: "🌤️ Weather",
      id: "weather",
      color: "amber",
      services: [
        { name: "open-meteo-mcp", desc: "Open-source MCP server: 7-day forecast, historical data, air quality, UV, alerts. Zero cost, zero setup — just npx.", pricing: "Free, unlimited" },
        { name: "Weathermap MCP", desc: "Visual weather map rendering + forecasts via MCP, integrates with Composio Tool Router for multi-app agents.", pricing: "Freemium" },
        { name: "OpenWeatherMap API", desc: "Legacy but widely used API – current weather + forecasts, dated error format, good for simple conditions.", pricing: "Free + paid" },
        { name: "Apify Weather Ensemble", desc: "82-model consensus ensemble with confidence intervals and NWS bias correction, 1.8°F MAE accuracy.", pricing: "Pay-per-use" }
      ]
    },
    {
      title: "💾 Cloud Storage",
      id: "storage",
      color: "cyan",
      services: [
        { name: "Cloudflare R2", desc: "S3-compatible object storage with ZERO egress fees. Perfect for read-heavy agent workloads serving assets/dumps.", pricing: "10 GB free + $0.015/GB" },
        { name: "Backblaze B2", desc: "Cheapest storage ($0.006/GB) with free egress via Cloudflare Bandwidth Alliance. Best for cold archives.", pricing: "$0.006/GB" },
        { name: "AWS S3", desc: "Industry standard (8.6/10 execution quality) but complex IAM and expensive egress ($0.09/GB). Only use within AWS.", pricing: "$0.023/GB + $0.09/GB egress" },
        { name: "Supabase Storage", desc: "Built-in bucket storage tied to Postgres tables. Simple, good for agent-generated images/PDFs alongside DB records.", pricing: "Included with project" }
      ]
    },
    {
      title: "🪙 Crypto & Web3",
      id: "crypto",
      color: "amber",
      services: [
        { name: "Coinbase AgentKit", desc: "Framework-agnostic programmable wallet actions for EVM + Solana across 30+ providers. MCP server included. x402 stablecoin payments fee-free.", pricing: "Open-source + gas" },
        { name: "CDP SDK", desc: "Coinbase Developer Platform wallet creation & management kit. Build revenue-generating agents. Base chain recommended for low fees.", pricing: "Open-source" },
        { name: "x402 Protocol", desc: "HTTP 402 Payment Required standard (Linux Foundation). Per-request USDC micropayments across chains.", pricing: "Gas fees only" },
        { name: "Stripe Issuing", desc: "Programmable virtual debit cards (Visa) with spend limits, merchant blocks, auto-destroy after single use.", pricing: "Issuer fees" }
      ]
    },
    {
      title: "📄 Document Processing & OCR",
      id: "docs",
      color: "magenta",
      services: [
        { name: "Apify Document Extractor", desc: "Deterministic text extraction from PDF, DOCX, images. RAG-ready chunking, provenance tracking, OCR fallback.", pricing: "$0.005 per doc" },
        { name: "PDF Text Extractor MCP", desc: "Bulk PDF-to-text MCP server with automatic scanned-PDF OCR detection, author/title metadata extraction.", pricing: "Pay-per-result" },
        { name: "TokenMix.ai", desc: "LLM router that dynamically selects best model per document type (Claude/Sonnet/Gemini/GPT-4o). 97.6% accuracy.", pricing: "Pay-per-use" }
      ]
    },
    {
      title: "👁️ Observability & Agent Tracing",
      id: "observability",
      color: "cyan",
      services: [
        { name: "LangSmith", desc: "Native tracing + evals for LangChain/LangGraph. Cost tracking, prompt versioning, zero-config integration.", pricing: "Freemium + paid" },
        { name: "Langfuse", desc: "MIT-licensed self-host or cloud. Full OpenTelemetry stack, best for open-source / self-hosted agent pipelines.", pricing: "MIT/self-host or cloud" },
        { name: "Arize Phoenix", desc: "RAG debugging first-class. Embedding drift detection, LLM evals, native OTLP. Best for ML teams.", pricing: "ELv2 + cloud" },
        { name: "Helicone", desc: "Proxy-based LLM monitoring. Change API base URL only. Caching + rate limiting + cost alerts.", pricing: "Freemium" },
        { name: "Braintrust", desc: "Evaluation-first quality: LLM-as-judge, pairwise comparisons, human annotation. $80M funded (Feb 2026).", pricing: "Enterprise" }
      ]
    },
    {
      title: "🎙️ Voice & AudioProcessing",
      id: "voice",
      color: "amber",
      services: [
        { name: "ElevenLabs", desc: "All-in-one: Flash v2.5 TTS at 75ms latency, Scribe v2 Realtime STT <150ms, full Conversational AI SDK. Best platform.", pricing: "Credits (Starter $5/mo)" },
        { name: "PlayHT", desc: "142 languages, unlimited characters on paid plans, instant voice cloning, quality close to ElevenLabs at better cost.", pricing: "$31/mo unlimited" },
        { name: "Deepgram", desc: "Ultra-low latency (100-250ms TTFB). Best for high-volume phone agent pipelines. $0.015/1K chars TTS extreme value.", pricing: "Pay-as-you-go" },
        { name: "OpenAI Realtime API", desc: "GPT-4o speech-to-speech generates output audio directly. No separate TTS. 300-600ms end-to-end latency.", pricing: "Pay-per-use" }
      ]
    },
    {
      title: "🛎️ Customer Support & Help Desk",
      id: "support",
      color: "magenta",
      services: [
        { name: "Zendesk AI", desc: "Enterprise helpdesk with 1,100+ integrations. AI Agents resolve and route tickets. Advanced tier required for API flows.", pricing: "$19-169/agent/mo + AI add-ons" },
        { name: "Intercom Fin", desc: "Conversational in-app agent. Best UX, per-resolution billing ($0.99/resolution). Pricey at scale but solid quality.", pricing: "$99/seat + $0.99/res" },
        { name: "Freshdesk Freddy AI", desc: "Best value in mid-market. ~60% of Zendesk capability at ~60% cost. $0.10/session for autonomous agent.", pricing: "$59/agent + $0.10/session" },
        { name: "Kustomer AI", desc: "Unified CRM timeline + all-in AI. No per-seat AI fees; per-conversation billing. Handles refunds/orders fully automated.", pricing: "Per-conversation" }
      ]
    },
    {
      title: "🌐 Translation & Localization",
      id: "translation",
      color: "cyan",
      services: [
        { name: "DeepL API", desc: "Best-in-class for European languages (German, French, Spanish, Dutch). Native glossaries, tone control, doc translation.", pricing: "€20/M chars Pro (500K/mo free)" },
        { name: "Google Translate API", desc: "250+ languages, Translation LLM (TLLM), adaptive translation. Best for remote languages + Asian markets.", pricing: "$20/M characters" },
        { name: "FlyByAPIs Translator", desc: "Same Google engine but flat-rate $0.01/M chars. Handles JSON/YAML, SRT/VTT subtitles, .strings, ARB files.", pricing: "$4.99/mo (100K req)" },
        { name: "OpenAI (GPT-4o)", desc: "Translation + cultural rewrite. More expensive but flexible for content pipelines beyond simple text replacement.", pricing: "Pay-per-use" }
      ]
    },
    {
      title: "🔍 Background Checks & Identity Verification",
      id: "background",
      color: "amber",
      services: [
        { name: "Checkr", desc: "API-first background screening (criminal, education, employment). 200+ ATS integrations. AI-assisted workflow acceleration.", pricing: "Pay-as-you-go" },
        { name: "Onfido (Entrust)", desc: "AI biometric ID verification with document scan. Global compliance (GDPR, SOC2). Strong in fintech KYC.", pricing: "Tiered" },
        { name: "Jumio", desc: "Real-time ID verification with liveness detection. 200+ countries, fraud prevention, broad doc support.", pricing: "Custom" },
        { name: "Trulioo", desc: "Largest global identity DB (5B+ identities). Batch-oriented API less agent-native but highly comprehensive.", pricing: "Tiered" }
      ]
    },
    {
      title: "📹 Video & Media Processing",
      id: "video",
      color: "magenta",
      services: [
        { name: "Cloudinary", desc: "Full lifecycle: transcoding, image optimization, CDN, transformations. API-first, good for agent-uploaded media.", pricing: "Free + paid" },
        { name: "Mux", desc: "Specialized video infra: upload, encode, stream, analytics. Clean API ideal for video-processing agents.", pricing: "Pay-as-you-go" },
        { name: "RunwayML", desc: "AI video generation + editing via API. In-painting, text-to-video for creative automated content pipelines.", pricing: "Credits/usage" },
        { name: "HeyGen", desc: "AI avatar presenter videos + translation with voice cloning. Great for automated video content production.", pricing: "Tiered" }
      ]
    }
  ];

  // ====================
  //  BUILD TAPES GRID UI
  // ====================
  const grid = document.getElementById('tapesGrid');
  const colorMap = {
    amber: 'text-amber-300 border-amber-700 hover:bg-amber-900/50',
    cyan: 'text-cyan-300 border-cyan-700 hover:bg-cyan-900/50',
    magenta: 'text-magenta-300 border-magenta-700 hover:bg-magenta-900/50'
  };

  categories.forEach((cat, i) => {
    const el = document.createElement('div');
    el.className = `grid-child p-6 bg-black/40 border ${colorMap[cat.color]} transition-all duration-300 transform hover:scale-105`;
    el.tabIndex = 0;
    el.innerHTML = `
      <div class="text-5xl mb-4">${cat.title.split(' ')[0]}</div>
      <h3 class="text-2xl font-bold mb-2 uppercase">${cat.title.split(' ').slice(1).join(' ')}</h3>
      <p class="terminal-body text-lg opacity-80" style="color: var(--${cat.color})">
        ${cat.services.length} services catalogued
      </p>
    `;
    el.onclick = () => openCategory(cat);
    el.onkeypress = e => { if (e.key === 'Enter') openCategory(cat); };
    grid.appendChild(el);
  });

  // Initial grid item animation detection with IntersectionObserver
  const gridItems = document.querySelectorAll('.grid-child');
  const gridObserver = new IntersectionObserver(entries => {
    entries.forEach((e, idx) => {
      if (e.isIntersecting) e.target.classList.add('visible');
    });
  }, { threshold: 0.2 });
  gridItems.forEach(el => gridObserver.observe(el));

  // Fallback: ensure all grid items visible after 2s even if observer fails
  setTimeout(() => {
    gridItems.forEach(item => {
      if (!item.classList.contains('visible')) {
        item.classList.add('visible');
        item.style.opacity = 1;
        item.style.transform = 'none';
      }
    });
  }, 2000);

  // NOTE: Lenis already initialized above. This block removed to avoid duplicate instance.

  // ====================
  //  GSAP ANIMATIONS
  // ====================
  if (typeof gsap === 'undefined' || typeof ScrollTrigger === 'undefined') {
    console.warn('GSAP / ScrollTrigger missing – some animations will not run.');
  } else {
    gsap.registerPlugin(ScrollTrigger, ScrollToPlugin);

    // Home section cards stagger on scroll into view
    ScrollTrigger.create({
      trigger: '#home',
      start: 'top center',
      onEnter: () => {
        gsap.fromTo('.service-tile', { opacity: 0, y: 60 }, { opacity: 1, y: 0, stagger: 0.2, duration: 0.8, ease: 'power3.out' });
      }
    });

    // Archive section heading
    gsap.from('#archive h2', {
      scrollTrigger: { trigger: '#archive', start: '-20% center' },
      y: 100, opacity: 0, duration: 1.2, ease: 'power3.out'
    });

    // Grid items fade in one by one with AOS-like effect
    gridItems.forEach((item, i) => {
      gsap.fromTo(item, { opacity: 0, y: 40, rotateX: -10 },
        {
          opacity: 1, y: 0, rotateX: 0,
          duration: 0.7, ease: 'power2.out',
          scrollTrigger: { trigger: item, start: 'top 90%' },
          delay: i * 0.07
        });
    });
  }

  // ====================
  //  SWEETALERT2 CONFIRM DIALOGS
  // ====================
  if (typeof Swal !== 'undefined') {
    window.confirmEject = (callback) => {
      Swal.fire({
        title: 'EJECT TAPE?',
        text: 'Return to archive index?',
        icon: 'warning',
        showCancelButton: true,
        confirmButtonText: 'EJECT',
        cancelButtonText: 'CANCEL',
        background: '#0a0a0a',
        color: '#33ff00',
        confirmButtonColor: '#ff00ff',
        cancelButtonColor: '#333333',
        fontFamily: 'VT323',
        titleFontSize: '2.2rem',
        confirmButtonClass: 'uppercase tracking-widest px-6 py-3',
        cancelButtonClass: 'uppercase tracking-widest px-6 py-3'
      }).then(r => { if (r.isConfirmed) callback(); });
    };
  }

  // ====================
  //  TV MODAL LOGIC
  // ====================
  const modal = document.getElementById('tvModal');
  const closeBtn = document.getElementById('closeTv');
  const screen = document.getElementById('screenContent');
  let isModalOpen = false;

  function openCategory(cat) {
    if (isModalOpen) return;
    isModalOpen = true;

    // Stop scroll+Lenis while modal open
    if (lenis) lenis.stop();

    const now = typeof luxon !== 'undefined' ? luxon.DateTime.now().toFormat('yyyy LL dd HH:mm:ss') : new Date().toLocaleString();
    const colorMap = { amber: '#ffb000', cyan: '#00eeff', magenta: '#ff00ff' };
    const border = colorMap[cat.color];
    const rgb = parseInt(border.replace('#', ''), 16);
    const r = (rgb >> 16) & 255, g = (rgb >> 8) & 255, b = rgb & 255;
    const glow = `0 0 40px ${border}`;

    // Format services
    const serviceCards = cat.services.map(s => `
      <div class="service-card" style="border-color:${border};--shadow:${glow}">
        <div class="service-name" style="color:${border};text-shadow:0 0 8px ${border}">${s.name}</div>
        <div class="service-desc">${s.desc}</div>
        <div class="service-pricing">${s.pricing}</div>
        <div class="service-rating">
          ${'<span class="rating-dot" style="background:var(--phosphor);box-shadow:0 0 6px var(--phosphor)"></span>'.repeat(5)}
        </div>
      </div>
    `).join('');

    screen.innerHTML = `
      <div class="scanlines absolute inset-0"></div>
      <div class="vhs-overlay" style="color:${border};text-shadow:0 0 15px ${border}">
        REC ● ${now}<br>CH-${Math.floor(Math.random()*99)+1}
      </div>

      <h1 class="text-5xl font-bold mb-4 uppercase" style="color:${border};text-shadow:${glow};text-stroke:1px rgba(0,0,0,0.5)">
        ${cat.title}
      </h1>

      <div class="service-grid">
        ${serviceCards}
      </div>

      <div class="terminal-body text-xl mt-8 text-center opacity-80" style="color:#33ff00;text-shadow:0 0 5px #33ff00">
        >>Use MOUSE to look around • SPACE/SCROLL to browse • ESC to eject
      </div>
    `;

    // Show modal with GSAP effect
    modal.classList.remove('hidden');
    gsap.fromTo('.tv-set', { scale: 0.7, opacity: 0, rotateY: -15 },
      { scale: 1, opacity: 1, rotateY: 0, duration: 0.6, ease: 'back.out(1.7)' });

    // Re-init AOS for modal content
    if (typeof AOS !== 'undefined') AOS.refresh();
  }

  function closeCategory() {
    if (!isModalOpen) return;
    gsap.to('.tv-set', { scale: 0.8, opacity: 0, duration: 0.3, onComplete: () => {
      modal.classList.add('hidden');
      isModalOpen = false;
      // Resume scroll
      if (lenis) lenis.start();
    }});
  }

  closeBtn.addEventListener('click', closeCategory);
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && isModalOpen) closeCategory(); });

  // Tape button inserts random tape
  document.getElementById('tapeBtn').addEventListener('click', () => {
    if (isModalOpen) return;
    const random = categories[Math.floor(Math.random() * categories.length)];
    openCategory(random);
  });

  // Modal parallax mouse 3D tilt
  modal.addEventListener('mousemove', e => {
    if (!isModalOpen) return;
    const rect = modal.getBoundingClientRect();
    const normX = (e.clientX - rect.left) / rect.width - 0.5;
    const normY = (e.clientY - rect.top) / rect.height - 0.5;
    gsap.to('.tv-set', {
      rotateY: normX * 12,
      rotateX: -normY * 10,
      duration: 0.4,
      ease: 'power1.out'
    });
  });

  // Mobile: touch move for TV tilt
  let touchStart = null;
  modal.addEventListener('touchstart', e => {
    if (!isModalOpen) return;
    touchStart = { x: e.touches[0].clientX, y: e.touches[0].clientY };
  }, { passive: true });

  modal.addEventListener('touchmove', e => {
    if (!isModalOpen || !touchStart) return;
    const rect = modal.getBoundingClientRect();
    const normX = (e.touches[0].clientX - rect.left) / rect.width - 0.5;
    const normY = (e.touches[0].clientY - rect.top) / rect.height - 0.5;
    gsap.to('.tv-set', {
      rotateY: normX * 12,
      rotateX: -normY * 10,
      duration: 0.3,
      ease: 'power1.out'
    });
  }, { passive: true });

  // Device orientation fallback for TV tilt (optional)
  if (window.DeviceOrientationEvent && typeof DeviceOrientationEvent.requestPermission === 'function') {
    // iOS 13+ requires explicit permission – request on first modal open
    window.addEventListener('deviceorientationpermissionrequest', e => {
      e.target.requestPermission();
    });
  }

  // ====================
  //  MOBILE NAV
  // ====================
  const mobileMenuBtn = document.getElementById('mobileMenuBtn');
  const mobileMenu = document.getElementById('mobileMenu');
  const mobileLinks = mobileMenu?.querySelectorAll('a');

  if (mobileMenuBtn && mobileMenu) {
    mobileMenuBtn.addEventListener('click', () => {
      const isHidden = mobileMenu.classList.contains('hidden');
      if (isHidden) {
        mobileMenu.classList.remove('hidden');
        mobileMenuBtn.setAttribute('aria-expanded', 'true');
      } else {
        mobileMenu.classList.add('hidden');
        mobileMenuBtn.setAttribute('aria-expanded', 'false');
      }
    });

    // Close mobile menu when a link is clicked
    mobileLinks?.forEach(link => {
      link.addEventListener('click', () => {
        mobileMenu.classList.add('hidden');
        mobileMenuBtn.setAttribute('aria-expanded', 'false');
      });
    });
  }

  // ====================
  //  BARBA PAGE TRANSITION
  // ====================
  if (typeof barba !== 'undefined') {
    barba.init({
      preventRunning: true,
      transitions: [{
        name: 'tape-transition',
        leave(data) {
          return gsap.to(data.current.container, { opacity: 0, y: -60, duration: 0.4, ease: 'power2.in' });
        },
        enter(data) {
          gsap.fromTo(data.next.container, { opacity: 0, y: 60 }, { opacity: 1, y: 0, duration: 0.5, ease: 'power2.out', onComplete: () => {
            if (typeof AOS !== 'undefined') AOS.refreshHard();
            if (lenis) lenis.scrollTo(0, { immediate: true });
          }});
        }
      }]
    });
  } else {
    // Ensure Barba transition overlay stays hidden if Barba not loaded
    const overlay = document.getElementById('transition');
    if (overlay) overlay.style.display = 'none';
  }

  // ====================
  //  ANIME.JS – subtle grid card pulse
  // ====================
  if (typeof anime !== 'undefined') {
    anime({
      targets: '.service-tile',
      scale: [1, 1.02, 1],
      duration: 3500,
      delay: anime.stagger(300, { from: 'center' }),
      loop: true,
      easing: 'easeInOutSine'
    });
  }

  // ====================
  //  SPLINE EMBED (optional placeholder – you can embed interactive 3D models here)
  // ====================
  window.embedSpline = (url, containerQuery = '#screenContent') => {
    if (typeof Spline !== 'undefined') {
      const container = document.querySelector(containerQuery);
      if (container) container.innerHTML += `<spline-viewer url="${url}"></spline-viewer>`;
    }
  };

  // ====================
  //  LOADER ANIMATION
  // ====================
  window.addEventListener('load', () => {
    if (typeof gsap !== 'undefined') {
      gsap.to('#loader', { width: '100%', duration: 0.5 })
        .then(() => gsap.to('#loader', { opacity: 0, duration: 0.3, onComplete: () => document.getElementById('loader').style.display = 'none' }));
      gsap.from('h2[data-aos="zoom-in"]', { opacity: 0, x: -100, duration: 2.2, ease: 'power3.out', delay: 0.4 });
    }
  });

  // ====================
  //  FLOATING UI TOOLTIP (manual)
  // ====================
  document.querySelectorAll('.service-tile').forEach(tile => {
    let tip;
    tile.addEventListener('mouseenter', e => {
      tip = document.createElement('div');
      tip.id = 'floating-tip';
      tip.innerHTML = '<span class="text-xs text-cyan-300 uppercase font-mono">Click to inspect</span>';
      tip.style.cssText = `
        position: fixed; top: ${e.clientY + 15}px; left: ${e.clientX}px;
        background: rgba(0,20,0,0.95); border: 1px solid var(--cyan); color: var(--cyan);
        padding: 4px 10px; font-family: 'VT323', monospace; font-size: 12px;
        transform: translateX(-50%); z-index: 10000; pointer-events: none;
      `;
      document.body.appendChild(tip);
      gsap.fromTo(tip, {opacity:0,scale:0.8},{opacity:1,scale:1,duration:0.2});
    });
    tile.addEventListener('mousemove', e => {
      if (tip) tip.style.left = e.clientX + 'px';
    });
    tile.addEventListener('mouseleave', () => { if (tip) tip.remove(); });
  });

  // ====================
  //  Tita / Tita AI Console (demo placeholder)
  // ====================
  window.tita = {
    ask: (promptText) => {
      if (typeof Swal !== 'undefined') {
        Swal.fire({
          title: 'Tita Query',
          html: `<pre class="text-left text-lg bg-black/80 p-6 border border-cyan-800 text-cyan-300 font-mono overflow-auto max-h-96">${promptText}</pre>`,
          background: '#050505', color: '#33ff00', confirmButtonText: 'RUN_QUERY',
          confirmButtonColor: '#ff00ff', width: '80%', customClass: { title: 'text-2xl' }
        });
      }
    }
  };

  // ====================
  //  LUXON CLOCK (optional – timestamp in footer)
  // ====================
  function updateTime() {
    if (typeof luxon !== 'undefined') {
      const now = luxon.DateTime.now().toFormat('HH:mm:ss');
      // Could inject into a footer timestamp if added
    }
  }
  if (typeof luxon !== 'undefined') setInterval(updateTime, 1000);

  // ====================
  //  ACCESSIBILITY
  // ====================
  let currentFocus = 0;
  document.addEventListener('keydown', e => {
    const items = gridItems;
    if (!isModalOpen && (e.key === 'ArrowRight' || e.key === 'ArrowDown')) {
      currentFocus = (currentFocus + 1) % items.length;
      items[currentFocus].focus();
    } else if (!isModalOpen && (e.key === 'ArrowLeft' || e.key === 'ArrowUp')) {
      currentFocus = (currentFocus - 1 + items.length) % items.length;
      items[currentFocus].focus();
    }
  });

  console.log('📼 TapeStream loaded – VHS archive ready for inspection');
})();
// deploy 1777391385
