/* Written content: projects (OPERATIONS) and regular work (EXERCISES). Edit text here. */
  const table = (head, rows) => `
    <div class="table-wrap"><table>
      <thead><tr>${head.map((h) => `<th>${h}</th>`).join("")}</tr></thead>
      <tbody>${rows.map((r) => `<tr>${r.map((c) => `<td>${c}</td>`).join("")}</tr>`).join("")}</tbody>
    </table></div>`;
  const decisions = (items) => `<div class="decision-grid">${items.map(([h, p]) => `<div class="decision"><h3>${h}</h3><p>${p}</p></div>`).join("")}</div>`;
  const drop = '<span class="badge drop">DROP</span>';
  const deny = '<span class="badge drop">DENY 403</span>';
  const alertB = '<span class="badge alert">ALERT</span>';

  const OPERATIONS = [
    {
      id: "sentinel",
      repo: "https://github.com/nishit-parikh/secure-enterprise-network",
      code: "OP-01",
      codename: "SENTINEL",
      icon: "⛨",
      title: "Defense-in-Depth Perimeter with Inline IPS & WAF",
      summary: "A hardened DMZ where every inbound request is inspected by an inline intrusion prevention system and then a web application firewall before it can reach any application server.",
      tagline: "A layered perimeter where every inbound request is inspected twice, by an inline intrusion prevention system and then by a web application firewall, before it can reach a single application server.",
      metrics: [["4", "inspection layers"], ["10", "custom detection rules"], ["0", "direct paths to app servers"]],
      tags: ["Suricata 7", "ModSecurity 3", "OWASP CRS", "Nginx", "nftables", "Docker", "Kali Linux"],
      brief: [
        ["Mission", `
          <p>Public-facing web applications are the most attacked part of most organizations. The goal was a perimeter where
          all external connections terminate inside a DMZ, every request is inspected, and no client on the internet can reach a back-end server directly.</p>
          <p>To prove it held up under realistic conditions, I put two intentionally vulnerable applications (DVWA and OWASP Juice Shop)
          behind the perimeter and attacked them from an external attacker machine.</p>`],
        ["Architecture", `
          <div class="flow">Internet client
   │
   ▼  Edge router ─── nftables · DNAT :80 / :8081 → IPS only
   ▼  Suricata 7 ──── inline via NFQUEUE · ET Open + custom rules · SNAT for symmetric return
   ▼  ModSecurity 3 ─ OWASP CRS 3.3 + custom rules · Nginx reverse proxy
   ▼  App servers ─── containerised · host firewall accepts the WAF only</div>
          <p>Each hop has one job and only accepts traffic from the hop in front of it. To skip a layer, an attacker would have to defeat a firewall as well as that layer.</p>`],
        ["What I built", `
          <ul>
            <li><strong>Edge firewall.</strong> I rewrote the forward policy so internet traffic can only reach the IPS, and only on two ports, while internal zones keep their existing access. DNAT rules send all web traffic into the inspection chain.</li>
            <li><strong>Inline IPS.</strong> Suricata 7 runs in prevention mode through an nftables queue rule, as a dedicated systemd service, with the Emerging Threats Open ruleset and my own signatures.</li>
            <li><strong>Web application firewall.</strong> Nginx with ModSecurity 3 and the OWASP Core Rule Set, a base configuration I wrote by hand, audit logging of every blocked request, and a separate reverse-proxy virtual host for each application.</li>
            <li><strong>Application tier.</strong> Containerised services behind a default-deny host firewall that only accepts connections from the WAF's address.</li>
            <li><strong>Return-path engineering.</strong> Source NAT on the IPS sends responses back through the sensor, which keeps routing symmetric and inspection complete.</li>
          </ul>`],
        ["Detection engineering", `
          ${table(["Layer", "Rule", "Detects", "Action"], [
            ["WAF", "100001", "SQL injection: UNION SELECT, including comment-obfuscated", deny],
            ["WAF", "100002", "Cross-site scripting: &lt;script&gt; in arguments or body", deny],
            ["WAF", "100003", "Path traversal: ../ and URL-encoded variants", deny],
            ["WAF", "100004", "OS command injection: ; | ` $( followed by common binaries", deny],
            ["WAF", "100005", "Scanner user-agents: sqlmap, nikto, hydra, wpscan", deny],
            ["IPS", "9000001", "SQL injection UNION SELECT in URI", drop],
            ["IPS", "9000002", "&lt;script&gt; tag in URI", drop],
            ["IPS", "9000003", "Directory traversal in URI", drop],
            ["IPS", "9000004", "Command execution probe (whoami)", alertB],
            ["IPS", "9000005", "nmap SYN scan: 20 SYNs in 5 s from one source", drop],
          ])}
          <p>Rule 9000004 only alerts, on purpose. Having alerting and blocking side by side in the same evidence set is what you need when tuning rules for false positives.</p>`],
        ["Validation", `
          ${table(["Test", "Request", "Outcome"], [
            ["Legitimate traffic", "<code>GET /</code>", '<span class="badge pass">302</span> reaches the app through every layer'],
            ["SQL injection", "<code>?id=1 union select 1</code>", "Dropped inline by the IPS. The request never reaches the WAF"],
            ["Automated scanner", "<code>User-Agent: sqlmap</code>", "Passes the IPS, then the WAF returns 403"],
            ["Bypass attempt", "Direct connection to an app server", "Blocked at the edge. There's no route around inspection"],
            ["Port scan", "nmap SYN sweep", "Rate-based drop at the IPS"],
          ])}`],
        ["Key decisions", decisions([
          ["Separate IPS and WAF hosts", "Each runs as its own failure domain, and the logs show exactly which layer stopped which attack."],
          ["Security appliances on bare metal", "Suricata needs direct access to the netfilter queue. Keeping the WAF out of containers also removes a daemon from the attack surface."],
          ["Fail-open, documented", "The IPS fails open to protect availability. I recorded this as an accepted risk, with WAF coverage as the compensating control."],
          ["SNAT trade-off", "The WAF sees the IPS address instead of the client's, so attacker attribution comes from the IPS logs. This is recorded in the risk register."],
        ])],
      ],
    },
    {
      id: "evidence-vault",
      code: "OP-02",
      codename: "EVIDENCE VAULT",
      icon: "⚖",
      title: "Secure Infrastructure for a Digital Forensics Unit",
      summary: "A security architecture for a cyber crime investigation unit, built so that digital evidence is provably untouched from seizure to the courtroom.",
      tagline: "A security architecture for a cyber crime investigation unit, built around one non-negotiable requirement: digital evidence must be provably untouched from seizure to the courtroom.",
      metrics: [["4", "role-based access tiers"], ["3", "independent audit trails"], ["0", "internet access in forensics"]],
      tags: ["Security architecture", "Chain of custody", "Active Directory", "SMB3 + WORM", "OpenVPN + TOTP", "Wazuh", "pfSense"],
      brief: [
        ["Mission", `
          <p>The design is modelled on the publicly reported work of a Canadian regional police technical crime unit, including its role in an
          international ransomware takedown. The fictional unit has about 40 staff: sworn investigators, civilian forensic analysts, intelligence analysts and IT support.</p>
          <p>A unit like this is a high-value target. Outside attackers have strong reasons to steal, delete or alter its evidence, and insiders have access to all of it,
          so the architecture had to defend against both. All research used passive OSINT from public sources only.</p>`],
        ["Services", table(["Service", "Purpose", "Technology"], [
          ["Identity", "Accounts, groups, Kerberos authentication", "Active Directory"],
          ["Case management", "Cases, evidence index, custody events, audit log", "Flask + PostgreSQL over HTTPS"],
          ["Evidence vault", "Write-once storage of disk images and reports", "Samba (encrypted SMB3) + vfs_worm"],
          ["Forensics workstation", "Imaging and analysis, with no internet access", "FTK Imager, Autopsy"],
          ["Remote access", "Investigator VPN with multi-factor authentication", "OpenVPN + TOTP"],
          ["Monitoring", "Log collection, correlation and alerting", "Wazuh"],
          ["Perimeter", "Zone-based firewalling", "pfSense"],
        ])],
        ["Chain of custody", `
          <div class="flow">01  Case opened ................ case management (PostgreSQL)
02  Device logged as "Seized" .. custody event #1
03  Imaged via write-blocker ... FTK Imager → SHA-256 fingerprint
04  Copied to vault (SMB3) ..... vault re-hashes → match → locked read-only
05  Custody updated ............ hash + vault path recorded
06  Analysis on a copy ......... original never touched · hash re-verified
07  Report saved ............... locked in vault · summary in case app
08  Investigator review ........ VPN + TOTP · read-only evidence access
09  Court disclosure ........... disclosure copy + hash list · custody logged</div>
          <p>Every step that touches evidence produces a hash comparison and a custody record, so its integrity can be demonstrated rather than assumed.</p>`],
        ["Access control", `
          ${table(["Role", "Case management", "Evidence vault", "Forensics workstation"], [
            ["Investigators", "Create and manage cases", "Read only", "No logon"],
            ["Forensic analysts", "Add findings", "Add new files only", "Logon allowed"],
            ["Evidence custodians", "Custody records, disclosure", "Read, add, disclose", "No logon"],
            ["IT administrators", "No case content", "No file content", "Admin only"],
          ])}
          <p>IT administrators can run every system without being able to read case data or evidence. That separation of duties is one of the most important controls in the design.</p>`],
        ["Integrity & monitoring", `
          <ul>
            <li><strong>Write-once storage.</strong> Samba's WORM module makes evidence immutable once written, even for administrators.</li>
            <li><strong>Automatic hash verification.</strong> The vault recomputes each image's SHA-256 on arrival and compares it with the acquisition hash.</li>
            <li><strong>Three audit trails.</strong> The application audit log, the Samba file-access audit and Wazuh correlation, which alerts on any attempt to modify or delete evidence.</li>
            <li><strong>Isolated analysis.</strong> The forensics workstation has no internet access, so malware under analysis can't call home or spread.</li>
            <li><strong>Upload hardening.</strong> The public reporting portal accepts only PDF, JPG and PNG files up to 10 MB, and checks each file's real signature rather than its extension.</li>
          </ul>`],
        ["Network policy", `
          ${table(["From", "To", "Port", "Purpose"], [
            ["Forensics workstation", "Evidence vault", "445", "Store and read images"],
            ["Forensics workstation", "Case management", "443", "Update custody and findings"],
            ["Investigator VPN", "Case management / vault", "443 / 445", "Remote review"],
            ["Case management", "Evidence vault", "22", "Nightly database backup"],
          ])}
          <p>When I mapped the evidence workflow against the rule set, I found a missing rule (forensics to case management) that would have broken custody updates. I added it before the policy was deployed.</p>`],
      ],
    },
    {
      id: "firewall-as-code",
      repo: "https://github.com/nishit-parikh/secure-enterprise-network/tree/main/02-host-firewall-automation",
      code: "OP-03",
      codename: "IRONCLAD",
      icon: "{ }",
      title: "Firewall-as-Code with Ansible",
      summary: "An automation framework that generates and deploys a default-deny nftables firewall for every Linux server from one policy. Opening a port is a one-line, reviewable change.",
      tagline: "An automation framework that generates and deploys a default-deny nftables firewall for every Linux server from a single zone-and-role policy. Opening a port becomes a one-line, reviewable change.",
      metrics: [["1", "template for every host"], ["0", "hand-edited rulesets"], ["100%", "validated before apply"]],
      tags: ["Ansible", "Jinja2", "nftables", "YAML", "Ansible Vault", "SSH"],
      brief: [
        ["Problem", `
          <p>When firewalls are edited by hand across many servers, they drift apart, pick up undocumented exceptions, and one typo can lock every administrator out.
          I wanted the policy written down as data, reviewed like code, and applied the same way every time.</p>`],
        ["Architecture", `
          <div class="flow">inventory.ini            hosts grouped by zone (infra · dmz · routers)
group_vars/all.yml       admin + management IPs, zone subnets, global toggles
group_vars/&lt;zone&gt;.yml   per-zone resolver, DHCP path
host_vars/&lt;host&gt;.yml    the services each host exposes
templates/nftables.j2    one default-deny ruleset template
site.yml                 render → validate → deploy → reload</div>`],
        ["Policy as data", `
          <div class="flow"># host_vars/waf.yml
inbound_rules:
  - { proto: tcp, dport: "80",   from: "10.10.30.21", comment: "proxy from IPS" }
  - { proto: tcp, dport: "8081", from: "10.10.30.21", comment: "proxy from IPS" }
extra_outbound:
  - { to: "10.10.30.22", proto: tcp, dport: "8080", comment: "to app backend" }
allow_internet: true</div>
          <p>The template turns this into a complete default-deny ruleset: established traffic, loopback, SSH from approved management hosts only,
          the declared services, rate-limited logging and a final drop.</p>`],
        ["Safety built in", `
          <ul>
            <li><strong>Validated before it loads.</strong> Every rendered ruleset is checked with <code>nft -c</code> first, so a broken policy can never be applied and nobody gets locked out.</li>
            <li><strong>Reviewable changes.</strong> <code>--check --diff</code> dry runs show the exact rule changes before anything is touched.</li>
            <li><strong>Idempotent.</strong> A second run reports <code>changed=0</code>, which proves the fleet matches the policy.</li>
            <li><strong>Secrets protected.</strong> Privilege-escalation passwords live in Ansible Vault, and access uses key-based SSH from a dedicated management node.</li>
            <li><strong>Scoped rollouts.</strong> <code>--limit</code> applies a change to one host or zone at a time.</li>
          </ul>`],
        ["Workflow", `
          <div class="flow">$ ansible linux -m ping                      # reachability
$ ansible-playbook site.yml --check --diff   # review the exact change
$ ansible-playbook site.yml --limit dmz      # apply to one zone
$ ansible-playbook site.yml                  # re-run → changed=0</div>`],
        ["Key decisions", decisions([
          ["Endpoints vs forwarding hosts", "The template enforces “no forwarding”, so routers, the IPS and container hosts are managed separately. The exception is documented rather than hacked around."],
          ["Toggles, not edits", "Switches like allow_internet cut internet access for one host or the whole fleet without touching a single rule."],
          ["Defaults with overrides", "Zone-level defaults keep host files tiny. Each host only declares what makes it different."],
          ["Logged drops", "Rate-limited drop logging gives the monitoring stack visibility without flooding it."],
        ])],
      ],
    },
    {
      id: "agent-harness",
      repo: "https://github.com/nishit-parikh/agentic-ai-framework",
      code: "OP-04",
      codename: "OVERWATCH",
      icon: "✦",
      title: "Multi-Agent AI Engineering Harness",
      summary: "A Python orchestrator that treats AI coding agents like untrusted contractors: one does a scoped task, another audits it independently, and nothing merges without a human.",
      tagline: "A Python orchestrator that treats AI coding agents like untrusted contractors: one agent does a narrowly scoped task, a different agent audits it independently, and nothing merges without a human.",
      metrics: [["5", "agent roles"], ["2", "AI CLIs orchestrated"], ["0", "third-party dependencies"]],
      tags: ["Python", "Claude Code", "Codex CLI", "Git", "unittest", "SHA-256 manifests"],
      brief: [
        ["Why", `
          <p>AI agents write code quickly, but broad permissions make them a security problem. An agent can touch the wrong files,
          expose secrets, run up API costs or push changes nobody reviewed. This harness applies the same principles I use on networks
          to the agents themselves: <strong>least privilege, separation of duties and a complete audit trail</strong>.</p>`],
        ["Agent roles", table(["Role", "Agent", "Permissions", "Purpose"], [
          ["orchestrator", "Codex CLI", "Read-only sandbox", "Planning and task decomposition"],
          ["engineering", "Codex CLI", "Workspace-write sandbox", "Bounded code changes and tests"],
          ["qa_quant", "Codex CLI", "Read-only sandbox", "Review maths, tests and edge cases"],
          ["research_data", "Codex CLI", "Read-only sandbox", "Public-source research and evidence"],
          ["independent_auditor", "Claude Code", "Plan / read-only mode", "Independent review of the actual diff"],
        ])],
        ["Run lifecycle", `
          <div class="flow">1  validate task JSON, roles and test commands
2  require a named non-main branch and a clean working tree
3  dispatch the worker with its role-specific sandbox
4  run allowlisted tests (argument arrays, never shell strings)
5  collect git status, diff and test evidence
6  dispatch a different agent as read-only verifier
7  write prompts, output and a JSON run manifest outside the repo
8  leave changes uncommitted for human review</div>`],
        ["Guardrails", `
          <ul>
            <li>Never runs on <code>main</code>, never commits, pushes or merges, and refuses to start on a dirty working tree.</li>
            <li>Blocks execution if API-key variables that would trigger metered billing are present, and never prints secret values.</li>
            <li>Dry run by default. Real execution needs <code>--execute</code>, and running tests needs a separate <code>--allow-test-execution</code> flag.</li>
            <li>The auditor runs in read-only plan mode and is never launched with permission checks skipped.</li>
            <li>A successful run is treated as evidence to inspect, not proof of correctness.</li>
          </ul>`],
        ["Synthetic research pilot", `
          <p>The harness was proven against a small, dependency-free Python test project with no network access, which the agents maintain and audit:</p>
          <ul>
            <li>Deterministic synthetic market data with schema, chronology and OHLC validation.</li>
            <li>A strict 200-day moving-average signal shifted one session forward, so the model can't see the future.</li>
            <li>Execution edge cases such as gap-through-stop fills and adverse slippage, plus risk and pause/resume controllers.</li>
            <li>A SHA-256 output manifest for reproducibility, with reports stamped <code>NON-EVIDENTIAL</code> so synthetic results can't be mistaken for real ones.</li>
          </ul>`],
      ],
    },
    {
      id: "siem-detection",
      repo: "https://github.com/nishit-parikh/siem-threat-detection",
      title: "SIEM Threat Detection with Elastic & Splunk",
      tagline: "A growing set of detection modules: I attack my own Windows and Linux machines, collect the logs in Elastic and Splunk, then hunt for the attacks and turn what I find into rules and alerts.",
      metrics: [["6", "modules so far"], ["8", "attacks simulated"], ["13", "ATT&CK techniques mapped"]],
      tags: ["Elasticsearch", "Logstash", "Kibana", "Splunk", "Sysmon", "Winlogbeat", "KQL", "ES|QL", "SPL", "MITRE ATT&CK"],
      brief: [
        ["Mission", `
          <p>A SIEM is only useful if its rules catch real attacks without drowning analysts in false alarms. This project tests that from both sides:
          I run the attack, then check whether the logs, the search and the alert picked it up.</p>
          <p>It covers live attacks on monitored machines and investigations through large security datasets, the biggest with 759,154 records.
          Searches that failed are kept in, with the reason they failed.</p>`],
        ["Architecture", `
          <div class="flow">Attack machines ──── Kali Linux, Ubuntu · nmap, Hydra, smbclient, impacket
   │
   ▼  Monitored hosts ── Windows Server (Sysmon, Security log) · Ubuntu (SSH, Apache)
   ▼  Collection ─────── Winlogbeat → Logstash · Splunk inputs
   ▼  SIEM ───────────── Elastic · Splunk Enterprise
   ▼  Detection ──────── hunts, rules and alerts, mapped to MITRE ATT&CK</div>`],
        ["Modules", `
          ${table(["Module", "What it does", "Main result"], [
            ["Endpoint threat hunting", "Four attacks on a Windows Server, hunted with Sysmon and Elastic", "Two found, one missed and explained, one covered by a rule"],
            ["Centralized log alerting", "Linux and Windows logs collected in Splunk", "Four attacks, four alerts"],
            ["Insider threat analytics", "333,952 access events enriched with employee and office data", "14 off-site sessions traced to 7 accounts"],
            ["DNS tunnel analysis", "Encrypted DNS tunnels compared with normal browsing", "Both tunnels caught, no false alarm in 741 minutes"],
            ["Malicious PDF indicators", "Structure of 8,026 PDF files", "81.7% of malicious files flagged, 2.1% of clean ones"],
            ["Attack technique explorer", "A searchable library of attack scenarios", "14,133 scenarios, 98.7% with an ATT&amp;CK technique"],
          ])}
          <p>More modules are on the way. Each one is added to the GitHub repository as it's finished.</p>`],
        ["Attacks and alerts", `
          ${table(["Attack", "ATT&CK", "Evidence", "Outcome"], [
            ["SSH password guessing with Hydra", "T1110.001", "auth.log", alertB],
            ["HTTP flood with ApacheBench", "T1499.002", "Apache access log", alertB],
            ["Failed Remote Desktop logons", "T1110.001", "Event 4625", alertB],
            ["New account added to Administrators", "T1136.001", "Events 4720, 4732", alertB],
            ["Administrator access to a file share", "T1021.002", "Sysmon event 3", alertB],
            ["File dropped in a Temp folder", "T1570", "Sysmon event 11", '<span class="badge pass">FOUND</span> in the hunt'],
            ["Registry Run key persistence", "T1547.001", "Sysmon event 13", '<span class="badge drop">MISSED</span> then the search was corrected'],
            ["Port and service scan", "T1046", "Sysmon event 3", "Rule enabled, no alert captured"],
          ])}`],
        ["Investigation: insider threat", `
          <ul>
            <li><strong>Off-site logins.</strong> 14 logins came from more than 6,000 km away from any office, across 7 accounts. The farthest normal login was 48 km.</li>
            <li><strong>Automated collection.</strong> Each of those sessions requested every resource of one department within the same minute.</li>
            <li><strong>What got through.</strong> 3 accounts reached 68 resources in their own departments. The other 4 tried another department and were refused every time.</li>
            <li><strong>Leavers.</strong> 16 login attempts on accounts of former employees, all blocked.</li>
          </ul>
          <p>The findings point to a clear response: reset the 7 accounts, review the 68 resources, require MFA away from the office and alert on burst access.</p>`],
        ["Detection on encrypted traffic", `
          <p>DNS tunnels hidden in HTTPS can't be read, so I looked at timing instead. A tunnel checks in about once a second, all the time. A browser sends a burst and goes quiet.</p>
          <div class="flow">FROM dns-tunnel-packets
| WHERE doh_request
| EVAL minute = FLOOR(time / 60), second = FLOOR(time)
| STATS requests = COUNT(*), active_seconds = COUNT_DISTINCT(second)
  BY label, capture, source, destination, minute
| EVAL per_second = ROUND(TO_DOUBLE(requests) / active_seconds, 1)
| WHERE active_seconds >= 30 AND per_second <= 3</div>
          <p>The rule was built and tested on the same four captures, so its results on new traffic still need to be proven.</p>`],
        ["Key decisions", decisions([
          ["Keep the misses", "The registry hunt searched for the wrong Sysmon event and raised two false alerts. The cause is documented next to the corrected search."],
          ["Enrich before searching", "Office distance, department and end date are added to every access event, so each detection becomes a short query."],
          ["Behaviour over size", "Small packets looked like a sign of tunnelling, but one tunnel had none at all. Timing separated them."],
          ["State the limits", "Every module lists its known problems, including which rules were never run live."],
        ])],
      ],
    },
  ];

  const EXERCISES = [
    {
      id: "segmentation",
      code: "EX-01",
      icon: "⇄",
      title: "Enterprise Network Segmentation",
      summary: "A five-zone corporate network with 802.1Q VLANs, authenticated multi-area OSPF, split DNS and default-deny traffic between zones.",
      tagline: "A five-zone corporate network with 802.1Q VLANs, authenticated multi-area OSPF, split DNS and default-deny traffic between zones.",
      tags: ["Open vSwitch", "FRR / OSPF", "VLANs", "nftables", "BIND", "ISC DHCP"],
      brief: [
        ["Zone design", `
          <div class="flow">VLAN 10  Users           172.16.0.0/24   workstations
VLAN 20  Infrastructure  10.10.10.0/24   AD · DNS/DHCP · file · intranet · management
VLAN 30  DMZ             10.10.30.0/24   public web · e-commerce · public DNS
VLAN 99  Transit         /30             router-to-router, OSPF Area 0
External                                 internet / attacker</div>`],
        ["What I did", `
          <ul>
            <li>Built L3 switching on two Ubuntu routers with Open vSwitch, using 802.1Q access ports and switched virtual interfaces as zone gateways.</li>
            <li>Replaced static routes with multi-area OSPF through FRR, and authenticated the transit link with MD5 so rogue routers can't inject routes.</li>
            <li>Ran split DNS: a private resolver that only answers authorized internal endpoints, and a separate public DNS server in the DMZ.</li>
            <li>Set up DHCP reservations for every server and a dynamic pool for user workstations.</li>
            <li>Wrote default-deny nftables policies between zones with logged drops, plus NAT at the edge.</li>
          </ul>`],
      ],
    },
    {
      id: "web-pentest",
      code: "EX-02",
      icon: "☠",
      title: "Web Application Penetration Testing",
      summary: "Black-box testing of DVWA and OWASP Juice Shop from an external attacker position, with each finding mapped to a detection rule.",
      tagline: "Black-box testing of two deliberately vulnerable web applications from an external attacker position, with each finding mapped to a detection rule.",
      tags: ["Kali Linux", "Burp Suite", "sqlmap", "OWASP ZAP", "nmap"],
      brief: [
        ["Scope", `<p>The targets were DVWA (at medium security) and OWASP Juice Shop, attacked from the external network so every request crossed the intrusion prevention sensor. That kept the threat model realistic and produced clean evidence.</p>`],
        ["Methodology", `
          <ul>
            <li><strong>Recon.</strong> Port and service discovery with nmap.</li>
            <li><strong>Proxy-based testing.</strong> Intercepting and replaying requests in Burp Suite and OWASP ZAP.</li>
            <li><strong>Automated injection.</strong> Testing database parameters with sqlmap.</li>
            <li><strong>Manual payloads.</strong> SQL injection, cross-site scripting, path traversal and OS command injection.</li>
          </ul>`],
        ["Find, then fix", `<p>I looked for vulnerabilities with the WAF in detection-only mode, then switched blocking on to prove each new signature stopped the exploit. That gave me before-and-after proof-of-concept evidence for every rule.</p>`],
      ],
    },
    {
      id: "entra-id",
      code: "EX-03",
      icon: "⚿",
      title: "Identity Governance in Microsoft Entra ID",
      summary: "Running a Microsoft Entra ID tenant: users at scale, role-based access, privileged role activation and access reviews.",
      tagline: "Administering a Microsoft Entra ID tenant end to end, following the Microsoft SC-300 Identity and Access Administrator curriculum.",
      tags: ["Entra ID", "RBAC", "PIM", "Access reviews", "Dynamic groups", "Enterprise apps"],
      brief: [
        ["What I did", `
          <ul>
            <li>Created users in bulk, configured custom domains and set tenant privacy settings.</li>
            <li>Put least privilege into practice: I showed a new user couldn't manage applications, assigned the right role, then confirmed they could create an enterprise app.</li>
            <li>Built security groups, Microsoft 365 groups and rule-based dynamic membership.</li>
            <li>Set up Privileged Identity Management with eligible assignments, role settings and just-in-time activation.</li>
            <li>Ran access reviews and entitlement governance so access doesn't quietly pile up over time.</li>
          </ul>`],
      ],
    },
    {
      id: "risk-assessment",
      code: "EX-04",
      icon: "◎",
      title: "Vulnerability Assessment & Risk Analysis",
      summary: "Scanning infrastructure with several tools and turning the findings into a threat, vulnerability and risk assessment with a prioritised plan.",
      tagline: "Scanning infrastructure with several tools and turning the findings into a threat, vulnerability and risk assessment with a prioritised remediation plan.",
      tags: ["Nessus", "OWASP ZAP", "TVRA", "Test plans", "Risk register"],
      brief: [
        ["Deliverables", `
          <ul>
            <li>Test plans tied to business requirements, with screenshot evidence for every pass or fail.</li>
            <li>A threat, vulnerability and risk assessment (TVRA) that scores likelihood and impact.</li>
            <li>A migration plan for moving from the old design to the hardened one with minimal downtime.</li>
            <li>A detailed logbook broken into tasks of 30 minutes or less.</li>
          </ul>`],
        ["Example risks tracked", `
          <ul>
            <li>IPS fail-open behaviour, which favours availability over inspection.</li>
            <li>Address translation hiding real client IPs from the WAF.</li>
            <li>Container hosts that need forwarding exceptions in their host firewall.</li>
            <li>Legacy authentication protocols still enabled on internal services.</li>
          </ul>`],
      ],
    },
    {
      id: "core-services",
      code: "EX-05",
      icon: "▣",
      title: "Directory & Core Network Services",
      summary: "Standing up and securing the services every network depends on: Active Directory, DNS, DHCP and file sharing.",
      tagline: "Standing up and securing the services every network depends on: Active Directory, DNS, DHCP and file sharing.",
      tags: ["AD DS", "Windows Server", "BIND", "ISC DHCP", "Samba", "Kerberos"],
      brief: [
        ["What I did", `
          <ul>
            <li>Deployed an Active Directory domain with Windows clients joined, organised by role-based security groups.</li>
            <li>Set up BIND authoritative and recursive DNS with forward and reverse zones, and access control on who can query.</li>
            <li>Set up ISC DHCP with per-zone scopes and reservations for every server.</li>
            <li>Built a Samba file server with share-level and file-level permissions.</li>
            <li>Kept configuration records with exact addresses, MACs and switch ports so any teammate could rebuild the environment.</li>
          </ul>`],
      ],
    },
  ];

  /* Skills, one cable per group. Keep names short so they fit beside the cable on phones. */
  const SKILLS = [
    { name: "Network security", colour: "#00c2e0", items: ["Suricata IPS", "nftables", "pfSense", "VLANs", "OSPF routing", "OpenVPN", "DNS and DHCP"] },
    { name: "Threat detection", colour: "#ff8a00", items: ["Splunk", "Elastic SIEM", "Logstash", "KQL and ES|QL", "Sysmon", "Wazuh", "MITRE ATT&CK", "Log analysis"] },
    { name: "Security testing", colour: "#00b85c", items: ["Burp Suite", "OWASP ZAP", "nmap", "sqlmap", "Nessus", "ModSecurity WAF", "Prompt injection", "Risk assessment"] },
    { name: "Identity and access", colour: "#ff3d2e", items: ["Entra ID", "Active Directory", "PIM", "RBAC", "Access reviews", "MFA", "PKI and TLS", "Kerberos"] },
    { name: "Automation and AI", colour: "#8b45e6", items: ["Python", "Ansible", "Jinja2", "YAML", "PowerShell", "Git", "AI agents"] },
    { name: "Systems", colour: "#e6ebf2", items: ["Ubuntu Server", "Windows Server", "Kali Linux", "Docker", "Nginx", "Apache", "Samba", "VMware"] },
  ];
