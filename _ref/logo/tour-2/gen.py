#!/usr/bin/env python3
"""Écrit A, B, C (.svg et -dark.svg). Usage : python3 gen.py
Lettres : tracés de Neo Saphion Light. L E S A U viennent du logo actuel ;
X et B ont été lus dans app/fonts/NeoSaphion-Light.woff2 avec fonttools."""
import math, os
HERE = os.path.dirname(os.path.abspath(__file__))

# lettre : (chasse, tracé)
G = {
'L': (434, "M386 51 126 21V699H75V0H401C401 0 410 20 412 24C419 42 405 53 386 51Z"),
'E': (459, "M398 48C327 40 124 18 126 18V380H357V395H126V641C126 665 137 680 161 680C239 680 332 657 385 652C386 652 387 652 388 652C397 652 399 657 399 661C399 666 397 670 397 671C393 680 381 699 381 699H75V0H405C405 0 416 24 417 27C421 36 419 50 398 48Z"),
'S': (473, "M285 371 180 458C124 505 105 533 105 569C105 632 162 686 229 686C286 686 338 648 357 592C360 581 364 575 370 575C373 575 375 577 378 582L404 629C360 679 305 706 246 706C151 706 77 636 77 547C77 496 102 447 148 409L250 325C359 235 397 186 397 136C397 71 331 10 264 10C201 10 135 65 104 142C96 161 90 169 83 169C79 169 75 166 73 160L55 109C55 109 111 -8 244 -8C349 -8 423 65 423 172C423 239 394 281 285 371Z"),
'A': (534, "M300 692C297 702 291 707 281 707C270 707 263 702 260 692L38 0H65L156 296L321 323C329 324 336 325 342 325C359 325 365 317 371 296L451 0H506ZM163 321 262 643 356 339Z"),
'U': (495, "M430 700H379V198C379 98 325 12 252 12C183 12 116 91 116 198V700H65V199C65 71 145 -9 253 -9C362 -9 430 72 430 199Z"),
'X': (435, "M410 0 246 383 399 699H382L238 401L101 699H48L200 372L25 0H42L209 356L358 0Z"),
'B': (457, "M274 416C315 433 371 474 371 547C371 633 295 699 200 699H48V0H199C309 0 421 119 421 234C421 327 349 416 274 416ZM99 642C99 668 112 681 138 681H182C262 681 317 633 317 555C317 481 267 425 182 420L99 415ZM99 343C99 366 110 380 133 385L210 402C287 414 361 354 361 241C361 132 290 31 213 26L99 20Z"),
' ': (250, None)}
NAME = "LES EAUX BLEUES"
KERN = {'LE': 0, 'EA': 0, 'AU': 14, 'UX': 0, 'BL': 0}   # corrections à l'œil (unités de police)
R, S, TRACK = 160, .0445, 112     # rayon, échelle, interlettre

def lettering(color):
    # largeur réelle : du bord gauche de l'encre du L au bord droit de l'encre du S
    x, pos = 0, []
    for i, c in enumerate(NAME):
        pos.append((c, x))
        x += G[c][0] + TRACK + KERN.get(NAME[i:i+2], 0)
    left, right = 75, pos[-1][1] + 423
    mid = (left + right) / 2
    out = []
    for c, x0 in pos:
        if c == ' ': continue
        half = G[c][0] / 2
        a = (x0 + half - mid) * S / R
        px, py = 280 + R*math.sin(a), 280 - R*math.cos(a)
        out.append(f'<path transform="translate({px:.2f},{py:.2f}) rotate({math.degrees(a):.2f}) scale({S},-{S}) translate({-half},0)" d="{G[c][1]}"/>')
    return (f'<g transform="translate(280,280) scale(0.9) translate(-280,-280)" fill="{color}" stroke="{color}" '
            'stroke-width="1.6" stroke-linejoin="round">\n    ' + '\n    '.join(out) + '\n  </g>')

W = "M 130,{0} C 165,{1} 195,{2} 230,{3} C 262,{4} 290,{5} 325,{0} C 360,{6} 390,{2} 430,{7}"
def wave(y): return W.format(y, y-18, y+10, y-2, y-13, y+12, y-12, y-6)
def wave2(y): return f"M 130,{y} C 170,{y+16} 205,{y-14} 250,{y-3} C 292,{y+8} 318,{y+13} 352,{y} C 380,{y-10} 405,{y-4} 430,{y+6}"
def below(w): return w + " L 430,440 L 130,440 Z"
def above(w): return w + " L 430,100 L 130,100 Z"
def ripple(x, y, s=1): return f'<path d="M {x},{y} c {14*s:.0f},-8 {28*s:.0f},0 {42*s:.0f},-8"/>'

