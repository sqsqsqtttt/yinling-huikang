import json
import re

TRANSCRIPT = r'C:\Users\86134\.cursor\projects\d-5-29-1\agent-transcripts\956ab8fe-2fe6-4a08-9247-d0ed3f684c90\956ab8fe-2fe6-4a08-9247-d0ed3f684c90.jsonl'

keywords = ['太极', '八段', '瑜伽', '分钟', '搜索', '全部', '推荐', '康养', '课程', '健康', '养生', '康复', '手指', '心理']

with open(TRANSCRIPT, 'r', encoding='utf-8') as f:
    line = f.readlines()[44]
text = json.loads(line)['message']['content'][0]['text']

for kw in keywords:
    if kw in text:
        idx = text.find(kw)
        print(f'Found "{kw}": ...{text[max(0,idx-30):idx+50]}...')

# Also search report analysis assistant response for course page hints
with open(TRANSCRIPT, 'r', encoding='utf-8') as f:
    for i, line in enumerate(f):
        if i in (39, 40, 41, 42, 43, 44):
            t = json.loads(line)['message']['content'][0]['text']
            if '康养' in t or '课程' in t:
                print(f'\nLine {i+1} mentions course')
