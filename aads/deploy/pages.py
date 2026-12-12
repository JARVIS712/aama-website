#!/usr/bin/env python3
"""Writes the AADS service pages and keeps the nav and footer the same on every page.

The site has no build step: this script is run by hand after editing it, and its output
(aads/*.html) is committed. Run from the repo root:  python3 aads/deploy/pages.py
"""
import html
import json
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
SITE = 'https://aads.lk'
PHONE = '+94 72 146 6999'
PHONE_E164 = '+94721466999'
WA = 'https://wa.me/94721466999'
ADDRESS = ['361/3, Point Pedro Road', 'Atchuvely', 'Jaffna']  # kept the same everywhere (and on Google)
ADDR_LINE = '361/3, Point Pedro Road, Atchuvely, Jaffna, Sri Lanka'

e = html.escape

# ---------------------------------------------------------------- shared pieces

NAV = [('Zoho', '/zoho'), ('ERPNext', '/erpnext'), ('HR &amp; payroll', '/frappe-hr'), ('Websites', '/websites'), ('Blog', '/blog')]
SERVICES = [
    ('zoho', 'Zoho'), ('erpnext', 'ERPNext'), ('frappe-hr', 'HR &amp; payroll'),
    ('websites', 'Websites &amp; apps'), ('ai-integration', 'AI integration'), ('managed-it', 'Managed IT'),
]
MARK = '<svg class="mark" viewBox="0 0 24 24" aria-hidden="true"><path d="M2 21 11 3h2l9 18h-6l-4-8.6L8 21z"/><rect x="10" y="17" width="4" height="4"/></svg>'


def header(current='', cta='#contact'):
    links = '\n'.join(
        f'        <a href="{h}"{" aria-current=\"page\"" if h == current else ""}>{t}</a>' for t, h in NAV)
    mlinks = '\n'.join(f'      <a href="/{s}">{t}</a>' for s, t in SERVICES)
    return f'''<header class="nav" id="top">
    <div class="nav__in">
      <a class="logo" href="/" aria-label="AADS home">
        {MARK}
        <span>AADS</span>
      </a>
      <nav class="nav__links" aria-label="Main">
{links}
      </nav>
      <div class="nav__cta">
        <a class="nav__muted" href="https://aama.lk">An AAMA company</a>
        <a class="btn btn--accent btn--sm" href="{cta}">Talk to us</a>
      </div>
      <button class="nav__menu" aria-expanded="false" aria-controls="mnav" aria-label="Menu"><span></span><span></span></button>
    </div>
    <nav class="mnav" id="mnav" aria-label="Mobile">
{mlinks}
      <a href="/blog">Blog</a>
      <a href="{cta}">Talk to us</a>
    </nav>
  </header>'''


def footer():
    svc = ''.join(f'<a href="/{s}">{t}</a>' for s, t in SERVICES)
    addr = '<br />'.join(ADDRESS)
    return f'''<footer class="foot">
    <div class="foot__in">
      <canvas class="art art--mark" data-art="mark" aria-hidden="true"></canvas>
      <div class="foot__cols">
        <div><p>Services</p>{svc}</div>
        <div><p>Company</p><a href="/#fit">How we work</a><a href="/#handover">Handover</a><a href="/#support">Support</a><a href="/blog">Blog</a><a href="/#contact">Contact</a></div>
        <div class="foot__nap"><p>Contact</p><address>Aadhi Digital Services<br />{addr}<br />Sri Lanka</address><a href="tel:{PHONE_E164}">{PHONE}</a><a href="{WA}" rel="noopener">WhatsApp us</a></div>
        <div><p>AAMA</p><a href="https://aama.lk">AAMA group</a><a href="https://politics.aama.lk">AAMA Politics</a><a href="https://paperly.academy" target="_blank" rel="noopener">Paperly</a></div>
      </div>
      <p class="foot__c">© 2026 Aadhi Digital Services. Official Zoho reseller. An AAMA company.</p>
    </div>
  </footer>'''


NEEDS = [('Zoho / Frappe / ERPNext', 'Zoho, ERPNext or HR'), ('Website or app', 'Website or app'),
         ('AI integration', 'AI integration'), ('Managed IT', 'Managed IT'), ('Not sure yet', 'Not sure yet')]


