"""Build the editable, locally rendered Big Brother glasses acting test."""
import math
from pathlib import Path
import re
import sys

import bpy
from mathutils import Vector
from mathutils.geometry import tessellate_polygon

ROOT = Path(__file__).resolve().parent
W, H, FPS, END = 960, 540, 24, 216
INK = '1c120f'
SKIN = 'ffc08a'
SKIN_SHADE = 'e48a52'
HAIR = '302521'
SHIRT = 'fff2e4'

bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.context.preferences.filepaths.save_version = 0
scene = bpy.context.scene
scene.render.engine = 'CYCLES'
scene.cycles.samples = 12
scene.cycles.use_denoising = False
scene.cycles.max_bounces = 4
scene.cycles.transparent_max_bounces = 8
view = scene.display.shading
view.light = 'FLAT'
view.color_type = 'OBJECT'
view.show_shadows = False
view.show_cavity = False
view.show_specular_highlight = False
view.background_type = 'WORLD'
scene.display.render_aa = '8'
scene.view_settings.view_transform = 'Standard'
scene.render.resolution_x = 1280
scene.render.resolution_y = 720
scene.render.resolution_percentage = 100
scene.render.fps = FPS
scene.frame_end = END
scene.render.image_settings.file_format = 'PNG'


def ink_material(name, opacity, transmission=(1, 1, 1, 1)):
    material = bpy.data.materials.new(name)
    material.use_nodes = True
    nodes = material.node_tree.nodes
    links = material.node_tree.links
    nodes.clear()
    output = nodes.new('ShaderNodeOutputMaterial')
    color_input = nodes.new('ShaderNodeObjectInfo')
    ink = nodes.new('ShaderNodeEmission')
    links.new(color_input.outputs['Color'], ink.inputs['Color'])
    if opacity == 1:
        links.new(ink.outputs[0], output.inputs['Surface'])
    else:
        clear = nodes.new('ShaderNodeBsdfTransparent')
        clear.inputs[0].default_value = transmission
        blend = nodes.new('ShaderNodeMixShader')
        blend.inputs[0].default_value = opacity
        links.new(clear.outputs[0], blend.inputs[1])
        links.new(ink.outputs[0], blend.inputs[2])
        links.new(blend.outputs[0], output.inputs['Surface'])
    return material


OPAQUE = ink_material('Cel paint · object color', 1)
YELLOW_GLASS = ink_material('Honey yellow · translucent lens', .045, (1, .81, .28, 1))
AMBER_EDGE = ink_material('Amber tint · bottom edge', .06, (1, .86, .48, 1))


def collection(name):
    result = bpy.data.collections.new(name)
    scene.collection.children.link(result)
    return result


ROOM = collection('01  Bedroom · rainy dawn')
ACTOR = collection('02  Big Brother · ink and color')
CONTROL = collection('03  Hands and glasses · animation controls')


def color(hex_color):
    values = [int(hex_color[i:i + 2], 16) / 255 for i in (0, 2, 4)]
    return tuple(v / 12.92 if v <= .04045 else ((v + .055) / 1.055) ** 2.4 for v in values) + (1,)


def co(point, depth=0):
    return point[0] / 100, -point[1] / 100, depth / 100


def empty(name, x=0, y=0, z=0, parent=None):
    obj = bpy.data.objects.new(name, None)
    CONTROL.objects.link(obj)
    obj.parent = parent
    obj.location = co((x, y), z)
    obj.empty_display_size = .13
    return obj


def parse(path):
    """Sample a small absolute SVG-style path into a single Blender polygon."""
    tokens = iter(re.findall(r'[MLCZ]|-?\d+(?:\.\d+)?', path))
    points = []
    for command in tokens:
        if command in 'ML':
            points.append((float(next(tokens)), float(next(tokens))))
        elif command == 'C':
            x0, y0 = points[-1]
            x1, y1, x2, y2, x3, y3 = [float(next(tokens)) for _ in range(6)]
            for step in range(1, 11):
                u = step / 10
                v = 1 - u
                points.append((v**3*x0 + 3*v*v*u*x1 + 3*v*u*u*x2 + u**3*x3,
                               v**3*y0 + 3*v*v*u*y1 + 3*v*u*u*y2 + u**3*y3))
        elif command == 'Z':
            break
        else:
            raise ValueError(command)
    if points[-1] == points[0]:
        points.pop()
    return points


def polygon(name, points, fill, z, group=ACTOR, parent=None, material=OPAQUE):
    coords = [Vector(co(p)) for p in points]
    faces = tessellate_polygon([coords])
    mesh = bpy.data.meshes.new(name)
    mesh.from_pydata(coords, [], faces)
    mesh.update()
    mesh.materials.append(material)
    obj = bpy.data.objects.new(name, mesh)
    group.objects.link(obj)
    obj.parent = parent
    obj.location.z = z / 100
    obj.color = color(fill)
    return obj


