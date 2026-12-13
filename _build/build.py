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

# The six main projects, shown as tabs (problem, what I built, key decisions, result).
FLAGSHIP = [
  dict(id="candlelit", t="Candlelit", org="Personal project", st=("ok", "Live"), yr="2026", img="candlelit.jpg", host="candlelit-date.pages.dev",
       tag="A video call is not a date.",
       problem="Couples in different cities end up on a video call: two faces in boxes, nothing to share. It doesn’t feel like going out.",
       built="A shared candlelit table. One person reserves a venue and sends a single link; both arrive at the same photoreal restaurant, order from a printed menu, and a waiter brings the food while they talk.",
       decisions=[("Voice first, video by consent", "The two people talk by voice; video turns on only when both agree."),
                  ("A real photo, not a cartoon", "Each venue is a real photographic view with your date seated across the table; the 3D room is there to look around."),
                  ("One decision per page", "Booking is split into steps: table, time and light, invitation, send, each on its own page."),
                  ("Silence by default", "Music stays off until someone presses play.")],
       result="Live on Cloudflare. 100 server tests and 21 end-to-end tests pass.",
       s=["Next.js", "Three.js", "WebSockets", "Cloudflare"], links=[("candlelit-date.pages.dev", "https://candlelit-date.pages.dev")]),
  dict(id="taxworkspace", t="Taxworkspace (UK)", org="Team project with a UK firm", st=("wait", "In build"), yr="2026", img="uk-tax.jpg", host="Sample clients",
       tag="Every figure should be able to say where it came from.",
       problem="Preparing a UK Self Assessment return means reading every client document, re-checking last year’s return and chasing missing papers, all by hand.",
       built="A workspace for accountants. It reads and sorts each client’s documents, analyses last year’s return, works out what is needed this year, drafts questions for the client and prepares a reviewed draft tax computation with the SA100 entries.",
       decisions=[("Every figure keeps its source", "Each number links back to the page, worksheet cell or text it came from."),
                  ("A reviewer at every step", "The system prepares; a person approves each stage before the next one runs."),
                  ("Drafts only", "It never files with HMRC or emails clients. Outputs are working papers for HMRC-recognised software."),
                  ("Only verified tax years", "2024–25 and 2025–26 use that year’s HMRC forms; years without verified rules are blocked.")],
       result="In build with the UK team, tested on synthetic sample clients. The screenshot shows sample data only.",
       s=["React", "TypeScript", "Node.js", "OCR", "Human review"], links=[]),
  dict(id="verilane", t="Verilane", org="Internal QA tool", st=("ok", "In use"), yr="2026", img="verilane.svg", host=None,
       tag="A test report should also say what it couldn’t check.",
       problem="Every tool we ship needs testing, and manual checks miss things: a total that doesn’t add up, a button only admins should see.",
       built="A QA hub for all our tools. Point it at a website, app, API or codebase; it works out what to test, runs the checks like a manual tester, watches live sites, and ends with GO, GO WITH RISK or NO-GO.",
       decisions=[("No AI-only bugs", "A bug found by the AI tester counts only after it fails 3 of 3 fresh replays without AI and passes a separate review."),
                  ("Safe on production", "It stays read-only on live systems unless a run is confirmed by name."),
                  ("Answers in plain words", "Every failure says what happened, what it means and what to do."),
                  ("Say what wasn’t checked", "Each report lists what it could not test, so a pass is never assumed.")],
       result="On its benchmark it finds 21 of 21 planted defects with 0 false positives across 318 checks.",
       s=["Node.js", "Next.js", "Lighthouse", "axe-core", "Security testing"], links=[]),
  dict(id="leadmeridian", t="LeadMeridian", org="Lead finder", st=("wait", "In build"), yr="2026", img="leadmeridian.jpg", host="LeadMeridian",
       tag="Good leads start with the whole map, not a bought list.",
       problem="Sales teams either buy stale lead lists or search maps one business at a time.",
       built="Pick an industry and a place, from one town to a whole state. It finds every shop, clinic or CPA firm with phone, email, website and map, checks the details, scores each lead and exports it.",
       decisions=[("Industries are settings", "Retail, doctors, CPA firms or water: choose from a list you can edit, with no code changes."),
                  ("Open data first", "Listings come from free open map data: OpenStreetMap and Overture Maps."),
                  ("Follow the source’s rules", "Google is used only to find a business’s website, because its terms forbid copying listings."),
                  ("Check before scoring", "Emails and website ownership are checked before a lead is scored.")],
       result="In build. Exports to CRM, Excel and map files.",
       s=["Python", "FastAPI", "Open map data", "DuckDB"], links=[]),
  dict(id="tracker", t="ZIUAI Tracker", org="ZIU AI", st=("ok", "Live"), yr="2026", img="ziuai-tracker.jpg", host="ziuai-tracker.pages.dev",
       tag="A founder shouldn’t have to ask what the team did today.",
       problem="A founder could not see what an AI team was working on, or how much it used AI tools, without asking each person.",
       built="Analytics for an AI team: live status, work mix, focus time, AI-tool usage and a report for each day.",
       decisions=[("Collected where work happens", "A Mac app and a browser extension feed it automatically."),
                  ("One page for the founder", "Status, work mix, focus time and AI-tool usage in one view, with a daily report.")],
       result="Live and used at ZIU AI.",
       s=["React", "Flask", "PostgreSQL", "Mac app", "Chrome extension"], links=[("ziuai-tracker.pages.dev", "https://ziuai-tracker.pages.dev")]),
  dict(id="unison", t="Unison Direct management report", org="Internal tool", st=("ok", "In use"), yr="2026", img="management-report.jpg", host="unison-direct-management-report.vercel.app",
       tag="Month-end should start with an upload.",
       problem="The monthly management report was put together by hand from a workbook.",
       built="Upload the workbook, review the dashboard, adjust values and export the finished report as PDF or Excel.",
       decisions=[("See the impact first", "Changing a value shows its impact before the report goes out."),
                  ("Two formats", "The same report exports as PDF for reading and Excel for working."),
                  ("AI for the words", "Groq writes the narrative summaries; the numbers come from the workbook.")],
       result="Used internally for the monthly report.",
       s=["JavaScript", "xlsx", "jsPDF", "Groq AI"], links=[("Live app", "https://unison-direct-management-report.vercel.app"), ("Code", "https://github.com/ziuai/unison-direct-management-report")]),
]
FLAG_TITLES = {f["t"] for f in FLAGSHIP}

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


