"""Static alternative only: contrast, CSS parse, HTML structure, responsive rules.
No browser rendering claims. Run with existing Python bs4/tinycss2 if available.
"""
from pathlib import Path
from bs4 import BeautifulSoup
import tinycss2, re
root=Path(__file__).resolve().parents[1]
soup=BeautifulSoup((root/'index.html').read_text(),'html.parser')
css=(root/'assets/styles.css').read_text()
rules=tinycss2.parse_stylesheet(css,skip_comments=True,skip_whitespace=True)
assert not [r for r in rules if r.type=='error']
for r in rules:
    if r.type=='qualified-rule': assert not [d for d in tinycss2.parse_declaration_list(r.content,skip_comments=True,skip_whitespace=True) if d.type=='error']
    elif r.type=='at-rule' and r.lower_at_keyword=='media':
        for child in tinycss2.parse_rule_list(r.content,skip_comments=True,skip_whitespace=True):
            assert child.type=='qualified-rule'
            assert not [d for d in tinycss2.parse_declaration_list(child.content,skip_comments=True,skip_whitespace=True) if d.type=='error']
ids=[e['id'] for e in soup.select('[id]')]; assert len(set(ids))==len(ids)
for section in soup.select('main section'): assert len(section.select('h1'))==1
for b in soup.select('button'): assert b.get_text(strip=True) or b.get('aria-label')
for e in soup.select('input,select'): assert e.find_parent('label') or soup.select_one(f'label[for="{e.get("id")}"]') or e.get('aria-label'),e.get('id')
for e in soup.select('[src],link[href]'): assert not re.match(r'https?://',e.get('src',e.get('href','')))
assert 'connect-src \'none\'' in soup.select_one('meta[http-equiv="Content-Security-Policy"]')['content']
assert ':focus-visible' in css and 'prefers-reduced-motion:reduce' in css and '[hidden]' in css
# Parse exact CSS tokens used by the palette and compute WCAG relative luminance.
def color(name):
    h=re.search(r'--'+name+r':(#[\da-fA-F]{6}|#[\da-fA-F]{3})(?=[;\s}])',css).group(1)
    return '#'+''.join(c*2 for c in h[1:]) if len(h)==4 else h
def lum(h):
    rgb=[int(h[i:i+2],16)/255 for i in (1,3,5)]
    rgb=[c/12.92 if c<=.04045 else ((c+.055)/1.055)**2.4 for c in rgb]
    return sum(a*b for a,b in zip(rgb,(.2126,.7152,.0722)))
def contrast(a,b):
    v=sorted([lum(a),lum(b)]); return (v[1]+.05)/(v[0]+.05)
for name,a,b in [('Texto principal',color('ink'),color('surface')),('Texto secundário',color('muted'),color('bg')),('Ação principal','#ffffff',color('accent')),('Menu','#dce6f2',color('navy')),('Menu ativo','#ffffff','#284664'),('Crítica',color('critical'),'#fce9ec'),('Alta',color('high'),'#fff0e6'),('Média',color('medium'),'#fff4d6'),('Baixa',color('low'),'#eaf0f6'),('Sucesso',color('good'),color('surface'))]:
    ratio=contrast(a,b); assert ratio>=4.5,(name,ratio); print(f'{name}: {ratio:.2f}:1')
# Static media cascade for representative layout properties (not browser geometry).
def declarations(width):
    result={}
    def visit(entries):
        for r in entries:
            if r.type=='at-rule' and r.lower_at_keyword=='media':
                m=re.fullmatch(r'\(max-width:\s*(\d+)px\)',tinycss2.serialize(r.prelude).strip())
                if m and width<=int(m[1]): visit(tinycss2.parse_rule_list(r.content,skip_comments=True,skip_whitespace=True))
            elif r.type=='qualified-rule':
                for sel in tinycss2.serialize(r.prelude).strip().split(','):
                    props=result.setdefault(sel.strip(),{})
                    for d in tinycss2.parse_declaration_list(r.content,skip_comments=True,skip_whitespace=True):
                        if d.type=='declaration':props[d.name]=tinycss2.serialize(d.value).strip()
    visit(rules);return result
for w in [1440,1024,768,390]:
    d=declarations(w)
    expected={1440:('grid','repeat(4,minmax(0,1fr))','minmax(0,2.2fr) minmax(238px,1fr)'),1024:('grid','repeat(4,minmax(0,1fr))','1fr'),768:('block','repeat(4,minmax(0,1fr))','1fr'),390:('block','repeat(2,minmax(0,1fr))','1fr')}[w]
    actual=(d['body']['display'],d['.metrics']['grid-template-columns'],d['.dashboard-grid']['grid-template-columns'])
    assert actual==expected,(w,actual,expected)
    print(f'{w}px: regras de layout estáticas conferidas; corpo={actual[0]}, indicadores={actual[1]}, gráfico={actual[2]}')
print('Estrutura, sintaxe CSS, paleta e regras responsivas: OK (verificação estática)')
