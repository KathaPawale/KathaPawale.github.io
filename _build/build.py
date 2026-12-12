"""Generates index.html for Katha Pawale's portfolio (theme: "Launch").

Edit the data below, then run:  python3 _build/build.py
"""
from html import escape as e
import pathlib

ROOT = pathlib.Path(__file__).resolve().parent.parent
OUT = ROOT / "index.html"
TEMPLATE = (pathlib.Path(__file__).resolve().parent / "template.html").read_text()
P = "assets/projects/"

# g: live | build | oss      st: status text      ty: type
PROJECTS = [
  # ---------- Live & in use ----------
  dict(g="live", st="Live", t="Candlelit", ty="Web app · 3D", new=True,
       d="A virtual date night for two people in different cities: reserve a table, send one link, then sit together at a photoreal venue.",
       s=["Next.js", "Three.js", "WebSockets", "Cloudflare"], l=[("Live site", "https://candlelit-date.pages.dev")],
       img="candlelit.jpg"),
  dict(g="live", st="Live", t="ZIUAI Tracker", ty="AI-team analytics",
       d="Live status, work mix, focus time, AI-tool usage and day reports for the founder, with a Mac app and a browser extension.",
       s=["React", "Flask", "PostgreSQL", "Mac app"], l=[("Live app", "https://ziuai-tracker.pages.dev")],
       img="ziuai-tracker.jpg"),
  dict(g="live", st="In use", t="Verilane", ty="QA testing tool · internal", new=True,
       d="Works out what to test in a website, app, API or codebase, runs the checks, watches live sites and ends with GO or NO-GO.",
       s=["Node.js", "Next.js", "Lighthouse", "axe-core"], note="Internal tool",
       img="verilane.svg"),
  dict(g="live", st="In use", t="Unison Direct management report", ty="Internal tool",
       d="Turns an Excel workbook into the monthly management report, as PDF or Excel, with AI summaries.",
       s=["JavaScript", "xlsx", "jsPDF", "Groq AI"],
       l=[("Live app", "https://unison-direct-management-report.vercel.app"), ("Code", "https://github.com/ziuai/unison-direct-management-report")],
       img="management-report.jpg"),
  dict(g="live", st="Live", t="Dot and the ZIU AI website", ty="Website + assistant",
       d="Company site with Dot, an assistant that takes voice and documents and streams its answers.",
       s=["Astro", "TypeScript", "Claude API"], l=[("Live site", "https://ziu-dot-website.vercel.app")],
       img="dot-website.jpg"),
  dict(g="live", st="Live", t="DTAXO website", ty="Website",
       d="Website for an AI tax-preparation platform for CPA firms: hero, features and security, fully responsive.",
       s=["Website", "Motion", "Responsive"], l=[("Live site", "https://dtaxo.com")],
       img="dtaxo-website.jpg"),
  dict(g="live", st="Live", t="Impactful Pitch website", ty="Website",
       d="Marketing site for a fundraising-support company.",
       s=["TypeScript", "Responsive", "Vercel"],
       l=[("Live site", "https://influencer-tracking-system.vercel.app"), ("Code", "https://github.com/KathaPawale/Influencer-Tracking-System")],
       img="impactful-pitch.jpg"),
  dict(g="live", st="Live", t="GST calculator", ty="Tool",
       d="Instant GST across tax slabs, with an invoice builder, in a single file.",
       s=["HTML", "CSS", "JavaScript"],
       l=[("Live app", "https://gst-calculator-alpha-three.vercel.app"), ("Code", "https://github.com/KathaPawale/-gst-calculator")],
       img="gst-calculator.jpg"),
  # ---------- In build ----------
  dict(g="build", st="In build", t="Taxworkspace (UK)", ty="UK tax · team project", new=True,
       d="Prepares UK Self Assessment working papers: reads client documents, analyses last year’s return, drafts client questions and a reviewed tax computation.",
       s=["React", "TypeScript", "Node.js", "OCR"], note="Private client project",
       img="uk-tax.jpg"),
  dict(g="build", st="In build", t="LeadMeridian", ty="Lead finder",
       d="Every shop, clinic or CPA firm in a town or a whole state, with phone, email, website and map, then checks and scores each lead.",
       s=["Python", "FastAPI", "Open map data", "DuckDB"], note="Coming soon",
       img="leadmeridian.jpg"),
  dict(g="build", st="Final demo soon", t="Talent Mining", ty="AI agent",
       d="Describe a role; the agent sources, scores and shortlists LinkedIn candidates.",
       s=["AI agent", "Sourcing", "Scoring"],
       l=[("Live app", "https://candidate-mine.vercel.app"), ("Code", "https://github.com/ziuai/candidate-mine")],
       img="candidatemine.jpg"),
  dict(g="build", st="In build", t="Lead Mining", ty="AI agent",
       d="Finds companies hiring for your roles: warm leads, not cold lists.",
       s=["Hiring signals", "Company leads", "Google sign-in"],
       l=[("Live app", "https://talentmine.vercel.app"), ("Code", "https://github.com/ziuai/Talentmine")],
       img="talentmine.jpg"),
  dict(g="build", st="Coming soon", t="NEXUS", ty="AI app",
       d="One prompt, many models: chat with them, compare them, or fuse their answers.",
       s=["Multi-model", "Web search", "Compare · Fusion"], l=[("Code", "https://github.com/KathaPawale/NEXUS")],
       img="nexus.jpg"),
  dict(g="build", st="Coming soon", t="Benifacts website", ty="Website redesign",
       d="Homepage redesign for a UK and US accountancy firm.",
       s=["React", "TanStack Start", "GitHub Actions"], l=[("Code", "https://github.com/ziuai/Benifacts")],
       img="benifacts.jpg"),
  dict(g="build", st="In build", t="ZIU Learn", ty="Learning platform",
       d="Security training: seven video lessons and a final test.",
       s=["Next.js", "Video lessons", "Assessment"], l=[("Code", "https://github.com/KathaZIUai/ziu-learn")],
       img="ziu-learn.jpg"),
  dict(g="build", st="Final demo soon", t="UG Task Manager", ty="Platform",
       d="Nine-stage delivery pipeline with assignments and a client view.",
       s=["Pipeline", "Assignments", "Client view"], l=[("Code", "https://github.com/ziuai/taskflow-management")],
       mono="UG"),
  dict(g="build", st="In build", t="ZIU HR · OKR", ty="Platform",
       d="Employee records, appraisals and quarterly goals in one place.",
       s=["HR", "Appraisals", "OKRs"], note="Internal",
       mono="HR"),
  # ---------- Open source ----------
  dict(g="oss", st="Open source", t="Impactful Operations", ty="Operations app",
       d="Tasks, team, timeline, analytics and payment reminders.",
       s=["React", "TypeScript", "Excel export"], l=[("Code", "https://github.com/KathaPawale/Impactful-operations")],
       img="impactful-operations.jpg"),
  dict(g="oss", st="Open source", t="TaskFlow", ty="Resume project",
       d="Kanban tasks with Google OAuth and email alerts. Front end on Vercel, back end on Railway.",
       s=["React", "Node.js", "Google OAuth"], l=[("Code", "https://github.com/KathaPawale/taskflow")],
       mono="TF"),
  dict(g="oss", st="Open source", t="react-auth-app", ty="Resume project",
       d="Firebase Google sign-in, protected routes and 24-hour sessions, on Vercel.",
       s=["React", "Firebase", "Tailwind"], l=[("Code", "https://github.com/KathaPawale/react-auth-app")],
       mono="RA"),
]

