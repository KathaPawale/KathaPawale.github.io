"""Generates ~/Projects/katha-portfolio/index.html (theme: 'Signal')."""
from html import escape as e
import pathlib

OUT = pathlib.Path.home() / "Projects/katha-portfolio/index.html"

P = "assets/projects/"
PROJECTS = [
  # ---------- Running ----------
  dict(g="run", st="Live", t="Candlelit", ty="Web app · 3D", new=True,
       d="A virtual date night for two people in different cities: reserve a table, send one link, then sit together at a photoreal venue.",
       s=["Next.js", "Three.js", "WebSockets", "Cloudflare"], l=[("Live site", "https://candlelit-date.pages.dev")],
       img="candlelit.jpg", alt="Candlelit home page: a terrace table by the sea"),
  dict(g="run", st="Live", t="ZIUAI Tracker", ty="AI-team analytics",
       d="Live status, work mix, focus time, AI-tool usage and day reports for the founder, with a Mac app and a browser extension.",
       s=["React", "Flask", "PostgreSQL", "Mac app"], l=[("Live app", "https://ziuai-tracker.pages.dev")],
       img="ziuai-tracker.jpg", alt="ZIUAI Tracker sign-in page"),
  dict(g="run", st="In use internally", t="Verilane", ty="QA testing", new=True,
       d="Works out what to test in a website, app, API or codebase, runs the checks, watches live sites and ends with GO or NO-GO.",
       s=["Node.js", "Next.js", "Lighthouse", "axe-core"], note="Internal tool",
       img="verilane.svg", alt="Verilane illustration", art_img=True),
  dict(g="run", st="In use internally", t="Unison Direct management report", ty="Internal tool",
       d="Turns an Excel workbook into the monthly management report, as PDF or Excel, with AI summaries.",
       s=["JavaScript", "xlsx", "jsPDF", "Groq AI"],
       l=[("Live app", "https://unison-direct-management-report.vercel.app"), ("Code", "https://github.com/ziuai/unison-direct-management-report")],
       img="management-report.jpg", vid="management-report.mp4", alt="Unison Direct management report dashboard"),
  dict(g="run", st="Live", t="Dot and the ZIU AI website", ty="Website + assistant",
       d="Animated company site with Dot, a robot assistant that takes voice and documents and streams its answers.",
       s=["Astro", "TypeScript", "Claude API"], l=[("Live site", "https://ziu-dot-website.vercel.app")],
       img="dot-website.jpg", vid="dot-website.mp4", alt="The ZIU AI website with Dot"),
  dict(g="run", st="Live", t="DTAXO website", ty="Website",
       d="Website for an AI tax-preparation platform for CPA firms: hero, features and security, fully responsive.",
       s=["Website", "Motion", "Responsive"], l=[("Live site", "https://dtaxo.com")],
       img="dtaxo-website.jpg", vid="dtaxo-website.mp4", alt="The DTAXO website"),
  dict(g="run", st="Live", t="Impactful Pitch website", ty="Website",
       d="Marketing site for a fundraising-support company.",
       s=["TypeScript", "Responsive", "Vercel"],
       l=[("Live site", "https://influencer-tracking-system.vercel.app"), ("Code", "https://github.com/KathaPawale/Influencer-Tracking-System")],
       img="impactful-pitch.jpg", vid="impactful-pitch.mp4", alt="The Impactful Pitch website"),
  dict(g="run", st="Live", t="GST calculator", ty="Tool",
       d="Instant GST across tax slabs, with an invoice builder, in a single file.",
       s=["HTML", "CSS", "JavaScript"],
       l=[("Live app", "https://gst-calculator-alpha-three.vercel.app"), ("Code", "https://github.com/KathaPawale/-gst-calculator")],
       img="gst-calculator.jpg", vid="gst-calculator.mp4", alt="GST calculator building an invoice"),
  # ---------- Boarding ----------
  dict(g="board", st="Team project · in build", t="Taxworkspace (UK)", ty="UK tax", new=True,
       d="Prepares UK Self Assessment working papers: reads client documents, analyses last year’s return, drafts client questions and a reviewed tax computation.",
       s=["React", "TypeScript", "Node.js", "OCR"], note="Private client project · sample data shown",
       img="uk-tax.jpg", alt="Taxworkspace clients page with sample clients"),
  dict(g="board", st="In build", t="LeadMeridian", ty="Lead finder",
       d="Every shop, clinic or CPA firm in a town or a whole state, with phone, email, website and map, then checks and scores each lead.",
       s=["Python", "FastAPI", "Open map data", "DuckDB"], note="Coming soon",
       img="leadmeridian.jpg", alt="LeadMeridian sign-in page"),
  dict(g="board", st="Final demo soon", t="Talent Mining", ty="AI agent",
       d="Describe a role; the agent sources, scores and shortlists LinkedIn candidates.",
       s=["AI agent", "Sourcing", "Scoring"],
       l=[("Live app", "https://candidate-mine.vercel.app"), ("Code", "https://github.com/ziuai/candidate-mine")],
       img="candidatemine.jpg", vid="candidatemine.mp4", alt="Talent Mining app"),
  dict(g="board", st="In build", t="Lead Mining", ty="AI agent",
       d="Finds companies hiring for your roles: warm leads, not cold lists.",
       s=["Hiring signals", "Company leads", "Google sign-in"],
       l=[("Live app", "https://talentmine.vercel.app"), ("Code", "https://github.com/ziuai/Talentmine")],
       img="talentmine.jpg", alt="Lead Mining app"),
  dict(g="board", st="Coming soon", t="NEXUS", ty="AI app",
       d="One prompt, many models: chat with them, compare them, or fuse their answers.",
       s=["Multi-model", "Web search", "Compare · Fusion"], l=[("Code", "https://github.com/KathaPawale/NEXUS")],
       img="nexus.jpg", vid="nexus.mp4", alt="NEXUS multi-model chat"),
  dict(g="board", st="Redesign · coming soon", t="Benifacts website", ty="Website",
       d="Homepage redesign for a UK and US accountancy firm.",
       s=["React", "TanStack Start", "GitHub Actions"], l=[("Code", "https://github.com/ziuai/Benifacts")],
       img="benifacts.jpg", vid="benifacts.mp4", alt="Benifacts homepage redesign"),
  dict(g="board", st="In build", t="ZIU Learn", ty="Learning platform",
       d="Security training: seven video lessons and a final test.",
       s=["Next.js", "Video lessons", "Assessment"], l=[("Code", "https://github.com/KathaZIUai/ziu-learn")],
       img="ziu-learn.jpg", vid="ziu-learn.mp4", alt="ZIU Learn lesson page"),
  dict(g="board", st="Final demo soon", t="UG Task Manager", ty="Platform",
       d="Nine-stage delivery pipeline with assignments and a client view.",
       s=["Pipeline", "Assignments", "Client view"], l=[("Code", "https://github.com/ziuai/taskflow-management")],
       art=("▤", "a2")),
  dict(g="board", st="In build", t="ZIU HR · OKR", ty="Platform",
       d="Employee records, appraisals and quarterly goals in one place.",
       s=["HR", "Appraisals", "OKRs"], note="Internal",
       art=("◈", "a3")),
  # ---------- Open source ----------
  dict(g="oss", st="Open source", t="Impactful Operations", ty="Operations app",
       d="Tasks, team, timeline, analytics and payment reminders.",
       s=["React", "TypeScript", "Excel export"], l=[("Code", "https://github.com/KathaPawale/Impactful-operations")],
       img="impactful-operations.jpg", vid="impactful-operations.mp4", alt="Impactful Operations dashboard"),
  dict(g="oss", st="Open source", t="TaskFlow", ty="Resume project",
       d="Kanban tasks with Google OAuth and email alerts. Front end on Vercel, back end on Railway.",
       s=["React", "Node.js", "Google OAuth"], l=[("Code", "https://github.com/KathaPawale/taskflow")],
       art=("☰", "a1")),
  dict(g="oss", st="Open source", t="react-auth-app", ty="Resume project",
       d="Firebase Google sign-in, protected routes and 24-hour sessions, on Vercel.",
       s=["React", "Firebase", "Tailwind"], l=[("Code", "https://github.com/KathaPawale/react-auth-app")],
       art=("⚿", "a4")),
]

