"""Regenerate the profile's README and local SVG cards. Uses only the Python standard library."""

from html import escape
from pathlib import Path

PROFILE = Path(__file__).resolve().parent
CARDS = PROFILE / "cards"
GITHUB = "https://github.com/Hiendro11"

PALETTES = {
    "dark": {
        "background": "#101522", "surface": "#172033", "border": "#2c3956",
        "text": "#eef3ff", "muted": "#adbbd3", "accent": "#89aaff",
        "teal": "#66dbcc", "warm": "#ffc280", "grid": "#263554",
    },
    "light": {
        "background": "#f6f8ff", "surface": "#e9effd", "border": "#c4d1ea",
        "text": "#1a2440", "muted": "#465777", "accent": "#3456b7",
        "teal": "#067569", "warm": "#9b4910", "grid": "#d7e1f7",
    },
}

TOOLKIT_GROUPS = (
    ("Java & Spring", (
        ("Java", "Spring Boot", "Spring Data JPA"),
        ("Spring Security", "Hibernate", "Maven"),
    ), "accent"),
    ("Services & APIs", (
        ("Go", "Gin", "TypeScript", "Node.js"),
        ("NestJS", "Express", "Python", "Django"),
    ), "accent"),
    ("Databases & storage", (
        ("MySQL", "PostgreSQL", "MongoDB", "Redis"),
        ("Elasticsearch", "MinIO", "Prisma"),
    ), "teal"),
    ("Messaging & workflows", (
        ("Apache Kafka", "RabbitMQ", "Redis Pub/Sub"),
        ("Temporal", "Celery", "WebSocket", "Socket.IO"),
    ), "warm"),
    ("Containers & cloud", (
        ("Docker", "Docker Compose", "Kubernetes"),
        ("Helm", "Terraform", "AWS EC2", "Nginx"),
    ), "accent"),
    ("CI/CD & code quality", (
        ("GitHub Actions", "GitLab CI/CD", "SonarQube"),
        ("Git", "Linux"),
    ), "teal"),
    ("Observability", (
        ("OpenTelemetry", "Prometheus", "Grafana"),
        ("Loki",),
    ), "warm"),
    ("Testing & load", (
        ("JUnit 5", "Mockito", "Jest", "Supertest"),
        ("Testcontainers", "k6"),
    ), "accent"),
)

PROJECTS = {
    "tracking-order": {
        "url": f"{GITHUB}/tracking-order",
        "label": "E-COMMERCE BACKEND",
        "accent": "accent",
        "title": "tracking-order",
        "summary": ("Transactional checkout with inventory", "reservations and idempotent retries."),
        "stack": ("Java", "Spring Boot", "MySQL"),
        "alt": "tracking-order, an e-commerce backend that uses optimistic locking and idempotent checkout. Java, Spring Boot, MySQL. Open repository.",
    },
    "concert-ticket-booking": {
        "url": f"{GITHUB}/concert-ticket-booking",
        "label": "TICKETING BACKEND",
        "accent": "warm",
        "title": "concert-ticket-booking",
        "summary": ("Conditional SQL updates and", "parallel-request concurrency tests."),
        "stack": ("NestJS", "Prisma", "MySQL"),
        "alt": "concert-ticket-booking, a NestJS backend with atomic MySQL inventory updates and concurrency tests. Open repository.",
    },
    "remote-patient-monitoring": {
        "url": f"{GITHUB}/Remote-Patient-Monitoring",
        "label": "HEALTHCARE TELEMETRY / TEAM PROJECT",
        "accent": "teal",
        "title": "Remote Patient Monitoring",
        "summary": ("Durable reminder workflows and", "real-time vital signs over WebSocket."),
        "stack": ("Go", "Temporal", "MongoDB", "Redis"),
        "alt": "Remote Patient Monitoring, a team project with Temporal reminders, "
        "WebSocket updates and Redis caching and Pub/Sub. Open repository.",
    },
}

INTRO = (
    'I build Java backends for checkout and inventory flows where concurrent writes and retries '
    'need predictable outcomes.'
)