def line(name, points, fill, z, width, group=ACTOR, parent=None, close=False):
    curve = bpy.data.curves.new(name, 'CURVE')
    curve.dimensions = '3D'
    curve.fill_mode = 'FULL'
    curve.bevel_depth = width / 200
    curve.bevel_resolution = 2
    curve.use_fill_caps = True
    curve.materials.append(OPAQUE)
    spline = curve.splines.new('POLY')
    spline.points.add(len(points) - 1)
    for point, xy in zip(spline.points, points):
        point.co = (*co(xy), 1)
    spline.use_cyclic_u = close
    obj = bpy.data.objects.new(name, curve)
    group.objects.link(obj)
    obj.parent = parent
    obj.location.z = z / 100
    obj.color = color(fill)
    return obj


def shape(name, path, fill, z, width=0, edge=INK, group=ACTOR, parent=None, material=OPAQUE):
    points = parse(path)
    obj = polygon(name, points, fill, z, group, parent, material)
    if width:
        line(name + ' outline', points, edge, z + .08, width, group, parent, close=True)
    return obj


def stroke(name, path, fill, z, width=2, group=ACTOR, parent=None):
    return line(name, parse(path), fill, z, width, group, parent)


def oval(name, x, y, rx, ry, fill, z, group=ACTOR, parent=None):
    points = [(x + rx * math.cos(i*math.tau/48), y + ry * math.sin(i*math.tau/48))
              for i in range(48)]
    return polygon(name, points, fill, z, group, parent)


def rect(name, x, y, w, h, fill, z, group=ROOM, parent=None):
    return polygon(name, [(x,y), (x+w,y), (x+w,y+h), (x,y+h)], fill, z, group, parent)


# Set drawing. A warm pool of light establishes the glass silhouette against the table.
rect('Blue plaster', -20, -20, 1000, 600, '555769', 0)
shape('Window spill', 'M 0 203 L 677 391 L 774 505 L 0 541 Z', '696576', .1, group=ROOM)
shape('Soft wall light', 'M 584 0 L 960 0 L 960 440 L 707 365 Z', '716172', .2, group=ROOM)
rect('Window recess', 65, 36, 244, 310, '2d3347', 1.0)
rect('Morning sky', 76, 47, 222, 283, '879eae', 1.1)
shape('Distant roof', 'M 76 267 L 142 233 L 221 273 L 296 245 L 296 330 L 76 330 Z',
      '64758b', 1.2, group=ROOM)
shape('Tree silhouettes', 'M 76 283 C 100 255 126 282 140 290 C 167 270 187 278 200 309 C 225 282 253 280 298 276 L 298 330 L 76 330 Z',
      '536776', 1.3, group=ROOM)
for x, y, length in [(93,76,55),(111,180,90),(130,106,39),(156,63,51),(170,202,46),
                     (195,112,81),(222,52,50),(246,183,78),(269,96,92),(282,202,76)]:
    stroke('Rain on glass', f'M {x} {y} L {x-6} {y+length}', 'a7bbc4', 1.4, 1.25, ROOM)
rect('Window center muntin', 183, 47, 6, 283, '414456', 1.6)
rect('Window cross muntin', 76, 179, 222, 5, '414456', 1.7)
rect('Deep sill', 49, 329, 274, 13, '393241', 1.8)
shape('Curtain', 'M 63 0 L 101 0 C 91 69 103 161 98 228 C 96 277 89 302 94 333 C 76 343 47 343 26 333 C 33 248 27 159 36 84 L 41 0 Z',
      '857282', 2, group=ROOM)
stroke('Curtain fold', 'M 62 0 C 49 94 61 212 47 328', 'a08b95', 2.2, 3, ROOM)
stroke('Curtain seam', 'M 77 0 C 67 113 82 244 69 337', '6f6277', 2.3, 3, ROOM)
rect('Picture frame', 747, 80, 134, 96, '3d3343', 1.5)
rect('Picture mat', 754, 87, 120, 82, 'aa9091', 1.6)
shape('Print · distant landscape', 'M 765 145 L 806 112 L 817 128 L 836 106 L 864 148 L 864 159 L 765 159 Z', '6d657b', 1.7, group=ROOM)
shape('Headboard', 'M 284 463 L 301 318 C 334 285 627 278 678 316 L 705 477 Z', '4e3c49', 2, group=ROOM)
shape('Pillow', 'M 294 395 C 303 369 331 355 385 358 L 515 372 C 576 385 633 359 654 382 L 668 473 L 296 473 Z', '998997', 2.2, group=ROOM)
stroke('Pillow fold', 'M 302 407 C 338 384 378 399 418 401', '746c83', 2.3, 2, ROOM)