GROUPS = [
  ("run", "Running", "Live, or used every day by a team.", "go"),
  ("board", "Boarding", "In build. Demos and launches coming.", "wait"),
  ("oss", "Open source", "Code anyone can read and reuse.", "oss"),
]

def chips(items, cls="chips"):
    return f'<ul class="{cls}">' + "".join(f"<li>{e(i)}</li>" for i in items) + "</ul>"

def card(p):
    if p.get("art"):
        glyph, tone = p["art"]
        media = f'<div class="card-media art {tone}" aria-hidden="true"><span class="art-glyph">{glyph}</span><span class="art-name">{e(p["t"])}</span></div>'
    else:
        extra = ' art-media' if p.get("art_img") else ''
        vid = f' data-video="{P}{p["vid"]}"' if p.get("vid") else ''
        w, h = (1440, 900) if p["img"] in ("candlelit.jpg", "uk-tax.jpg") else (960, 600)
        play = '<span class="play" aria-hidden="true">▶</span>' if p.get("vid") else ''
        media = f'<div class="card-media{extra}"{vid}><img src="{P}{p["img"]}" alt="{e(p["alt"])}" width="{w}" height="{h}" loading="lazy" />{play}</div>'
    new = '<span class="new">New</span>' if p.get("new") else ''
    tag_cls = {"run": "go", "board": "wait", "oss": "oss"}[p["g"]]
    links = "".join(f'<a href="{u}" target="_blank" rel="noopener">{e(t)} <span aria-hidden="true">↗</span></a>' for t, u in p.get("l", []))
    if not links:
        links = f'<span>{e(p.get("note", ""))}</span>'
    return f'''          <article class="card">
            {media}{new}
            <div class="card-body">
              <p class="c-top"><span class="tag {tag_cls}">{e(p["st"])}</span><span class="c-type">{e(p["ty"])}</span></p>
              <h4>{e(p["t"])}</h4>
              <dl class="c-facts">
                <div><dt>What it does</dt><dd>{e(p["d"])}</dd></div>
                <div><dt>Built with</dt><dd>{chips(p["s"], "chips sm")}</dd></div>
              </dl>
              <div class="c-links">{links}</div>
            </div>
          </article>'''