NOTES = """<details>
<summary>Backend design notes</summary>

#### tracking-order

- Uses JPA optimistic locking with `@Version` for competing inventory updates.
- Reserves inventory during checkout and tracks reservation state through order creation.
- Reuses the original order when checkout is retried with the same request key.

#### concert-ticket-booking

- Uses a conditional SQL update to decrement ticket inventory only when enough stock remains.
- Runs TypeScript concurrency tests for ticket inventory, idempotency, voucher limits and cancellation, alongside Jest and Supertest for API tests.

#### Remote Patient Monitoring

- Four-person team project for streaming vitals and managing medication reminders.
- Uses Temporal workflows to persist reminder and alert evaluation state across worker restarts.
- Uses Redis to cache recent measurements and publish user and chat events to WebSocket subscribers.
- Streams readings over WebSocket and routes critical alerts to SMS and push notifications.

</details>

### More projects

| Project | Focus |
| --- | --- |
| [Mobile Music App](https://github.com/Hiendro11/Mobile-MusicApp) | Kotlin Android app with synchronized lyrics, playlists and ZaloPay integration. |
| [YouManage](https://github.com/bktrung/intro2se-cq22_3-group15) | Team project using Redis as the Django Channels layer, Celery broker and Celery result backend. |
| [MentorHub](https://github.com/Hiendro11/MentorHub) | Mentor matching and real-time chat with TypeScript, Express and Socket.IO. |
"""


def card(width, height, palette, body, title, animated=False):
    style = ""
    if animated:
        style = """<style>
@media (prefers-reduced-motion: no-preference) {
  .cursor { animation: cursor-blink 1.25s step-end infinite; }
}
@keyframes cursor-blink { 50% { opacity: .2; } }
</style>
"""
    return (
        f'<svg xmlns="http://www.w3.org/2000/svg" width="{width}" height="{height}" '
        f'viewBox="0 0 {width} {height}" role="img" aria-labelledby="title">\n'
        f'<title id="title">{escape(title)}</title>\n{style}'
        f'{rect(.75, .75, width - 1.5, height - 1.5, palette["background"], 18, palette["border"])}\n'
        '<g font-family="ui-monospace, SFMono-Regular, Consolas, Liberation Mono, monospace">\n'
        f'{body}\n</g>\n</svg>\n'
    )


def rect(x, y, w, h, fill, radius=0, stroke=None, class_name=None):
    attrs = f' stroke="{stroke}" stroke-width="1.5"' if stroke else ""
    if class_name:
        attrs += f' class="{class_name}"'
    return f'<rect x="{x}" y="{y}" width="{w}" height="{h}" rx="{radius}" fill="{fill}"{attrs}/>'


def line(x1, y1, x2, y2, color, width=1.5):
    return (
        f'<path d="M{x1} {y1}H{x2}" stroke="{color}" stroke-width="{width}" />'
        if y1 == y2
        else f'<path d="M{x1} {y1}L{x2} {y2}" stroke="{color}" stroke-width="{width}" />'
    )


def label(x, y, value, size, color, weight=400, spacing=0):
    return (
        f'<text x="{x}" y="{y}" fill="{color}" font-size="{size}" '
        f'font-weight="{weight}" letter-spacing="{spacing}">{escape(value)}</text>'
    )


def arrow(x, y, color):
    return (
        f'<path d="M{x} {y + 9}l9 -9m-7 0h7v7" fill="none" stroke="{color}" '
        'stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>'
    )


def tag(x, y, text, p, color, size=15):
    width = round(len(text) * size * .62 + 24)
    return width, (
        rect(x, y, width, 32, p["surface"], 7)
        + label(x + 12, y + 21, text, size, color, 700)
    )


def tags(x, y, values, p, color, size=15):
    parts = []
    for value in values:
        width, part = tag(x, y, value, p, color, size)
        parts.append(part)
        x += width + 8
    return "\n".join(parts)


def workstation(x, y, scale, p):
    """A pixel-style terminal illustration assembled from the palette."""
    blocks = [
        (7, 10, 153, 101, "grid"), (15, 3, 153, 101, "accent"),
        (20, 8, 143, 91, "surface"), (25, 17, 133, 72, "background"),
        (32, 25, 6, 5, "warm"), (43, 25, 6, 5, "teal"),
        (54, 25, 6, 5, "accent"), (34, 66, 42, 4, "accent"),
        (34, 75, 26, 4, "teal"), (81, 66, 8, 4, "teal"),
        (103, 45, 37, 35, "surface"), (109, 51, 25, 5, "accent"),
        (109, 60, 25, 5, "teal"), (109, 69, 25, 5, "warm"),
        (80, 104, 24, 17, "accent"), (65, 120, 54, 7, "accent"),
        (51, 134, 114, 10, "grid"), (58, 134, 99, 4, "teal"),
        (176, 94, 16, 28, "warm"), (176, 90, 16, 5, "accent"),
        (192, 99, 7, 13, "warm"), (175, 123, 21, 4, "grid"),
        (5, 128, 34, 5, "warm"), (8, 121, 36, 5, "accent"),
    ]
    body = [
        rect(0, 0, 208, 151, p["surface"], 8, p["border"]),
        *(rect(bx, by, w, h, p[key]) for bx, by, w, h, key in blocks),
        f'<path d="M35 45l7 6-7 6" fill="none" stroke="{p["teal"]}" stroke-width="3"/>',
        rect(48, 54, 10, 3, p["teal"], class_name="cursor"),
    ]
    return f'<g transform="translate({x} {y}) scale({scale})">{"".join(body)}</g>'


