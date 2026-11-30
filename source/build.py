#!/usr/bin/env python3
"""Build the bilingual Market Data Tutorial from content fragments.

    python3 source/build.py            # writes the site into the project root (EN) and zh/ (Chinese)

Sources:   source/en/mNN.html, source/zh/mNN.html, source/<lang>/index.html
Output:    index.html, mNN-*.html, glossary.html, summaries.html  (English, project root)
           zh/index.html, zh/mNN-*.html, ...                       (Simplified Chinese)
The output is plain static HTML: readers need no build step and no network.

Fragment blocks (HTML comments) understood by this script:
    <!--SUMMARY ... SUMMARY-->      one sentence, used on the overview cards
    <!--BRIEF ... BRIEF-->          concise summary shown in Summary view and on summaries.html
    <!--TAKEAWAYS ... -->           "- " bullet lines
    <!--QUIZ ... -->                "Q: " / "A: " lines
    <!--PLATFORM ... -->                 "ref:/mkt:/der:/key:/units:/checks:/errors:/consumers:" lines
    <!--READING ... -->             "url | title | note" lines
    <!--TERMS ... -->               "slug | term | definition" lines (glossary)
    {{g:slug}} or {{g:slug|text}}   link to a glossary entry
    {{dict:...}}                    table from the FIBO attribute dictionary (see dict_render.py)
"""
import html, math, os, re, sys

sys.dont_write_bytecode = True
import dict_render  # noqa: E402  (reads ../fibo-dictionary)

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)
OUT = sys.argv[1] if len(sys.argv) > 1 else ROOT
WPM = 200          # English words per minute
CPM = 400          # Chinese characters per minute

MODULES = [
    (1, "m01-financial-markets", "How financial markets work", "金融市场如何运作", "A"),
    (2, "m02-interest-rate-basics", "Interest rate basics", "利率基础", "A"),
    (3, "m03-prices-yields-quotes", "Prices, yields and quotes", "价格、收益率与报价", "A"),
    (4, "m04-market-data-fundamentals", "Market data fundamentals", "市场数据基础", "A"),
    (5, "m05-fixed-income", "Fixed income", "固定收益", "B"),
    (6, "m06-securitised-products", "Securitised products", "证券化产品", "B"),
    (7, "m07-money-markets", "Money markets", "货币市场", "B"),
    (8, "m08-interest-rate-derivatives", "Interest rate derivatives and curves", "利率衍生品与收益率曲线", "B"),
    (9, "m09-foreign-exchange", "Foreign exchange", "外汇", "B"),
    (10, "m10-equity", "Equity", "股票", "B"),
    (11, "m11-commodities", "Commodities", "大宗商品", "B"),
    (12, "m12-credit-derivatives", "Credit derivatives", "信用衍生品", "B"),
    (13, "m13-options-volatility", "Options and volatility", "期权与波动率", "B"),
    (14, "m14-od-tbc", "OD (to be confirmed)", "OD（待定）", "B"),
    (15, "m15-trading-market-making", "Trading and market making", "交易与做市", "C"),
    (16, "m16-valuation-ipv", "Valuation and independent price verification", "估值与独立价格核验", "C"),
    (17, "m17-market-risk", "Market risk", "市场风险", "C"),
    (18, "m18-regulatory-capital-frtb", "Regulatory capital and FRTB", "监管资本与 FRTB", "C"),
    (19, "m19-other-consumers", "Other consumers of market data", "市场数据的其他使用方", "C"),
    (20, "m20-surveillance-conduct", "Trade surveillance and conduct", "交易监控与行为合规", "C"),
    (21, "m21-day-in-the-life", "A day in the life of the market data platform", "市场数据平台的一天", "D"),
    (22, "m22-data-quality-checks", "Data quality checks by asset class", "按资产类别的数据质量检查", "D"),
    (23, "m23-capstone-cheat-sheets", "Capstone: cheat sheets", "总结：速查表", "D"),
    (24, "m24-fibo-primer", "FIBO for market data engineers", "面向市场数据工程师的 FIBO", "E"),
    (25, "m25-attribute-dictionary-design", "Designing a flat instrument attribute dictionary", "设计扁平化的工具属性字典", "E"),
    (26, "m26-fixed-income-dictionary", "Fixed income attribute dictionary", "固定收益属性字典", "E"),
    (27, "m27-fixed-income-tier2-tier3", "Fixed income: Tier 2 and Tier 3 attributes", "固定收益：第 2 层与第 3 层属性", "E"),
    (28, "m28-rates-derivatives-dictionary", "Interest rate derivatives attribute dictionary", "利率衍生品属性字典", "E"),
    (29, "m29-rates-derivatives-tier2-tier3", "Interest rate derivatives: Tier 2 and Tier 3 attributes", "利率衍生品：第 2 层与第 3 层属性", "E"),
    (30, "m30-fx-dictionary", "Foreign exchange attribute dictionary", "外汇属性字典", "E"),
    (31, "m31-fx-tier2-tier3", "Foreign exchange: Tier 2 and Tier 3 attributes", "外汇：第 2 层与第 3 层属性", "E"),
    (32, "m32-equity-dictionary", "Equity attribute dictionary", "股票属性字典", "E"),
    (33, "m33-equity-tier2-tier3", "Equity: Tier 2 and Tier 3 attributes", "股票：第 2 层与第 3 层属性", "E"),
    (34, "m34-credit-derivatives-dictionary", "Credit derivatives attribute dictionary", "信用衍生品属性字典", "E"),
    (35, "m35-credit-derivatives-tier2-tier3", "Credit derivatives: Tier 2 and Tier 3 attributes", "信用衍生品：第 2 层与第 3 层属性", "E"),
    (36, "m36-commodities-dictionary", "Commodities attribute dictionary", "大宗商品属性字典", "E"),
    (37, "m37-commodities-tier2-tier3", "Commodities: Tier 2 and Tier 3 attributes", "大宗商品：第 2 层与第 3 层属性", "E"),
]
STUBS = {14}

