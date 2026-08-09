import re

SVG = r'd:\桌面\银龄康慧\5.29测试1\my-actions-design.svg'

with open(SVG, 'r', encoding='utf-8') as f:
    content = f.read()

# Find text elements
texts = re.findall(r'<text[^>]*>([^<]+)</text>', content)
print('TEXT tags:', texts[:30])

# Find tspan
tspans = re.findall(r'<tspan[^>]*>([^<]+)</tspan>', content)
print('TSPAN:', tspans[:30])

# Find image positions
images = re.findall(r'<image[^>]+>', content)
for img in images[:5]:
    print('IMAGE:', img[:200])

# Find rects with notable positions
rects = re.findall(r'<rect[^>]+>', content)
for r in rects[:20]:
    if 'rx=' in r or 'fill="#' in r:
        print('RECT:', r[:180])

# Find circles/ellipses for buttons
for tag in ['circle', 'ellipse']:
    items = re.findall(rf'<{tag}[^>]+>', content)
    print(f'\n{tag.upper()} count:', len(items))
    for item in items[:5]:
        print(f'  {item[:150]}')
