#!/usr/bin/env python3
"""Generate simple PNG icons and avatar for 银铃慧康 mini-program."""
import os
from PIL import Image, ImageDraw

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
ICONS_DIR = os.path.join(ROOT, 'assets', 'icons')
IMAGES_DIR = os.path.join(ROOT, 'assets', 'images')

PRIMARY = (0, 121, 107)
PRIMARY_LIGHT = (77, 182, 172)
GRAY = (153, 153, 153)
WHITE = (255, 255, 255)
ORANGE = (255, 167, 38)
LAVENDER = (232, 234, 246)


def ensure_dirs():
    os.makedirs(ICONS_DIR, exist_ok=True)
    os.makedirs(IMAGES_DIR, exist_ok=True)


def save_icon(name, draw_fn, size=81, bg=None):
    img = Image.new('RGBA', (size, size), bg or (0, 0, 0, 0))
    draw = ImageDraw.Draw(img)
    draw_fn(draw, size)
    img.save(os.path.join(ICONS_DIR, name))


def draw_house(draw, size, color, filled=False):
    m = size * 0.2
    roof = [(size * 0.5, m), (size * 0.85, size * 0.42), (size * 0.15, size * 0.42)]
    body = [m + 4, size * 0.42, size - m - 4, size - m]
    if filled:
        draw.polygon(roof, fill=color)
        draw.rectangle(body, fill=color)
    else:
        draw.polygon(roof, outline=color, width=3)
        draw.rectangle(body, outline=color, width=3)


def draw_chat(draw, size, color, filled=False):
    m = size * 0.18
    box = [m, m + 4, size - m, size * 0.62]
    if filled:
        draw.rounded_rectangle(box, radius=8, fill=color)
        tail = [(size * 0.35, size * 0.62), (size * 0.28, size * 0.78), (size * 0.48, size * 0.62)]
        draw.polygon(tail, fill=color)
    else:
        draw.rounded_rectangle(box, radius=8, outline=color, width=3)


def draw_person(draw, size, color, filled=False):
    cx = size * 0.5
    r = size * 0.14
    if filled:
        draw.ellipse([cx - r, size * 0.18, cx + r, size * 0.18 + 2 * r], fill=color)
        draw.ellipse([size * 0.22, size * 0.52, size * 0.78, size * 0.88], fill=color)
    else:
        draw.ellipse([cx - r, size * 0.18, cx + r, size * 0.18 + 2 * r], outline=color, width=3)
        draw.arc([size * 0.22, size * 0.48, size * 0.78, size * 0.92], 200, 340, fill=color, width=3)


def draw_mic(draw, size, color):
    cx = size * 0.5
    w = size * 0.18
    draw.rounded_rectangle([cx - w, size * 0.2, cx + w, size * 0.55], radius=w, fill=color)
    draw.arc([cx - size * 0.28, size * 0.38, cx + size * 0.28, size * 0.72], 0, 180, fill=color, width=3)
    draw.line([(cx, size * 0.72), (cx, size * 0.82)], fill=color, width=3)
    draw.line([(cx - size * 0.15, size * 0.82), (cx + size * 0.15, size * 0.82)], fill=color, width=3)


def draw_gears(draw, size, color):
    cx, cy = size * 0.5, size * 0.5
    r = size * 0.22
    draw.ellipse([cx - r, cy - r, cx + r, cy + r], outline=color, width=3)
    draw.ellipse([cx - r * 0.4, cy - r * 0.4, cx + r * 0.4, cy + r * 0.4], fill=color)
    for i in range(8):
        import math
        a = math.radians(i * 45)
        x1 = cx + math.cos(a) * r
        y1 = cy + math.sin(a) * r
        x2 = cx + math.cos(a) * (r + 8)
        y2 = cy + math.sin(a) * (r + 8)
        draw.line([(x1, y1), (x2, y2)], fill=color, width=4)


def draw_send(draw, size, color):
    pts = [(size * 0.25, size * 0.2), (size * 0.75, size * 0.5), (size * 0.25, size * 0.8)]
    draw.polygon(pts, fill=color)


def draw_sun(draw, size, color):
    cx, cy = size * 0.5, size * 0.5
    r = size * 0.14
    draw.ellipse([cx - r, cy - r, cx + r, cy + r], fill=color)
    import math
    for i in range(8):
        a = math.radians(i * 45)
        x1 = cx + math.cos(a) * (r + 6)
        y1 = cy + math.sin(a) * (r + 6)
        x2 = cx + math.cos(a) * (r + 14)
        y2 = cy + math.sin(a) * (r + 14)
        draw.line([(x1, y1), (x2, y2)], fill=color, width=2)


