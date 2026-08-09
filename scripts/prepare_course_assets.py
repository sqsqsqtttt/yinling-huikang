import re
import base64
import os

SVG = r'd:\桌面\银龄康慧\5.29测试1\health-course-design.svg'
OUT = r'd:\桌面\银龄康慧\5.29测试1\assets\images'
os.makedirs(OUT, exist_ok=True)

with open(SVG, 'r', encoding='utf-8') as f:
    content = f.read()

# pattern3 -> header avatar
m = re.search(r'<pattern id="pattern3_1_246"[^>]*>.*?xlink:href="(data:image/png;base64,[^"]+)"', content, re.DOTALL)
if m:
    raw = base64.b64decode(m.group(1).split(',', 1)[1])
    path = os.path.join(OUT, 'course-header-avatar.png')
    with open(path, 'wb') as out:
        out.write(raw)
    print('saved', path, len(raw))

# rename course covers
mapping = {
    'image0_1_246.png': 'course-baduanjin.png',
    'image1_1_246.png': 'course-taichi.png',
    'image2_1_246.png': 'course-finger.png',
}
for src, dst in mapping.items():
    src_path = os.path.join(OUT, src)
    dst_path = os.path.join(OUT, dst)
    if os.path.exists(src_path):
        with open(src_path, 'rb') as f:
            data = f.read()
        with open(dst_path, 'wb') as f:
            f.write(data)
        print('copied', dst)
