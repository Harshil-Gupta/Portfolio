"""Two-ink drawing for the portfolio masthead. Coordinates use the desk plane."""
from math import sin, cos, exp

def keyboard():
    # Key widths in units, including modifiers and the space bar.
    rows = [
        [1]*13+[2],
        [1.5]+[1]*12+[1.5],
        [1.8]+[1]*11+[2.2],
        [2.3]+[1]*10+[2.7],
        [1.4,1.3,1.4,6.8,1.4,1.3,1.4],
    ]
    for j,row in enumerate(rows):
        x=0
        for i,w in enumerate(row):
            width=w*16-2.5
            key='rust' if (i,j) in ((0,0),(12,2)) else 'paper'
            yield f'<g transform="translate({x:.1f} {j*17})"><rect width="{width:.1f}" height="13" rx="2" fill="var(--{key})"/><path d="M3 3.8h3" stroke-width="1"/></g>'
            x+=w*16

def terrain():
    # Plot the same pair of peaks at successive depths on the CRT.
    for row in range(25):
        z=(row-12)/10
        pts=[]
        for i in range(73):
            x=(i-36)/18
            h=52*exp(-2.9*((x+.36)**2+(z+.12)**2))+29*exp(-5*((x-.73)**2+(z-.3)**2))
            y=96+row*2.4-h+3.2*sin(x*3+z*4)+1.8*cos(x*7-z)
            pts.append(f'{39+2.45*i:.1f},{y:.1f}')
        yield f'<polyline points="{" ".join(pts)}"/>'

