import re

SVG = r'd:\桌面\银龄康慧\5.29测试1\health-course-design.svg'

with open(SVG, 'r', encoding='utf-8') as f:
    content = f.read()

# Extract non-image structural elements (skip base64)
content_clean = re.sub(r'xlink:href="data:[^"]+"', 'xlink:href="..."', content)

# Find rects with key attributes
rects = re.findall(r'<rect[^>]+>', content_clean)
print(f'Total rects: {len(rects)}')
for r in rects[:40]:
    if 'base64' not in r:
        print(r[:200])

print('\n--- PATHS with fill colors (first 30) ---')
paths = re.findall(r'<path d="M[^"]{0,80}[^"]*"[^/]*/>', content_clean)
for p in paths[:15]:
    print(p[:150])

# Search for rx values indicating pills/buttons
pills = [r for r in rects if 'rx="16"' in r or 'rx="8"' in r or 'rx="24"' in r or 'rx="40"' in r]
print(f'\n--- Rounded rects ({len(pills)}) ---')
for p in pills:
    print(p)

# Look for filter/search area (y around 180-240)
print('\n--- Elements around header/search area ---')
for tag in re.findall(r'<(?:rect|path)[^>]+>', content_clean):
    if any(k in tag for k in ['y="1', 'y="2', 'translate(20 1', 'translate(44 1', 'translate(64 1']):
        if 'base64' not in tag and len(tag) < 300:
            print(tag[:250])
