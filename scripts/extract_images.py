import re
import base64
import os

SVG = r'd:\桌面\银龄康慧\5.29测试1\health-course-design.svg'
OUT = r'd:\桌面\银龄康慧\5.29测试1\assets\images'
os.makedirs(OUT, exist_ok=True)

with open(SVG, 'r', encoding='utf-8') as f:
    content = f.read()

for m in re.finditer(r'<image id="([^"]+)"[^>]*xlink:href="(data:image/png;base64,[^"]+)"', content):
    iid, data = m.group(1), m.group(2)
    raw = base64.b64decode(data.split(',', 1)[1])
    path = os.path.join(OUT, f'{iid}.png')
    with open(path, 'wb') as out:
        out.write(raw)
    print('saved', path, len(raw))

# Find filter pill rects - look for rx around 20-28 for search bar
for tag in re.findall(r'<rect[^>]+>', content):
    if 'rx="28"' in tag or 'rx="20"' in tag or 'height="48"' in tag or 'height="52"' in tag:
        print('pill/search:', tag[:200])

# Count path elements with specific y ranges for title area
print('\nHeader area paths (y 100-240):')
for m in re.finditer(r'<path d="M([0-9.]+) ([0-9.]+)', content):
    x, y = float(m.group(1)), float(m.group(2))
    if 100 <= y <= 240:
        pass  # too many

# Look for circle/ellipse for FAB
for tag in re.findall(r'<(?:circle|ellipse)[^>]+>', content):
    print('circle:', tag)