# Character. Drawn forms follow the uploaded character's broad curl, beard and cream tee.
torso = empty('Chest · breath', 0, 0, 0)
shape('T-shirt silhouette', 'M 390 277 C 376 282 349 285 334 307 C 326 319 320 342 314 367 C 331 380 350 389 371 384 L 374 444 L 591 450 L 601 379 C 623 385 640 374 654 360 C 648 324 630 298 605 291 L 556 275 Z',
      SHIRT, 16, 4, parent=torso)
shape('Cream fabric shadow', 'M 356 306 C 345 332 347 354 358 382 L 372 382 L 374 444 L 424 445 C 403 425 404 395 396 376 C 381 351 377 327 381 300 Z', 'e7cbbc', 16.2, parent=torso)
shape('Opposite sleeve shadow', 'M 606 301 C 626 313 642 337 648 359 C 636 368 619 377 602 375 L 600 351 C 605 341 612 319 606 301 Z','ecd3c2',16.3,parent=torso)
stroke('Left sleeve seam', 'M 326 351 C 338 362 358 368 374 365', '65505a', 16.6, 2.1, parent=torso)
stroke('Right sleeve seam', 'M 598 360 C 617 367 631 357 645 347', '65505a', 16.6, 2.1, parent=torso)
stroke('Shoulder fold', 'M 377 368 C 380 352 379 337 373 329', '976f68', 16.6, 2, parent=torso)
stroke('Chest fold', 'M 402 419 C 421 431 450 433 475 432', 'a77d74', 16.6, 2, parent=torso)
shape('Neck', 'M 444 243 C 445 264 438 275 421 282 C 435 312 516 325 549 287 C 527 278 520 259 524 240 Z', SKIN, 17, 3.8, parent=torso)
shape('Neck shadow', 'M 445 250 C 454 268 491 290 532 284 C 523 272 520 253 524 240 L 447 240 Z', SKIN_SHADE, 17.2, parent=torso)
stroke('Ribbed crewneck', 'M 413 285 C 435 322 519 330 558 287', '4b3235', 17.6, 3.1, parent=torso)

head = empty('Face · nose follows frames', 480, 190, 0)
# Draw at the reference framing, then put each layer under the head pivot.
drawing = empty('Head artwork offset', -480, -190, 0, head)
shape('Hair · back silhouette', 'M 393 182 C 375 179 366 168 365 156 C 353 151 348 142 351 132 C 339 124 338 112 343 105 C 349 112 358 112 364 106 C 354 95 358 82 367 73 C 371 66 378 61 386 59 C 377 70 380 80 388 83 C 402 64 414 57 429 52 C 464 28 526 30 548 56 C 571 50 597 65 596 86 C 609 91 617 104 613 116 C 612 126 604 131 598 132 C 609 145 598 163 585 165 C 587 178 576 190 562 191 L 553 223 L 405 220 Z', HAIR, 19, 5.3, parent=drawing)
shape('Ear L', 'M 396 170 C 373 154 362 173 368 192 C 372 207 382 217 399 214 L 410 198 Z', SKIN, 20, 3.6, parent=drawing)
shape('Ear R', 'M 561 175 C 574 157 595 172 591 191 C 588 206 577 217 563 212 L 552 199 Z', SKIN, 20, 3.6, parent=drawing)
stroke('Ear curl', 'M 379 177 C 390 176 394 187 388 196', '985841', 20.4, 3, parent=drawing)
stroke('Ear curl far', 'M 581 178 C 575 180 573 187 575 194', '985841', 20.4, 2.5, parent=drawing)
shape('Face color', 'M 400 126 C 413 102 441 88 486 90 C 536 89 568 110 570 150 L 574 188 C 575 212 564 234 543 257 C 519 277 477 285 449 272 C 424 258 403 240 395 213 C 390 196 390 149 400 126 Z', SKIN, 21, 4, parent=drawing)
shape('Warm face turn', 'M 559 124 C 572 143 572 163 574 189 C 575 213 562 237 540 257 C 525 272 503 276 484 273 C 517 253 524 239 534 214 C 545 187 547 155 541 138 Z', 'e89463', 21.2, parent=drawing)
shape('Hair · right curl', 'M 514 94 C 532 70 557 57 580 65 C 599 71 602 88 593 99 C 608 103 611 115 599 125 C 592 131 580 133 572 130 C 582 144 575 154 569 158 C 559 141 551 128 540 125 C 532 123 521 128 509 121 C 499 115 501 105 514 94 Z', '392a26', 22.6, 4.2, parent=drawing)
shape('Hair · right curl light', 'M 548 88 C 559 74 579 72 588 82 C 589 90 585 95 579 99 C 581 87 568 82 548 88 Z', '584038', 22.8, parent=drawing)
shape('Hair · sweeping forelock', 'M 390 153 C 379 148 371 139 371 128 C 357 126 349 120 344 109 C 364 119 378 111 388 100 C 368 98 363 89 366 78 C 368 86 379 90 387 84 C 402 72 410 54 432 50 C 427 57 428 66 431 69 C 454 45 484 34 514 35 C 543 34 560 48 560 65 C 557 79 545 88 531 92 C 506 94 485 101 465 119 C 447 135 434 142 416 139 C 403 137 395 143 390 153 Z', HAIR, 23, 4.9, parent=drawing)
shape('Hair · forelock highlight', 'M 390 115 C 415 103 427 85 453 68 C 479 50 513 42 535 51 C 541 54 544 59 544 65 C 529 55 505 56 484 64 C 452 76 433 103 409 118 C 400 121 394 120 390 115 Z', '523a33', 23.2, parent=drawing)
stroke('Forelock lower curl', 'M 394 137 C 417 136 442 123 459 110 C 479 94 498 88 516 85', '735044', 23.35, 2.3, parent=drawing)
stroke('Side curl', 'M 352 143 C 368 145 375 137 381 133', '635047', 23.3, 2.2, parent=drawing)
shape('Beard silhouette', 'M 395 184 C 402 188 405 198 410 207 C 419 218 429 221 441 221 C 452 214 471 215 482 219 C 493 215 514 216 526 221 C 540 223 549 212 554 201 C 557 194 561 188 568 183 C 578 188 578 200 574 207 C 580 213 581 225 574 231 C 577 242 569 249 561 252 C 562 261 554 269 545 268 C 542 278 532 280 525 277 C 519 285 509 289 501 284 C 495 290 484 290 477 286 C 467 293 458 286 452 284 C 440 290 432 282 427 278 C 416 280 407 274 406 266 C 397 267 390 258 391 250 C 381 245 382 236 386 231 C 377 224 382 210 388 206 C 382 198 389 188 395 184 Z',
      '2b201c', 24, 5.2, parent=drawing)