UI = {
    "en": dict(
        lang="en-AU", dir="", assets="assets/", other="zh", other_prefix="zh/", label="EN",
        site="Market Data Tutorial", home="Home", glossary="Glossary", summaries="All summaries",
        parts={"A": "Part A: Foundations", "B": "Part B: Asset classes", "C": "Part C: How the bank uses the data", "D": "Part D: Bringing it together",
               "E": "Part E: Instrument reference data with FIBO"},
        module="Module %d", on_page="On this page", modules="Modules", reading="Estimated reading time: %d min", words="%s words", stub="Stub",
        takeaways="Key takeaways", terms="Glossary terms introduced", quiz="Self-check quiz", platform="What this means for a market data platform",
        further="Further reading", show_answer="Show answer", no_terms="No new terms yet.", quiz_later="The quiz will be added when this module is written.",
        prev="Previous", next="Next", overview="Overview and learning map", gloss_title="Global glossary", back_overview="Back to overview",
        brief="In brief", read_full="Read the full module", view_full="Full", view_summary="Summary",
        sum_title="All module summaries", sum_intro="A concise summary and the key takeaways of every module on one page. Open a module for the full text, worked examples and widgets.",
        sum_desc="Concise summaries and key takeaways of all modules",
        gloss_count="%d terms", gloss_intro="Every term below is defined in plain English and links to the module that introduces it. Acronyms are expanded in the term name. Use the filter box to search terms and definitions.",
        gloss_filter="Filter terms, e.g. BBSW, delta, pool factor", gloss_label="Filter glossary",
        footer="Illustrative numbers only: nothing here is live market data or advice. Regulatory statements are dated where they appear.",
        totals="%d modules, %s words, about %d hours of reading, %d glossary terms", min_read="%d min read",
        platform_labels=[("ref", "Instrument reference data (static terms)"), ("mkt", "Market data (changes daily or intraday)"), ("der", "Derived data"),
                    ("key", "Natural key and grain"), ("units", "Quote conventions and units"), ("checks", "Checks that apply (and their units)"),
                    ("errors", "Typical vendor and internal errors"), ("consumers", "Who depends on it and what breaks")],
        untranslated="",
    ),
    "zh": dict(
        lang="zh-Hans", dir="zh", assets="../assets/", other="en", other_prefix="../", label="中文",
        site="市场数据教程", home="首页", glossary="术语表", summaries="各章摘要",
        parts={"A": "第一部分：基础", "B": "第二部分：资产类别", "C": "第三部分：银行如何使用数据", "D": "第四部分：融会贯通",
               "E": "第五部分：基于 FIBO 的工具参考数据"},
        module="模块 %d", on_page="本页内容", modules="模块", reading="预计阅读时间：%d 分钟", words="%s 字", stub="占位",
        takeaways="要点总结", terms="本章术语", quiz="自测题", platform="对市场数据平台的意义",
        further="延伸阅读", show_answer="显示答案", no_terms="暂无新术语。", quiz_later="本模块完成后将补充自测题。",
        prev="上一章", next="下一章", overview="概览与学习路线", gloss_title="术语表", back_overview="返回概览",
        brief="内容提要", read_full="阅读本章全文", view_full="全文", view_summary="摘要",
        sum_title="各章摘要", sum_intro="在一页中汇集各章的内容提要与要点总结。打开相应模块可阅读全文、算例和交互工具。",
        sum_desc="各模块的内容提要与要点总结",
        gloss_count="共 %d 个术语", gloss_intro="每个术语都以通俗中文解释，并附英文原文，链接到首次介绍它的模块。术语按英文名称的首字母排列，可用下方搜索框按中文或英文检索。",
        gloss_filter="输入中文或英文检索，例如 BBSW、Delta、资产池因子", gloss_label="检索术语",
        footer="所有数字均为示意，并非实时市场数据，也不构成任何建议。监管相关表述均注明日期。",
        totals="共 %d 个模块，约 %s 字，阅读约 %d 小时，%d 个术语", min_read="约 %d 分钟",
        platform_labels=[("ref", "工具参考数据（静态条款）"), ("mkt", "市场数据（每日或日内变化）"), ("der", "衍生数据"),
                    ("key", "自然键与粒度"), ("units", "报价惯例与单位"), ("checks", "适用的检查（及其单位）"),
                    ("errors", "常见的供应商与内部错误"), ("consumers", "谁依赖这些数据，出错会怎样")],
        untranslated='<div class="callout warn"><span class="callout-title">翻译进行中</span><p>本模块的中文版尚未完成，以下暂时显示英文原文。</p></div>',
    ),
}
LANG_ORDER = ["en", "zh"]