def header(p, mobile):
    width, height = (470, 238) if mobile else (960, 295)
    left = 26 if mobile else 42
    body = [
        label(left, 40 if mobile else 49, "hiendro11  ~/profile", 16, p["accent"], 700),
        line(left, 58 if mobile else 72, width - left, 58 if mobile else 72, p["border"]),
        label(left, 114 if mobile else 155, "Minh Hiển", 52 if mobile else 78, p["text"], 700, -2),
        label(left + 1, 149 if mobile else 195, "Java Backend Developer", 23 if mobile else 30, p["teal"], 700),
        label(left + 1, 179 if mobile else 229, "Transactional APIs · Durable Workflows", 16 if mobile else 20, p["muted"]),
        label(left + 1, 211 if mobile else 266, "VIETNAM / UTC+7", 13, p["accent"], 700, 1.3),
    ]
    if mobile:
        body.insert(0, workstation(346, 83, .43, p))
    else:
        for x in range(630, 922, 17):
            for y in range(92, 266, 17):
                body.insert(0, rect(x, y, 2, 2, p["grid"], 1))
        body.insert(-1, workstation(658, 88, 1.19, p))
    return card(width, height, p, "\n".join(body), "Minh Hiển, Java Backend Developer", True)


def info(p, delivery):
    if delivery:
        title, color = "Engineering delivery", p["warm"]
        copy = (
            "Concurrency and integration tests.",
            "GitLab CI/CD and SonarQube quality gates.",
            "Docker Compose deployments on AWS EC2.",
        )
        symbol = "M0 29V0h29M6 22l7-7 5 5 10-12"
    else:
        title, color = "System design", p["teal"]
        copy = (
            "Checkout and inventory under contention.",
            "Idempotent API requests and",
            "workflows that recover after a restart.",
        )
        symbol = "M2 7h26v9H2zM2 21h26v9H2zM7 11h1m-1 14h1"
    body = [
        label(26, 52, title, 25, p["text"], 700),
        rect(392, 21, 52, 46, p["surface"], 9),
        f'<path d="{symbol}" transform="translate(403 28)" fill="none" stroke="{color}" '
        'stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>',
        line(26, 76, 444, 76, p["border"]),
        *(label(26, 107 + 25 * i, text, 16.5, p["muted"]) for i, text in enumerate(copy)),
    ]
    return card(470, 181, p, "\n".join(body), title)


def toolkit(p, mobile):
    columns = 1 if mobile else 2
    width = 516 if mobile else 960
    row_count = (len(TOOLKIT_GROUPS) + columns - 1) // columns
    panel_width = (width - 52 - 14 * (columns - 1)) // columns
    height = 56 + 124 * row_count + 12
    body = [label(26, 36, "Technology stack", 23, p["text"], 700)]
    for index, (group, rows, accent) in enumerate(TOOLKIT_GROUPS):
        row, column = divmod(index, columns)
        x = 26 + (panel_width + 14) * column
        y = 56 + 124 * row
        body.extend((
            rect(x, y, panel_width, 112, p["background"], 11, p["border"]),
            label(x + 12, y + 24, group, 16, p[accent], 700),
        ))
        for line_index, values in enumerate(rows):
            body.append(tags(x + 12, y + 34 + 37 * line_index, values, p, p["text"]))
    return card(width, height, p, "\n".join(body), "Technology stack")

def workflow(p):
    body = [rect(612, 66, 322, 118, p["surface"], 12, p["border"])]
    labels = ((630, 85, "Vitals"), (728, 99, "Workflow"), (840, 76, "Alert"))
    for x, width, value in labels:
        body.extend((
            rect(x, 96, width, 40, p["background"], 7, p["border"]),
            label(x + 11, 121, value, 14, p["teal"], 700),
        ))
    for x in (715, 827):
        body.append(f'<path d="M{x} 116h11m-4 -4 4 4-4 4" fill="none" stroke="{p["teal"]}" stroke-width="1.5"/>')
    return "\n".join(body)