GROUPS = [
  ("live", "Live & in use", "Running in production, or used every day by a team."),
  ("build", "In build", "Being built now. Demos and launches coming."),
  ("oss", "Open source", "Code anyone can read and reuse."),
]
TONE = {"live": "ok", "build": "wait", "oss": "oss"}

CASES = [
  dict(t="Candlelit", ty="Web app · 3D", st=("ok", "Live"), url="https://candlelit-date.pages.dev", host="candlelit-date.pages.dev",
       img="candlelit.jpg", wh=(1440, 900),
       problem="Couples in different cities get a video call, not a date.",
       built="A shared candlelit table. Reserve a venue, send one link, then sit together at a photoreal restaurant with voice, optional video, a waiter, a printed menu and an invitation made for the occasion.",
       s=["Next.js", "Three.js", "WebSockets", "Cloudflare"], link="Visit live site"),
  dict(t="ZIUAI Tracker", ty="AI-team analytics", st=("ok", "Live"), url="https://ziuai-tracker.pages.dev", host="ziuai-tracker.pages.dev",
       img="ziuai-tracker.jpg", wh=(960, 600),
       problem="A founder could not see what an AI team was working on, or how much it used AI tools, without asking.",
       built="Live status, work mix, focus time, AI-tool usage and day reports, fed by a Mac app and a browser extension. Used at ZIU AI.",
       s=["React", "Flask", "PostgreSQL", "Mac app", "Chrome extension"], link="Visit live app"),
  dict(t="Taxworkspace for UK Self Assessment", ty="UK tax · team project", st=("wait", "In build"), url=None, host="Sample clients",
       img="uk-tax.jpg", wh=(1440, 900),
       problem="Preparing a UK return means reading every client document and re-checking last year’s return by hand.",
       built="Built with a UK team: it reads and sorts each client’s documents, analyses last year’s return, drafts client questions and a reviewed tax computation. Every figure links back to its source, and a reviewer approves each step.",
       s=["React", "TypeScript", "Node.js", "OCR", "Human review"], link="Private client project · screenshot uses sample data"),
  dict(t="LeadMeridian", ty="Lead finder", st=("wait", "In build"), url=None, host="LeadMeridian",
       img="leadmeridian.jpg", wh=(960, 600),
       problem="Sales teams either buy stale lead lists or search maps one business at a time.",
       built="Pick an industry and a place, from one town to a whole state. It finds every shop, clinic or CPA firm with phone, email, website and map, checks the emails, scores each lead and exports to a CRM. Industries are settings, not code.",
       s=["Python", "FastAPI", "Open map data", "DuckDB", "Email checks"], link="Coming soon"),
  dict(t="Verilane", ty="QA testing tool", st=("ok", "In use internally"), url=None, host=None,
       img="verilane.svg", wh=(960, 600),
       problem="Every tool we ship needs testing, and manual checks miss things.",
       built="Point it at a website, app, API or codebase. It works out what to test, runs the checks like a manual tester, watches live sites, and reports what broke, why, and what it could not check, ending in GO, GO WITH RISK or NO-GO.",
       s=["Node.js", "Next.js", "Lighthouse", "axe-core", "Security testing"], link="Internal tool"),
  dict(t="Dot and the ZIU AI website", ty="Website + assistant", st=("ok", "Live"), url="https://ziu-dot-website.vercel.app", host="ziu-dot-website.vercel.app",
       img="dot-website.jpg", vid="dot-website.mp4", wh=(960, 600),
       problem="Visitors have questions about the company when nobody is around to answer.",
       built="An animated company site with Dot, an assistant that takes voice and documents and streams its answers.",
       s=["Astro", "TypeScript", "Claude API", "Voice"], link="Visit live site"),
]