errors, warnings = [], []
external_urls = set()
anchors, links = {}, []


def esc(s):
    return html.escape(s, quote=True)


def block(text, name):
    m = re.search(r"<!--%s\s*\n(.*?)\n\s*%s-->" % (name, name), text, re.S)
    if not m:
        return None, text
    return m.group(1), text[: m.start()] + text[m.end():]


def lines(s):
    return [l.strip() for l in s.splitlines() if l.strip()]


def strip_tags(s):
    return re.sub(r"<[^>]+>", " ", s)


def count_text(s):
    """Return (latin_words, cjk_chars) of visible text."""
    s = strip_tags(re.sub(r"<(script|style|svg|pre)[^>]*>.*?</\1>", " ", s, flags=re.S))
    s = html.unescape(s)
    cjk = len(re.findall(r"[㐀-鿿]", s))
    latin = len(re.findall(r"[A-Za-z0-9][A-Za-z0-9'&.,%$-]*", s))
    return latin, cjk


def minutes(s):
    latin, cjk = count_text(s)
    return max(1, int(math.ceil(latin / WPM + cjk / CPM))), latin + cjk


def title_of(m, lang):
    return m[2] if lang == "en" else m[3]


# ---------------------------------------------------------------- read fragments
frag = {lang: {} for lang in LANG_ORDER}       # lang -> num -> text
glossary = {lang: {} for lang in LANG_ORDER}   # lang -> slug -> dict
translated = {lang: set() for lang in LANG_ORDER}
for lang in LANG_ORDER:
    for m in MODULES:
        num = m[0]
        p = os.path.join(HERE, lang, "m%02d.html" % num)
        src_lang = lang
        if not os.path.exists(p):
            if lang == "en":
                errors.append("missing fragment %s" % p)
                continue
            p = os.path.join(HERE, "en", "m%02d.html" % num)
            src_lang = "en"
        else:
            translated[lang].add(num)
        t = open(p, encoding="utf-8").read()
        terms, t = block(t, "TERMS")
        if terms and src_lang == lang:
            for l in lines(terms):
                parts = [x.strip() for x in l.split("|", 2)]
                if len(parts) != 3:
                    errors.append("%s m%02d bad TERMS line: %s" % (lang, num, l))
                    continue
                s, term, d = parts
                if s in glossary[lang]:
                    errors.append("%s duplicate glossary slug %s" % (lang, s))
                glossary[lang][s] = dict(term=term, defn=d, module=num)
        frag[lang][num] = t
# fill missing translations of glossary terms with English so links never break
for s, g in glossary["en"].items():
    if s not in glossary["zh"]:
        glossary["zh"][s] = dict(g, fallback=True)
        if g["module"] in translated["zh"]:
            warnings.append("zh glossary missing slug %s (m%02d)" % (s, g["module"]))
for s in glossary["zh"]:
    if s not in glossary["en"]:
        errors.append("zh glossary slug %s not in English glossary" % s)