def contact(need=None, title="Let's sort out <br />your systems."):
    boxes = '\n'.join(
        f'            <label><input type="checkbox" name="need" value="{v}"{" checked" if v == need else ""} /><span>{t}</span></label>'
        for v, t in NEEDS)
    return f'''<section class="cta" id="contact">
      <div class="cta__dots" aria-hidden="true"></div>
      <div class="cta__in">
        <div class="cta__copy">
          <h2 class="rv">{title}</h2>
          <p class="rv">Tell us what you use today and what's slowing you down. We'll get back to you to talk it through. Or call or WhatsApp <a class="ulink" href="{WA}" rel="noopener">{PHONE}</a>.</p>
          <canvas class="art art--orbit" data-art="orbit" aria-hidden="true"></canvas>
        </div>
        <form class="form rv" id="form" novalidate>
          <div class="f2">
            <label>Your name<input name="name" autocomplete="name" required /></label>
            <label>Business<input name="business" autocomplete="organization" /></label>
          </div>
          <div class="f2">
            <label>Email<input name="email" type="email" autocomplete="email" required /></label>
            <label><span>Phone or WhatsApp <i>optional</i></span><input name="phone" type="tel" autocomplete="tel" /></label>
          </div>
          <fieldset class="pick">
            <legend>What do you need?</legend>
{boxes}
          </fieldset>
          <label class="hp" aria-hidden="true">Website<input name="website" tabindex="-1" autocomplete="off" /></label>
          <label>What's going on?<textarea name="message" rows="4" placeholder="We run on spreadsheets and Tally, and stock never matches…"></textarea></label>
          <div class="form__go">
            <button class="btn btn--dark" type="submit">Send</button>
            <p class="status" role="status" aria-live="polite"></p>
          </div>
        </form>
      </div>
    </section>'''


ORG = {
    '@type': 'ProfessionalService',
    '@id': f'{SITE}/#org',
    'name': 'Aadhi Digital Services',
    'alternateName': 'AADS',
    'url': f'{SITE}/',
    'logo': f'{SITE}/logo.png',
    'image': f'{SITE}/og.png',
    'description': 'Official Zoho reseller and ERPNext, Frappe HR, website, AI and managed IT team for small and medium businesses in Sri Lanka.',
    'telephone': PHONE_E164,
    'address': {
        '@type': 'PostalAddress',
        'streetAddress': '361/3, Point Pedro Road, Atchuvely',
        'addressLocality': 'Jaffna',
        'addressRegion': 'Northern Province',
        'addressCountry': 'LK',
    },
    'areaServed': [{'@type': 'Country', 'name': 'Sri Lanka'}],
    'parentOrganization': {'@type': 'Organization', 'name': 'AAMA', 'url': 'https://aama.lk'},
    'knowsAbout': ['Zoho One', 'Zoho Books', 'Zoho CRM', 'ERPNext', 'Frappe HR', 'Frappe Framework',
                   'Web development', 'AI integration', 'Managed IT'],
    'contactPoint': {'@type': 'ContactPoint', 'telephone': PHONE_E164, 'contactType': 'sales',
                     'areaServed': 'LK'},
}


def head(title, desc, path, ld):
    url = SITE + path
    return f'''<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>{e(title)}</title>
  <meta name="description" content="{e(desc)}" />
  <link rel="canonical" href="{url}" />
  <meta name="theme-color" content="#212221" />
  <meta property="og:type" content="website" />
  <meta property="og:site_name" content="AADS" />
  <meta property="og:locale" content="en_LK" />
  <meta property="og:url" content="{url}" />
  <meta property="og:title" content="{e(title)}" />
  <meta property="og:description" content="{e(desc)}" />
  <meta property="og:image" content="{SITE}/og.png" />
  <meta property="og:image:width" content="1200" />
  <meta property="og:image:height" content="630" />
  <meta name="twitter:card" content="summary_large_image" />
  <link rel="icon" href="/favicon.svg" type="image/svg+xml" />
  <link rel="preload" href="/fonts/geist-latin-wght-normal.woff2" as="font" type="font/woff2" crossorigin />
  <link rel="stylesheet" href="/css/site.css" />
  <script type="application/ld+json">{json.dumps(ld, ensure_ascii=False)}</script>
  <script src="/js/analytics.js" defer></script>
  <script src="/js/site.js" defer></script>
</head>
<body>
  <a class="skip" href="#main">Skip to content</a>

  '''


# ---------------------------------------------------------------- service pages