BOARD = [  # mission board in the Orbit chapter
  ("ZIUAI Tracker", "Founder’s day report", "ok", "Nominal"),
  ("Unison Direct report", "Month-end close", "ok", "Nominal"),
  ("Verilane", "Every release, tested", "ok", "Nominal"),
  ("Candlelit", "A table for two", "ok", "Nominal"),
  ("Dot · ZIU AI", "Visitors’ questions", "ok", "Nominal"),
  ("DTAXO website", "CPA firms", "ok", "Nominal"),
  ("Taxworkspace UK", "Self Assessment returns", "wait", "On the pad"),
  ("LeadMeridian", "Local business leads", "wait", "On the pad"),
]


def chips(items):
    return '<ul class="chips">' + "".join(f"<li>{e(i)}</li>" for i in items) + "</ul>"


def links_html(p):
    out = "".join(f'<a href="{u}" target="_blank" rel="noopener">{e(t)}<span aria-hidden="true">↗</span></a>' for t, u in p.get("l", []))
    return out or f'<span class="muted">{e(p.get("note", ""))}</span>'


def thumb(p):
    if p.get("mono"):
        return f'<div class="thumb mono" aria-hidden="true"><span>{e(p["mono"])}</span></div>'
    cls = " contain" if p["img"].endswith(".svg") else ""
    return f'<div class="thumb{cls}"><img src="{P}{p["img"]}" alt="" loading="lazy" width="320" height="200" /></div>'