shape('Beard · warm curl plane', 'M 396 204 C 407 225 422 229 437 232 C 442 253 462 273 484 280 C 471 282 453 279 444 274 C 428 278 418 266 412 258 C 402 258 397 244 399 238 C 393 233 393 220 396 204 Z','48332c',24.2,parent=drawing)
shape('Beard · far warm edge', 'M 564 209 C 567 229 557 247 547 254 C 539 264 524 271 514 272 C 527 263 534 253 537 242 C 550 235 555 222 564 209 Z','423029',24.25,parent=drawing)
for path in ('M 405 224 C 406 237 413 244 420 248', 'M 413 237 C 420 251 424 255 433 258',
             'M 426 241 C 428 254 437 268 446 269', 'M 445 252 C 450 264 455 269 465 275',
             'M 466 253 C 468 265 474 272 481 276', 'M 495 256 C 499 267 497 273 493 277',
             'M 516 251 C 520 262 513 272 508 276', 'M 531 246 C 532 259 524 268 519 269',
             'M 544 239 C 545 246 540 255 535 260', 'M 556 225 C 554 236 549 241 544 246'):
    stroke('Beard curl', path, '65463a', 24.4, 1.6, parent=drawing)
mouth = empty('Mouth · restrained smile', 480, 228, 0, drawing)
mouth_ink = empty('Mouth artwork offset', -480, -228, 0, mouth)
shape('Lip opening', 'M 452 231 C 474 226 497 225 516 227 C 510 238 498 245 480 245 C 468 244 458 239 452 231 Z',
      '251416', 24.8, parent=mouth_ink)
shape('Upper lip smile', 'M 459 232 C 478 230 499 230 509 229 C 501 236 478 238 465 236 Z', 'fae0c8', 25.1, parent=mouth_ink)
shape('Moustache', 'M 439 225 C 450 214 472 208 484 218 C 495 210 515 214 529 224 C 518 232 501 230 485 225 C 472 233 453 233 439 225 Z', '221813', 25.3, parent=drawing)
stroke('Moustache texture near the smile', 'M 449 223 C 460 218 472 216 479 221', '554034', 25.4, 1.4, parent=drawing)
shape('Nose', 'M 480 171 C 484 180 490 185 494 192 C 506 194 509 203 504 208 C 495 215 476 215 468 208 C 463 204 466 198 475 196 Z',
      'f7b77e', 25.5, parent=drawing)
