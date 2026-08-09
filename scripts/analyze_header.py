import re

SVG = r'd:\桌面\银龄康慧\5.29测试1\health-course-design.svg'
with open(SVG, 'r', encoding='utf-8') as f:
    content = f.read()

# Find all elements with y between 96 and 244 (header, title, search, filters)
for pattern_name, pattern in [
    ('rects', r'<rect[^>]+>'),
    ('paths_fill', r'<path[^>]+fill="[^"]+"[^/]*/>'),
]:
    print(f'\n=== {pattern_name} ===')
    for tag in re.findall(pattern, content):
        if 'base64' in tag:
            continue
        # extract y coordinate
        y_match = re.search(r'\by="([0-9.]+)"', tag)
        t_match = re.search(r'translate\([^ ]+ ([0-9.]+)\)', tag)
        y = float(y_match.group(1)) if y_match else (float(t_match.group(1)) if t_match else None)
        if y is not None and 96 <= y <= 244:
            print(tag[:250])

# Look for filter chips - small rects with rx
print('\n=== Small rects (potential chips) ===')
for tag in re.findall(r'<rect[^>]+>', content):
    if 'base64' in tag:
        continue
    w = re.search(r'width="([0-9.]+)"', tag)
    h = re.search(r'height="([0-9.]+)"', tag)
    if w and h:
        ww, hh = float(w.group(1)), float(h.group(1))
        if ww < 120 and 24 <= hh <= 48 and 'rx' in tag:
            print(tag)