def drawing():
    return f'''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 468" style="--paper:#f8f6ef;--ink:#22231f;--rust:#ae4729">
<title>A desktop computer plotting a wireframe landscape</title>
<defs>
  <pattern id="hatch" width="4" height="4" patternUnits="userSpaceOnUse"><path d="M-1 1L1 -1M0 4L4 0M3 5L5 3" stroke="var(--ink)" stroke-width="1.25"/></pattern>
  <pattern id="dots" width="4" height="4" patternUnits="userSpaceOnUse" fill="var(--ink)"><circle cx="1" cy="1" r=".72"/><circle cx="3" cy="3" r=".72"/></pattern>
  <pattern id="shade" width="3" height="3" patternUnits="userSpaceOnUse"><path d="M0 1H3" stroke="var(--ink)" stroke-width="1.45"/></pattern>
  <pattern id="vent" width="6" height="40" patternUnits="userSpaceOnUse"><rect width="3.9" height="40" fill="var(--ink)"/></pattern>
  <path id="spark" d="M0 -16Q1 -1 12 0Q1 1 0 16Q-1 1 -12 0Q-1 -1 0 -16"/>
</defs>
<g fill="var(--ink)">
  <use href="#spark" transform="translate(91 138) scale(.8)"/>
  <use href="#spark" transform="translate(512 176) scale(.6)"/>
  <use href="#spark" transform="translate(487 110) scale(1.3)" fill="var(--rust)"/>
</g>
<g fill="var(--paper)" stroke="var(--ink)" stroke-width="2.3" stroke-linejoin="round" stroke-linecap="round">
<!-- Crosshatching on the desk, and two lengths of cable. -->
<path fill="url(#shade)" stroke="none" d="M40 338l171 -45 195 -26 146 32 -132 39 64 17 -114 28 -34 -12 -118 45 -193 -56z"/>
<path fill="none" stroke-width="4.2" d="M410 256C501 247 560 264 551 289S483 314 471 339"/>
<path fill="none" stroke-width="3" d="M169 280C112 244 18 266 56 290C77 304 114 285 98 270C79 251 3 285 31 308L78 331"/>
<!-- The base and recessed foot. -->
<path fill="var(--ink)" d="M137 276l303 -36 -3 37 -105 43 -191 -34z"/>
<path d="M121 242l332 -22v53l-113 45 -219 -39z"/>
<path fill="url(#hatch)" d="M340 273l113 -43v43l-113 45z"/>
<path fill="url(#shade)" d="M121 253l219 37v19l-219 -37z"/>
<!-- Cabinet. Front and back are offset by the depth of the enclosure. -->
<path d="M108 58L218 22Q224 20 231 21L447 48Q458 50 458 61L456 248Q456 256 449 259L341 300 316 243 108 60Z"/>
<path fill="url(#dots)" stroke="none" d="M133 55L222 24 448 51 336 87z"/>
<path d="M333 83l117 -34Q458 50 458 61L456 248Q456 256 449 259L341 300Z" fill="url(#hatch)"/>
<path d="M359 293l3 -204q0 -9 -9 -12L139 48M365 290l3 -201q0 -8 -6 -13L145 46" fill="none" stroke-width="1.5"/>
<g transform="matrix(1 -.342 0 1 374 96)" fill="var(--ink)">
  <path fill="var(--paper)" d="M-2 -3H77V149H-2Z" stroke-width="1"/>
  <path fill="url(#dots)" stroke="none" d="M-2 -3H77V149H-2Z"/>
  <rect y="0" x="0" width="74" height="39" fill="url(#vent)" stroke="none"/>
  <rect y="120" x="0" width="74" height="24" fill="url(#vent)" stroke="none"/>
  <path d="M8 53h59m-59 3h59" stroke-width="1"/>
</g>
<!-- Face plate, bevel and screen. -->
<g transform="matrix(.99 .149 -.016 1 101 56)">
  <rect width="250" height="210" rx="11" stroke-width="3"/>
  <rect x="5" y="5" width="240" height="200" rx="7" stroke-width=".9"/>
  <rect x="16" y="15" width="218" height="164" rx="14" fill="url(#hatch)" stroke-width="1.6"/>
  <path d="M18 168L34 151H220L232 170Q230 179 220 179H28Q19 178 18 168" stroke-width="1.2"/>
  <path fill="var(--ink)" d="M44 26Q122 21 205 26Q223 27 223 44Q227 91 222 148Q221 165 206 166Q121 171 44 166Q29 165 28 150Q23 97 28 43Q29 28 44 26Z"/>
  <g fill="var(--ink)" stroke="var(--paper)" stroke-width="1.08">{''.join(terrain())}</g>
  <g stroke="var(--paper)" stroke-width="1.4" fill="none">
    <path d="M44 44l4 3 -4 3m7 1h7"/>
    <path d="M197 40h8m-4 -4v8m-40 8h5m-2.5 -2.5v5m-79 17h5m-2.5 -2.5v5"/>
  </g>
  <circle cx="173" cy="73" r="13" fill="color-mix(in srgb, var(--rust) 80%, var(--paper))" stroke="none"/>
  <path d="M21 189h14v9H21z" stroke-width="1.5" fill="var(--rust)"/>
  <path d="M44 191h31m-31 4h20m120 -3h38" stroke-width="1.8"/>
  <circle cx="229" cy="192" r="3.2" fill="var(--ink)"/>
</g>
<!-- Disk drive. -->
<g transform="matrix(1 .177 0 1 123 280)">
  <path d="M0 0h217v39H0z"/>
  <path d="M0 35h217" stroke-width="1"/>
  <path d="M108 11h92v9h-92z" fill="var(--ink)"/>
  <path d="M112 14h82" stroke="var(--paper)" stroke-width="1"/>
  <circle cx="102" cy="16" r="2" fill="var(--rust)" stroke-width="1"/>
  <rect x="13" y="8" width="53" height="18" fill="url(#vent)" stroke="none"/>
</g>
<path d="M340 318l113 -45v34l-113 50z" fill="url(#hatch)"/>
<path d="M345 321l103 -42v24l-103 45z" fill="url(#dots)" stroke-width="1"/>
<!-- Keyboard in perspective. -->
<path fill="var(--ink)" d="M22 355L117 307L373 361V375L279 428L22 370Z"/>
<path d="M22 355l257 58v13L22 368Z"/>
<path d="M279 414l94 -53v12l-94 53z" fill="url(#hatch)"/>
<g transform="matrix(1 .224 -.944 .535 114 303)">
  <rect width="260" height="98" rx="4"/>
  <rect x="8" y="6" width="244" height="86" rx="2" fill="var(--ink)"/>
  <g transform="translate(10 7)" stroke-width="1.2">{''.join(keyboard())}</g>
</g>
<!-- Wired mouse. -->
<path fill="url(#shade)" stroke="none" d="M390 387l68 -31 53 12 -65 32z"/>
<path d="M403 376q0 -11 12 -18l37 -18q12 -6 26 0l12 5q10 6 5 18l-44 25q-14 6 -41 -4q-7 -2 -7 -8z"/>
<path d="M405 370q17 14 41 6l48 -26q6 8 0 14l-44 25q-15 5 -41 -5q-7 -3 -4 -14z" fill="url(#hatch)"/>
<path d="M438 348q9 10 34 13m1 -22l-19 14" fill="none"/>
<path d="M460 345l-5 3" stroke-width="4"/>
</g></svg>'''