def gl_expand(text, lang, where):
    def rep(m):
        s = m.group(1).strip()
        txt = m.group(2)
        g = glossary[lang].get(s)
        if not g:
            errors.append("%s %s unknown glossary slug '%s'" % (lang, where, s))
            return txt or s
        tip = strip_tags(g["defn"])
        if len(tip) > 220:
            tip = tip[:217] + "..."
        return '<a class="gl" href="glossary.html#%s" title="%s">%s</a>' % (s, esc(html.unescape(tip)), txt or g["term"])
    return re.sub(r"\{\{g:([^}|]+)(?:\|([^}]+))?\}\}", rep, text)


def number_h2(body, num, lang):
    toc, k = [], 0

    def rep(m):
        nonlocal k
        attrs, inner = m.group(1), m.group(2)
        idm = re.search(r'id="([^"]+)"', attrs)
        if not idm:
            errors.append("%s m%02d h2 without id: %s" % (lang, num, inner[:60]))
            return m.group(0)
        k += 1
        label = "%d.%d" % (num, k)
        toc.append((idm.group(1), "%s %s" % (label, strip_tags(inner).strip())))
        return '<h2%s><span class="secno">%s</span> %s</h2>' % (attrs, label, inner)

    return re.sub(r"<h2([^>]*)>(.*?)</h2>", rep, body, flags=re.S), toc


def takeaway_list(take):
    return "<ul>" + "".join("<li>%s</li>" % l.lstrip("- ").strip() for l in lines(take)) + "</ul>"


def render_end_sections(num, t, lang):
    U = UI[lang]
    out, toc = [], []
    take, t = block(t, "TAKEAWAYS")
    quiz, t = block(t, "QUIZ")
    platform, t = block(t, "PLATFORM")
    reading, t = block(t, "READING")
    out.append('<section class="end end-takeaways"><h2 id="takeaways">%s</h2>' % U["takeaways"])
    out.append(takeaway_list(take) if take else "")
    if not take:
        errors.append("%s m%02d missing TAKEAWAYS" % (lang, num))
    out.append("</section>")
    toc.append(("takeaways", U["takeaways"]))
    mine = sorted([(glossary["en"][s]["term"], s) for s, g in glossary[lang].items() if g["module"] == num], key=lambda x: x[0].lower())
    out.append('<section class="end end-glossary"><h2 id="glossary-terms">%s</h2>' % U["terms"])
    if mine:
        out.append('<ul class="termlist">' + "".join('<li><a href="glossary.html#%s">%s</a></li>' % (s, glossary[lang][s]["term"]) for _, s in mine) + "</ul>")
    else:
        if num not in STUBS:
            errors.append("%s m%02d introduces no glossary terms" % (lang, num))
        out.append("<p>%s</p>" % U["no_terms"])
    out.append("</section>")
    toc.append(("glossary-terms", U["terms"]))
    out.append('<section class="end end-quiz"><h2 id="quiz">%s</h2>' % U["quiz"])
    qs, cur = [], None
    for l in lines(quiz or ""):
        if l.startswith("Q:"):
            cur = [l[2:].strip(), ""]
            qs.append(cur)
        elif l.startswith("A:") and cur is not None:
            cur[1] = l[2:].strip()
        elif cur is not None:
            cur[1 if cur[1] else 0] += " " + l
    if not (5 <= len(qs) <= 10) and num not in STUBS:
        errors.append("%s m%02d quiz has %d questions" % (lang, num, len(qs)))
    if qs:
        out.append('<ol class="quiz">')
        for q, a in qs:
            if not a:
                errors.append("%s m%02d quiz question without answer" % (lang, num))
            out.append('<li><p>%s</p><details><summary>%s</summary><div class="answer">%s</div></details></li>' % (q, U["show_answer"], a))
        out.append("</ol>")
    else:
        out.append("<p>%s</p>" % U["quiz_later"])
    out.append("</section>")
    toc.append(("quiz", U["quiz"]))
    out.append('<section class="end end-dp"><h2 id="data-platform">%s</h2><div class="dp-box">' % U["platform"])
    keys = dict(U["platform_labels"])
    items, order = {}, []
    for l in lines(platform or ""):
        m = re.match(r"(\w+):\s*(.*)", l)
        if not m or m.group(1) not in keys:
            if order:
                items[order[-1]][-1] += " " + l
                continue
            errors.append("%s m%02d bad PLATFORM line: %s" % (lang, num, l[:60]))
            continue
        k = m.group(1)
        if k not in items:
            items[k] = []
            order.append(k)
        items[k].append(m.group(2))
    if not platform:
        errors.append("%s m%02d missing PLATFORM" % (lang, num))
    for k, label in U["platform_labels"]:
        if k not in items:
            if num not in STUBS and platform:
                errors.append("%s m%02d PLATFORM missing '%s'" % (lang, num, k))
            continue
        vals = items[k]
        body = vals[0] if len(vals) == 1 else "<ul>" + "".join("<li>%s</li>" % v for v in vals) + "</ul>"
        out.append('<div class="dp-row"><div class="dp-k">%s</div><div class="dp-v">%s</div></div>' % (label, body))
    out.append("</div></section>")
    toc.append(("data-platform", U["platform"]))
    out.append('<section class="end end-reading"><h2 id="reading">%s</h2>' % U["further"])
    if reading:
        out.append('<ul class="reading">')
        for l in lines(reading):
            parts = [x.strip() for x in l.split("|")]
            url, ttl = parts[0], parts[1] if len(parts) > 1 else parts[0]
            note = parts[2] if len(parts) > 2 else ""
            sep = (" &mdash; " if lang == "en" else "——") + note if note else ""
            rel = ' rel="noopener"' if url.startswith("http") else ""
            out.append('<li><a href="%s"%s>%s</a>%s</li>' % (esc(url), rel, ttl, sep))
        out.append("</ul>")
    else:
        errors.append("%s m%02d missing READING" % (lang, num))
    out.append("</section>")
    toc.append(("reading", U["further"]))
    return t, "\n".join(out), toc, take