def missions_html():
    tabs, panels = [], []
    for i, f in enumerate(FLAGSHIP):
        tone, label = f["st"]
        sel = "true" if i == 0 else "false"
        tabs.append(
            f'<button type="button" role="tab" id="tab-{f["id"]}" aria-controls="m-{f["id"]}" aria-selected="{sel}" data-mtab="{f["id"]}">'
            f'<span class="mt-n">No. {i+1:02d}</span><span class="mt-t">{e(f["t"])}</span><span class="mt-s status {tone}">{e(label)}</span></button>')
        dec = "".join(f'<div class="dec"><dt>{e(a)}</dt><dd>{e(b)}</dd></div>' for a, b in f["decisions"])
        links = "".join(f'<a href="{u}" target="_blank" rel="noopener">{e(t)}<span aria-hidden="true"> ↗</span></a>' for t, u in f["links"])
        if not links:
            links = '<span class="muted">Private · no public link</span>'
        img_cls = ' class="contain"' if f["img"].endswith(".svg") else ""
        bar = f'<div class="frame-bar"><i></i><i></i><i></i><span>{e(f["host"])}</span></div>' if f["host"] else ""
        frame_cls = "frame" if f["host"] else "frame bare"
        hidden = "" if i == 0 else " hidden"
        panels.append("\n".join([
            f'        <article class="mpanel" role="tabpanel" id="m-{f["id"]}" aria-labelledby="tab-{f["id"]}" data-mpanel="{f["id"]}"{hidden}>',
            '          <div class="mp-copy">',
            f'            <p class="mp-meta"><span>{e(f["org"])}</span><span class="status {tone}">{e(label)}</span><span>{e(f["yr"])}</span></p>',
            f'            <h3>{e(f["t"])}</h3>',
            f'            <p class="mp-tag">{e(f["tag"])}</p>',
            f'            <div class="mp-block"><h4>The problem</h4><p>{e(f["problem"])}</p></div>',
            f'            <div class="mp-block"><h4>What I built</h4><p>{e(f["built"])}</p></div>',
            f'            <div class="mp-block"><h4>Key decisions</h4><dl class="decisions">{dec}</dl></div>',
            f'            <div class="mp-block"><h4>The result</h4><p>{e(f["result"])}</p></div>',
            f'            <div class="mp-foot">{chips(f["s"])}<div class="mp-links">{links}</div></div>',
            '          </div>',
            f'          <div class="mp-shot"><div class="{frame_cls}">{bar}<img{img_cls} src="{P}{f["img"]}" alt="{e(f["t"])} screenshot" loading="lazy" width="960" height="600" /></div></div>',
            '        </article>']))
    return ('        <div class="mtabs" role="tablist" aria-label="Main projects">' + "".join(tabs) + '</div>\n' + "\n".join(panels))


