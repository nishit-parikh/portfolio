/* Card pictures, drawn in code. Each one shows what the work actually does.
   The lower half sits under the title, so the drawing stays in the top half. */
const COVERS = (() => {
  const wrap = (bg, body) => `<svg viewBox="0 0 400 264" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><rect width="400" height="264" fill="${bg}"/>${body}</svg>`;
  const text = (x, y, t, o = {}) => `<text x="${x}" y="${y}" fill="${o.f || "#fff"}" font-size="${o.s || 13}" font-weight="${o.w || 500}" text-anchor="${o.a || "start"}" font-family="${o.m ? "Consolas, ui-monospace, monospace" : "system-ui, sans-serif"}" xml:space="preserve">${t}</text>`;
  const box = (x, y, w, h, f, r = 8, extra = "") => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${f}" ${extra}/>`;
  const line = (d, c, w = 3, extra = "") => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" ${extra}/>`;
  const dot = (x, y, r, f) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${f}"/>`;
  const code = (rows, y0 = 48) => rows.map((r, i) => text(28, y0 + i * 21, r, { m: 1, s: 13 })).join("");
  const c = (t, f) => `<tspan fill="${f}">${t}</tspan>`;

  return {
    // traffic meets four layers; one line gets through, the attacks stop
    sentinel: wrap("#062a30", [
      ...[["Edge", 108, "#0e7490"], ["IPS", 172, "#0891b2"], ["WAF", 236, "#06b6d4"]].map(([n, x, f]) => box(x, 34, 26, 118, f, 13) + text(x + 13, 26, n, { a: "middle", s: 12, f: "#a5f3fc" })),
      box(306, 62, 62, 62, "#ecfeff", 12), [78, 93, 108].map((y) => box(318, y, 38, 6, "#0e7490", 3)).join(""),
      line("M20 93H300", "#4ade80", 5), line("M20 60H160", "#fb923c", 5), line("M20 126H224", "#fb923c", 5),
      dot(168, 60, 9, "#fb923c"), dot(232, 126, 9, "#fb923c"),
    ].join("")),
    // vault door
    "evidence-vault": wrap("#2a1a05", [
      dot(200, 92, 84, "#78350f"), dot(200, 92, 70, "#b45309"), dot(200, 92, 52, "#f59e0b"),
      Array.from({ length: 12 }, (_, i) => dot(200 + 77 * Math.cos(i * Math.PI / 6), 92 + 77 * Math.sin(i * Math.PI / 6), 4, "#fcd34d")).join(""),
      line("M200 50V134M158 92H242M170 62L230 122M230 62L170 122", "#451a03", 7), dot(200, 92, 15, "#451a03"), dot(200, 92, 6, "#fcd34d"),
      text(28, 40, "SHA-256", { f: "#fcd34d", m: 1, s: 14 }), text(28, 60, "match", { f: "#86efac", m: 1, s: 14 }),
    ].join("")),
    // the real host policy from the project
    "firewall-as-code": wrap("#0d1117", box(0, 0, 400, 26, "#161b22", 0) + dot(18, 13, 4, "#f87171") + dot(32, 13, 4, "#fbbf24") + dot(46, 13, 4, "#4ade80") + text(66, 17, "host_vars/waf.yml", { s: 12, f: "#8b949e", m: 1 }) + code([
      c("inbound_rules:", "#7ee787"),
      `  - { ${c("proto", "#79c0ff")}: tcp, ${c("dport", "#79c0ff")}: ${c("&quot;80&quot;", "#ffa657")} }`,
      `  - { ${c("proto", "#79c0ff")}: tcp, ${c("dport", "#79c0ff")}: ${c("&quot;8081&quot;", "#ffa657")} }`,
      c("extra_outbound:", "#7ee787"),
      `  - { ${c("dport", "#79c0ff")}: ${c("&quot;8080&quot;", "#ffa657")} }`,
      `${c("allow_internet:", "#7ee787")} ${c("true", "#ff7b72")}`,
    ])),
    // worker, auditor, then a person
    "agent-harness": wrap("#1c1033", [
      line("M112 88H172M228 88H288", "#c4b5fd", 4), line("M164 80l9 8-9 8M280 80l9 8-9 8", "#c4b5fd", 4),
      [[78, "#7c3aed", "Worker"], [200, "#a855f7", "Auditor"], [322, "#f5f3ff", "You"]].map(([x, f, n], i) => box(x - 34, 54, 68, 68, f, 18) + (i < 2 ? dot(x - 12, 84, 6, "#fff") + dot(x + 12, 84, 6, "#fff") + line(`M${x - 10} 102H${x + 10}`, "#fff", 4) : dot(x, 78, 11, "#6d28d9") + line(`M${x - 18} 108a18 16 0 0 1 36 0`, "#6d28d9", 7)) + text(x, 42, n, { a: "middle", f: "#ddd6fe" })).join(""),
    ].join("")),
    // log volume over time, with two spikes that set off an alert
    "siem-detection": wrap("#0b2316", [
      [30, 44, 36, 52, 40, 34, 98, 46, 38, 54, 42, 36, 48, 108, 44, 38].map((h, i) => box(28 + i * 21.8, 142 - h, 14, h, h > 90 ? "#f43f5e" : "#34d399", 3)).join(""),
      line("M20 66H338", "#fda4af", 2, 'stroke-dasharray="5 7"'), text(28, 34, "Alert fired", { f: "#fda4af", w: 600, s: 14 }),
    ].join("")),

    segmentation: wrap("#052e1c", [
      [[24, "Users", "#22c55e"], [148, "Infrastructure", "#10b981"], [272, "DMZ", "#84cc16"]].map(([x, n, f]) => box(x, 30, 104, 56, "none", 10, `stroke="${f}" stroke-width="3"`) + text(x + 52, 63, n, { a: "middle", s: 14 })).join(""),
      line("M76 86V122H200M200 86V140M324 86V122H200", "#bbf7d0", 3), box(162, 108, 76, 28, "#bbf7d0", 6), text(200, 127, "Router", { a: "middle", f: "#052e1c", w: 700 }),
    ].join("")),
    "web-pentest": wrap("#190a0a", box(0, 0, 400, 26, "#2b1212", 0) + dot(18, 13, 4, "#f87171") + dot(32, 13, 4, "#fbbf24") + dot(46, 13, 4, "#4ade80") + code([
      `${c("$", "#fb923c")} nmap -sS target`,
      `${c("dropped by IPS", "#f87171")}`,
      `${c("$", "#fb923c")} curl "?id=1 union select 1"`,
      `${c("dropped by IPS", "#f87171")}`,
      `${c("$", "#fb923c")} curl -A sqlmap target`,
      `${c("403 blocked by WAF", "#f87171")}`,
    ])),
    "entra-id": wrap("#0b2447", [
      line("M200 74L92 118M200 74L200 124M200 74L308 118", "#7dd3fc", 3), dot(200, 62, 34, "#0ea5e9"), line("M186 62l10 10 19-20", "#fff", 6),
      [[92, "#fde047"], [200, "#7dd3fc"], [308, "#7dd3fc"]].map(([x, f]) => dot(x, 112, 13, f) + line(`M${x - 20} 146a20 17 0 0 1 40 0`, f, 8)).join(""),
    ].join("")),
    // likelihood by impact
    "risk-assessment": wrap("#1f2937", Array.from({ length: 30 }, (_, i) => { const x = i % 6, y = (i / 6) | 0, s = x + (4 - y); return box(98 + x * 35, 16 + y * 28, 31, 24, s < 3 ? "#16a34a" : s < 5 ? "#eab308" : s < 7 ? "#f97316" : "#dc2626", 4); }).join("") + dot(253, 28, 7, "#fff") + dot(183, 84, 7, "#fff") + dot(218, 56, 7, "#fff") + text(84, 80, "Impact", { a: "middle", s: 12, f: "#cbd5e1" }).replace("<text", '<text transform="rotate(-90 84 80)"')),
    "core-services": wrap("#2e1065", [
      line("M200 58V84M80 112V84H320V112M200 84V112", "#d8b4fe", 3), box(128, 22, 144, 38, "#a855f7", 8), text(200, 46, "Active Directory", { a: "middle", w: 600, s: 14 }),
      [[80, "DNS"], [200, "DHCP"], [320, "Files"]].map(([x, n]) => box(x - 42, 108, 84, 36, "#f5f3ff", 8) + text(x, 131, n, { a: "middle", f: "#4c1d95", w: 700, s: 14 })).join(""),
    ].join("")),
  };
})();
