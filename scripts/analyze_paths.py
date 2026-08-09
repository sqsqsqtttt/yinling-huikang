import re

SVG = r'd:\桌面\银龄康慧\5.29测试1\health-course-design.svg'
with open(SVG, 'r', encoding='utf-8') as f:
    c = f.read()

ranges = [(450, 530), (800, 880), (1150, 1230), (130, 230)]
for y_min, y_max in ranges:
    print(f'\n=== y {y_min}-{y_max} ===')
    count = 0
    for m in re.finditer(r'<path d="M([0-9.]+) ([0-9.]+)', c):
        x, y = float(m.group(1)), float(m.group(2))
        if y_min <= y <= y_max:
            start = m.start()
            end = c.find('/>', start) + 2
            snippet = c[start:end]
            if 'base64' not in snippet:
                print(snippet[:150])
                count += 1
                if count >= 8:
                    break

# Check for FAB - large circle at bottom
print('\n=== Bottom area elements ===')
for tag in re.findall(r'<(?:rect|circle|path)[^>]+>', c):
    if 'base64' in tag:
        continue
    y_match = re.search(r'\by="([0-9.]+)"', tag)
    t_match = re.search(r'translate\([^ ]+ ([0-9.]+)\)', tag)
    y = float(y_match.group(1)) if y_match else (float(t_match.group(1)) if t_match else None)
    if y and y > 1200:
        print(tag[:200])
