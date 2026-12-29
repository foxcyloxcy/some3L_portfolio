"""Build the one-page public portfolio CV from the verified career history.
Requires reportlab. Run from the repository root: python scripts/build_resume.py
"""
from pathlib import Path
from reportlab.lib import colors
from reportlab.lib.enums import TA_LEFT
from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle
from reportlab.lib.pagesizes import A4
from reportlab.platypus import SimpleDocTemplate, Paragraph, Spacer, HRFlowable
from reportlab.lib.units import mm
from xml.sax.saxutils import escape

ROOT = Path(__file__).resolve().parents[1]
output = ROOT / 'assets' / 'Lucky-Llemos-Resume.pdf'
output.parent.mkdir(exist_ok=True)
ink = colors.HexColor('#2b1611')
brown = colors.HexColor('#704732')
muted = colors.HexColor('#4c4c4c')
styles = getSampleStyleSheet()
styles.add(ParagraphStyle(name='Name', fontName='Helvetica-Bold', fontSize=23, leading=26, textColor=ink, spaceAfter=4))
styles.add(ParagraphStyle(name='Role', fontName='Helvetica-Bold', fontSize=12, leading=15, textColor=brown, spaceAfter=7))
styles.add(ParagraphStyle(name='ContactLine', fontName='Helvetica', fontSize=8.5, leading=12, textColor=muted, spaceAfter=9))
styles.add(ParagraphStyle(name='CVHeading', fontName='Helvetica-Bold', fontSize=10.5, leading=13, textColor=brown, spaceBefore=9, spaceAfter=4))
styles.add(ParagraphStyle(name='CVBody', fontName='Helvetica', fontSize=10, leading=13.4, textColor=ink, spaceAfter=4))
styles.add(ParagraphStyle(name='CVPosition', fontName='Helvetica-Bold', fontSize=10.3, leading=13.5, textColor=ink, spaceBefore=4, spaceAfter=2))
story=[]
def add(text,style='CVBody'): story.append(Paragraph(text,styles[style]))
def role(title,date,description):
    add(escape(title)+' <font color="#704732">| '+escape(date)+'</font>','CVPosition')
    add(escape(description))
def section(title): add(title.upper(),'CVHeading')
def link(label,url): return f'<link href="{url}" color="#704732">{escape(label)}</link>'
add('LUCKY E. LLEMOS','Name')
add('Lead AI Developer | Full Stack Engineer','Role')
add('Central Luzon, Philippines · '+link('luckyllemos0909@gmail.com','mailto:luckyllemos0909@gmail.com')+' · '+link('Portfolio','https://foxcyloxcy.github.io/some3L_portfolio/')+' · '+link('LinkedIn','https://www.linkedin.com/in/lucky-llemos-866286200/')+' · '+link('GitHub','https://github.com/foxcyloxcy'),'ContactLine')
story.append(HRFlowable(width='100%',color=colors.HexColor('#d3b899'),thickness=.7))
section('Professional summary')
add('Lead AI Developer and full-stack engineer with experience in production web applications, AI-powered communications, cloud integrations, and technical delivery. Combines hands-on engineering with architecture, mentoring, reliability investigation and practical business problem-solving.')
section('Professional experience')
role('Lead AI Developer, CallableAI (via Access Offshoring)','Apr 2026 - Present','Promoted from Senior AI Developer after three months. Lead AI integrations and technical delivery, with a focus on real-time communications, SIP/VoIP, LiveKit, Vapi, reliability, troubleshooting and team coordination.')
role('Full Stack Developer / Technical Lead, Reloved UAE','Jul 2024 - Mar 2026','Delivered and maintained e-commerce applications, coordinated engineering work, supported AWS deployments, CI/CD and production operations across React, Laravel and MySQL.')
role('Full Stack Web Developer, MNET / GCM3 Inc.','Apr 2022 - May 2024','Built survey, internal tooling and contact-center experiences using Vue, Nuxt, Node.js, Express, MySQL and Genesys Cloud integrations.')
role('Design Engineer, Tsukiden Global Solutions','Sep 2021 - Apr 2022','Developed customer-support dashboards and internal tools using React and Zendesk APIs; participated in agile planning and stakeholder delivery.')
role('Shopify Developer, Mclaud Technology','Jun 2021 - Sep 2021','Customized and maintained responsive storefronts using Shopify Liquid, JavaScript, HTML and CSS.')
role('Branch Manager / Photographer, Truesight Photography','Apr 2017 - May 2021','Led daily branch operations, sales, team coordination and financial reporting.')
section('Selected projects')
add('<b>AI Telephony &amp; Real-Time Systems:</b> Reliability engineering and call-routing workflows. <b>LuckyMe Laundry:</b> Mobile-first business operations, inventory reconciliation and reporting. <b>Document Data Extractor:</b> OCR and structured document intelligence workflow. <b>Payple:</b> Branch sales, attendance and compensation operations.')
section('Technical skills')
add('React / Next.js, Vue / Nuxt, TypeScript / JavaScript, Node.js / NestJS, PHP / Laravel, PostgreSQL / MySQL, REST / GraphQL, Supabase, AI agents, SIP / VoIP, LiveKit, Vapi, OCR, Docker, AWS, Vercel, GitHub Actions, CI/CD and technical leadership.')
section('Education')
add('<b>Bachelor of Science in Information Technology</b> - Palawan Technological College Inc. | 2012 - 2016<br/><b>Full Stack Web Development Course</b> - Zuitt Coding Bootcamp | Oct 2020 - Feb 2021 (Top 3 Performer)')
def footer(canvas,doc):
    canvas.setStrokeColor(colors.HexColor('#d3b899'));canvas.line(16*mm,13*mm,A4[0]-16*mm,13*mm)
    canvas.setFont('Helvetica',8);canvas.setFillColor(muted)
    canvas.drawString(16*mm,9*mm,'Lucky Llemos | Professional résumé | December 2026')
    canvas.drawRightString(A4[0]-16*mm,9*mm,str(doc.page))
doc=SimpleDocTemplate(str(output),pagesize=A4,leftMargin=16*mm,rightMargin=16*mm,topMargin=14*mm,bottomMargin=19*mm,title='Lucky Llemos - Lead AI Developer and Full Stack Engineer',author='Lucky Llemos')
doc.build(story,onFirstPage=footer,onLaterPages=footer)
print(output)