stroke('Nose edge', 'M 489 184 C 491 191 503 194 506 200 C 510 209 494 213 486 210', '985747', 25.7, 2.8, parent=drawing)
for x, y, name in [(439,173,'Left'), (526,171,'Right')]:
    eye = empty(name + ' eyelid · blink', x, y, 0, drawing)
    shape(name + ' eye white', 'M -26 9 C -29 -12 -15 -28 -2 -30 C 14 -33 25 -17 26 4 C 18 15 -13 17 -26 9 Z',
          'fffbf0', 25, 3.8, parent=eye)
    stroke(name + ' upper lid', 'M -26 3 C -26 -14 -15 -28 -2 -30 C 10 -31 20 -21 24 -10',
           INK, 25.2, 3.5, parent=eye)
    gaze = empty(name + ' pupil · gaze', 0, 0, .01, eye)
    oval(name + ' pupil', 6, .6, 6.8, 12.2, '211810', 25.5, parent=gaze)
    oval(name + ' pupil catchlight', 4, -4, 1.8, 2.3, 'fffbef', 25.75, parent=gaze)
    globals()[name.lower() + '_eye'] = eye
    globals()[name.lower() + '_gaze'] = gaze
shape('Left eyebrow', 'M 409 138 C 416 124 441 122 457 132 C 461 136 460 139 456 138 C 440 132 426 133 413 142 Z', INK, 25.9, parent=drawing)
shape('Right eyebrow', 'M 499 131 C 510 118 533 119 546 128 C 550 132 550 136 545 134 C 531 127 516 127 502 135 Z', INK, 25.9, parent=drawing)

# Foreground. The lenses rest on a near-facing, sloped tabletop at the start.
shape('Table edge silhouette', 'M -10 453 C 94 431 191 422 292 419 L 667 419 C 777 423 876 433 970 455 L 970 560 L -10 560 Z',
      '4a2d36', 40, group=ROOM)
shape('Table top', 'M -10 452 C 95 428 226 410 318 408 L 672 408 C 770 414 894 432 970 451 L 970 477 L -10 477 Z',
      '955f50', 40.2, group=ROOM)
shape('Light reflected on wood', 'M -10 451 C 159 420 283 413 418 415 L 703 442 C 681 455 592 464 516 468 L 121 463 Z',
      'ad745c', 40.3, group=ROOM)
for path in ('M 1 474 C 218 459 456 470 680 474 C 824 472 922 466 958 470',
             'M 35 491 C 245 483 382 500 584 491 C 749 489 813 478 949 491',
             'M 62 508 C 158 502 224 503 264 508', 'M 732 511 C 814 500 892 509 945 504'):
    stroke('Grain', path, '754650', 40.5, 1.5, ROOM)
shadow = oval('Contact shadow under glasses', 0, 0, 86, 8, '764a45', 40.7, ROOM)
shadow.location.x, shadow.location.y = co((480, 430))[:2]

# The drawing for each hand has its origin at the grip. Mirroring preserves thumb placement.
HAND = 'M -9 -2 C -17 0 -20 -5 -15 -10 C -14 -14 -4 -19 1 -20 C 6 -25 14 -23 18 -20 C 24 -23 30 -19 32 -14 C 37 -13 40 -9 40 -4 C 44 3 40 12 35 19 C 26 29 15 32 4 29 C -2 27 -5 23 -5 20 C -13 23 -18 20 -18 15 C -20 12 -15 8 -10 7 C -3 5 -3 0 -9 -2 Z'
contacts = []
for side, name in [(-1, 'Left'), (1, 'Right')]:
    target = empty(name + ' hand · grip path')
    hand = empty(name + ' hand · wrist rotation', parent=target)
    hand.scale.x = side
    shape(name + ' palmar silhouette', HAND, SKIN, 0, 3.2, parent=hand)
    shape(name + ' palmar plane', 'M -4 14 C 4 11 12 10 16 5 C 21 0 25 -3 32 -5 C 40 9 33 18 26 24 C 16 30 5 30 -1 24 C -4 21 -5 18 -4 14 Z',
          SKIN_SHADE, .2, parent=hand)
    stroke(name + ' index curl', 'M -8 -11 C -3 -12 4 -14 8 -10 C 11 -6 7 -1 2 0', '93513c', .4, 2.1, parent=hand)
    stroke(name + ' middle curl', 'M 9 -17 C 17 -17 22 -12 23 -6', '93513c', .4, 1.9, parent=hand)
    stroke(name + ' ring finger curl', 'M 19 -19 C 25 -17 29 -13 30 -8', '93513c', .4, 1.6, parent=hand)
    stroke(name + ' little finger crease', 'M 30 -13 C 34 -10 35 -7 36 -4', '93513c', .4, 1.5, parent=hand)
    stroke(name + ' palm line', 'M 2 15 C 10 16 17 13 20 9', '9c5843', .4, 1.8, parent=hand)
    # The visible thumb pad sits above the glasses bridge layer while its palm sits behind.
    pin = empty(name + ' thumb contact', parent=hand)
    shape(name + ' thumb pad', 'M -3 1 C -7 -3 -1 -7 7 -8 C 13 -9 16 -4 13 0 C 9 5 0 6 -3 1 Z',
          'ffca8b', 1.8, 2.15, parent=pin)
    contacts.append((side, name, target, hand, pin))
    if side > 0:
        watch = empty('Left wrist · black smartwatch')
        shape('Watch · wrap strap', 'M -10 -8 C -4 -13 4 -13 8 -8 L 8 15 C 4 18 -4 18 -10 14 Z',
              '2a201d', 0, 1.7, parent=watch)
        shape('Watch · rounded case', 'M -11 -10 C -11 -14 -8 -16 -4 -16 L 6 -16 C 10 -15 12 -13 12 -9 L 12 1 C 12 6 9 9 5 9 L -5 9 C -9 9 -11 6 -11 2 Z',
              '453a37', .2, 1.7, parent=watch)
        shape('Watch · glass', 'M -8 -10 C -8 -12 -6 -13 -3 -13 L 5 -13 C 7 -13 9 -11 9 -9 L 9 1 C 9 4 7 6 4 6 L -4 6 C -7 6 -8 4 -8 1 Z',
              '302a2c', .4, parent=watch)
        stroke('Watch · reflected light', 'M -5 -8 C -2 -11 3 -11 5 -10', '71615a', .5, 1.0, parent=watch)

