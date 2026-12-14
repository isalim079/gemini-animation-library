#!/usr/bin/env python3
"""
Pack a stack of RGBA PNG layers into a standard Krita (.kra) layered document.
Krita's .kra format is a ZIP archive containing:
  - mimetype (stored uncompressed: application/x-krita)
  - maindoc.xml (layer tree metadata)
  - mergedimage.png (flattened composite)
  - preview.png (thumbnail <= 256px)
  - <docname>/layers/layerN (Krita tiled RGBA byte stream, LZF/raw)
For maximum compatibility with Krita 5.x, we write raw uncompressed 64x64 RGBA tiles
in Krita's exact tile format (VERSION 2, TILEWIDTH 64, TILEHEIGHT 64, PIXELSIZE 4, DATA DEFLATED/UNCOMPRESSED).
"""
import argparse
import os
import struct
import uuid
import zipfile
from io import BytesIO
from PIL import Image


def encode_krita_tiles(img: Image.Image) -> bytes:
    """Encode an RGBA PIL Image into Krita's native layer tile stream (uncompressed)."""
    rgba = img.convert("RGBA")
    w, h = rgba.size
    # Krita stores BGRA (B, G, R, A) 8-bit unsigned integers per pixel in RGBA colorspace!
    r, g, b, a = rgba.split()
    bgra = Image.merge("RGBA", (b, g, r, a))

    tile_w, tile_h = 64, 64
    tiles_x = (w + tile_w - 1) // tile_w
    tiles_y = (h + tile_h - 1) // tile_h
    total_tiles = tiles_x * tiles_y

    out = bytearray()
    header = (
        f"VERSION 2\n"
        f"TILEWIDTH {tile_w}\n"
        f"TILEHEIGHT {tile_h}\n"
        f"PIXELSIZE 4\n"
        f"DATA {total_tiles}\n"
    ).encode("ascii")
    out.extend(header)

    for ty in range(tiles_y):
        for tx in range(tiles_x):
            x0 = tx * tile_w
            y0 = ty * tile_h
            tile_img = Image.new("RGBA", (tile_w, tile_h), (0, 0, 0, 0))
            crop = bgra.crop((x0, y0, min(x0 + tile_w, w), min(y0 + tile_h, h)))
            tile_img.paste(crop, (0, 0))
            raw = tile_img.tobytes()
            # Tile header: "<left>,<top>,UNCOMPRESSED,<length>\n"
            t_head = f"{x0},{y0},UNCOMPRESSED,{len(raw)}\n".encode("ascii")
            out.extend(t_head)
            out.extend(raw)

    return bytes(out)


def build_kra(output_kra: str, doc_name: str, merged_png: str, layer_specs: list[tuple[str, str]]):
    merged = Image.open(merged_png).convert("RGBA")
    w, h = merged.size

    preview = merged.copy()
    preview.thumbnail((256, 256), Image.Resampling.LANCZOS)

    # Krita maindoc.xml lists layers from TOP to BOTTOM
    layer_xml_lines = []
    layer_blobs = []
    # layer_specs is given bottom-to-top; reverse for XML top-to-bottom
    for idx, (layer_name, png_path) in enumerate(reversed(layer_specs), start=2):
        fname = f"layer{idx}"
        uid = "{" + str(uuid.uuid4()) + "}"
        img = Image.open(png_path).convert("RGBA")
        if img.size != (w, h):
            canvas = Image.new("RGBA", (w, h), (0, 0, 0, 0))
            canvas.paste(img, (0, 0))
            img = canvas
        layer_blobs.append((f"{doc_name}/layers/{fname}", encode_krita_tiles(img)))
        layer_blobs.append((f"{doc_name}/layers/{fname}.defaultpixel", b"\x00\x00\x00\x00"))
        safe_name = (
            layer_name.replace("&", "&amp;")
            .replace('"', "&quot;")
            .replace("<", "&lt;")
            .replace(">", "&gt;")
        )
        layer_xml_lines.append(
            f'   <layer channelflags="" channellockflags="" colorlabel="0" colorspacename="RGBA" '
            f'compositeop="normal" filename="{fname}" intimeline="0" locked="0" name="{safe_name}" '
            f'nodetype="paintlayer" onionskin="0" opacity="255" selected="0" uuid="{uid}" visible="1" x="0" y="0"/>'
        )

    maindoc = f"""<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE DOC PUBLIC '-//KDE//DTD krita 2.0//EN' 'http://www.calligra.org/DTD/krita-2.0.dtd'>
<DOC xmlns="http://www.calligra.org/DTD/krita" editor="Krita" kritaVersion="5.2.0" syntaxVersion="2.0">
 <IMAGE colorspacename="RGBA" description="" height="{h}" mime="application/x-kra" name="{doc_name}" profile="sRGB-elle-V2-srgbtrc.icc" width="{w}" x-res="300" y-res="300">
  <layers>
{chr(10).join(layer_xml_lines)}
  </layers>
 </IMAGE>
</DOC>
"""

    os.makedirs(os.path.dirname(os.path.abspath(output_kra)), exist_ok=True)
    with zipfile.ZipFile(output_kra, "w", compression=zipfile.ZIP_DEFLATED) as zf:
        # mimetype MUST be first and uncompressed per Krita spec
        zf.writestr("mimetype", "application/x-krita", compress_type=zipfile.ZIP_STORED)
        zf.writestr("maindoc.xml", maindoc.encode("utf-8"))

        buf_m = BytesIO()
        merged.save(buf_m, format="PNG")
        zf.writestr("mergedimage.png", buf_m.getvalue())

        buf_p = BytesIO()
        preview.save(buf_p, format="PNG")
        zf.writestr("preview.png", buf_p.getvalue())

        for arcname, blob in layer_blobs:
            zf.writestr(arcname, blob)

    print(f"Packed Krita document: {output_kra} ({w}x{h}, {len(layer_specs)} layers)")


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--out", required=True)
    ap.add_argument("--name", required=True)
    ap.add_argument("--merged", required=True)
    ap.add_argument("--layer", action="append", required=True, help="LayerName=path/to/layer.png (bottom to top)")
    args = ap.parse_args()

    layers = []
    for item in args.layer:
        name, path = item.split("=", 1)
        layers.append((name, path))
    build_kra(args.out, args.name, args.merged, layers)


if __name__ == "__main__":
    main()