def seal(sky, water, lines, waterline, behind, body, up, down, over, letters, ripples, crest="#FFFBEF", front=''):
    """body : dessin en formes sans couleur ; il passe de `up` à `down` en traversant l'eau."""
    w = wave(waterline)
    return f'''<svg xmlns="http://www.w3.org/2000/svg" viewBox="122 104 316 316" width="316" height="316" role="img" aria-label="Les Eaux Bleues">
  <defs>
    <clipPath id="inner"><circle cx="280" cy="280" r="135"/></clipPath>
    <clipPath id="air"><path d="{above(w)}"/></clipPath>
    <clipPath id="eau"><path d="{below(w)}"/></clipPath>
  </defs>
  <circle cx="280" cy="280" r="135" fill="{sky}"/>
  <g clip-path="url(#inner)">
    {behind}
    <path d="{below(w)}" fill="{water[0]}"/>
    <path d="{below(wave2(lines[0]))}" fill="{water[1]}"/>
    <path d="{below(wave(lines[1]))}" fill="{water[2]}"/>
    <g clip-path="url(#air)"><g fill="{up}" stroke="{up}" stroke-width="0">{body}</g>{over}</g>
    <g clip-path="url(#eau)"><g fill="{down}" stroke="{down}" stroke-width="0">{body}</g></g>
    <path d="{w}" fill="none" stroke="{crest}" stroke-width="5" stroke-linecap="round"/>
    {front}
    <g fill="none" stroke="{ripples[0]}" stroke-width="3.5" stroke-linecap="round">{ripples[1]}</g>
  </g>
  {lettering(letters)}
</svg>
'''

BLUE = ["#14B8B4", "#0E93BE", "#0B6CA8"]     # lagon, large, profond
STAR = "M 0,-20 L 5,-6 L 19,-6 L 8,3 L 12,17 L 0,8 L -12,17 L -8,3 L -19,-6 L -5,-6 Z"
FOOT = '''<path d="M -19,-36 C -8,-44 12,-42 21,-32 C 24,-15 20,10 17,30 C 15,48 6,56 -3,56 C -14,56 -19,46 -18,32 C -17,18 -10,8 -11,-4 C -12,-16 -24,-26 -19,-36 Z"/><ellipse cx="-11" cy="-45" rx="9" ry="11"/><circle cx="1" cy="-47" r="6"/><circle cx="10.5" cy="-44.5" r="5.5"/><circle cx="17.5" cy="-38.5" r="5"/><circle cx="22" cy="-31" r="4"/>'''

def A(dark):
    feet = (f'<g transform="translate(246,262) scale(1.2) rotate(188)">{FOOT}</g>'
            f'<g transform="translate(314,262) scale(-1.2,1.2) rotate(188)">{FOOT}</g>')
    star = f'<path transform="translate(204,212) rotate(-12)" fill="#E2262E" stroke="#E2262E" stroke-width="5" stroke-linejoin="round" d="{STAR}"/>'
    return seal("#FFC933", BLUE, (334, 372), 270, star, feet, "#FFFBEF", "#B4F1EA", '',
                "#FFFFFF" if dark else "#E2620A",
                ("#8DEBDF", ripple(158,318)+ripple(358,350)+ripple(236,396,2)))