glasses = empty('Yellow glasses · shared grip space')
for side, name in [(-1, 'Left'), (1, 'Right')]:
    x = side * 43
    lens = empty(name + ' lens artwork', x, 0, 0, glasses)
    rim = 'M -37 -20 C -28 -25 25 -25 36 -20 L 33 13 C 32 22 28 25 20 25 L -22 25 C -31 25 -35 19 -36 12 Z'
    shape(name + ' translucent yellow pane', rim, 'ffc400', -.12, parent=lens, material=YELLOW_GLASS)
    shape(name + ' lens lower amber', 'M -34 6 C -17 14 9 17 32 7 L 31 14 C 30 20 25 22 20 22 L -22 22 C -29 22 -32 18 -34 6 Z',
          'ffaf00', -.04, parent=lens, material=AMBER_EDGE)
    line(name + ' thick black acetate rim', parse(rim), INK, .16, 6.1, parent=lens, close=True)
    stroke(name + ' glass reflection', 'M -27 -14 L -24 -16 L -13 -17', 'ffeaab', .24, 1.35, parent=lens)
stroke('Curved bridge', 'M -9 -7 C -5 -13 5 -13 9 -7', INK, .55, 5, parent=glasses)
pieces = []
for side, name in [(-1,'Left'),(1,'Right')]:
    hinge = empty(name + ' hinge · unfolds', side * 79, -13, -.1, glasses)
    shape(name + ' folded temple', 'M 0 -3 L 63 -4 C 72 -4 79 2 78 10 L 72 15 L 66 13 L 68 6 L 0 3 Z',
          '40262a', 0, 1.4, parent=hinge)
    oval(name + ' hinge pin', side*79, -13, 3.6, 3.6, 'edb94a', .75, parent=glasses)
    pieces.append((side, hinge))


def smooth(u):
    u = min(1, max(0, u))
    return u*u*(3-2*u)


def sample(keys, t):
    for (a, p), (b, q) in zip(keys, keys[1:]):
        if t <= b:
            u = smooth((t-a)/(b-a))
            return tuple(x + (y-x)*u for x,y in zip(p,q))
    return keys[-1][1]


prop_keys = [(0,(480,421,.38)), (1.92,(480,421,.38)), (2.47,(480,390,.57)),
             (3.12,(480,357,.9)), (4.57,(480,352,1)), (5.15,(480,295,1)),
             (6.42,(480,184,1)), (6.72,(480,178,1)), (7.21,(480,180,1))]
offset_keys = [(0,(74,6,.35)), (.58,(74,6,.35)), (1.22,(43,8,.12)),
               (1.92,(0,0,0)), (7.10,(0,0,0)), (7.58,(22,24,-.22)),
               (8.36,(73,244,.30)), (9,(76,246,.35))]
hinge_keys = [(0,(0,)), (3.12,(0,)), (3.65,(.35,)), (4.32,(.88,)), (4.65,(1,))]
head_keys = [(0,(0,1,-.045)), (.65,(0,6,-.066)), (1.50,(0,12,-.077)),
             (3.10,(0,7,-.038)), (4.55,(0,4,-.024)), (5.52,(0,1,0)),
             (6.72,(0,0,0)), (7.6,(0,2,0)), (8.37,(0,0,0)), (9,(0,0,0))]