HEAD = """<!doctype html>
<html lang="{htmllang}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>{title} &middot; {site}</title>
<meta name="description" content="{desc}">
<link rel="stylesheet" href="{assets}style.css">
<script>(function(){{try{{var d=document.documentElement,t=localStorage.getItem('md-theme');if(t)d.setAttribute('data-theme',t);if(localStorage.getItem('md-view')==='summary')d.classList.add('view-summary');}}catch(e){{}}}})();</script>
</head>
<body class="{bodyclass}">
<a class="skip" href="#content">Skip to content</a>
<header class="topbar">
  <a class="brand" href="index.html">{site}</a>
  <nav class="crumbs" aria-label="Breadcrumb">{crumbs}</nav>
  <div class="tools">
    {viewswitch}
    <div class="seg langswitch" role="group" aria-label="Language">{langswitch}</div>
    <a class="toolbtn" href="summaries.html">{summaries}</a>
    <a class="toolbtn" href="glossary.html">{glossary}</a>
    <button class="toolbtn" id="theme-toggle" type="button" aria-label="Toggle light or dark mode">&#9680;</button>
    <button class="toolbtn" id="toc-toggle" type="button" aria-label="Show contents">&#9776;</button>
  </div>
</header>
<div class="layout">
<aside class="toc" id="toc" aria-label="{on_page}">
<p class="toc-title toc-page">{on_page}</p>
{toc}
<p class="toc-title toc-site">{modules}</p>
<ol class="toc-modules">{modlist}</ol>
</aside>
<main id="content">
"""
FOOT = """</main>
</div>
<footer class="sitefoot">
<p>{site}. {footer}</p>
</footer>
<script src="{assets}app.js"></script>
{widgets}
</body>
</html>
"""


def langswitch(lang, fname):
    out = []
    for L in LANG_ORDER:
        if L == lang:
            out.append('<span class="on" aria-current="true">%s</span>' % UI[L]["label"])
        else:
            href = ("zh/" if L == "zh" else "../") + fname
            out.append('<a class="lang-link" href="%s" hreflang="%s" lang="%s">%s</a>' % (href, UI[L]["lang"], UI[L]["lang"], UI[L]["label"]))
    return "".join(out)


def viewswitch(lang):
    U = UI[lang]
    return ('<div class="seg viewswitch" role="group" aria-label="View"><button type="button" data-view="full">%s</button>'
            '<button type="button" data-view="summary">%s</button></div>' % (U["view_full"], U["view_summary"]))


def modlist(cur, lang):
    out = []
    for m in MODULES:
        cls = ' class="current"' if m[0] == cur else ""
        out.append('<li%s><a href="%s.html"><span class="mnum">%d</span> %s</a></li>' % (cls, m[1], m[0], esc(title_of(m, lang))))
    return "".join(out)


def toc_html(toc, cls="toc-list"):
    return '<ol class="%s">' % cls + "".join('<li><a href="#%s">%s</a></li>' % (i, esc(t)) for i, t in toc) + "</ol>"