def draw_heart(draw, size, color):
    cx = size * 0.5
    draw.ellipse([cx - size * 0.2, size * 0.22, cx, size * 0.48], fill=color)
    draw.ellipse([cx, size * 0.22, cx + size * 0.2, size * 0.48], fill=color)
    draw.polygon([(cx - size * 0.22, size * 0.38), (cx, size * 0.72), (cx + size * 0.22, size * 0.38)], fill=color)


def draw_arrow_right(draw, size, color):
    draw.line([(size * 0.25, size * 0.5), (size * 0.65, size * 0.5)], fill=color, width=3)
    draw.polygon([(size * 0.55, size * 0.35), (size * 0.78, size * 0.5), (size * 0.55, size * 0.65)], fill=color)


def draw_bag(draw, size, color):
    draw.rounded_rectangle([size * 0.25, size * 0.35, size * 0.75, size * 0.82], radius=6, outline=color, width=3)
    draw.arc([size * 0.35, size * 0.18, size * 0.65, size * 0.45], 180, 0, fill=color, width=3)


def draw_folder(draw, size, color):
    draw.polygon([(size * 0.15, size * 0.3), (size * 0.4, size * 0.3), (size * 0.48, size * 0.38), (size * 0.85, size * 0.38), (size * 0.85, size * 0.78), (size * 0.15, size * 0.78)], outline=color, width=3)


def draw_headset(draw, size, color):
    draw.arc([size * 0.2, size * 0.2, size * 0.8, size * 0.7], 200, 340, fill=color, width=3)
    draw.rounded_rectangle([size * 0.15, size * 0.45, size * 0.3, size * 0.7], radius=4, outline=color, width=3)
    draw.rounded_rectangle([size * 0.7, size * 0.45, size * 0.85, size * 0.7], radius=4, outline=color, width=3)


def draw_feedback(draw, size, color):
    draw_chat(draw, size, color)
    draw.line([(size * 0.35, size * 0.38), (size * 0.62, size * 0.38)], fill=color, width=2)
    draw.line([(size * 0.35, size * 0.48), (size * 0.55, size * 0.48)], fill=color, width=2)


def draw_info(draw, size, color):
    cx = size * 0.5
    draw.ellipse([size * 0.2, size * 0.2, size * 0.8, size * 0.8], outline=color, width=3)
    draw.ellipse([cx - 4, size * 0.28, cx + 4, size * 0.36], fill=color)
    draw.rectangle([cx - 4, size * 0.42, cx + 4, size * 0.68], fill=color)


def draw_chart(draw, size, color):
    bars = [(0.25, 0.65), (0.42, 0.45), (0.58, 0.55), (0.75, 0.3)]
    for x, h in bars:
        draw.rectangle([size * x - 6, size * h, size * x + 6, size * 0.78], fill=color)


def draw_course(draw, size, color):
    cx = size * 0.5
    draw.ellipse([cx - 8, size * 0.2, cx + 8, size * 0.36], fill=color)
    draw.line([(cx, size * 0.36), (cx - size * 0.18, size * 0.75)], fill=color, width=4)
    draw.line([(cx, size * 0.36), (cx + size * 0.18, size * 0.55)], fill=color, width=4)
    draw.line([(cx - size * 0.18, size * 0.75), (cx + size * 0.18, size * 0.55)], fill=color, width=4)


def draw_action(draw, size, color):
    cx = size * 0.5
    draw.ellipse([cx - 8, size * 0.15, cx + 8, size * 0.31], fill=color)
    draw.line([(cx, size * 0.31), (cx - 6, size * 0.55)], fill=color, width=4)
    draw.line([(cx, size * 0.31), (cx + 6, size * 0.55)], fill=color, width=4)
    draw.line([(cx - 6, size * 0.55), (cx - 14, size * 0.78)], fill=color, width=4)
    draw.line([(cx + 6, size * 0.55), (cx + 14, size * 0.78)], fill=color, width=4)


def draw_voice(draw, size, color):
    draw_person(draw, size, color)
    for i, h in enumerate([0.35, 0.5, 0.65]):
        x = size * (0.72 + i * 0.08)
        draw.rectangle([x, size * (0.5 - h * 0.15), x + 4, size * (0.5 + h * 0.15)], fill=color)