elbow_keys = [(0,(164,401)), (.58,(164,401)), (1.92,(176,406)),
              (3.12,(173,400)), (4.65,(177,395)), (5.15,(188,376)),
              (6.42,(173,269)), (7.10,(169,271)), (7.58,(180,324)),
              (8.36,(162,398)), (9,(162,400))]


def arm_outline(start, wrist, bend, width_scale=1, shift=0):
    """Follow the hand path with an authored elbow arc and a rounded bend."""
    a, b, elbow = Vector(start), Vector(wrist), Vector(bend)
    entry = elbow.lerp(a, .25)
    exit = elbow.lerp(b, .24)
    center = [a.lerp(entry, i/8) for i in range(8)]
    center += [entry*(1-u)**2 + elbow*2*(1-u)*u + exit*u*u for u in (i/8 for i in range(8))]
    center += [exit.lerp(b, i/8) for i in range(9)]
    outside, inside = [], []
    for i, point in enumerate(center):
        tangent = (center[min(i+1,24)]-center[max(0,i-1)]).normalized()
        across = Vector((-tangent.y,tangent.x))
        u = i/24
        half = (16.6 - 5.8*u + 2.4*math.sin(math.pi*u)) * width_scale
        point = point + across*shift
        outside.append(tuple(point + across*half))
        inside.append(tuple(point - across*half))
    return outside + inside[::-1]


def key_pose(obj, frame, xy=None, depth=None, angle=None, scale=None):
    if xy is not None or depth is not None:
        obj.location = (*co(xy or (obj.location.x*100,-obj.location.y*100))[:2],
                        obj.location.z if depth is None else depth/100)
        obj.keyframe_insert('location', frame=frame)
    if angle is not None:
        obj.rotation_euler.z = -angle
        obj.keyframe_insert('rotation_euler', frame=frame)
    if scale is not None:
        obj.scale = scale
        obj.keyframe_insert('scale', frame=frame)


def blink(t):
    pulse = max((max(0,1-abs(t-at)/.12) for at in (.50,3.49,6.50,8.04)), default=0)
    return 1-.93*smooth(pulse)


joint_frames = {side: [] for side, *_ in contacts}
watch_angle = 0
for n in range(END):
    t = n/FPS
    frame = n+1
    px,py,sy = sample(prop_keys,t)
    hx,hy,tilt = sample(head_keys,t)
    key_pose(head, frame, (480+hx,190+hy), angle=tilt)
    key_pose(torso, frame, (0, .9*math.sin(t*2.25)))
    smile = sample([(0,(.25,)),(1.24,(.10,)),(5.8,(.12,)),(7.74,(.42,)),(8.44,(.79,)),(9,(.74,))],t)[0]
    key_pose(mouth,frame,scale=(.75+.25*smile,smile,1))
    gaze_y = sample([(0,(0,)),(.73,(5,)),(4.75,(5,)),(5.77,(1,)),(6.4,(0,))], t)[0]
    for eye,gaze in [(left_eye,left_gaze),(right_eye,right_gaze)]:
        key_pose(eye,frame,scale=(1,blink(t),1))
        key_pose(gaze,frame,(0,gaze_y))
    key_pose(glasses,frame,(px,py),45,scale=(1,sy,1))
    lift = smooth((421-py)/52)
    key_pose(shadow,frame,scale=(1+.22*lift,max(.001,1-lift),1))
    seated = smooth((t-5.55)/.86)
    for side,hinge in pieces:
        open_amount = sample(hinge_keys,t-.10*side)[0]
        key_pose(hinge,frame,angle=(.12 + 2.63*(1-open_amount)) * side,
                 scale=(side*(1-.28*open_amount-.46*seated),1-.30*seated,1))
    for side,name,target,hand,pin in contacts:
        free = 1-smooth((t-.86)/1.06) if t<=1.92 else smooth((t-7.10)/.62)
        ox,oy,free_angle = sample(offset_keys,t+side*.11*free)
        # Lead with the wrists, then align the thumb pads to the hinge pins at contact.
        open_amount = sample(hinge_keys,t-.10*side)[0]
        angle = side*(free_angle + .08*math.sin(open_amount*math.pi))
        grab_x = px+side*(79+ox)
        grab_y = py-13*sy+oy
        if t > 8.22:
            grab_y = min(528,grab_y)
        key_pose(target,frame,(grab_x,grab_y),44.35)
        key_pose(hand,frame,angle=angle,scale=(side, .90+.10*sy, 1))
        # Release the extra pinch drawing as the fingers peel away.
        pinch = max(.001, smooth((t-1.54)/.30)*(1-smooth((t-7.10)/.30)))
        key_pose(pin,frame,scale=(pinch,pinch,1))
        wrist = (grab_x + side*29*math.cos(angle)-15*math.sin(angle),
                 grab_y + side*29*math.sin(angle)+15*math.cos(angle))
        shoulder = ((343 if side < 0 else 623), 360+.9*math.sin(t*2.25))
        elbow_x, elbow_y = sample(elbow_keys, t)
        bend = (480+side*elbow_x, elbow_y+(2.8 if side > 0 else 0))
        if side > 0:
            # The band stays on the forearm when the hand rotates at the wrist.
            forearm = (Vector(bend)-Vector(wrist)).normalized()
            watch_xy = Vector(wrist)+forearm*18
            next_angle = math.atan2(-forearm.x,forearm.y)
            watch_angle += math.remainder(next_angle-watch_angle, math.tau)
            key_pose(watch, frame, watch_xy, 46.5, angle=watch_angle)
        if n % 3 == 0 or n == END-1:
            joint_frames[side].append((frame, shoulder, wrist, bend))