def B(dark):
    # quelqu'un fait la planche, chapeau sur le visage, au lever du soleil
    body = '''<g transform="translate(270,258) scale(.93) translate(-274,-258)"><circle cx="198" cy="250" r="24"/>
      <path d="M 206,240 C 220,246 226,232 244,223 C 264,213 286,216 299,231 C 309,241 320,228 336,226 C 353,226 358,244 368,250 L 388,258 C 393,270 384,280 370,278 C 354,275 344,270 334,274 C 322,280 318,296 298,297 C 278,298 270,284 252,285 C 234,286 214,286 204,268 Z"/>
      <path fill="none" stroke-width="15" stroke-linecap="round" stroke-linejoin="round" d="M 246,274 C 240,290 234,302 226,310 C 212,304 198,290 190,268"/>
      <g transform="translate(374,232) rotate(8) scale(.86)"><path d="M -14,44 C -20,26 -12,2 -14,-18 C -15,-34 14,-34 16,-18 C 18,2 12,22 16,44 Z"/><ellipse cx="-10" cy="-33" rx="8.5" ry="10.5"/><circle cx="3" cy="-36" r="6"/><circle cx="12.5" cy="-32" r="5.4"/><circle cx="18" cy="-24.5" r="4.6"/></g></g>'''
    hat = '''<g transform="translate(196,232) rotate(-12) scale(.95)"><path fill="#E2262E" d="M -23,1 C -24,-24 -14,-31 0,-31 C 14,-31 24,-24 23,1 Z"/><path fill="#FFFBEF" d="M -23.4,-11 C -8,-8 8,-8 23.4,-11 L 23.2,-4 L -23.2,-4 Z"/><path fill="#E2262E" d="M -42,1 C -42,-7 42,-7 42,1 C 42,10 -42,10 -42,1 Z"/></g>'''
    sun = '<circle cx="288" cy="246" r="62" fill="#FFD54A"/>'
    return seal("#FF9A4D", BLUE, (322, 366), 258, sun, body, "#FFFBEF", "#B4F1EA", '',
                "#FFFFFF" if dark else "#E2620A",
                ("#8DEBDF", ripple(326,320)+ripple(172,346)+ripple(250,396,1.8)), front=hat)

def C(dark):
    # une rainette, les yeux fermés, prend son bain de nuit
    hand = '<path d="M -8,-40 C -6,-18 -8,-4 -7,6 L 7,6 C 8,-4 10,-20 10,-40 Z"/><circle cx="-15" cy="10" r="8"/><circle cx="0" cy="17" r="8.5"/><circle cx="15" cy="10" r="8"/><path d="M -7,-4 C -8,2 -12,3 -15,2 L -15,10 L 0,18 L 15,10 L 15,2 C 12,3 8,2 7,-4 Z"/>'
    foot = '<circle cx="-13" cy="8" r="8"/><circle cx="1" cy="15" r="8.5"/><circle cx="15" cy="8" r="8"/><path d="M -6,-2 L -14,1 L -13,8 L 1,16 L 15,8 L 15,1 L 6,-2 Z"/>'
    body = f'''<circle cx="238" cy="216" r="27"/><circle cx="322" cy="216" r="27"/>
      <path d="M 280,208 C 330,206 362,232 360,258 C 358,280 340,290 334,306 C 326,336 306,348 280,348 C 254,348 234,336 226,306 C 220,290 202,280 200,258 C 198,232 230,206 280,208 Z"/>
      <g transform="translate(196,312) rotate(24)">{hand}</g><g transform="translate(364,312) scale(-1,1) rotate(24)">{hand}</g>
      <path fill="none" stroke-width="17" stroke-linecap="round" stroke-linejoin="round" d="M 252,336 C 226,340 220,356 236,366 M 308,336 C 334,340 340,356 324,366"/>
      <g transform="translate(243,370) rotate(-24) scale(.8)">{foot}</g><g transform="translate(317,370) scale(-1,1) rotate(-24) scale(.8)">{foot}</g>'''
    face = '''<g fill="none" stroke="#0F3F7A" stroke-width="5" stroke-linecap="round"><path d="M 222,214 C 228,224 246,224 252,214"/><path d="M 308,214 C 314,224 332,224 338,214"/><path d="M 236,246 C 258,262 302,262 324,246"/></g>'''
    moon = '<path fill="#FFC933" transform="translate(-22,-4) rotate(-8 292 180)" d="M 292,158 C 274,164 270,186 286,196 C 296,202 308,198 313,190 C 296,192 286,174 292,158 Z"/>'
    return seal("#1D57A0" if dark else "#154A8C", BLUE, (328, 370), 272, moon, body, "#A6DB5A", "#B4F1EA", face,
                "#FFFFFF" if dark else "#0B6CA8",
                ("#8DEBDF", ripple(172,356)+ripple(356,344)+ripple(246,402,1.6)))

if __name__ == '__main__':
    for n, f in (('A', A), ('B', B), ('C', C)):
        for dark in (0, 1):
            open(os.path.join(HERE, n + ('-dark' if dark else '') + '.svg'), 'w').write(f(dark))