PAGES = [
    dict(
        slug='zoho',
        title='Zoho Partner & Official Reseller in Sri Lanka | AADS',
        desc='Zoho partner and official reseller in Sri Lanka. Zoho One, Books, CRM and Inventory licences with setup, data migration, training and local support.',
        kicker='Official Zoho reseller · Sri Lanka',
        h1='Zoho setup and licences in Sri Lanka, from one team.',
        sub='We are an official Zoho reseller. Buy your Zoho licences through us and get the setup, data migration, training and support from the same team.',
        need='Zoho / Frappe / ERPNext',
        service='Zoho reselling and implementation',
        intro_h='One place for licences, setup and support.',
        intro=[
            'Zoho has an app for almost everything a small business does: accounts, stock, sales, support, email and HR. The software is good. What usually goes wrong is the setup: a chart of accounts that does not match how your accountant works, tax set up by guesswork, or five apps that never talk to each other.',
            'We set Zoho up around how your business already runs, move your data across from spreadsheets, Tally or another system, and train the people who will use it. When something needs changing later, you message the team that built it.',
        ],
        features_h='What we set up',
        features=[
            ('Zoho One', 'The full suite under one licence, set up app by app in the order your business needs it.'),
            ('Zoho Books', 'Chart of accounts, VAT and SSCL, invoice templates, bank feeds and opening balances, ready for your accountant.'),
            ('Zoho Inventory', 'Items, warehouses, batches and reorder levels, linked to Books so stock and accounts agree.'),
            ('Zoho CRM', 'Leads, deals and follow-ups shaped to how your team actually sells, with WhatsApp and email in one place.'),
            ('Zoho People and Desk', 'Leave, attendance and staff records; customer tickets with simple rules for who answers what.'),
            ('Zoho Workplace and Mail', 'Business email on your own domain, shared drives and calendars, moved over from Gmail or cPanel mail.'),
        ],
        steps=[
            ('Talk it through', 'We look at what you use today and pick the Zoho apps and plan you actually need.'),
            ('Licences', 'You buy the licences through us, in your company’s name, with admin access in your hands.'),
            ('Setup and migration', 'We configure the apps and bring over customers, items and open balances.'),
            ('Training and support', 'Short sessions for your team at go-live, then support on WhatsApp and email.'),
        ],
        faq=[
            ('Are you an official Zoho partner?', 'Yes. AADS is an official Zoho reseller, so you can buy Zoho licences through us and get setup and support from the same team.'),
            ('Which Zoho plan should a small business in Sri Lanka start with?', 'Most start with Zoho Books, or Books with Inventory if they hold stock. If you will use more than three or four Zoho apps, Zoho One is usually cheaper than paying for each one. We help you work this out before you buy.'),
            ('Can Zoho Books handle VAT and SSCL in Sri Lanka?', 'Yes. We set up your tax rates, VAT registration details and invoice formats so invoices and returns show the right figures. Your accountant checks the setup before you go live.'),
            ('Can you move our data from Tally or Excel to Zoho?', 'Yes. We bring over customers, suppliers, items and open balances, and keep your old records as an archive rather than moving years of history you will never open.'),
            ('Who owns the Zoho account?', 'You do. The organisation and the super-admin login are in your company’s name. We work as an added admin, and you can remove us at any time.'),
        ],
        related=['erpnext', 'managed-it', 'ai-integration'],
    ),
    dict(
        slug='erpnext',
        title='ERP System Setup for SMEs in Sri Lanka (ERPNext) | AADS',
        desc='ERP setup for small and medium businesses in Sri Lanka: ERPNext for accounts, stock, sales, manufacturing and payroll, with migration, training and support.',
        kicker='ERP for SMEs · ERPNext · Sri Lanka',
        h1='ERP setup for Sri Lankan SMEs, built on ERPNext.',
        sub='A complete ERP system for accounts, stock, sales, buying and manufacturing: open source, configured for Sri Lankan tax and the way your team already works.',
        need='Zoho / Frappe / ERPNext',
        service='ERPNext implementation',
        intro_h='Open source, with no licence fees per user.',
        intro=[
            'ERPNext is a full ERP built on the Frappe Framework. It covers accounting, inventory, sales, purchasing, manufacturing, projects and HR, and because it is open source there is no per-user licence fee. That makes it a good fit for growing Sri Lankan businesses that have outgrown Tally or spreadsheets but do not want to pay for SAP or Oracle.',
            'The catch is that ERPNext does a lot, and a default install rarely fits. We set up the fields, approvals, print formats and reports your business actually uses, host it or install it on your server, and stay on to support it.',
        ],
        features_h='What we set up',
        features=[
            ('Accounts', 'Chart of accounts, VAT and SSCL, cost centres, bank reconciliation and opening balances.'),
            ('Stock', 'Items, warehouses, batches and serial numbers, reorder levels and stock valuation that matches your books.'),
            ('Sales and buying', 'Quotations, orders, invoices and purchase orders, with credit limits and discount approvals.'),
            ('Manufacturing', 'Bills of materials, work orders and costing for small factories and workshops.'),
            ('Custom fields and workflows', 'Delivery routes, lot numbers, approvals: only what your business needs, documented in your handover.'),
            ('WhatsApp and reports', 'Invoices and reminders on WhatsApp, and the reports your accountant and managers actually read.'),
        ],
        steps=[
            ('Map how you work', 'We sit with the people who invoice, buy and count stock, and write down what the system must do.'),
            ('Configure', 'We set up ERPNext on our hosting or your server and add the fields and workflows you need.'),
            ('Migrate', 'Customers, suppliers, items and open balances come across. Old records stay as an archive.'),
            ('Go live and support', 'We train your team on real work, then support it on WhatsApp and email.'),
        ],
        faq=[
            ('Is ERPNext free?', 'The software is open source and has no per-user licence fee. You pay for setup, hosting (or your own server) and support. For most small and medium businesses that costs much less than a licensed ERP.'),
            ('How long does an ERPNext implementation take?', 'Starting with one area, such as invoicing or stock, usually takes a few weeks. A full rollout across accounts, stock, sales and payroll takes longer, depending on how many branches and how much data you have. We agree a plan before we start.'),
            ('Can ERPNext handle Sri Lankan VAT?', 'Yes. We set up VAT and SSCL rates, tax templates and invoice formats so invoices and reports show the right figures for your returns.'),
            ('Should we choose ERPNext or Zoho?', 'Zoho is a set of hosted apps with a monthly licence and very little to maintain. ERPNext is one open-source system with deeper stock and manufacturing features and no per-user fee. We do both, so we will tell you which fits. Read our comparison on the blog.'),
            ('Where is our ERPNext hosted?', 'Either on our managed hosting with nightly backups, or on a server you own. Either way the admin login and the backups are yours.'),
        ],
        related=['frappe-hr', 'zoho', 'managed-it'],
    ),
    dict(
        slug='frappe-hr',
        title='HR & Payroll Software for Sri Lanka (EPF, ETF, APIT) | AADS',
        desc='Frappe HR payroll set up for Sri Lanka: EPF and ETF contributions, APIT, leave, attendance and payslips, run each month without spreadsheets.',
        kicker='Frappe HR · Payroll · Sri Lanka',
        h1='Payroll and HR, with EPF, ETF and APIT done for you.',
        sub='Frappe HR set up for Sri Lankan payroll: salary structures, EPF and ETF, APIT, leave and attendance, and payslips your staff can read on their phone.',
        need='Zoho / Frappe / ERPNext',
        service='HR and payroll setup with Frappe HR',
        intro_h='Payroll that runs the same way every month.',
        intro=[
            'Most small businesses in Sri Lanka still run payroll in a spreadsheet: one person, one file, and a week of checking EPF and ETF figures before the bank transfer. It works until that person is on leave, or a formula breaks.',
            'Frappe HR is the open-source HR and payroll system that works with ERPNext. We set it up with your salary structures, statutory deductions and leave rules, connect it to your attendance, and run the first payrolls alongside your old sheet until the numbers match.',
        ],
        features_h='What we set up',
        features=[
            ('Salary structures', 'Basic, allowances, overtime and deductions per grade or per person, with arrears and increments.'),
            ('EPF and ETF', 'Employee EPF at 8%, employer EPF at 12% and ETF at 3%, with the monthly figures ready for your returns.'),
            ('APIT', 'Advance personal income tax worked out on each payslip from the tax tables you use.'),
            ('Leave and holidays', 'Annual, casual and medical leave, public and mercantile holidays, with approvals on the phone.'),
            ('Attendance', 'Check-ins from fingerprint devices or a mobile app, feeding late marks and overtime into payroll.'),
            ('Payslips and bank file', 'Payslips by email or WhatsApp, and a bank transfer file instead of typing salaries in one by one.'),
        ],
        steps=[
            ('Collect', 'Your staff list, salary structures, leave rules and last few payrolls.'),
            ('Set up', 'Frappe HR configured with your structures, deductions and approval chain.'),
            ('Run in parallel', 'One or two months run in both systems until every figure matches.'),
            ('Hand over', 'Your HR or accounts person runs payroll; we support it and update tax tables when they change.'),
        ],
        faq=[
            ('Does Frappe HR handle EPF and ETF in Sri Lanka?', 'Yes. We set up employee EPF (8%), employer EPF (12%) and ETF (3%) as salary components, so every payslip and the monthly totals are worked out for you.'),
            ('Can it calculate APIT?', 'Yes. APIT is set up from the tax tables you use, and we update them when the rates change.'),
            ('Do we need ERPNext to use Frappe HR?', 'No. Frappe HR can run on its own, but if you use ERPNext, salaries post straight into your accounts.'),
            ('Can staff apply for leave on their phone?', 'Yes. Staff can apply for leave, see their balance and download payslips from the mobile app or a browser, and managers approve from their phone.'),
            ('We use Zoho. Can you do payroll there?', 'Zoho People handles leave and attendance well. For Sri Lankan payroll we usually recommend Frappe HR alongside Zoho, and connect the two.'),
        ],
        related=['erpnext', 'zoho', 'ai-integration'],
    ),
    dict(
        slug='websites',
        title='SME Website Design & Development in Sri Lanka | AADS',
        desc='Website design for small and medium businesses in Jaffna and across Sri Lanka: fast, mobile-first sites and online stores, set up for Google from day one.',
        kicker='SME websites · Online stores · Apps',
        h1='Websites for Sri Lankan SMEs that bring in enquiries.',
        sub='Fast, well-built sites, online stores and mobile apps from our team in Jaffna, linked to your Zoho or ERPNext so orders and enquiries go straight into your system.',
        need='Website or app',
        service='Website and app development',
        intro_h='A website that does work, not just sits there.',
        intro=[
            'A business website has two jobs: be found on Google, and turn visitors into enquiries or orders. Most small business sites do neither well. They are slow on mobile, hard to update, and every enquiry ends up in an inbox that nobody checks.',
            'We build sites that load fast, are set up for search from the start, and send orders, bookings and enquiries straight into Zoho CRM, Zoho Books or ERPNext. Because we also run your business systems, prices and stock on the site stay in step with what is in your accounts.',
        ],
        features_h='What we build',
        features=[
            ('Business websites', 'Fast, mobile-first sites with content you can edit, set up for Google from day one.'),
            ('Online stores', 'Product catalogues and checkout with local payment gateways, stock synced with your system.'),
            ('Web apps and portals', 'Customer and dealer portals, booking systems and internal tools built on Frappe or custom code.'),
            ('Mobile apps', 'iOS and Android apps for customers or your field team, working with the same data as your office.'),
            ('SEO basics, done properly', 'Page titles, structured data, sitemaps, Google Business Profile and Search Console.'),
            ('Hosting and care', 'Hosting, SSL, backups and updates, so the site stays fast and secure after launch.'),
        ],
        steps=[
            ('Plan', 'What the site must do, who it is for, and which pages and features it needs.'),
            ('Design', 'A design for your brand, checked on phones first, since that is where most visitors are.'),
            ('Build and connect', 'We build the site and connect forms, orders and stock to your business system.'),
            ('Launch and look after', 'We launch, set up Google Search Console and analytics, and keep it updated.'),
        ],
        faq=[
            ('Do you build websites for businesses outside Jaffna?', 'Yes. We are based in Jaffna and work with businesses across Sri Lanka and abroad. Most of the work happens online, and we visit when it helps.'),
            ('Can my website connect to Zoho or ERPNext?', 'Yes. Enquiries can go into Zoho CRM or ERPNext as leads, orders can create invoices, and product prices and stock can come straight from your system.'),
            ('Will my website show up on Google?', 'We set up the technical basics properly: fast pages, page titles and descriptions, structured data, a sitemap, Google Search Console and your Google Business Profile. Ranking also depends on content, which we can help you plan.'),
            ('Can I update the website myself?', 'Yes. We set up the pages you change often, such as products, news and blog posts, so you can edit them without a developer.'),
            ('Do you build mobile apps?', 'Yes, for iOS and Android. Most of our apps work with the customer’s Zoho or ERPNext data, for example ordering apps for dealers or tools for a field sales team.'),
        ],
        related=['ai-integration', 'zoho', 'managed-it'],
    ),
    dict(
        slug='ai-integration',
        title='AI Integration & Automation for Business in Sri Lanka | AADS',
        desc='AI assistants and automations that work with your own Zoho, ERPNext and WhatsApp data: answer customers, draft documents and cut repetitive office work.',
        kicker='AI assistants · Automation',
        h1='AI that works with your own business data.',
        sub='Assistants and automations that read and update your Zoho, ERPNext and WhatsApp data, so routine questions and paperwork stop eating your team’s day.',
        need='AI integration',
        service='AI integration and business automation',
        intro_h='Useful AI starts with your own systems.',
        intro=[
            'A chatbot that only knows what is on the internet cannot tell a customer whether their order has shipped, or tell your manager which invoices are overdue. AI becomes useful when it can safely read, and sometimes update, the systems your business already runs on.',
            'We connect AI models to your Zoho, ERPNext, email and WhatsApp with clear limits on what it can see and do. It drafts, your team checks, and every action is logged.',
        ],
        features_h='What we set up',
        features=[
            ('WhatsApp and web assistants', 'Answer customer questions about orders, prices and stock from your own system, and hand over to staff when needed.'),
            ('Internal assistant', 'Your team asks “which customers owe more than 90 days?” and gets the answer from ERPNext or Zoho.'),
            ('Document reading', 'Supplier invoices, bank statements and purchase orders read and entered as drafts for someone to approve.'),
            ('Automations', 'Reminders, follow-ups, approvals and reports that run on their own, on a schedule or when something changes.'),
            ('Drafting', 'Quotations, emails and replies drafted from your data in your tone, ready for a person to send.'),
            ('Guardrails', 'Read-only by default, approval before anything changes, and a log of what the AI did.'),
        ],
        steps=[
            ('Find the time sinks', 'We look for the questions and tasks your team repeats every day.'),
            ('Start with one', 'One assistant or automation, connected to the data it needs and nothing else.'),
            ('Check it works', 'Your team uses it for real, with a person approving what it does.'),
            ('Widen carefully', 'Once it earns trust, we add more data, more tasks or more channels.'),
        ],
        faq=[
            ('Is our business data safe with AI?', 'We connect AI to only the data a task needs, keep it read-only unless you approve otherwise, and log every action.'),
            ('Can an AI assistant answer customers on WhatsApp?', 'Yes. It can answer questions about orders, prices and opening hours from your own system, and pass the conversation to a person when it should.'),
            ('Does AI work with Zoho and ERPNext?', 'Yes. Both have APIs, and we connect assistants to them so they can look up customers, invoices and stock, or draft new records for your team to approve.'),
            ('Where should a small business start with AI?', 'With one repetitive task that takes real time, such as answering the same customer questions or entering supplier invoices. Prove it there before adding more.'),
        ],
        related=['erpnext', 'zoho', 'websites'],
    ),
    dict(
        slug='managed-it',
        title='Managed IT Services & IT Support in Sri Lanka | AADS',
        desc='Managed IT services and IT support for SMEs in Jaffna and across Sri Lanka: business email, backups, hosting, security, devices and a team that answers.',
        kicker='Managed IT · Jaffna · Sri Lanka',
        h1='Managed IT services for Sri Lankan SMEs.',
        sub='Business email, hosting, backups, devices and access for small businesses in Jaffna and across Sri Lanka, from a team that answers when something breaks.',
        need='Managed IT',
        service='Managed IT services',
        intro_h='No in-house IT person? That is what we are for.',
        intro=[
            'Most small businesses do not need a full-time IT person, until the day email stops, a laptop dies with the only copy of the accounts on it, or a former employee still has access to everything.',
            'We look after the basics properly: email on your own domain, backups you can actually restore, hosting that is watched, and access that is cleaned up when staff change. You get one number to call, and a written record of how everything is set up.',
        ],
        features_h='What we look after',
        features=[
            ('Business email', 'Google Workspace or Zoho Mail on your domain, moved over from Gmail or old hosting without losing mail.'),
            ('Backups', 'Nightly backups of your systems to storage in your name, tested so we know they restore.'),
            ('Hosting', 'Your website, ERPNext and other apps hosted, monitored and kept up to date.'),
            ('Access and security', 'Two-step login, password managers, and access removed the day someone leaves.'),
            ('Devices and network', 'Laptops, printers, Wi-Fi and fingerprint machines set up and kept working.'),
            ('Support', 'Questions on WhatsApp or email, answered by the people who set things up.'),
        ],
        steps=[
            ('Take stock', 'We list your accounts, domains, devices and who has access to what.'),
            ('Fix the risks', 'Backups, two-step login and email first, because those hurt most when they fail.'),
            ('Write it down', 'A handover document with every system, login owner and backup location.'),
            ('Keep it running', 'Monitoring, updates and support each month.'),
        ],
        faq=[
            ('Do you provide IT support in Jaffna?', 'Yes. We are based in Atchuvely, Jaffna, and support businesses on site across the Northern Province and remotely across Sri Lanka.'),
            ('Should we use Google Workspace or Zoho Mail?', 'Both work well. Zoho Mail costs less and fits if you already use Zoho; Google Workspace suits teams that live in Gmail, Docs and Drive. As an official Zoho reseller we can set up either.'),
            ('Can you move our email without losing old messages?', 'Yes. We copy existing mailboxes across, switch your domain over at a quiet time, and check every account works before we finish.'),
            ('What happens to our data if we stop working with you?', 'Everything is in your name, from domains and email to hosting and backups. You get the handover document and logins, and can move to anyone else.'),
        ],
        related=['zoho', 'websites', 'erpnext'],
    ),
]