def groups_html():
    out = []
    for key, title, sub, tone in GROUPS:
        items = [p for p in PROJECTS if p["g"] == key]
        cards = "\n".join(card(p) for p in items)
        out.append(f'''        <div class="group" data-group="{key}">
          <div class="group-head">
            <h3><span class="lamp-dot {tone}" aria-hidden="true"></span>{title} <b>{len(items)}</b></h3>
            <p>{sub}</p>
          </div>
          <div class="grid">
{cards}
          </div>
        </div>''')
    return "\n".join(out)

FEATURED = [
  dict(t="Candlelit", st=("go", "Live"), ty="Web app · 3D", url="https://candlelit-date.pages.dev", bar="candlelit-date.pages.dev",
       img="candlelit.jpg", wh=(1440, 900), alt="Candlelit home page: a terrace table by the sea and the line ‘A table for two, wherever you are’",
       what="A date night for two people in different cities. Reserve a table, send one link, then sit together at a photoreal venue with voice, optional video, a waiter, a printed menu and an invitation made for the occasion.",
       s=["Next.js", "Three.js", "WebSockets", "Cloudflare"], link="Visit live site"),
  dict(t="ZIUAI Tracker", st=("go", "Live"), ty="AI-team analytics", url="https://ziuai-tracker.pages.dev", bar="ziuai-tracker.pages.dev",
       img="ziuai-tracker.jpg", wh=(960, 600), alt="ZIUAI Tracker sign-in page",
       what="Analytics for AI teams, used at ZIU AI: live status, work mix, focus time, AI-tool usage and day reports for the founder, with a Mac app and a browser extension.",
       s=["React", "Flask", "PostgreSQL", "Mac app", "Chrome extension"], link="Visit live app"),
  dict(t="Taxworkspace for UK Self Assessment", st=("wait", "Team project · in build"), ty="UK tax", url=None, bar="Taxworkspace · sample clients",
       img="uk-tax.jpg", wh=(1440, 900), alt="Taxworkspace clients page with two sample clients and their open decisions",
       what="Built with a UK team for accountants preparing SA100 returns. It reads and sorts each client’s documents, analyses last year’s return, drafts client questions and a reviewed tax computation. Every figure links back to the page it came from, and a reviewer approves each step.",
       s=["React", "TypeScript", "Node.js", "OCR", "Human review"], link="Private client project · screenshot uses sample data"),
  dict(t="LeadMeridian", st=("wait", "In build"), ty="Lead finder", url=None, bar="LeadMeridian",
       img="leadmeridian.jpg", wh=(960, 600), alt="LeadMeridian sign-in page: ‘Find them. Call them.’",
       what="Pick an industry and a place, from one town to a whole state, and it finds every shop, clinic or CPA firm with phone, email, website and map. Then it checks the emails, scores each lead and exports to your CRM. Industries are settings, not code.",
       s=["Python", "FastAPI", "Open map data", "DuckDB", "Email checks"], link="Coming soon"),
  dict(t="Verilane", st=("go", "In use internally"), ty="QA testing tool", url=None, bar=None,
       img="verilane.svg", wh=(960, 600), alt="Verilane illustration: one engine running many kinds of tests and giving a release decision",
       what="The QA hub for all our tools. Point it at a website, app, API or codebase and it works out what to test, runs the checks like a manual tester, watches live sites, and reports what broke, why, and what it could not check, ending in GO, GO WITH RISK or NO-GO.",
       s=["Node.js", "Next.js", "Lighthouse", "axe-core", "Security testing"], link="Internal tool"),
  dict(t="Dot and the ZIU AI website", st=("go", "Live"), ty="Website + assistant", url="https://ziu-dot-website.vercel.app", bar="ziu-dot-website.vercel.app",
       img="dot-website.jpg", vid="dot-website.mp4", wh=(960, 600), alt="The ZIU AI website with Dot, scrolling from the hero down",
       what="An animated company site with Dot, a robot assistant that takes voice and documents and streams its answers.",
       s=["Astro", "TypeScript", "Claude API", "Voice"], link="Visit live site"),
]