def head(lang, fname, title, desc, crumbs, toc, cur=0, view=False, bodyclass=""):
    U = UI[lang]
    return HEAD.format(htmllang=U["lang"], title=esc(title), site=U["site"], desc=esc(desc), assets=U["assets"], crumbs=crumbs,
                       viewswitch=viewswitch(lang) if view else "", langswitch=langswitch(lang, fname), summaries=U["summaries"],
                       glossary=U["glossary"], on_page=U["on_page"], toc=toc, modules=U["modules"], modlist=modlist(cur, lang),
                       bodyclass=bodyclass)


def foot(lang, widgets=False):
    U = UI[lang]
    return FOOT.format(site=U["site"], footer=U["footer"], assets=U["assets"],
                       widgets='<script src="%swidgets.js"></script>' % U["assets"] if widgets else "")


def write(lang, name, s):
    d = os.path.join(OUT, UI[lang]["dir"])
    os.makedirs(d, exist_ok=True)
    with open(os.path.join(d, name), "w", encoding="utf-8") as f:
        f.write(s)
    page = os.path.join(UI[lang]["dir"], name)
    anchors[page] = set(re.findall(r'\bid="([^"]+)"', s))
    for h in re.findall(r'href="([^"]+)"', s):
        links.append((page, h))
        if h.startswith("http"):
            external_urls.add(html.unescape(h))