def index_html():
    out = []
    n = 0
    for key, title, sub in GROUPS:
        items = [p for p in PROJECTS if p["g"] == key]
        rows = []
        for p in items:
            n += 1
            new = '<span class="new">New</span>' if p.get("new") else ""
            rows.append(f'''            <li class="row">
              <span class="row-n">{n:02d}</span>
              {thumb(p)}
              <div class="row-main">
                <h4>{e(p["t"])}{new}</h4>
                <p class="row-type">{e(p["ty"])}</p>
              </div>
              <p class="row-desc">{e(p["d"])}</p>
              <div class="row-stack">{chips(p["s"])}</div>
              <div class="row-status"><span class="status {TONE[key]}">{e(p["st"])}</span></div>
              <div class="row-links">{links_html(p)}</div>
            </li>''')
        out.append(f'''        <div class="group" data-group="{key}">
          <div class="group-head">
            <h3><span class="dot {TONE[key]}" aria-hidden="true"></span>{title}<b>{len(items)}</b></h3>
            <p>{sub}</p>
          </div>
          <div class="index-head" aria-hidden="true"><span>#</span><span></span><span>Project</span><span>What it does</span><span>Built with</span><span>Status</span><span>Links</span></div>
          <ul class="index">
{chr(10).join(rows)}
          </ul>
        </div>''')
    return "\n".join(out)


def cases_html():
    out = []
    for i, c in enumerate(CASES):
        w, h = c["wh"]
        if c.get("vid"):
            media = f'<video src="{P}{c["vid"]}" poster="{P}{c["img"]}" muted loop playsinline preload="none" data-autoplay aria-label="{e(c["t"])} screen recording"></video>'
        else:
            media = f'<img src="{P}{c["img"]}" alt="{e(c["t"])} screenshot" width="{w}" height="{h}" loading="lazy" />'
        bar = f'<div class="frame-bar"><i></i><i></i><i></i><span>{e(c["host"])}</span></div>' if c["host"] else ""
        frame_cls = "frame" + ("" if c["host"] else " bare")
        if c["url"]:
            frame = f'<a class="{frame_cls}" href="{c["url"]}" target="_blank" rel="noopener">{bar}{media}</a>'
            link = f'<a class="cta-link" href="{c["url"]}" target="_blank" rel="noopener">{e(c["link"])} <span aria-hidden="true">↗</span></a>'
        else:
            frame = f'<div class="{frame_cls}">{bar}{media}</div>'
            link = f'<span class="cta-note">{e(c["link"])}</span>'
        tone, label = c["st"]
        flip = " flip" if i % 2 else ""
        out.append(f'''        <article class="case{flip} reveal">
          {frame}
          <div class="case-copy">
            <p class="case-meta"><span class="case-n">{i+1:02d}</span><span class="status {tone}">{e(label)}</span><span>{e(c["ty"])}</span></p>
            <h3>{e(c["t"])}</h3>
            <dl class="facts">
              <div><dt>Problem</dt><dd>{e(c["problem"])}</dd></div>
              <div><dt>What I built</dt><dd>{e(c["built"])}</dd></div>
              <div><dt>Built with</dt><dd>{chips(c["s"])}</dd></div>
            </dl>
            {link}
          </div>
        </article>''')
    return "\n\n".join(out)


def board_html():
    rows = "\n".join(
        f'            <div class="mb-row" role="row"><span role="cell">{e(a)}</span><span role="cell">{e(b)}</span><span role="cell" class="mb-st {t}">{e(s)}</span></div>'
        for a, b, t, s in BOARD)
    return rows


counts = {k: sum(1 for p in PROJECTS if p["g"] == k) for k, *_ in GROUPS}
assert len(PROJECTS) == 20 and counts == {"live": 8, "build": 9, "oss": 3}, counts

html = (TEMPLATE
        .replace("{{CASES}}", cases_html())
        .replace("{{INDEX}}", index_html())
        .replace("{{BOARD}}", board_html())
        .replace("{{TOTAL}}", str(len(PROJECTS)))
        .replace("{{LIVE}}", str(counts["live"]))
        .replace("{{BUILD}}", str(counts["build"]))
        .replace("{{OSS}}", str(counts["oss"])))
assert "{{" not in html
OUT.write_text(html)
print("wrote", OUT, len(html), "bytes")
