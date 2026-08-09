import json
import re
import base64
import os

TRANSCRIPT = r'C:\Users\86134\.cursor\projects\d-5-29-1\agent-transcripts\956ab8fe-2fe6-4a08-9247-d0ed3f684c90\956ab8fe-2fe6-4a08-9247-d0ed3f684c90.jsonl'
OUT_SVG = r'd:\桌面\银龄康慧\5.29测试1\my-actions-design.svg'
IMAGES_DIR = r'd:\桌面\银龄康慧\5.29测试1\assets\images'

with open(TRANSCRIPT, 'r', encoding='utf-8') as f:
    for i, line in enumerate(f):
        if i == 77:  # line 78 (0-indexed)
            obj = json.loads(line)
            text = obj['message']['content'][0]['text']
            texts = re.findall(r'>([^<>]{2,60})<', text)
            print('TEXT ELEMENTS:')
            seen = set()
            for t in texts:
                if any('\u4e00' <= c <= '\u9fff' for c in t) and t not in seen:
                    seen.add(t)
                    print(t)
            colors = re.findall(r'fill="(#[0-9A-Fa-f]{3,8})"', text)
            print('\nCOLORS:', sorted(set(colors)))
            svg_start = text.find('<svg')
            if svg_start >= 0:
                svg_end = text.find('</svg>') + 6
                svg_content = text[svg_start:svg_end]
                with open(OUT_SVG, 'w', encoding='utf-8') as out:
                    out.write(svg_content)
                print('\nSVG saved, length:', len(svg_content))
                # Extract embedded images
                os.makedirs(IMAGES_DIR, exist_ok=True)
                imgs = re.findall(r'xlink:href="data:image/(\w+);base64,([^"]+)"', svg_content)
                print(f'\nFound {len(imgs)} embedded images')
                for idx, (fmt, b64) in enumerate(imgs):
                    data = base64.b64decode(b64)
                    name = f'action-embedded-{idx}.{fmt}'
                    path = os.path.join(IMAGES_DIR, name)
                    with open(path, 'wb') as img_out:
                        img_out.write(data)
                    print(f'  Saved {name} ({len(data)} bytes)')
            break