def draw_keyboard(draw, size, color):
    draw.rounded_rectangle([size * 0.15, size * 0.3, size * 0.85, size * 0.7], radius=4, outline=color, width=2)
    for row in range(3):
        for col in range(4):
            x = size * (0.22 + col * 0.16)
            y = size * (0.38 + row * 0.1)
            draw.rectangle([x, y, x + 8, y + 6], fill=color)


def draw_back(draw, size, color):
    draw.polygon([(size * 0.6, size * 0.25), (size * 0.3, size * 0.5), (size * 0.6, size * 0.75)], fill=color)


def draw_close(draw, size, color):
    m = size * 0.3
    draw.line([(m, m), (size - m, size - m)], fill=color, width=3)
    draw.line([(size - m, m), (m, size - m)], fill=color, width=3)


def draw_scan(draw, size, color):
    m = size * 0.22
    box = [m + 8, m + 8, size - m - 8, size - m - 8]
    draw.rectangle(box, outline=color, width=3)
    c = 10
    for x1, y1, x2, y2 in [
        (box[0], box[1], box[0] + c, box[1]),
        (box[0], box[1], box[0], box[1] + c),
        (box[2], box[1], box[2] - c, box[1]),
        (box[2], box[1], box[2], box[1] + c),
        (box[0], box[3], box[0] + c, box[3]),
        (box[0], box[3], box[0], box[3] - c),
        (box[2], box[3], box[2] - c, box[3]),
        (box[2], box[3], box[2], box[3] - c),
    ]:
        draw.line([(x1, y1), (x2, y2)], fill=color, width=3)
    draw.line([(box[0] + 12, box[1] + 20), (box[0] + 12, box[3] - 12)], fill=color, width=2)
    draw.line([(box[0] + 12, box[1] + 20), (box[2] - 12, box[1] + 20)], fill=color, width=2)


def draw_clock(draw, size, color):
    cx, cy = size * 0.5, size * 0.5
    r = size * 0.28
    draw.ellipse([cx - r, cy - r, cx + r, cy + r], outline=color, width=2)
    draw.line([(cx, cy), (cx, cy - r * 0.55)], fill=color, width=2)
    draw.line([(cx, cy), (cx + r * 0.45, cy + r * 0.1)], fill=color, width=2)


def draw_level(draw, size, color):
    draw.rectangle([size * 0.28, size * 0.35, size * 0.38, size * 0.72], fill=color)
    draw.rectangle([size * 0.58, size * 0.48, size * 0.68, size * 0.72], fill=color)


def draw_play(draw, size, color):
    cx = size * 0.52
    draw.polygon([
        (cx - size * 0.12, size * 0.28),
        (cx + size * 0.22, size * 0.5),
        (cx - size * 0.12, size * 0.72),
    ], fill=color)


def draw_sparkle(draw, size, color):
    cx, cy = size * 0.5, size * 0.5
    r = size * 0.06
    draw.ellipse([cx - r, cy - r, cx + r, cy + r], fill=color)
    for angle in [0, 45, 90, 135]:
        import math
        a = math.radians(angle)
        x1 = cx + math.cos(a) * r * 1.2
        y1 = cy + math.sin(a) * r * 1.2
        x2 = cx + math.cos(a) * r * 2.8
        y2 = cy + math.sin(a) * r * 2.8
        draw.line([(x1, y1), (x2, y2)], fill=color, width=2)


def draw_flame(draw, size, color):
    cx = size * 0.5
    draw.polygon([
        (cx, size * 0.18),
        (cx + size * 0.22, size * 0.55),
        (cx + size * 0.1, size * 0.78),
        (cx, size * 0.68),
        (cx - size * 0.1, size * 0.78),
        (cx - size * 0.22, size * 0.55),
    ], fill=color)


def draw_chart_teal(draw, size, color):
    draw_chart(draw, size, color)


def draw_ecg(draw, size, color):
    import math
    pts = []
    x = size * 0.15
    y = size * 0.55
    pts.append((x, y))
    for seg in [(0.08, 0), (0.06, -0.2), (0.04, 0.25), (0.06, -0.35), (0.08, 0), (0.1, 0)]:
        x += size * seg[0]
        y = size * (0.55 + seg[1])
        pts.append((x, y))
    draw.line(pts, fill=color, width=3)