def project(p, data, wide=False):
    width, height = (960, 213) if wide else (470, 213)
    accent = p[data["accent"]]
    body = [
        label(26, 37, data["label"], 13, accent, 700, .7),
        rect(width - 61, 21, 35, 33, p["surface"], 8),
        arrow(width - 48, 33, accent),
        label(26, 80, data["title"], 27 if wide else 25, p["text"], 700),
        *(label(26, 116 + 24 * i, text, 18, p["muted"]) for i, text in enumerate(data["summary"])),
        line(26, 157, 586 if wide else 444, 157, p["border"]),
        tags(26, 169, data["stack"], p, accent),
    ]
    if wide:
        body.append(workflow(p))
    return card(width, height, p, "\n".join(body), data["title"])


def picture(name, alt, width=820, href=None, mobile=False):
    path = f"profile/cards/{name}"
    sources = []
    if mobile:
        sources.extend((
            f'<source media="(max-width: 600px) and (prefers-color-scheme: dark)" srcset="{path}-mobile-dark.svg">',
            f'<source media="(max-width: 600px)" srcset="{path}-mobile-light.svg">',
        ))
    sources.append(f'<source media="(prefers-color-scheme: dark)" srcset="{path}-dark.svg">')
    image = f'<img width="{width}" src="{path}-light.svg" alt="{escape(alt)}">'
    element = "<picture>" + "".join(sources) + image + "</picture>"
    return f'<a href="{escape(href)}">{element}</a>' if href else element


def row(*pictures):
    return '<p align="center">\n  ' + "\n  ".join(pictures) + "\n</p>"


def render_readme():
    tracking, concert, remote = PROJECTS.values()
    toolkit_alt = "Technology stack. " + ". ".join(
        f"{group}: {', '.join(value for row in rows for value in row)}"
        for group, rows, _ in TOOLKIT_GROUPS
    ) + "."
    return "\n\n".join((
        "<!-- Generated by profile/render.py. Edit its content, then run python3 profile/render.py. -->",
        row(picture("header", "Minh Hiển (@Hiendro11) · Java Backend Developer · Transactional APIs · Durable Workflows · Vietnam", mobile=True)),
        '<p align="center">\n'
        f'  <a href="{GITHUB}?tab=repositories">Repositories</a> &nbsp;·&nbsp;\n'
        '  <a href="https://www.linkedin.com/in/hienkul/">LinkedIn</a> &nbsp;·&nbsp;\n'
        '  <a href="mailto:txm.hien1102@gmail.com">Email</a>\n</p>',
        INTRO,
        row(
            picture("focus", "System design: checkout and inventory under contention, idempotent APIs and recoverable workflows.", width=406),
            picture("delivery", "Engineering delivery: concurrency and integration tests, GitLab CI/CD and SonarQube quality gates, Docker Compose deployments on AWS EC2.", width=406),
        ),
        row(picture("toolkit", toolkit_alt, mobile=True)),
        "## Selected projects",
        row(
            picture("tracking-order", tracking["alt"], width=406, href=tracking["url"]),
            picture("concert-ticket-booking", concert["alt"], width=406, href=concert["url"]),
        ),
        row(picture("remote-patient-monitoring", remote["alt"], href=remote["url"], mobile=True)),
        NOTES.rstrip(),
    )) + "\n"


def main():
    CARDS.mkdir(parents=True, exist_ok=True)
    for theme, palette in PALETTES.items():
        svg = {
            "header": header(palette, False),
            "header-mobile": header(palette, True),
            "focus": info(palette, False),
            "delivery": info(palette, True),
            "toolkit": toolkit(palette, False),
            "toolkit-mobile": toolkit(palette, True),
        }
        for name, data in PROJECTS.items():
            wide = name == "remote-patient-monitoring"
            svg[name] = project(palette, data, wide)
            if wide:
                svg[f"{name}-mobile"] = project(palette, data)
        for name, markup in svg.items():
            (CARDS / f"{name}-{theme}.svg").write_text(markup, encoding="utf-8")
    (PROFILE.parent / "README.md").write_text(render_readme(), encoding="utf-8")


if __name__ == "__main__":
    main()