TITLES = {p['slug']: p for p in PAGES}
BLURB = {
    'zoho': 'Official Zoho reseller: Zoho One, Books, CRM and Inventory, set up and supported.',
    'erpnext': 'Accounts, stock, sales and manufacturing in one open-source ERP.',
    'frappe-hr': 'Payroll with EPF, ETF and APIT, leave and attendance.',
    'websites': 'Fast sites, stores and apps connected to your systems.',
    'ai-integration': 'Assistants and automations that work with your own data.',
    'managed-it': 'Email, backups, hosting and devices, watched and kept up.',
}
NAMES = dict(SERVICES)

# Blog guides each service page links to (slugs on aads.lk/blog). Internal links tell Google which
# page is the main one for a topic and which articles back it up.
_VS = ('erpnext-vs-zoho-vs-odoo-sri-lanka', 'ERPNext vs Zoho vs Odoo: which suits a small business in Sri Lanka?')
_TALLY = ('moving-from-tally-to-zoho-books-or-erpnext', 'Moving from Tally to Zoho Books or ERPNext: a step-by-step guide')
GUIDES = {
    'erpnext': [('erp-implementation-sri-lanka-sme-guide', 'ERP implementation in Sri Lanka: a step-by-step plan for SMEs'), _VS, _TALLY],
    'zoho': [('zoho-one-or-single-apps-sri-lanka', 'Zoho One or single Zoho apps: what should a Sri Lankan SME buy?'), _TALLY, _VS],
    'frappe-hr': [_VS, ('erp-implementation-sri-lanka-sme-guide', 'ERP implementation in Sri Lanka: a step-by-step plan for SMEs')],
    'websites': [('sme-website-checklist-sri-lanka', 'What a small business website in Sri Lanka needs: a checklist')],
    'ai-integration': [],
    'managed-it': [('managed-it-checklist-sri-lanka-sme', 'Managed IT for small businesses in Sri Lanka: a checklist')],
}


