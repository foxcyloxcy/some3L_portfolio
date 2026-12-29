"""Dependency-free smoke checks for the standalone GitHub Pages site."""
import collections
import json
import re
import subprocess
import unittest
from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import urlparse, unquote
ROOT=Path(__file__).resolve().parents[1]
HTML=(ROOT/'index.html').read_text()
class Page(HTMLParser):
    def __init__(self): super().__init__(convert_charrefs=True);self.tags=[];self.ids=[];self.feed(HTML)
    def handle_starttag(self,tag,attributes):
        a=dict(attributes);self.tags.append((tag,a))
        if a.get('id'):self.ids.append(a['id'])
PAGE=Page()
class PortfolioChecks(unittest.TestCase):
    def test_html_ids_unique(self):
        self.assertEqual([], [i for i,n in collections.Counter(PAGE.ids).items() if n!=1])
    def test_local_assets_exist(self):
        for tag,a in PAGE.tags:
            for key in ('src','href'):
                value=a.get(key,'')
                if value.startswith('./'):
                    p=ROOT/unquote(urlparse(value).path)
                    self.assertTrue(p.is_file(),value)
    def test_internal_anchors(self):
        for tag,a in PAGE.tags:
            href=a.get('href','')
            if href.startswith('#'):self.assertIn(href[1:],PAGE.ids)
    def test_controls_reference_real_elements(self):
        for tag,a in PAGE.tags:
            if a.get('aria-controls'):
                self.assertIn(a['aria-controls'],PAGE.ids)
    def test_each_image_has_alt(self):
        for tag,a in PAGE.tags:
            if tag=='img':self.assertIn('alt',a)
    def test_external_target_safe(self):
        for tag,a in PAGE.tags:
            if a.get('target')=='_blank':
                self.assertIn('noopener',a.get('rel','').split())
    def test_local_project_visuals_and_order(self):
        cards=[a for t,a in PAGE.tags if t=='article' and 'project-card' in a.get('class','').split()]
        self.assertEqual(9,len(cards))
        self.assertEqual(['3','laundry','0','payple'],[c['data-project'] for c in cards[:4]])
        self.assertEqual(set(c['data-category'] for c in cards),{'ai','business','lab'})
        self.assertNotIn('image.thum.io',HTML)
        self.assertGreaterEqual(HTML.count('class="card-visual'),9)
    def test_contact_is_explicit_and_no_external_form_submission(self):
        self.assertIn('Nothing is sent or stored by this website.',HTML)
        self.assertIn('mailto:luckyllemos0909@gmail.com',HTML)
        self.assertIn('id="inquiry-form"',HTML)
        self.assertTrue(any(t=='a' and 'download' in a and a.get('href','').endswith('.pdf') for t,a in PAGE.tags))
    def test_portfolio_content_preserved(self):
        for item in ['CallableAI','Reloved','TalentSage','Strava running highlights','Trophy Case','Learn · Lead · Launch']:
            self.assertIn(item,HTML)
    def test_removed_content(self):
        self.assertNotIn('id="lab"',HTML)
        self.assertNotIn('href="#lab"',HTML)
        self.assertNotIn('id="skills"',HTML)
        self.assertNotIn('href="#skills"',HTML)
        self.assertNotIn('data-project="7"',HTML)
        self.assertNotIn("Space Impact Browser",HTML)
    def test_each_project_has_walkthrough_link(self):
        links=[a for t,a in PAGE.tags if t=='a' and 'project-workflow' in a.get('class','').split()]
        self.assertEqual(len(links),9)
        self.assertEqual(len({a['href'] for a in links}),9)
    def test_photo_free_hero_and_metadata(self):
        self.assertNotIn('portrait-stage',HTML)
        self.assertNotIn('lucky-portrait',HTML)
        self.assertIn('assets/portfolio-favicon.png',HTML)
        self.assertIn('assets/portfolio-social.jpg',HTML)
        self.assertTrue((ROOT/'assets/portfolio-social.jpg').is_file())
    def test_seo(self):
        self.assertIn('rel="canonical"',HTML)
        self.assertIn('property="og:image"',HTML)
        match=re.search(r'<script type="application/ld\+json">(.*?)</script>',HTML)
        self.assertEqual(json.loads(match.group(1))['@type'],'Person')
    def test_javascript_syntax(self):
        for path in ROOT.glob('*.js'):
            subprocess.run(['node','--check',str(path)],check=True,capture_output=True)
        for body in re.findall(r'<script(?:\s[^>]*)?>(.*?)</script>',HTML,re.S):
            if not body.strip() or body.lstrip().startswith('{'): continue
            subprocess.run(['node','--check','-'],input=body,text=True,capture_output=True,check=True)
    def test_optimized_new_assets(self):
        for asset in (ROOT/'assets').glob('*.webp'):
            self.assertLess(asset.stat().st_size,150000,asset.name)
if __name__=='__main__': unittest.main(verbosity=2)