# ---------------------------------------------------------------- build each language
summary_data = {lang: {} for lang in LANG_ORDER}   # num -> (summary sentence, brief html, takeaways html)
stats = {}
for lang in LANG_ORDER:
    U = UI[lang]
    total_words = 0
    mod_minutes = {}
    for idx, m in enumerate(MODULES):
        num, slug, part = m[0], m[1], m[4]
        if num not in frag[lang]:
            continue
        t = frag[lang][num]
        summ, t = block(t, "SUMMARY")
        brief, t = block(t, "BRIEF")
        if not brief:
            if num in translated[lang] or lang == "en":
                errors.append("%s m%02d missing BRIEF" % (lang, num))
            brief = ""
        t, endhtml, endtoc, take = render_end_sections(num, t, lang)
        t = dict_render.render(t, lang, errors)
        t = gl_expand(t, lang, "m%02d" % num)
        endhtml = gl_expand(endhtml, lang, "m%02d" % num)
        brief_html = gl_expand("\n".join("<p>%s</p>" % p for p in lines(brief)), lang, "m%02d brief" % num)
        take_html = gl_expand(takeaway_list(take), lang, "m%02d" % num) if take else ""
        summary_data[lang][num] = ((summ or "").strip(), brief_html, take_html)
        body, toc = number_h2(t, num, lang)
        notice = U["untranslated"] if (lang != "en" and num not in translated[lang]) else ""
        full = notice + body + "\n" + endhtml
        mins, words = minutes(full)
        bmins, _ = minutes(brief_html + take_html)
        total_words += words
        mod_minutes[num] = mins
        prev = MODULES[idx - 1] if idx > 0 else None
        nxt = MODULES[idx + 1] if idx + 1 < len(MODULES) else None
        crumbs = '<a href="index.html">%s</a> <span>&rsaquo;</span> <a href="index.html#part-%s">%s</a> <span>&rsaquo;</span> <span aria-current="page">%s</span>' % (
            U["home"], part.lower(), U["parts"][part], U["module"] % num)
        pn = '<nav class="prevnext" aria-label="Previous and next">'
        pn += ('<a class="prev" href="%s.html"><small>%s</small>%s: %s</a>' % (prev[1], U["prev"], U["module"] % prev[0], esc(title_of(prev, lang)))) if prev else '<a class="prev" href="index.html"><small>%s</small>%s</a>' % (U["prev"], U["overview"])
        pn += ('<a class="next" href="%s.html"><small>%s</small>%s: %s</a>' % (nxt[1], U["next"], U["module"] % nxt[0], esc(title_of(nxt, lang)))) if nxt else '<a class="next" href="glossary.html"><small>%s</small>%s</a>' % (U["next"], U["gloss_title"])
        pn += "</nav>"
        meta_full = '<span>%s</span> <span>&middot; %s</span>%s' % (U["reading"] % mins, U["words"] % format(words, ","), (" <span>&middot; %s</span>" % U["stub"]) if num in STUBS else "")
        meta_brief = '<span>%s</span>' % (U["reading"] % bmins)
        header = ('<article class="module"><p class="kicker">%s &middot; %s</p><h1>%s</h1>'
                  '<p class="meta only-full">%s</p><p class="meta only-summary">%s</p>') % (U["parts"][part], U["module"] % num, esc(title_of(m, lang)), meta_full, meta_brief)
        brief_sec = ('<section class="brief only-summary" aria-label="%s"><h2 class="brief-h">%s</h2>%s<h3>%s</h3>%s'
                     '<p><button type="button" class="linkbtn" data-view="full">%s &rarr;</button></p></section>') % (
            U["brief"], U["brief"], brief_html, U["takeaways"], take_html, U["read_full"])
        page = head(lang, slug + ".html", title_of(m, lang), strip_tags(summ or "")[:160], crumbs, toc_html(toc + endtoc), cur=num, view=True)
        page += header + brief_sec + '<div class="full only-full">' + full + "</div>" + pn + "</article>\n"
        page += foot(lang, "data-widget=" in full)
        write(lang, slug + ".html", page)

    # ---- summaries page
    sb = ['<article class="module summaries"><p class="kicker">%s</p><h1>%s</h1><p class="lead">%s</p>' % (U["summaries"], U["sum_title"], U["sum_intro"])]
    stoc = []
    for P in U["parts"]:
        sb.append('<h2 id="part-%s">%s</h2>' % (P.lower(), U["parts"][P]))
        stoc.append(("part-%s" % P.lower(), U["parts"][P]))
        for m in MODULES:
            if m[4] != P or m[0] not in summary_data[lang]:
                continue
            _, bh, th = summary_data[lang][m[0]]
            sb.append('<section class="sumcard" id="m%02d"><h3><a href="%s.html">%s: %s</a></h3>%s<h4>%s</h4>%s</section>' % (
                m[0], m[1], U["module"] % m[0], esc(title_of(m, lang)), bh, U["takeaways"], th))
    sb.append('<nav class="prevnext"><a class="prev" href="index.html"><small>%s</small>%s</a><a class="next" href="m01-financial-markets.html"><small>%s</small>%s: %s</a></nav></article>' % (
        U["prev"], U["overview"], U["next"], U["module"] % 1, esc(title_of(MODULES[0], lang))))
    crumbs = '<a href="index.html">%s</a> <span>&rsaquo;</span> <span aria-current="page">%s</span>' % (U["home"], U["sum_title"])
    write(lang, "summaries.html", head(lang, "summaries.html", U["sum_title"], U["sum_desc"], crumbs, toc_html(stoc)) + "\n".join(sb) + foot(lang))

    # ---- glossary page (ordered by English term so both languages share the same order)
    G = glossary[lang]
    letters = {}
    for s in sorted(G, key=lambda s: glossary["en"][s]["term"].lower()):
        L = glossary["en"][s]["term"][0].upper()
        letters.setdefault(L if L.isalpha() else "#", []).append(s)
    gb = ['<article class="module glossary"><p class="kicker">%s</p><h1>%s</h1>' % (U["glossary"], U["gloss_title"]),
          '<p class="meta"><span>%s</span></p>' % (U["gloss_count"] % len(G)), "<p>%s</p>" % U["gloss_intro"],
          '<p><label for="gfilter" class="sr">%s</label><input id="gfilter" class="gfilter" type="search" placeholder="%s"></p>' % (U["gloss_label"], U["gloss_filter"]),
          '<p class="letters">' + " ".join('<a href="#letter-%s">%s</a>' % (L, L) for L in sorted(letters)) + "</p>"]
    gtoc = []
    for L in sorted(letters):
        gb.append('<h2 id="letter-%s">%s</h2><dl class="gloss">' % (L, L))
        gtoc.append(("letter-%s" % L, L))
        for s in letters[L]:
            g = G[s]
            m = [x for x in MODULES if x[0] == g["module"]][0]
            gb.append('<div class="gitem" id="%s"><dt>%s</dt><dd>%s <a class="gmod" href="%s.html">%s</a></dd></div>' % (
                s, g["term"], gl_expand(g["defn"], lang, "glossary"), m[1], U["module"] % m[0]))
        gb.append("</dl>")
    gb.append('<nav class="prevnext"><a class="prev" href="%s.html"><small>%s</small>%s: %s</a><a class="next" href="index.html"><small>%s</small>%s</a></nav></article>' % (
        MODULES[-1][1], U["prev"], U["module"] % MODULES[-1][0], esc(title_of(MODULES[-1], lang)), U["next"], U["back_overview"]))
    crumbs = '<a href="index.html">%s</a> <span>&rsaquo;</span> <span aria-current="page">%s</span>' % (U["home"], U["gloss_title"])
    write(lang, "glossary.html", head(lang, "glossary.html", U["gloss_title"], U["gloss_title"], crumbs, toc_html(gtoc, "toc-list toc-letters")) + "\n".join(gb) + foot(lang))

    # ---- index page
    ip = os.path.join(HERE, lang, "index.html")
    if not os.path.exists(ip):
        ip = os.path.join(HERE, "en", "index.html")
        if lang != "en":
            warnings.append("%s index.html not translated" % lang)
    src = open(ip, encoding="utf-8").read()
    cards = []
    for P in U["parts"]:
        first = [m[0] for m in MODULES if m[4] == P][0]
        cards.append('<h3 id="part-%s">%s</h3><ol class="mapcards" start="%d">' % (P.lower(), U["parts"][P], first))
        for m in MODULES:
            if m[4] != P:
                continue
            summ = summary_data[lang].get(m[0], ("", "", ""))[0]
            cards.append('<li><a href="%s.html"><span class="mnum">%s</span><strong>%s</strong><span class="msum">%s</span><span class="mtime">%s</span></a></li>' % (
                m[1], U["module"] % m[0], esc(title_of(m, lang)), summ, U["min_read"] % mod_minutes.get(m[0], 0)))
        cards.append("</ol>")
    src = src.replace("<!--MODULECARDS-->", "\n".join(cards))
    src = src.replace("<!--TOTALS-->", U["totals"] % (len(MODULES), format(total_words, ","), round(sum(mod_minutes.values()) / 60), len(G)))
    src = gl_expand(src, lang, "index")
    itoc = [(i, strip_tags(t).strip()) for i, t in re.findall(r'<h2 id="([^"]+)">(.*?)</h2>', src, re.S)]
    crumbs = '<span aria-current="page">%s</span>' % U["home"]
    write(lang, "index.html", head(lang, "index.html", U["overview"], U["sum_desc"], crumbs, toc_html(itoc), bodyclass="home") + src + foot(lang))
    stats[lang] = (total_words, len(G), sorted(translated[lang]))