def more_html():
    out = []
    for key, title, sub in GROUPS:
        items = [p for p in PROJECTS if p["g"] == key and p["t"] not in FLAG_TITLES]
        if not items:
            continue
        li = []
        for p in items:
            link = p.get("l", [])
            name = f'<a href="{link[0][1]}" target="_blank" rel="noopener">{e(p["t"])}</a>' if link else f'<span>{e(p["t"])}</span>'
            extra = " · ".join(f'<a href="{u}" target="_blank" rel="noopener">{e(t)}</a>' for t, u in link[1:])
            meta = e(" · ".join(p["s"])) + ((" · " + extra) if extra else "")
            li.append(f'<li><h4>{name}<span class="status {TONE[key]}">{e(p["st"])}</span></h4><p>{e(p["d"])}</p><p class="more-meta">{meta}</p></li>')
        out.append(f'        <div class="more-group"><h3><span class="dot {TONE[key]}" aria-hidden="true"></span>{title} <b>{len(items)}</b></h3><ul class="more-list">{"".join(li)}</ul></div>')
    return "\n".join(out)


def board_html():
    return "\n".join(
        f'            <div class="mb-row" role="row"><span role="cell">{e(a)}</span><span role="cell">{e(b)}</span><span role="cell" class="mb-st {t}">{e(s)}</span></div>'
        for a, b, t, s in BOARD)


counts = {k: sum(1 for p in PROJECTS if p["g"] == k) for k, *_ in GROUPS}
assert len(PROJECTS) == 20 and counts == {"live": 8, "build": 9, "oss": 3}, counts
missing = FLAG_TITLES - {p["t"] for p in PROJECTS}
assert not missing, missing
more_count = len([p for p in PROJECTS if p["t"] not in FLAG_TITLES])

html = (TEMPLATE
        .replace("{{MISSIONS}}", missions_html())
        .replace("{{MORE}}", more_html())
        .replace("{{MORECOUNT}}", str(more_count))
        .replace("{{BOARD}}", board_html())
        .replace("{{TOTAL}}", str(len(PROJECTS)))
        .replace("{{LIVE}}", str(counts["live"]))
        .replace("{{BUILD}}", str(counts["build"]))
        .replace("{{OSS}}", str(counts["oss"])))
assert "{{" not in html, html[html.index("{{"):html.index("{{") + 40]
OUT.write_text(html)
print("wrote", OUT, len(html), "bytes")