for side,name,*_ in contacts:
    poses = joint_frames[side]
    for label,fill,z,width_scale,shift in [
        ('Arm ink',INK,42,1.0,0),
        ('Arm skin',SKIN,42.2,.84,0),
        ('Arm shadow','e89b6b',42.3,.24,6 if side < 0 else -6),
    ]:
        pts = arm_outline(*poses[0][1:],width_scale,shift)
        arm = polygon(name+' · '+label,pts,fill,z)
        arm.shape_key_add(name='Rest')
        keys = arm.data.shape_keys
        keys.use_relative = False
        keys.key_blocks[0].interpolation = 'KEY_LINEAR'
        keys.eval_time = keys.key_blocks[0].frame
        keys.keyframe_insert('eval_time',frame=poses[0][0])
        for frame,start,wrist,bend in poses[1:]:
            pose = arm.shape_key_add(name=f'Frame {frame:03d}',from_mix=False)
            pose.interpolation = 'KEY_LINEAR'
            for vert,xy in zip(pose.data,arm_outline(start,wrist,bend,width_scale,shift)):
                vert.co = co(xy)
            keys.eval_time = pose.frame
            keys.keyframe_insert('eval_time',frame=frame)

# Short cuff overlays hide the shoulder-side edge of the deformation layers.
shape('Near cuff overlap L', 'M 319 348 C 330 356 349 362 368 360 L 367 373 C 351 377 334 372 316 362 Z',
      'f4d9c2', 43, 2.8)
shape('Near cuff overlap R', 'M 597 358 C 613 360 631 354 645 344 L 650 357 C 633 370 615 374 598 372 Z',
      'f4d9c2',43,2.8)

# Force linear sampling between the baked 24 fps poses.
for action in bpy.data.actions:
    for layer in action.layers:
        for strip in layer.strips:
            for bag in strip.channelbags:
                for channel in bag.fcurves:
                    for key in channel.keyframe_points:
                        key.interpolation = 'LINEAR'

for sec,label in [(0,'Glance'),(1.92,'Both hands touch hinges'),(2.05,'Lift'),
                  (3.12,'Begin unfolding'),(4.65,'Temples open'),
                  (6.42,'Frames reach eyes'),(7.10,'Release'),(8.04,'Settled blink')]:
    scene.timeline_markers.new(label,frame=round(sec*FPS)+1)

camera_data = bpy.data.cameras.new('Locked medium · orthographic')
camera = bpy.data.objects.new('Locked medium · orthographic',camera_data)
ROOM.objects.link(camera)
camera.location = (W/200, -H/200, 12)
camera_data.type = 'ORTHO'
camera_data.ortho_scale = W/100
scene.camera = camera

for screen in bpy.data.screens:
    for area in screen.areas:
        if area.type == 'VIEW_3D':
            area.spaces.active.region_3d.view_perspective = 'CAMERA'
            area.spaces.active.shading.light = 'FLAT'
            area.spaces.active.shading.color_type = 'OBJECT'

scene.frame_set(1)
scene.render.filepath = '//render/frame_'
bpy.ops.wm.save_as_mainfile(filepath=str(ROOT/'Big_Brother_Glasses_Test.blend'))
if '--' in sys.argv:
    mode = sys.argv[sys.argv.index('--')+1]
    if mode == 'stills':
        scene.render.resolution_percentage = 70
        scene.display.render_aa = '5'
        for frame in (1,40,49,94,130,162,205):
            scene.frame_set(frame)
            scene.render.filepath = str(ROOT/'qa'/f'frame_{frame:03d}.png')
            bpy.ops.render.render(write_still=True)
    elif mode == 'render':
        bpy.ops.render.render(animation=True)
