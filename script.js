(() => {
  "use strict";

  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const root = document.documentElement;
  const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const EMAIL = $("#emailAddr").textContent.trim(); // the address lives once, in the page
  const SUBJECT = "Co-op opportunity";

  /* The switch's ports are the menu. Colours are the wires'. */
  const CABLES = [
    { name: "whoami", to: "#whoami", colour: "#00c2e0" },
    { name: "Skills", to: "#skills", colour: "#e6ebf2" },
    { name: "Operations", to: "#operations", colour: "#ff8a00" },
    { name: "Field exercises", to: "#exercises", colour: "#00b85c" },
    { name: "Certifications", to: "#certifications", colour: "#ff3d2e" },
    { name: "Secure channel", to: "#channel", colour: "#8b45e6" },
  ];
  const LABELS = {
    sentinel: "Network defense", "evidence-vault": "Digital forensics", "firewall-as-code": "Automation", "agent-harness": "AI engineering", "siem-detection": "Threat detection",
    segmentation: "Networking", "web-pentest": "Penetration testing", "entra-id": "Identity", "risk-assessment": "Risk", "core-services": "Infrastructure",
  };

  /* ---------- Cards ---------- */
  const OCTO = $('a[aria-label="GitHub"] svg').outerHTML;
  const tile = (kind) => (p) => `<div class="card"><button class="tile" type="button" data-open="#${kind}/${p.id}">${COVERS[p.id]}<span>${p.title}<em>${LABELS[p.id]}</em></span></button>${p.repo ? `<a class="card-git" href="${p.repo}" target="_blank" rel="noopener" aria-label="${p.title} on GitHub">${OCTO}</a>` : ""}</div>`;
  $("#projectList").innerHTML = OPERATIONS.map(tile("project")).join("");
  $("#exerciseList").innerHTML = EXERCISES.map(tile("exercise")).join("");

  /* ---------- Skills: patch cables with a skill clipped at every bend ---------- */
  const ROW = 42, TOP = 52;
  const plug = (x, y, turn, colour) => `<g class="end" transform="translate(${x} ${y}) rotate(${turn})"><path d="M-3-6h6v8h-6zM-6 0H6l3 5v8H-9V5z" fill="${colour}"/><path d="M-7 13H7v15H-7z" fill="#eef1f5"/><path d="M-4.500 19v9m3-9v9m3-9v9m3-9v9" stroke="#c9962a" stroke-width="1.500"/></g>`;
  $("#skillList").innerHTML = SKILLS.map((s, k) => {
    const x = (i) => 17 + 7 * Math.sin(i * 0.85 + k), y = (i) => TOP + ROW * (i + 0.5), n = s.items.length, end = y(n - 1) + 34;
    const pts = [[17, 32], ...s.items.map((_, i) => [x(i), y(i)]), [17, end]];
    const d = pts.reduce((a, [px, py], i) => { if (!i) return `M${px} ${py}`; const [qx, qy] = pts[i - 1], m = (qy + py) / 2; return `${a}C${qx.toFixed(1)} ${m} ${px.toFixed(1)} ${m} ${px.toFixed(1)} ${py}`; }, "");
    return `<div class="strand" style="--wire:${s.colour};--k:${k}"><h3>${s.name}</h3><div class="wire">
      <svg width="34" height="${end + 32}" aria-hidden="true"><path class="cord" pathLength="1" d="${d}"/><path class="glow" pathLength="1" d="${d}"/>${plug(17, 30, 180, s.colour)}${plug(17, end, 0, s.colour)}</svg>
      <ul>${s.items.map((t, i) => `<li><i style="left:${x(i).toFixed(1)}px"></i>${t}</li>`).join("")}</ul></div></div>`;
  }).join("");

  /* ---------- Scrolling ---------- */
  let lenis = null;
  if (window.Lenis && !calm) {
    root.style.scrollBehavior = "auto";
    lenis = new Lenis({ lerp: 0.085 });
    const tick = (t) => { lenis.raf(t); requestAnimationFrame(tick); };
    requestAnimationFrame(tick);
  }
  const glideTo = (hash) => {
    const y = hash === "#top" ? 0 : $(hash).getBoundingClientRect().top + scrollY;
    lenis ? lenis.scrollTo(y, { duration: 1.5 }) : scrollTo(0, y);
  };

  /* ---------- Pop-up: projects and exercises ---------- */
  const page = $("#modal"), modalCard = $(".modal-card"), modalBody = $("#modalBody"), repo = $("#repo");
  let lastFocus = null;

  function showModal(html) {
    const fresh = page.hidden;
    if (fresh) lastFocus = document.activeElement;
    modalBody.innerHTML = html;
    repo.hidden = true;
    page.hidden = false;
    modalCard.scrollTop = 0;
    document.body.classList.add("locked");
    lenis?.stop();
    $("#modalClose").focus({ preventScroll: true });
    if (fresh && !calm) {
      page.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 250 });
      modalCard.animate([{ transform: "perspective(1000px) rotateX(24deg) translateY(50px) scale(.9)" }, { transform: "none" }], { duration: 480, easing: "cubic-bezier(.2,.9,.25,1)" });
    }
  }
  function hideModal() {
    page.hidden = true;
    modalBody.innerHTML = "";
    document.body.classList.remove("locked");
    lenis?.start();
    lastFocus?.focus({ preventScroll: true });
  }

  const LISTS = { project: OPERATIONS, exercise: EXERCISES };
  function showBriefing(kind, id) {
    const list = LISTS[kind], i = list ? list.findIndex((p) => p.id === id) : -1;
    if (i < 0) return false;
    const p = list[i], next = list[(i + 1) % list.length];
    showModal(`<div class="modal-in">
      <h1 id="modalTitle">${p.title}</h1>
      <ul class="chips stack">${p.tags.map((t) => `<li>${t}</li>`).join("")}</ul>
      <p class="stack-note">Built with</p>
      <p class="tagline">${p.tagline}</p>
      ${p.metrics ? `<ul class="facts">${p.metrics.map(([n, l]) => `<li><b>${n}</b> ${l}</li>`).join("")}</ul>` : ""}
      ${p.brief.map(([h, html]) => `<section class="brief"><h2>${h}</h2>${html}</section>`).join("")}
      <div class="modal-btns"><button type="button" data-open="#${kind}/${next.id}">Next: ${next.title}</button><button type="button" class="quiet" data-close>Close</button></div>
    </div>`);
    if (p.repo) { repo.href = p.repo; repo.hidden = false; }
    return true;
  }

  function openPage(hash) {
    history[page.hidden ? "pushState" : "replaceState"]({ overlay: true }, "", hash);
    fromHash();
  }
  function closePage() {
    if (history.state?.overlay) history.back(); // popstate hides it
    else { history.replaceState(null, "", location.pathname); hideModal(); }
  }
  function fromHash() {
    const m = location.hash.match(/^#(project|exercise)\/([\w-]+)$/);
    if (!(m && showBriefing(m[1], m[2])) && !page.hidden) hideModal();
  }
  addEventListener("popstate", fromHash);
  page.addEventListener("click", (e) => { if (e.target === page || e.target.closest("[data-close], #modalClose")) closePage(); });
  addEventListener("keydown", (e) => {
    if (page.hidden) { if (e.key === "Escape") setMenu(false); return; }
    if (e.key === "Escape") closePage();
    if (e.key === "Tab") { // keep focus inside the pop-up
      const f = $$("button, a[href]", page).filter((x) => x.offsetParent), end = e.shiftKey ? f[0] : f[f.length - 1];
      if (document.activeElement === end) { e.preventDefault(); (e.shiftKey ? f[f.length - 1] : f[0]).focus(); }
    }
  });
  document.addEventListener("click", (e) => {
    const t = e.target.closest("[data-open]");
    if (t) return openPage(t.dataset.open);
    const a = e.target.closest('a[href^="#"]:not(.skip)');
    if (a) { e.preventDefault(); setMenu(false); glideTo(a.getAttribute("href")); }
  });

  /* ---------- Menu ---------- */
  const menuBtn = $("#menuBtn");
  function setMenu(v) {
    document.body.classList.toggle("menu-open", v);
    menuBtn.setAttribute("aria-expanded", v);
    $("#menuWord").textContent = v ? "Close" : "Menu";
  }
  menuBtn.addEventListener("click", () => setMenu(!document.body.classList.contains("menu-open")));
  $("#menuShade").addEventListener("click", () => setMenu(false));
  const spy = new IntersectionObserver((es) => es.forEach((e) => {
    if (e.isIntersecting) $$(".menu a").forEach((a) => a.getAttribute("href") === "#" + e.target.id ? a.setAttribute("aria-current", "true") : a.removeAttribute("aria-current"));
  }), { rootMargin: "-45% 0px -50% 0px" });
  $$("main > section").forEach((s) => spy.observe(s));

  /* ---------- Cable scrollbar ---------- */
  const rail = $("#rail"), railFill = $("#railFill"), railPlug = $("#railPlug");
  const stops = CABLES.map((c) => ({ section: $(c.to), colour: c.colour }));
  const maxScroll = () => Math.max(1, root.scrollHeight - innerHeight);
  function drawRail() {
    const p = Math.min(1, scrollY / maxScroll());
    const here = stops.filter((s) => s.section.getBoundingClientRect().top < innerHeight * 0.55).pop() || stops[0];
    rail.style.setProperty("--rail", here.colour);
    railFill.style.transform = `scaleY(${p})`;
    railPlug.style.transform = `translateY(${p * (rail.clientHeight - 24)}px)`;
  }
  addEventListener("scroll", drawRail, { passive: true });
  new ResizeObserver(drawRail).observe(document.body);
  let dragging = false;
  const dragTo = (e) => {
    const r = rail.getBoundingClientRect(), y = Math.min(1, Math.max(0, (e.clientY - r.top) / r.height)) * maxScroll();
    lenis ? lenis.scrollTo(y, { lerp: 0.2 }) : scrollTo({ top: y, behavior: "auto" });
  };
  rail.addEventListener("pointerdown", (e) => { dragging = true; rail.setPointerCapture(e.pointerId); dragTo(e); e.preventDefault(); });
  rail.addEventListener("pointermove", (e) => { if (dragging) dragTo(e); });
  ["pointerup", "pointercancel"].forEach((n) => rail.addEventListener(n, () => { dragging = false; }));

  /* ---------- Small drifting dots ---------- */
  (() => {
    const c = $("#dots"), g = c.getContext("2d");
    let w, h, dots = [], seen = scrollY;
    const size = () => {
      const d = Math.min(devicePixelRatio || 1, 2);
      w = innerWidth; h = c.clientHeight;
      c.width = w * d; c.height = h * d; g.setTransform(d, 0, 0, d, 0, 0);
      dots = Array.from({ length: w < 860 ? 26 : 60 }, () => {
        const near = Math.random();
        return { x: Math.random() * w, y: Math.random() * h, r: 0.4 + near * near * 1.1, a: 0.2 + near * 0.5, vx: (Math.random() - 0.5) * 0.16, vy: -0.03 - near * 0.12, near, k: Math.random() * 6 };
      });
    };
    const draw = (t) => {
      const moved = scrollY - seen; seen = scrollY;
      g.clearRect(0, 0, w, h);
      g.fillStyle = "#fff";
      for (const o of dots) {
        o.x = (o.x + o.vx + w) % w;
        o.y = (((o.y + o.vy - moved * (0.03 + o.near * 0.1)) % h) + h) % h; // nearer dots move more as you scroll
        g.globalAlpha = o.a * (0.6 + 0.4 * Math.sin(t / 1100 + o.k));
        g.beginPath(); g.arc(o.x, o.y, o.r, 0, 7); g.fill();
      }
      if (!calm) requestAnimationFrame(draw);
    };
    size();
    addEventListener("resize", () => { if (innerWidth !== w || Math.abs(c.clientHeight - h) > 120) { size(); if (calm) draw(0); } });
    requestAnimationFrame(draw);
  })();

  /* ---------- Contact ---------- */
  const toast = $("#toast"), form = $("#form");
  let toastTimer;
  const say = (t) => { toast.textContent = t; toast.classList.add("show"); clearTimeout(toastTimer); toastTimer = setTimeout(() => toast.classList.remove("show"), 2200); };
  // the page has no server, so the message opens in the visitor's own email, ready to send
  const compose = (kind) => {
    const f = new FormData(form), who = [f.get("name"), f.get("company")].map((x) => x.trim()).filter(Boolean).join(", ");
    const body = encodeURIComponent([f.get("message").trim(), who].filter(Boolean).join("\n\n")), to = encodeURIComponent(EMAIL), su = encodeURIComponent(SUBJECT);
    if (kind === "app") { location.href = `mailto:${EMAIL}?subject=${su}&body=${body}`; return; }
    open(kind === "outlook" ? `https://outlook.live.com/mail/0/deeplink/compose?to=${to}&subject=${su}&body=${body}` : `https://mail.google.com/mail/?view=cm&fs=1&to=${to}&su=${su}&body=${body}`, "_blank", "noopener");
  };
  form.addEventListener("submit", (e) => { e.preventDefault(); compose("gmail"); });
  $("#outlookBtn").addEventListener("click", () => compose("outlook"));
  $("#mailApp").addEventListener("click", () => compose("app"));
  const copy = async () => {
    try { await navigator.clipboard.writeText(EMAIL); say("Email address copied"); }
    catch (e) { getSelection().selectAllChildren($("#emailAddr")); say("Address selected. Press Ctrl+C to copy."); }
  };
  $("#copyEmail").addEventListener("click", copy);
  $("#emailAddr").addEventListener("click", copy);
  $("#year").textContent = new Date().getFullYear();

  /* ---------- The switch ---------- */
  function buildSwitch() {
    const canvas = $("#scene");
    if (!window.THREE) return canvas.remove();
    let renderer;
    try { renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true }); } catch (e) { return canvas.remove(); }
    renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 2));
    renderer.outputEncoding = THREE.sRGBEncoding;
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    const scene = new THREE.Scene();
    const FOV = 26, camera = new THREE.PerspectiveCamera(FOV, 1, 0.1, 200);
    scene.add(new THREE.HemisphereLight(0xffffff, 0x4a4d58, 0.8));
    const sun = new THREE.DirectionalLight(0xffffff, 0.95);
    sun.position.set(-5, 9, 11);
    sun.castShadow = true;
    sun.shadow.mapSize.set(2048, 2048);
    Object.assign(sun.shadow.camera, { left: -8, right: 8, top: 8, bottom: -8, far: 40 });
    sun.shadow.bias = -0.0008;
    sun.shadow.radius = 4;
    scene.add(sun);

    const col = (hex) => new THREE.Color(hex).convertSRGBToLinear();
    const paint = (hex, rough = 0.6) => new THREE.MeshStandardMaterial({ color: col(hex), roughness: rough });
    const lamp = (hex) => new THREE.MeshBasicMaterial({ color: col(hex) });
    const add = (parent, geo, mat, x = 0, y = 0, z = 0) => {
      const m = new THREE.Mesh(geo, mat);
      m.position.set(x, y, z); m.castShadow = m.receiveShadow = true; parent.add(m);
      return m;
    };
    const roundRect = (s, w, h, r) => {
      const x = -w / 2, y = -h / 2;
      s.moveTo(x + r, y); s.lineTo(x + w - r, y); s.quadraticCurveTo(x + w, y, x + w, y + r);
      s.lineTo(x + w, y + h - r); s.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
      s.lineTo(x + r, y + h); s.quadraticCurveTo(x, y + h, x, y + h - r);
      s.lineTo(x, y + r); s.quadraticCurveTo(x, y, x + r, y);
      return s;
    };
    // rounded block, front face at z = 0, going back by d
    const block = (w, h, d, r) => {
      const b = Math.min(r, 0.06, d / 3);
      const g = new THREE.ExtrudeGeometry(roundRect(new THREE.Shape(), w - b * 2, h - b * 2, r), { depth: d - b * 2, bevelSize: b, bevelThickness: b, bevelSegments: 4, curveSegments: 8 });
      return g.translate(0, 0, b - d);
    };

    /* Case, with vents and rubber feet. Ports are real holes cut in the front. */
    const W = 10.4, H = 2, PORT_Y = -0.26, PORTS = 6, portX = (i) => -1.98 + i * 1.28;
    const unit = new THREE.Group();
    scene.add(unit);
    const silver = paint("#2a2c31", 0.42), dark = paint("#141519", 0.7), rubber = paint("#0b0c0e", 0.9);
    add(unit, block(W, H, 3.4, 0.16), silver, 0, 0, -0.8);
    const slot = new THREE.BoxGeometry(0.12, 0.02, 1.5);
    for (let i = 0; i < 17; i++) add(unit, slot, rubber, -3.2 + i * 0.4, H / 2 + 0.002, -2.5).castShadow = false;
    const foot = new THREE.CylinderGeometry(0.28, 0.24, 0.16, 24);
    [[-4.5, -1.3], [4.5, -1.3], [-4.5, -3.6], [4.5, -3.6]].forEach(([x, z]) => add(unit, foot, rubber, x, -H / 2 - 0.07, z));

    const plate = roundRect(new THREE.Shape(), W, H, 0.18);
    for (let i = 0; i < PORTS; i++) {
      const x = portX(i), y = PORT_Y, h = new THREE.Path();
      [[-0.37, 0.3], [0.37, 0.3], [0.37, -0.2], [0.17, -0.2], [0.17, -0.34], [-0.17, -0.34], [-0.17, -0.2], [-0.37, -0.2]]
        .forEach(([a, b], k) => (k ? h.lineTo(x + a, y + b) : h.moveTo(x + a, y + b)));
      h.closePath();
      plate.holes.push(h);
    }
    const canvasTexture = (w, h) => {
      const c = document.createElement("canvas"); c.width = w; c.height = h;
      const tex = new THREE.CanvasTexture(c);
      tex.encoding = THREE.sRGBEncoding; tex.anisotropy = renderer.capabilities.getMaxAnisotropy();
      return { c, tex, g: c.getContext("2d") };
    };
    const face = canvasTexture(4096, Math.round((4096 * H) / W));
    face.tex.repeat.set(1 / W, 1 / H); face.tex.offset.set(0.5, 0.5);
    const font = (weight, px) => `${weight} ${px}px system-ui, "Segoe UI", sans-serif`;
    const drawFace = () => {
      const { c, g, tex } = face, s = 4096 / W, px = (x) => (x + W / 2) * s, py = (y) => (H / 2 - y) * s;
      g.fillStyle = "#2a2c31"; g.fillRect(0, 0, c.width, c.height);
      g.fillStyle = "#f8fafc"; g.textAlign = "left"; g.font = font(700, 0.33 * s);
      g.fillText("Nishit Parikh", px(-4.85), py(0.48));
      g.textAlign = "center";
      CABLES.forEach((k, i) => {
        g.fillStyle = "#f8fafc"; g.font = font(600, 0.18 * s);
        g.fillText(k.name, px(portX(i)), py(0.53), 1.22 * s);
        g.fillStyle = k.colour; g.fillRect(px(portX(i) - 0.42), py(0.83), 0.84 * s, 0.08 * s);
      });
      tex.needsUpdate = true;
    };
    add(unit, new THREE.ExtrudeGeometry(plate, { depth: 0.8, bevelEnabled: false, curveSegments: 8 }),
      [new THREE.MeshStandardMaterial({ map: face.tex, roughness: 0.45 }), dark], 0, 0, -0.8);

    /* A small screen that says where the cable in your hand goes */
    const lcd = canvasTexture(1024, 420);
    add(unit, block(2.02, 0.86, 0.12, 0.06), rubber, -3.84, -0.24, 0.05);
    add(unit, new THREE.PlaneGeometry(1.86, 0.76), new THREE.MeshBasicMaterial({ map: lcd.tex }), -3.84, -0.24, 0.056).castShadow = false;
    let lcdKey = "";
    function drawScreen(text, colour, links) {
      const key = text + colour + links.join("");
      if (key === lcdKey) return;
      lcdKey = key;
      const { g, tex } = lcd;
      g.fillStyle = "#0c1018"; g.fillRect(0, 0, 1024, 420);
      g.fillStyle = colour; g.textAlign = "left"; g.font = font(700, 158);
      g.fillText(text, 60, 218, 904);
      CABLES.forEach((c, i) => { g.fillStyle = links[i] ? c.colour : "#2c3342"; g.fillRect(60 + i * 154, 302, 132, 44); });
      tex.needsUpdate = true;
    }
    drawFace();

    // gold contacts, a frame that lights up in the cable's colour, and two lights per port
    const gold = paint("#d9a63c", 0.35), pin = new THREE.BoxGeometry(0.035, 0.03, 0.5), ledGeo = new THREE.BoxGeometry(0.19, 0.085, 0.05);
    const frameShape = roundRect(new THREE.Shape(), 0.94, 0.84, 0.07);
    frameShape.holes.push(roundRect(new THREE.Path(), 0.86, 0.76, 0.05));
    const frameGeo = new THREE.ExtrudeGeometry(frameShape, { depth: 0.03, bevelEnabled: false });
    const OFF = col("#4a4d55"), GREEN = col("#4ade80"), BUSY = col("#ff9d1e");
    const ports = Array.from({ length: PORTS }, (_, i) => {
      for (let k = 0; k < 8; k++) add(unit, pin, gold, portX(i) - 0.245 + k * 0.07, PORT_Y + 0.25, -0.45).castShadow = false;
      return {
        leds: [-0.26, 0.26].map((dx) => add(unit, ledGeo, lamp("#4a4d55"), portX(i) + dx, 0.32, 0.01)),
        frame: add(unit, frameGeo, lamp("#4a4d55"), portX(i), PORT_Y - 0.02, 0),
      };
    });

    /* Cables. The shader bends the hanging part and sends light along it,
       so the plug stays put while the cable swings. */
    const clear = new THREE.MeshStandardMaterial({ color: col("#f3f6fa"), roughness: 0.12, transparent: true, opacity: 0.6 });
    const cableMaterial = (hex) => {
      const m = paint(hex, 0.26), u = { sway: { value: 0 }, lift: { value: 0 }, pulse: { value: -1 } };
      m.onBeforeCompile = (s) => {
        Object.assign(s.uniforms, u);
        s.vertexShader = "uniform float sway, lift; varying float along;\n" + s.vertexShader.replace("#include <begin_vertex>",
          "#include <begin_vertex>\nalong = uv.x; float hang = max(0.0, -0.4 - position.y); transformed.x += sway * hang * hang * 0.05; transformed.z += lift * hang * hang * 0.03;");
        s.fragmentShader = "uniform float pulse; varying float along;\n" + s.fragmentShader.replace("#include <emissivemap_fragment>",
          "#include <emissivemap_fragment>\nfloat band = 1.0 - smoothstep(0.0, 0.022, abs(along - pulse)); totalEmissiveRadiance += band * mix(diffuseColor.rgb, vec3(1.0), 0.65) * 0.9;");
      };
      return { m, u };
    };
    const bootGeo = block(0.62, 0.48, 0.5, 0.12), neckGeo = new THREE.CylinderGeometry(0.17, 0.25, 0.36, 20).rotateX(Math.PI / 2);
    const ribGeo = new THREE.TorusGeometry(0.2, 0.025, 8, 24), clipGeo = new THREE.BoxGeometry(0.2, 0.04, 0.8);
    const cables = CABLES.map((c, i) => {
      const g = new THREE.Group(), mat = paint(c.colour, 0.26), { m, u } = cableMaterial(c.colour), lean = (i - 2.5) * 0.45;
      g.position.set(portX(i), PORT_Y, 0);
      add(g, block(0.66, 0.44, 0.75, 0.05), clear, 0, 0.03, 0.2).castShadow = false;
      const clip = add(g, clipGeo, clear, 0, -0.27, 0.12); clip.rotation.x = 0.16; clip.castShadow = false;
      add(g, bootGeo, mat, 0, 0, 0.62);
      add(g, neckGeo, mat, 0, 0, 0.78);
      [0.72, 0.8, 0.88].forEach((z, k) => add(g, ribGeo, mat, 0, 0, z).scale.setScalar(1.12 - k * 0.12));
      const curve = new THREE.CatmullRomCurve3([[0, 0, 0.8], [0, -0.02, 1.25], [lean * 0.12, -0.38, 1.85], [lean * 0.4, -1.6, 2.15], [lean * 0.9, -4.2, 2.1], [lean * 1.5, -26, 1.2]].map((p) => new THREE.Vector3(...p)));
      add(g, new THREE.TubeGeometry(curve, 160, 0.15, 14), m);
      unit.add(g);
      return { ...c, g, u, x: portX(i), p: 0, want: 0, t0: 0, pull: -1e9, linked: false, send: -1e9, wait: 900 + i * 700, light: col(c.colour) };
    });

    /* The switch stays on screen the whole way down and turns to a new pose per section */
    let w = 0, h = 0, phone = false;
    const fit = (share) => W / (share * 2 * Math.tan((FOV * Math.PI) / 360) * (w / h));
    const secs = { hero: $("#top"), whoami: $("#whoami"), skills: $("#skills"), ops: $("#operations"), field: $("#exercises"), cert: $("#certifications"), contact: $("#channel") };
    const cableFor = { whoami: cables[0], skills: cables[1], ops: cables[2], field: cables[3], cert: cables[4], contact: cables[5] };
    const box = (el) => el.getBoundingClientRect();
    // az, el: where the camera stands. roll: how the switch is tipped. sx, sy: where it sits on screen.
    const DESK = {
      hero: { az: -0.55, el: 0.62, roll: 0.05, share: 0.48, sx: 0.71, sy: 0.43 },
      whoami: { az: -0.35, el: 0.42, roll: 0, share: 0.44, sx: 0.755, sy: 0.4 },
      skills: { az: -0.1, el: 0.6, roll: 0, share: 0.44, sx: 0.6, sy: 1.75 }, // steps out of the way
      ops: { az: 0.55, el: 0.75, roll: -0.42, share: 0.5, sx: 0.66, sy: 0.72 },
      field: { az: -0.7, el: 0.5, roll: 0.5, share: 0.48, sx: 0.62, sy: 0.6 },
      cert: { az: 0.42, el: 0.46, roll: 0, share: 0.44, sx: 0.25, sy: 0.42 },
      contact: { az: 0.45, el: 0.5, roll: 0.08, share: 0.46, sx: 0.75, sy: 0.42 },
    };
    const PHONE = {
      hero: { az: -0.42, el: 0.5, roll: 0, share: 1.02, sx: 0.5, sy: 0.74 },
      whoami: { az: 0.3, el: 0.4, roll: 0, share: 0.95, sx: 0.5, sy: 0.7 },
      skills: { az: 0, el: 0.6, roll: 0, share: 0.95, sx: 0.5, sy: 1.6 },
      ops: { az: 0.5, el: 0.7, roll: -0.4, share: 1, sx: 0.5, sy: 0.62 },
      field: { az: -0.6, el: 0.5, roll: 0.4, share: 1, sx: 0.5, sy: 0.5 },
      cert: { az: -0.3, el: 0.42, roll: 0, share: 0.95, sx: 0.5, sy: 0.7 },
      contact: { az: 0.4, el: 0.45, roll: 0, share: 0.95, sx: 0.5, sy: 0.7 },
    };
    // wide, short windows would crop the switch, so it never gets closer than this
    const poseFor = (name) => { const { share, ...p } = (phone ? PHONE : DESK)[name]; return { ...p, d: Math.max(19, fit(share)) }; };

    let view = "hero", pose = null, mx = 0, my = 0, sxm = 0, sym = 0, hot = null;
    let last = 0, swing = 0, swingV = 0, bump = 0, bumpV = 0, seenY = scrollY;

    function resize() {
      w = innerWidth; h = canvas.clientHeight; phone = w <= 860;
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      pose = null;
    }
    addEventListener("resize", () => { if (innerWidth !== w || Math.abs(canvas.clientHeight - h) > 1) resize(); });
    resize();

    const ease = (k) => (k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2);
    const seat = (c, now, delay) => { c.want = 1; c.t0 = calm ? -1e9 : now + delay; };

    let first = true;
    function plan(now) {
      let next = "hero";
      for (const k in secs) if (box(secs[k]).top < h * 0.55) next = k;
      if (first) { cables.forEach((c, i) => seat(c, now, 350 + i * 190)); first = false; }
      if (next !== view) {
        const c = cableFor[next]; // arriving in a section reseats its own cable
        if (c && !calm && c.p === 1) { c.pull = now; swingV += 0.03; }
        view = next; hover(null);
      }
    }

    function frame(now) {
      requestAnimationFrame(frame);
      if (!page.hidden) return;
      const glide = calm ? 1 : 1 - Math.exp(-Math.min(400, now - last) / 290); last = now; // same speed on slow and fast screens
      plan(now);
      const moved = scrollY - seenY; seenY = scrollY;

      const goal = poseFor(view);
      if (!pose) pose = { ...goal };
      for (const k in goal) pose[k] += (goal[k] - pose[k]) * glide;
      const pointerX = sxm; sxm += (mx - sxm) * 0.06; sym += (my - sym) * 0.06;
      if (!calm) {
        // cables swing with scrolling and with the pointer, then settle
        swingV += Math.max(-0.05, Math.min(0.05, moved * 0.0009)) + (sxm - pointerX) * 0.5 - swing * 0.018;
        swingV *= 0.955; swing = Math.max(-1.1, Math.min(1.1, swing + swingV));
        // the case takes a small knock whenever a plug seats
        bumpV = (bumpV - bump * 0.16) * 0.8; bump += bumpV;
      }
      unit.position.z = bump; unit.rotation.set(-bump * 0.12, 0, pose.roll + (calm ? 0 : Math.sin(now / 2600) * 0.012));

      const az = pose.az + (calm ? 0 : sxm * 0.24), el = pose.el + (calm ? 0 : sym * 0.12);
      camera.position.set(pose.d * Math.sin(az) * Math.cos(el), pose.d * Math.sin(el), pose.d * Math.cos(az) * Math.cos(el));
      camera.lookAt(0, 0, -1);
      camera.setViewOffset(w, h, (0.5 - pose.sx) * w, (0.5 - pose.sy) * h, w, h);

      cables.forEach((c, i) => {
        c.p = c.want * ease(Math.min(1, Math.max(0, (now - c.t0) / 780)));
        const tug = Math.max(0, 1 - Math.abs((now - c.pull) / 260 - 1)); // out and back in
        const out = 1 - c.p;
        c.g.position.set(c.x, PORT_Y - out * out * 9, out * 2.8 + tug * 1.15 + (c === hot && !tug ? 0.14 : 0));
        c.g.rotation.set(-out * 0.35, 0, out * 0.25);
        const link = c.p > 0.985 && tug < 0.15;
        if (link && !c.linked) { bumpV -= 0.035; c.send = now; }
        c.linked = link;

        c.u.sway.value = swing * (1 + i * 0.08) + (calm ? 0 : Math.sin(now / 1500 + i * 1.7) * 0.06);
        c.u.lift.value = calm ? 0 : Math.sin(now / 1900 + i) * 0.05 + Math.abs(swing) * 0.3;
        // light runs up the cable and into the port
        if (!calm && link && now - c.send > 2600 + c.wait) { c.send = now; c.wait = Math.random() * 3200; }
        const run = (now - c.send) / 1100;
        c.u.pulse.value = !calm && link && run >= 0 && run <= 1 ? 0.34 * (1 - run) : -1;

        const { leds: [a, b], frame: ring } = ports[i], arrived = run > 0.9 && run < 1.35;
        a.material.color.copy(link ? GREEN : OFF);
        b.material.color.copy(link && (arrived || calm) ? BUSY : OFF);
        ring.material.color.copy(link ? c.light : OFF);
      });
      const shown = hot || cableFor[view];
      drawScreen(shown ? shown.name : "Pick a cable", shown ? shown.colour : "#f6f7fa", cables.map((c) => c.linked));
      renderer.render(scene, camera);
      if (hot) placeTag();
    }

    /* Hover a cable to read its flag, click to pull it and go there */
    const tag = $("#cableTag"), ray = new THREE.Raycaster(), v = new THREE.Vector3();
    function hover(c) {
      if (c === hot) return;
      hot = c;
      tag.classList.toggle("on", !!c);
      document.body.style.cursor = c ? "pointer" : "";
      if (c) { tag.textContent = "Go to " + c.name; c.send = performance.now(); }
    }
    function placeTag() {
      hot.g.getWorldPosition(v); v.y += 0.62; v.project(camera);
      const x = Math.min(w - tag.offsetWidth - 12, Math.max(12, ((v.x + 1) / 2) * w - 30)), y = ((1 - v.y) / 2) * h - tag.offsetHeight - 14;
      tag.style.transform = `translate(${x}px, ${Math.max(70, y)}px)`;
    }
    const pick = (e) => {
      if (!page.hidden || document.body.classList.contains("menu-open") || e.target.closest?.("a, button, .header, .panel, .modal, .rail, footer")) return null;
      ray.setFromCamera({ x: (e.clientX / w) * 2 - 1, y: 1 - (e.clientY / h) * 2 }, camera);
      const hit = ray.intersectObjects(cables.map((c) => c.g), true)[0];
      return hit ? cables.find((c) => c.g === hit.object.parent) : null;
    };
    addEventListener("pointermove", (e) => {
      if (e.pointerType === "touch") return;
      mx = e.clientX / w - 0.5; my = e.clientY / h - 0.5;
      hover(pick(e));
    });
    addEventListener("scroll", () => hover(null), { passive: true });
    addEventListener("click", (e) => {
      const c = pick(e);
      if (!c) return;
      c.pull = performance.now();
      swingV += 0.06;
      setTimeout(() => { hover(null); glideTo(c.to); }, calm ? 0 : 560);
    });
    requestAnimationFrame(frame);
  }

  buildSwitch();
  drawRail();
  fromHash();
})();