def page(p):
    path = '/' + p['slug']
    url = SITE + path
    ld = {
        '@context': 'https://schema.org',
        '@graph': [
            ORG,
            {'@type': 'Service', '@id': url + '#service', 'name': p['service'], 'serviceType': p['service'],
             'url': url, 'description': p['desc'], 'provider': {'@id': f'{SITE}/#org'},
             'areaServed': {'@type': 'Country', 'name': 'Sri Lanka'}},
            {'@type': 'FAQPage', 'mainEntity': [
                {'@type': 'Question', 'name': q, 'acceptedAnswer': {'@type': 'Answer', 'text': a}} for q, a in p['faq']]},
            {'@type': 'BreadcrumbList', 'itemListElement': [
                {'@type': 'ListItem', 'position': 1, 'name': 'AADS', 'item': f'{SITE}/'},
                {'@type': 'ListItem', 'position': 2, 'name': html.unescape(NAMES[p['slug']]), 'item': url}]},
        ],
    }
    intro = '\n'.join(f'          <p class="rv">{e(x)}</p>' for x in p['intro'])
    feats = '\n'.join(f'            <li class="rv"><b>{e(b)}</b><span>{e(s)}</span></li>' for b, s in p['features'])
    steps = '\n'.join(
        f'        <li class="rv"><span class="steps__n">0{i + 1}</span><h3>{e(t)}</h3><p>{e(s)}</p></li>'
        for i, (t, s) in enumerate(p['steps']))
    faq = '\n'.join(
        f'        <details class="rv"><summary><h3>{e(q)}</h3></summary><p>{e(a)}</p></details>' for q, a in p['faq'])
    guides = ''
    if GUIDES.get(p['slug']):
        items = '\n'.join(f'          <li class="rv"><a class="ulink" href="/blog/{g}">{e(t)}</a></li>' for g, t in GUIDES[p['slug']])
        guides = f'''
    <section class="guides">
      <h2 class="rv">Guides</h2>
      <ul class="guides__list">
{items}
      </ul>
    </section>
'''
    rel = '\n'.join(
        f'        <a class="card rv" href="/{s}"><h3>{NAMES[s]}</h3><p>{e(BLURB[s])}</p><code>aads.lk/{s}</code></a>'
        for s in p['related'])
    return head(p['title'], p['desc'], path, ld) + header(path) + f'''

  <main id="main" class="frame">
    <section class="hero hero--page">
      <canvas class="art art--ring" data-art="ring" aria-hidden="true"></canvas>
      <div class="hero__copy">
        <nav class="crumbs rv" aria-label="Breadcrumb"><a href="/">AADS</a> / <span>{NAMES[p['slug']]}</span></nav>
        <p class="kicker rv">{e(p['kicker'])}</p>
        <h1 class="rv">{e(p['h1'])}</h1>
        <p class="hero__sub rv">{e(p['sub'])}</p>
        <div class="btns rv">
          <a class="btn btn--accent" href="#contact">Talk to us</a>
          <a class="btn btn--ghost" href="{WA}" rel="noopener">WhatsApp {PHONE}</a>
        </div>
      </div>
    </section>

    <section class="lead">
      <div class="head2">
        <h2 class="rv">{e(p['intro_h'])}</h2>
        <div class="lead__txt">
{intro}
        </div>
      </div>
    </section>

    <section class="light">
      <div class="feat">
        <h2 class="rv">{e(p['features_h'])}</h2>
        <ul class="rows rows--d">
{feats}
        </ul>
      </div>
    </section>

    <section class="steps-s">
      <h2 class="rv">How it goes</h2>
      <ol class="steps">
{steps}
      </ol>
    </section>

    <section class="faq">
      <h2 class="rv">Questions we get asked</h2>
      <div class="faq__list">
{faq}
      </div>
    </section>

{guides}
    <section class="svc svc--rel" aria-label="Related services">
      <div class="svc__head"><h2 class="rv">Works well with</h2></div>
      <div class="svc__grid">
{rel}
      </div>
    </section>

    {contact(p['need'])}
  </main>

  {footer()}
</body>
</html>
'''


