import json
import re

TRANSCRIPT = r'C:\Users\86134\.cursor\projects\d-5-29-1\agent-transcripts\956ab8fe-2fe6-4a08-9247-d0ed3f684c90\956ab8fe-2fe6-4a08-9247-d0ed3f684c90.jsonl'
OUT_SVG = r'd:\桌面\银龄康慧\5.29测试1\health-course-design.svg'

with open(TRANSCRIPT, 'r', encoding='utf-8') as f:
    for i, line in enumerate(f):
        if i == 44:
            obj = json.loads(line)
            text = obj['message']['content'][0]['text']
            texts = re.findall(r'>([^<>]{2,40})<', text)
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
                with open(OUT_SVG, 'w', encoding='utf-8') as out:
                    out.write(text[svg_start:svg_end])
                print('\nSVG saved, length:', svg_end - svg_start)
            break