def featured_html():
    out = []
    for i, f in enumerate(FEATURED):
        flip = " flip" if i % 2 else ""
        bar = f'<span class="shot-bar"><i></i><i></i><i></i><span>{e(f["bar"])}</span></span>' if f["bar"] else ''
        w, h = f["wh"]
        if f.get("vid"):
            media = f'<video src="{P}{f["vid"]}" poster="{P}{f["img"]}" muted loop playsinline preload="none" data-autoplay aria-label="{e(f["alt"])}"></video>'
        else:
            media = f'<img src="{P}{f["img"]}" alt="{e(f["alt"])}" width="{w}" height="{h}" loading="lazy" />'
        art = " art-shot" if not f["bar"] else ""
        if f["url"]:
            shot = f'<a class="shot{art}" href="{f["url"]}" target="_blank" rel="noopener">{bar}{media}</a>'
            link = f'<a class="link" href="{f["url"]}" target="_blank" rel="noopener">{e(f["link"])} <span aria-hidden="true">↗</span></a>'
        else:
            shot = f'<div class="shot{art}">{bar}{media}</div>'
            link = f'<span class="link muted">{e(f["link"])}</span>'
        tone, label = f["st"]
        out.append(f'''        <article class="feature{flip} reveal">
          {shot}
          <div class="feature-copy">
            <p class="f-meta"><span class="f-num">{i+1:02d}</span><span class="tag {tone}">{e(label)}</span><span>{e(f["ty"])}</span></p>
            <h3>{e(f["t"])}</h3>
            <dl class="f-facts">
              <div><dt>What it does</dt><dd>{e(f["what"])}</dd></div>
              <div><dt>Built with</dt><dd>{chips(f["s"])}</dd></div>
            </dl>
            {link}
          </div>
        </article>''')
    return "\n\n".join(out)

counts = {k: sum(1 for p in PROJECTS if p["g"] == k) for k in ("run", "board", "oss")}
total = len(PROJECTS)
assert total == 20 and counts == {"run": 8, "board": 9, "oss": 3}, counts

TEMPLATE = (pathlib.Path(__file__).parent / "template.html").read_text()
html = (TEMPLATE
        .replace("{{FEATURED}}", featured_html())
        .replace("{{GROUPS}}", groups_html())
        .replace("{{TOTAL}}", str(total))
        .replace("{{RUN}}", str(counts["run"]))
        .replace("{{BOARD}}", str(counts["board"]))
        .replace("{{OSS}}", str(counts["oss"])))
OUT.write_text(html)
print("wrote", OUT, len(html), "bytes")