def generate_icons():
    save_icon('tab-home.png', lambda d, s: draw_house(d, s, GRAY))
    save_icon('tab-home-active.png', lambda d, s: draw_house(d, s, PRIMARY, filled=True))
    save_icon('tab-chat.png', lambda d, s: draw_chat(d, s, GRAY))
    save_icon('tab-chat-active.png', lambda d, s: draw_chat(d, s, PRIMARY, filled=True))
    save_icon('tab-profile.png', lambda d, s: draw_person(d, s, GRAY))
    save_icon('tab-profile-active.png', lambda d, s: draw_person(d, s, PRIMARY, filled=True))

    save_icon('settings.png', lambda d, s: draw_gears(d, s, PRIMARY))
    save_icon('mic.png', lambda d, s: draw_mic(d, s, WHITE))
    save_icon('mic-teal.png', lambda d, s: draw_mic(d, s, PRIMARY))
    save_icon('send.png', lambda d, s: draw_send(d, s, WHITE))
    save_icon('sun.png', lambda d, s: draw_sun(d, s, PRIMARY))
    save_icon('heart.png', lambda d, s: draw_heart(d, s, PRIMARY))
    save_icon('arrow-right.png', lambda d, s: draw_arrow_right(d, s, GRAY))
    save_icon('bag.png', lambda d, s: draw_bag(d, s, PRIMARY))
    save_icon('folder.png', lambda d, s: draw_folder(d, s, PRIMARY))
    save_icon('headset.png', lambda d, s: draw_headset(d, s, PRIMARY))
    save_icon('feedback.png', lambda d, s: draw_feedback(d, s, PRIMARY))
    save_icon('info.png', lambda d, s: draw_info(d, s, PRIMARY))
    save_icon('chart.png', lambda d, s: draw_chart(d, s, WHITE))
    save_icon('course.png', lambda d, s: draw_course(d, s, WHITE))
    save_icon('action.png', lambda d, s: draw_action(d, s, PRIMARY))
    save_icon('voice.png', lambda d, s: draw_voice(d, s, WHITE))
    save_icon('keyboard.png', lambda d, s: draw_keyboard(d, s, GRAY))
    save_icon('back.png', lambda d, s: draw_back(d, s, PRIMARY))
    save_icon('close.png', lambda d, s: draw_close(d, s, PRIMARY))
    save_icon('scan.png', lambda d, s: draw_scan(d, s, PRIMARY))
    save_icon('record-doc.png', lambda d, s: draw_folder(d, s, (108, 122, 119)))
    save_icon('record-ecg.png', lambda d, s: draw_ecg(d, s, (108, 122, 119)))
    save_icon('profile-teal.png', lambda d, s: draw_person(d, s, (0, 66, 59), filled=True))
    save_icon('clock.png', lambda d, s: draw_clock(d, s, (0, 107, 95)))
    save_icon('level.png', lambda d, s: draw_level(d, s, (0, 107, 95)))
    save_icon('play-teal.png', lambda d, s: draw_play(d, s, (0, 107, 95)))
    save_icon('play-white.png', lambda d, s: draw_play(d, s, WHITE))
    save_icon('sparkle-teal.png', lambda d, s: draw_sparkle(d, s, (0, 107, 95)))
    save_icon('flame-orange.png', lambda d, s: draw_flame(d, s, (254, 166, 25)))
    save_icon('chart-teal.png', lambda d, s: draw_chart_teal(d, s, (0, 107, 95)))

    # Feature icons at 48px for in-page use
    for name, fn in [
        ('voice-48.png', lambda d, s: draw_voice(d, s, WHITE)),
        ('chart-48.png', lambda d, s: draw_chart(d, s, WHITE)),
        ('course-48.png', lambda d, s: draw_course(d, s, WHITE)),
        ('action-48.png', lambda d, s: draw_action(d, s, PRIMARY)),
    ]:
        save_icon(name, fn, size=48)


def generate_avatar():
    size = 200
    img = Image.new('RGB', (size, size), (232, 234, 246))
    draw = ImageDraw.Draw(img)
    # Face
    draw.ellipse([50, 40, 150, 140], fill=(255, 220, 185))
    # Hair
    draw.ellipse([45, 30, 155, 100], fill=(180, 140, 100))
    # Eyes
    draw.ellipse([72, 78, 88, 90], fill=(60, 40, 30))
    draw.ellipse([112, 78, 128, 90], fill=(60, 40, 30))
    # Smile
    draw.arc([78, 95, 122, 125], 10, 170, fill=(200, 100, 80), width=3)
    # Body/shirt
    draw.ellipse([30, 130, 170, 200], fill=(77, 182, 172))
    img.save(os.path.join(IMAGES_DIR, 'avatar.png'))


if __name__ == '__main__':
    ensure_dirs()
    generate_icons()
    generate_avatar()
    print('Assets generated successfully.')