# ---------------------------------------------------------------- validation
pages = set(anchors)
for page, h in links:
    if h.startswith(("http", "mailto:")):
        continue
    base = os.path.dirname(page)
    if h.startswith("#"):
        if h[1:] and h[1:] not in anchors[page]:
            errors.append("%s broken anchor %s" % (page, h))
        continue
    f, _, frag_id = h.partition("#")
    target = os.path.normpath(os.path.join(base, f))
    if target.startswith("assets" + os.sep) or "/assets/" in "/" + target:
        if not os.path.exists(os.path.join(OUT, target)):
            errors.append("%s missing asset %s" % (page, f))
        continue
    if target not in pages:
        errors.append("%s broken link %s" % (page, h))
    elif frag_id and frag_id not in anchors[target]:
        errors.append("%s broken anchor %s" % (page, h))

# acronym heuristic (English pages only)
gl_text = " ".join(g["term"] for g in glossary["en"].values())
okp = os.path.join(HERE, "acronyms_ok.txt")
known_ok = set(open(okp).read().split()) if os.path.exists(okp) else set()
acr = {}
for m in MODULES:
    p = os.path.join(OUT, m[1] + ".html")
    if not os.path.exists(p):
        continue
    txt = strip_tags(re.sub(r"<(script|style|svg|head)[^>]*>.*?</\1>", " ", open(p, encoding="utf-8").read(), flags=re.S))
    for tok in set(re.findall(r"\b[A-Z][A-Z0-9&]{1,7}s?\b", txt)):
        t2 = tok[:-1] if tok.endswith("s") and tok[:-1].isupper() else tok
        if not re.search(r"\b%s\b" % re.escape(t2), gl_text) and t2 not in known_ok:
            acr.setdefault(t2, []).append(m[0])

with open(os.path.join(HERE, "external_urls.txt"), "w") as f:
    f.write("\n".join(sorted(external_urls)) + "\n")

for lang in LANG_ORDER:
    w, g, tr = stats[lang]
    print("%s: %s words/chars, %d glossary terms, translated modules: %s" % (lang, format(w, ","), g, "all" if len(tr) == len(MODULES) else tr))
print("external urls:", len(external_urls), "| acronyms without glossary entry:", ", ".join(sorted(acr)) or "none")
for w in warnings[:15]:
    print("WARN", w)
if len(warnings) > 15:
    print("WARN ... %d more" % (len(warnings) - 15))
for e in errors:
    print("ERROR", e)
sys.exit(1 if errors else 0)