def not_found():
    ld = {'@context': 'https://schema.org', **ORG}
    links = ''.join(f'<li><a class="ulink" href="/{s}">{t}</a></li>' for s, t in SERVICES)
    return head('Page not found | AADS', 'This page does not exist.', '/404', ld).replace(
        '<link rel="canonical" href="https://aads.lk/404" />', '<meta name="robots" content="noindex" />') + header(cta='/#contact') + f'''

  <main id="main" class="frame">
    <section class="hero hero--page">
      <div class="hero__copy">
        <p class="kicker">404</p>
        <h1>That page isn't here.</h1>
        <p class="hero__sub">It may have moved. Try one of these, or go to the <a class="ulink" href="/">home page</a>.</p>
        <ul class="nf">{links}<li><a class="ulink" href="/blog">Blog</a></li></ul>
      </div>
    </section>
  </main>

  {footer()}
</body>
</html>
'''


def sync_home():
    p = ROOT / 'index.html'
    s = p.read_text()
    s = re.sub(r'<header class="nav" id="top">.*?</header>', lambda _: header('/'), s, count=1, flags=re.S)
    s = re.sub(r'<footer class="foot">.*?</footer>', lambda _: footer(), s, count=1, flags=re.S)
    s = re.sub(r'<section class="cta" id="contact">.*?</section>', lambda _: contact(), s, count=1, flags=re.S)
    ld = {'@context': 'https://schema.org', '@graph': [
        ORG,
        {'@type': 'WebSite', '@id': f'{SITE}/#site', 'url': f'{SITE}/', 'name': 'AADS', 'publisher': {'@id': f'{SITE}/#org'}},
        {'@type': 'ItemList', 'name': 'Services', 'itemListElement': [
            {'@type': 'ListItem', 'position': i + 1, 'url': f'{SITE}/{s}', 'name': html.unescape(t)} for i, (s, t) in enumerate(SERVICES)]},
    ]}
    s = re.sub(r'<script type="application/ld\+json">.*?</script>',
               lambda _: f'<script type="application/ld+json">{json.dumps(ld, ensure_ascii=False)}</script>', s, count=1, flags=re.S)
    p.write_text(s)


def sitemap():
    urls = [('/', '1.0')] + [('/' + p['slug'], '0.9') for p in PAGES]
    body = ''.join(f'\n  <url>\n    <loc>{SITE}{u}</loc>\n    <lastmod>2026-12-12</lastmod>\n    <priority>{pr}</priority>\n  </url>' for u, pr in urls)
    (ROOT / 'sitemap.xml').write_text(f'<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">{body}\n</urlset>\n')


if __name__ == '__main__':
    for p in PAGES:
        (ROOT / f"{p['slug']}.html").write_text(page(p))
    (ROOT / '404.html').write_text(not_found())
    sync_home()
    sitemap()
    print('wrote', len(PAGES), 'service pages, 404.html, sitemap.xml; synced index.html')
