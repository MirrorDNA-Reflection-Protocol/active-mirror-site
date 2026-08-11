const APP_SHELL_HTML = `<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <meta name="description" content="Bring one thing you are stuck on. Active Mirror reflects it into a better question, one next move, and memory you control." />
    <meta property="og:title" content="Active Mirror - start with one thing" />
    <meta property="og:description" content="Bring one thing you want to move. Active Mirror helps make it useful without taking over your private context." />
    <meta property="og:type" content="website" />
    <meta property="og:url" content="https://activemirror.ai/app/" />
    <meta property="og:image" content="https://activemirror.ai/app/assets/active-mirror-trust-poster.jpg" />
    <meta property="og:image:width" content="1024" />
    <meta property="og:image:height" content="1144" />
    <meta name="twitter:card" content="summary_large_image" />
    <meta name="twitter:title" content="Active Mirror - start with one thing" />
    <meta name="twitter:description" content="Bring one thing you want to move. Active Mirror helps make it useful without taking over your private context." />
    <meta name="twitter:image" content="https://activemirror.ai/app/assets/active-mirror-trust-poster.jpg" />
    <meta http-equiv="Content-Security-Policy" content="default-src 'self'; base-uri 'self'; object-src 'none'; form-action 'self'; script-src 'self' https://static.cloudflareinsights.com; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob: https://gateway.activemirror.ai; connect-src 'self' https://gateway.activemirror.ai https://cloudflareinsights.com https://static.cloudflareinsights.com https://storage.googleapis.com https://huggingface.co https://*.hf.co; font-src 'self' data:; media-src 'self' blob: data:; worker-src 'self' blob:; manifest-src 'self'; upgrade-insecure-requests" />
    <meta name="referrer" content="strict-origin-when-cross-origin" />
    <meta name="theme-color" content="#0b110e" />
    <link rel="manifest" href="/manifest.json" />
    <link rel="alternate" type="text/plain" href="https://activemirror.ai/llms.txt" title="Active Mirror AI instructions" />
    <link rel="icon" href="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 64 64'%3E%3Crect width='64' height='64' rx='16' fill='%230b110e'/%3E%3Cpath d='M32 10 50 20.5v21L32 54 14 41.5v-21L32 10Z' fill='none' stroke='%235db8a5' stroke-width='4'/%3E%3Cpath d='M32 21 42 27v10L32 43 22 37V27L32 21Z' fill='none' stroke='%2370b7e6' stroke-width='4'/%3E%3C/svg%3E" />
    <title>Active Mirror - start with one thing</title>
    <script type="module" crossorigin src="/app/assets/index-Buo5lBe4.js"></script>
    <link rel="stylesheet" crossorigin href="/app/assets/index-DhJhZ1FL.css">
  </head>
  <body>
    <div id="root"></div>
  </body>
</html>
`;
const RESEARCH_HTML = `<!doctype html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Research | Active Mirror</title>
  <link rel="icon" href="/favicon.svg" type="image/svg+xml" />
  <meta name="description" content="Open theses, preprints, public evidence and scored forecasts by Paul Desai." />
  <meta name="robots" content="index,follow,max-image-preview:large" />
  <link rel="canonical" href="https://activemirror.ai/research/" />
  <meta property="og:title" content="Research | Active Mirror" />
  <meta property="og:description" content="Open theses, preprints, public evidence and scored forecasts by Paul Desai." />
  <meta property="og:type" content="website" />
  <meta property="og:url" content="https://activemirror.ai/research/" />
  <meta name="twitter:card" content="summary" />
  <meta name="twitter:title" content="Research | Active Mirror" />
  <meta name="twitter:description" content="Open theses, preprints, public evidence and scored forecasts by Paul Desai." />
  <script type="application/ld+json">{"@context":"https://schema.org","@type":"CollectionPage","name":"Active Mirror Research","url":"https://activemirror.ai/research/","description":"Open theses, preprints, public evidence and scored forecasts by Paul Desai.","mainEntity":{"@type":"ItemList","numberOfItems":9,"itemListElement":[{"@type":"ListItem","position":1,"item":{"@type":"ScholarlyArticle","name":"The Electric Mind","headline":"Why India's AI boom will be built in substations before server halls — and how investors can own the sequence","author":{"@type":"Person","name":"Paul Desai"},"datePublished":"2026-08-11","abstract":"India's AI build-out will depend on more than models and GPUs. This thesis argues that the binding constraint is firm, high-quality electricity delivered to the correct physical node. It maps the sequence from substations, transmission, transformers, cables and meters through firm generation, storage and grid software, and publishes six dated forecasts so the argument can be scored through 2032.","url":"https://activemirror.ai/research/electric-mind/","keywords":"India, artificial intelligence, AI infrastructure, data centres, electricity, power grid, substations, transformers, transmission, energy storage, forecasting"}},{"@type":"ListItem","position":2,"item":{"@type":"ScholarlyArticle","name":"Structured Contextual Distillation v4: Deployment Benchmarks and Artifact-Backed Evidence from 10 Months of AI State Management","author":[{"@type":"Person","name":"Paul Desai"}],"datePublished":"2026-03-08","abstract":"An artifact-backed systems paper on a ten-month AI state-management deployment. It includes rerunnable measurement scripts, ten benchmark tables, redacted sample data, protocol schemas and a claim ledger covering event-store integrity, authority controls, mutation integrity, cross-agent handoffs and context survivability.","identifier":"https://doi.org/10.5281/zenodo.18910362","url":"https://zenodo.org/records/18910362"}},{"@type":"ListItem","position":3,"item":{"@type":"ScholarlyArticle","name":"MirrorDNA: Personal AI Infrastructure on Consumer Hardware","author":[{"@type":"Person","name":"Paul Desai"}],"datePublished":"2026-03-06","abstract":"Introduces Personal AI Infrastructure as a computing model in which individuals operate AI systems on hardware they own and control, then documents a ten-month consumer-hardware implementation and its operational footprint.","identifier":"https://doi.org/10.5281/zenodo.18888291","url":"https://zenodo.org/records/18888291"}},{"@type":"ListItem","position":4,"item":{"@type":"ScholarlyArticle","name":"The Orchestrator Model: A Human-Centered Architecture for Multi-AI Cognitive Extension","author":[{"@type":"Person","name":"Paul Desai"}],"datePublished":"2026-02-20","abstract":"Presents an alternative to autonomy-first multi-AI systems: a human-centered architecture that keeps authority with the operator while distributing computation across different AI systems. The paper formalizes authority envelopes, identity continuity and inter-model arbitration.","identifier":"https://doi.org/10.5281/zenodo.18712299","url":"https://zenodo.org/records/18712299"}},{"@type":"ListItem","position":5,"item":{"@type":"ScholarlyArticle","name":"Structured Contextual Distillation (SCD v3.1): A Deterministic, Vendor-Independent Protocol for Persistent, Verifiable Agent State","author":[{"@type":"Person","name":"Paul Desai"}],"datePublished":"2026-02-13","abstract":"A deterministic external-state protocol that relocates agent memory from volatile model internals to protected filesystem artifacts. The current record incorporates a hardware correction and reports sequential-transition and cross-vendor handoff tests.","identifier":"https://doi.org/10.5281/zenodo.18629531","url":"https://zenodo.org/records/18629531"}},{"@type":"ListItem","position":6,"item":{"@type":"ScholarlyArticle","name":"Number-Theoretic Graphs with Small-World Navigability: Percolation, Structure, and Greedy Routing in MirrorDNA","author":[{"@type":"Person","name":"Paul Desai"},{"@type":"SoftwareApplication","name":"Claude Code"},{"@type":"SoftwareApplication","name":"Grok 4"}],"datePublished":"2026-02-13","abstract":"Studies deterministic graphs defined by prime-sum and power-of-two-difference rules, with results on connectivity, clustering, distance bounds, automorphisms and greedy routing. The record includes reproducible evidence and clearly labels its remaining conjecture.","identifier":"https://doi.org/10.5281/zenodo.18629363","url":"https://zenodo.org/records/18629363"}},{"@type":"ListItem","position":7,"item":{"@type":"ScholarlyArticle","name":"Layered Governance for Large Language Model Systems: Separating Structural Authority Enforcement from Content Safety","author":[{"@type":"Person","name":"Paul Desai"}],"datePublished":"2025-12-18","abstract":"Separates authority violations from harmful-content requests and evaluates them as different problem classes. The paper proposes a layered pipeline in which a deterministic structural gate and a probabilistic content classifier can be tested and evolved independently.","identifier":"https://doi.org/10.5281/zenodo.18212082","url":"https://zenodo.org/records/18212082"}},{"@type":"ListItem","position":8,"item":{"@type":"ScholarlyArticle","name":"Governance and Boundary Conditions for Reflective AI Systems: Structural Enforcement Beyond Prompt Alignment","author":[{"@type":"Person","name":"Paul Desai"}],"datePublished":"2025-12-17","abstract":"Argues that persistent memory, tool use and agentic behavior move some safety questions beyond prompt-level instructions. It presents a narrower structural framework for memory controls, authority boundaries, configuration drift, failure modes and auditability.","identifier":"https://doi.org/10.5281/zenodo.18212080","url":"https://zenodo.org/records/18212080"}},{"@type":"ListItem","position":9,"item":{"@type":"ScholarlyArticle","name":"Erratum: SCD Paper v3.1 — Hardware Specification Correction","author":[{"@type":"Person","name":"Paul Desai"}],"datePublished":"2025-12-14","abstract":"Corrects the deployment hardware in the original SCD v3.1 paper from 16 GB to 24 GB memory. The record states that the correction does not change the results, analysis or conclusions and points readers to the incorporated update.","identifier":"https://doi.org/10.5281/zenodo.17926416","url":"https://zenodo.org/records/17926416"}}]}}</script>
  <style>
    :root{color-scheme:dark;--bg:#0b110e;--panel:#111a16;--panel2:#0f1713;--line:#27372f;--ink:#f4f1e8;--muted:#a8b4ad;--gold:#d7b66c;--teal:#73c9b5;--blue:#8bc8ef}
    *{box-sizing:border-box}html{scroll-behavior:smooth}body{margin:0;background:radial-gradient(circle at 82% 0%,rgba(115,201,181,.11),transparent 34rem),var(--bg);color:var(--ink);font:16px/1.65 Inter,ui-sans-serif,system-ui,-apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif}
    a{color:inherit}.wrap{width:min(1120px,calc(100% - 32px));margin:auto}.nav{display:flex;align-items:center;justify-content:space-between;padding:24px 0 46px}.brand{font-weight:760;text-decoration:none;letter-spacing:-.02em}.navlinks{display:flex;gap:18px}.navlinks a{color:var(--muted);text-decoration:none;font-size:14px;font-weight:650}.navlinks a:hover{color:var(--ink)}
    .eyebrow{color:var(--gold);font-size:12px;font-weight:800;letter-spacing:.16em;text-transform:uppercase}.hero{display:grid;grid-template-columns:1.2fr .8fr;gap:22px;align-items:stretch}.panel{border:1px solid var(--line);background:linear-gradient(145deg,rgba(255,255,255,.045),rgba(255,255,255,.018));border-radius:18px;padding:clamp(24px,4vw,48px)}h1{font-size:clamp(48px,8vw,92px);line-height:.94;letter-spacing:-.055em;max-width:9ch;margin:18px 0 24px}h2{font-size:clamp(28px,4vw,46px);line-height:1.05;letter-spacing:-.035em;margin:0}h3{font-size:20px;line-height:1.25;letter-spacing:-.02em;margin:0}.lead{font-size:19px;color:var(--muted);max-width:62ch}.meta{display:flex;flex-wrap:wrap;gap:8px;margin:22px 0}.pill{border:1px solid var(--line);border-radius:999px;padding:6px 10px;color:var(--muted);font-size:12px;font-weight:700}.actions{display:flex;flex-wrap:wrap;gap:10px;margin-top:26px}.button{display:inline-flex;align-items:center;justify-content:center;min-height:44px;border-radius:10px;padding:0 15px;text-decoration:none;font-size:14px;font-weight:800;border:1px solid var(--line);background:rgba(255,255,255,.035)}.button.primary{background:var(--gold);border-color:var(--gold);color:#171108}.button:hover{transform:translateY(-1px)}
    .statgrid{display:grid;grid-template-columns:repeat(2,1fr);gap:10px;height:100%}.stat{border:1px solid var(--line);border-radius:14px;padding:20px;background:var(--panel2)}.stat strong{display:block;color:var(--teal);font-size:30px;line-height:1}.stat span{display:block;color:var(--muted);font-size:13px;margin-top:10px}.section{padding:82px 0 0}.sectionhead{display:flex;align-items:end;justify-content:space-between;gap:24px;margin-bottom:24px}.sectionhead p{color:var(--muted);max-width:58ch;margin:0}.featured{display:grid;grid-template-columns:.82fr 1.18fr;gap:22px}.featured .abstract{color:var(--muted);font-size:17px}.notice{border-left:2px solid var(--gold);padding-left:14px;color:var(--muted);font-size:13px;margin-top:24px}.grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:14px}.card{display:flex;flex-direction:column;border:1px solid var(--line);border-radius:16px;padding:24px;background:rgba(255,255,255,.025)}.card p{color:var(--muted);font-size:14px}.card .doi{color:var(--blue);font:600 12px/1.5 ui-monospace,SFMono-Regular,Menlo,monospace;overflow-wrap:anywhere}.card .actions{margin-top:auto;padding-top:8px}.ledger{display:grid;grid-template-columns:1fr auto;gap:30px;align-items:center}.ledger p{color:var(--muted);max-width:66ch}.footer{padding:76px 0 36px;color:var(--muted);font-size:12px}.footerline{border-top:1px solid var(--line);padding-top:24px}.hash{font-family:ui-monospace,SFMono-Regular,Menlo,monospace;overflow-wrap:anywhere;color:var(--muted);font-size:12px}
    @media(max-width:820px){.hero,.featured,.ledger{grid-template-columns:1fr}.grid{grid-template-columns:1fr}.nav{padding-bottom:32px}.navlinks a:nth-child(2){display:none}.statgrid{height:auto}.section{padding-top:58px}.sectionhead{display:block}.sectionhead p{margin-top:12px}.panel{border-radius:15px}}
    @media(prefers-reduced-motion:reduce){html{scroll-behavior:auto}.button:hover{transform:none}}
  </style>
</head>
<body>

<div class="wrap">
  <nav class="nav" aria-label="Primary"><a class="brand" href="/">Active Mirror</a><div class="navlinks"><a href="#papers">Papers</a><a href="#ledger">Ledger</a><a href="/app/">Try Active Mirror</a></div></nav>
  <main>
    <section class="hero">
      <div class="panel"><div class="eyebrow">Research · Paul Desai</div><h1>Ideas you can inspect.</h1><p class="lead">Open theses, preprints, public evidence and scored forecasts behind Active Mirror.</p><div class="actions"><a class="button primary" href="/research/electric-mind/">Read The Electric Mind</a><a class="button" href="https://zenodo.org/search?q=metadata.creators.person_or_org.name%3A%22Desai%2C%20Paul%22&l=list&p=1&s=10&sort=mostviewed">Browse Zenodo</a></div></div>
      <div class="statgrid" aria-label="Research summary"><div class="stat"><strong>1</strong><span>featured public thesis</span></div><div class="stat"><strong>8</strong><span>current Zenodo records</span></div><div class="stat"><strong>6</strong><span>dated forecasts in the first ledger</span></div><div class="stat"><strong>4×</strong><span>target weekly evidence rhythm</span></div></div>
    </section>
    <section class="section" id="featured"><div class="sectionhead"><div><div class="eyebrow">Featured thesis</div><h2>How we build it.</h2></div><p>One clear argument, a stable public source, and forecasts that can be scored later.</p></div><article class="featured panel"><div><div class="eyebrow">Public thesis · Aug 11, 2026</div><h2>The Electric Mind</h2><p>Why India&#39;s AI boom will be built in substations before server halls — and how investors can own the sequence</p><div class="meta"><span class="pill">Five-year horizon</span><span class="pill">India</span><span class="pill">Version 1.0</span></div><div class="hash">SHA-256 d267603ef53ce67f46b8c37baa803e912e93ae45f004c9d76dc99e05aa6b7286</div></div><div><p class="abstract">India&#39;s AI build-out will depend on more than models and GPUs. This thesis argues that the binding constraint is firm, high-quality electricity delivered to the correct physical node. It maps the sequence from substations, transmission, transformers, cables and meters through firm generation, storage and grid software, and publishes six dated forecasts so the argument can be scored through 2032.</p><p class="notice">Independent analysis for research and discussion. This is a thesis, not professional or personalised investment advice, a solicitation, or a guarantee of returns.</p><div class="actions"><a class="button primary" href="/research/electric-mind/">Paper page</a><a class="button" href="https://github.com/MirrorDNA-Reflection-Protocol/mirror-ledger/releases/download/electric-mind-v1.0.0/The_Electric_Mind_India_AI_Power_Thesis_August_2026.pdf">PDF</a><a class="button" href="https://github.com/MirrorDNA-Reflection-Protocol/mirror-ledger/releases/tag/electric-mind-v1.0.0">Release</a><a class="button" href="https://github.com/MirrorDNA-Reflection-Protocol/mirror-ledger/blob/main/CITATION.cff">Cite</a></div></div></article></section>
    <section class="section" id="papers"><div class="sectionhead"><div><div class="eyebrow">DOI archive</div><h2>Papers and preprints.</h2></div><p>The labels below follow the live Zenodo record types. They are not presented as peer-reviewed unless a separate venue proves that status.</p></div><div class="grid">
<article class="card">
  <div class="eyebrow">Preprint · Mar 8, 2026</div>
  <h3>Structured Contextual Distillation v4: Deployment Benchmarks and Artifact-Backed Evidence from 10 Months of AI State Management</h3>
  <div class="meta"><span class="pill">Desai, Paul</span></div>
  <p>An artifact-backed systems paper on a ten-month AI state-management deployment. It includes rerunnable measurement scripts, ten benchmark tables, redacted sample data, protocol schemas and a claim ledger covering event-store integrity, authority controls, mutation integrity, cross-agent handoffs and context survivability.</p>
  <div class="doi">doi:10.5281/zenodo.18910362</div>
  <div class="actions">
    <a class="button" href="https://zenodo.org/records/18910362" rel="noreferrer">Record</a>
    <a class="button" href="https://zenodo.org/api/records/18910362/files/SCD_v4_10_package.zip/content" rel="noreferrer">Download</a>
  </div>
</article>
<article class="card">
  <div class="eyebrow">Preprint · Mar 6, 2026</div>
  <h3>MirrorDNA: Personal AI Infrastructure on Consumer Hardware</h3>
  <div class="meta"><span class="pill">Desai, Paul</span></div>
  <p>Introduces Personal AI Infrastructure as a computing model in which individuals operate AI systems on hardware they own and control, then documents a ten-month consumer-hardware implementation and its operational footprint.</p>
  <div class="doi">doi:10.5281/zenodo.18888291</div>
  <div class="actions">
    <a class="button" href="https://zenodo.org/records/18888291" rel="noreferrer">Record</a>
    <a class="button" href="https://zenodo.org/api/records/18888291/files/MirrorDNA_Sovereign_Infrastructure_v2.pdf/content" rel="noreferrer">Download</a>
  </div>
</article>
<article class="card">
  <div class="eyebrow">Preprint · Feb 20, 2026</div>
  <h3>The Orchestrator Model: A Human-Centered Architecture for Multi-AI Cognitive Extension</h3>
  <div class="meta"><span class="pill">Desai, Paul</span></div>
  <p>Presents an alternative to autonomy-first multi-AI systems: a human-centered architecture that keeps authority with the operator while distributing computation across different AI systems. The paper formalizes authority envelopes, identity continuity and inter-model arbitration.</p>
  <div class="doi">doi:10.5281/zenodo.18712299</div>
  <div class="actions">
    <a class="button" href="https://zenodo.org/records/18712299" rel="noreferrer">Record</a>
    <a class="button" href="https://zenodo.org/api/records/18712299/files/orchestrator_model_full_v3.pdf/content" rel="noreferrer">Download</a>
  </div>
</article>
<article class="card">
  <div class="eyebrow">Preprint · Feb 13, 2026</div>
  <h3>Structured Contextual Distillation (SCD v3.1): A Deterministic, Vendor-Independent Protocol for Persistent, Verifiable Agent State</h3>
  <div class="meta"><span class="pill">Desai, Paul</span></div>
  <p>A deterministic external-state protocol that relocates agent memory from volatile model internals to protected filesystem artifacts. The current record incorporates a hardware correction and reports sequential-transition and cross-vendor handoff tests.</p>
  <div class="doi">doi:10.5281/zenodo.18629531</div>
  <div class="actions">
    <a class="button" href="https://zenodo.org/records/18629531" rel="noreferrer">Record</a>
    <a class="button" href="https://zenodo.org/api/records/18629531/files/SCD_v31_Academic_Paper.pdf/content" rel="noreferrer">Download</a>
  </div>
</article>
<article class="card">
  <div class="eyebrow">Preprint · Feb 13, 2026</div>
  <h3>Number-Theoretic Graphs with Small-World Navigability: Percolation, Structure, and Greedy Routing in MirrorDNA</h3>
  <div class="meta"><span class="pill">Desai, Paul</span><span class="pill">Claude Code</span><span class="pill">Grok 4</span></div>
  <p>Studies deterministic graphs defined by prime-sum and power-of-two-difference rules, with results on connectivity, clustering, distance bounds, automorphisms and greedy routing. The record includes reproducible evidence and clearly labels its remaining conjecture.</p>
  <div class="doi">doi:10.5281/zenodo.18629363</div>
  <div class="actions">
    <a class="button" href="https://zenodo.org/records/18629363" rel="noreferrer">Record</a>
    <a class="button" href="https://zenodo.org/api/records/18629363/files/MirrorDNA_NumberTheoretic_Graphs_v2.pdf/content" rel="noreferrer">Download</a>
  </div>
</article>
<article class="card">
  <div class="eyebrow">Preprint · Dec 18, 2025</div>
  <h3>Layered Governance for Large Language Model Systems: Separating Structural Authority Enforcement from Content Safety</h3>
  <div class="meta"><span class="pill">Desai, Paul</span></div>
  <p>Separates authority violations from harmful-content requests and evaluates them as different problem classes. The paper proposes a layered pipeline in which a deterministic structural gate and a probabilistic content classifier can be tested and evolved independently.</p>
  <div class="doi">doi:10.5281/zenodo.18212082</div>
  <div class="actions">
    <a class="button" href="https://zenodo.org/records/18212082" rel="noreferrer">Record</a>
    <a class="button" href="https://zenodo.org/api/records/18212082/files/Layered_Governance_LLM_Systems.pdf/content" rel="noreferrer">Download</a>
  </div>
</article>
<article class="card">
  <div class="eyebrow">Preprint · Dec 17, 2025</div>
  <h3>Governance and Boundary Conditions for Reflective AI Systems: Structural Enforcement Beyond Prompt Alignment</h3>
  <div class="meta"><span class="pill">Desai, Paul</span></div>
  <p>Argues that persistent memory, tool use and agentic behavior move some safety questions beyond prompt-level instructions. It presents a narrower structural framework for memory controls, authority boundaries, configuration drift, failure modes and auditability.</p>
  <div class="doi">doi:10.5281/zenodo.18212080</div>
  <div class="actions">
    <a class="button" href="https://zenodo.org/records/18212080" rel="noreferrer">Record</a>
    <a class="button" href="https://zenodo.org/api/records/18212080/files/Governance_Reflective_AI_Systems.pdf/content" rel="noreferrer">Download</a>
  </div>
</article>
<article class="card">
  <div class="eyebrow">Correction · Dec 14, 2025</div>
  <h3>Erratum: SCD Paper v3.1 — Hardware Specification Correction</h3>
  <div class="meta"><span class="pill">Desai, Paul</span></div>
  <p>Corrects the deployment hardware in the original SCD v3.1 paper from 16 GB to 24 GB memory. The record states that the correction does not change the results, analysis or conclusions and points readers to the incorporated update.</p>
  <div class="doi">doi:10.5281/zenodo.17926416</div>
  <div class="actions">
    <a class="button" href="https://zenodo.org/records/17926416" rel="noreferrer">Record</a>
    <a class="button" href="https://zenodo.org/api/records/17926416/files/ERRATUM_SCD_v3.1.md/content" rel="noreferrer">Download</a>
  </div>
</article></div></section>
    <section class="section" id="ledger"><div class="panel ledger"><div><div class="eyebrow">Forecasts and research drops</div><h2>Mirror Ledger</h2><p>A public forecast ledger and research-drop archive. Monday updates score dated forecasts; Wednesday, Friday and Sunday drafts cover international AI, crypto and reflective AI. Drafting is scheduled, but publication remains a separate approval step.</p></div><div class="actions"><a class="button primary" href="https://github.com/MirrorDNA-Reflection-Protocol/mirror-ledger">Open ledger</a><a class="button" href="https://github.com/MirrorDNA-Reflection-Protocol/mirror-ledger/tree/main/drops">Research drops</a><a class="button" href="https://github.com/MirrorDNA-Reflection-Protocol/mirrorpublish">Open publisher</a></div></div></section>
    <section class="section"><div class="featured"><div class="panel"><div class="eyebrow">Field story, anonymized.</div><h3>Research becomes more useful when weak spots are visible before sharing.</h3></div><div class="panel"><div class="eyebrow">Open references.</div><h3>Every item above leads to the paper, release, DOI record, source archive or public ledger.</h3></div></div></section>
  </main>
  <footer class="footer"><div class="footerline">Independent research, preprints, technical reports and theses. Not professional advice. Zenodo snapshot checked 2026-08-11T10:30:00Z.</div></footer>
</div>
</body>
</html>`;

function isAppShellRoute(pathname) {
  if (pathname === "/app" || pathname === "/app/") return true;
  if (!pathname.startsWith("/app/")) return false;
  if (pathname === "/app/service-worker.js") return false;
  return !pathname.startsWith("/app/assets/");
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    if (url.hostname === "www.activemirror.ai") {
      url.hostname = "activemirror.ai";
      return Response.redirect(url.toString(), 308);
    }

    const isResearchAlias = url.pathname === "/app/research" || url.pathname === "/app/research/";
    if (isResearchAlias || isAppShellRoute(url.pathname)) {
      return new Response(isResearchAlias ? RESEARCH_HTML : APP_SHELL_HTML, {
        headers: {
          "Content-Type": "text/html; charset=utf-8",
          "Cache-Control": "no-store, max-age=0, must-revalidate",
        },
      });
    }

    return env.ASSETS.fetch(request);
  },
};
