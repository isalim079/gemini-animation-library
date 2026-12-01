#!/usr/bin/env python3
"""
Openverse API v1 Integration for 2D Animation & Video Production.
Allows searching and downloading CC-licensed audio (SFX, Foley, Music) and reference images.

Base API: https://api.openverse.org/v1/
"""

import argparse
import json
import os
import re
import subprocess
import sys
import urllib.parse
import urllib.request
from typing import Any, Dict, List, Optional

BASE_URL = "https://api.openverse.org/v1"
USER_AGENT = "2DAnimationPipeline/1.0 (Openverse Integration)"


def _request_api(endpoint: str, params: Dict[str, Any]) -> Dict[str, Any]:
    query_str = urllib.parse.urlencode({k: v for k, v in params.items() if v is not None})
    url = f"{BASE_URL}/{endpoint}/?{query_str}"
    
    headers = {
        "User-Agent": USER_AGENT,
        "Accept": "application/json"
    }
    
    req = urllib.request.Request(url, headers=headers)
    try:
        with urllib.request.urlopen(req, timeout=15) as resp:
            data = resp.read()
            return json.loads(data.decode("utf-8"))
    except urllib.error.HTTPError as e:
        error_msg = e.read().decode("utf-8", errors="replace")
        raise RuntimeError(f"Openverse API error HTTP {e.code}: {error_msg}")
    except Exception as e:
        raise RuntimeError(f"Network error querying Openverse API: {e}")


def search_audio(
    query: str,
    category: Optional[str] = None,       # "sound_effects", "music", "podcast"
    license: Optional[str] = "cc0,pdm,by", # comma-separated licenses: cc0, pdm, by, by-sa, etc.
    duration: Optional[str] = None,       # "short" (<30s), "medium" (30s-3m), "long" (>3m)
    page_size: int = 10,
    page: int = 1
) -> Dict[str, Any]:
    """Search for CC-licensed audio tracks, SFX, and ambient recordings."""
    params = {
        "q": query,
        "page_size": page_size,
        "page": page
    }
    if category:
        params["category"] = category
    if license and license != "all":
        params["license"] = license
    if duration:
        params["duration"] = duration
        
    return _request_api("audio", params)


def search_images(
    query: str,
    license: Optional[str] = "cc0,pdm,by",
    aspect_ratio: Optional[str] = None,   # "tall", "wide", "square"
    page_size: int = 10,
    page: int = 1
) -> Dict[str, Any]:
    """Search for CC-licensed reference images and illustrations."""
    params = {
        "q": query,
        "page_size": page_size,
        "page": page
    }
    if license and license != "all":
        params["license"] = license
    if aspect_ratio:
        params["aspect_ratio"] = aspect_ratio
        
    return _request_api("images", params)


def _safe_filename(name: str) -> str:
    cleaned = re.sub(r'[^\w\-_\.]', '_', name)
    return cleaned[:80]


def download_file(url: str, out_path: str) -> str:
    """Download a file with User-Agent header."""
    os.makedirs(os.path.dirname(os.path.abspath(out_path)), exist_ok=True)
    req = urllib.request.Request(url, headers={"User-Agent": USER_AGENT})
    with urllib.request.urlopen(req, timeout=30) as resp, open(out_path, "wb") as f:
        while True:
            chunk = resp.read(65536)
            if not chunk:
                break
            f.write(chunk)
    return out_path


def convert_audio_to_wav(in_path: str, out_wav: Optional[str] = None, sample_rate: int = 48000) -> str:
    """Convert any audio file to standard 48 kHz WAV for the animation pipeline."""
    if not out_wav:
        base, _ = os.path.splitext(in_path)
        out_wav = f"{base}_48k.wav"
        
    cmd = [
        "ffmpeg", "-y", "-i", in_path,
        "-ar", str(sample_rate),
        "-c:a", "pcm_s16le",
        out_wav
    ]
    res = subprocess.run(cmd, stdout=subprocess.DEVNULL, stderr=subprocess.PIPE, text=True)
    if res.returncode != 0:
        raise RuntimeError(f"FFmpeg conversion failed: {res.stderr}")
    return out_wav


def main():
    parser = argparse.ArgumentParser(description="Openverse API v1 media tool for video and animation.")
    subparsers = parser.add_subparsers(dest="command", required=True)
    
    # Audio search subcommand
    audio_parser = subparsers.add_parser("audio", help="Search and download CC-licensed audio and SFX.")
    audio_parser.add_argument("query", help="Search query (e.g., 'whoosh', 'boing', 'hum', 'cinematic brass')")
    audio_parser.add_argument("--category", choices=["sound_effects", "music", "podcast"], help="Filter by audio category")
    audio_parser.add_argument("--license", default="cc0,pdm,by", help="Comma-separated license filter (default: cc0,pdm,by)")
    audio_parser.add_argument("--duration", choices=["short", "medium", "long"], help="short (<30s), medium (30s-3m), long (>3m)")
    audio_parser.add_argument("--limit", type=int, default=10, help="Results limit (max 50)")
    audio_parser.add_argument("--download", type=int, nargs="*", help="Indices of results to download (e.g. --download 1 2)")
    audio_parser.add_argument("--dest", default="./reference/audio", help="Target directory for downloads")
    audio_parser.add_argument("--convert-wav", action="store_true", help="Automatically convert downloaded audio to 48kHz WAV")
    audio_parser.add_argument("--json", action="store_true", help="Output raw JSON response")
    
    # Image search subcommand
    image_parser = subparsers.add_parser("image", help="Search and download CC-licensed reference images.")
    image_parser.add_argument("query", help="Search query (e.g., 'motherboard', 'transistor', 'capacitor')")
    image_parser.add_argument("--license", default="cc0,pdm,by", help="Comma-separated license filter")
    image_parser.add_argument("--aspect-ratio", choices=["tall", "wide", "square"], help="Filter by aspect ratio")
    image_parser.add_argument("--limit", type=int, default=10, help="Results limit (max 50)")
    image_parser.add_argument("--download", type=int, nargs="*", help="Indices of results to download")
    image_parser.add_argument("--dest", default="./reference/images", help="Target directory for downloads")
    image_parser.add_argument("--json", action="store_true", help="Output raw JSON response")
    
    args = parser.parse_args()
    
    if args.command == "audio":
        data = search_audio(
            query=args.query,
            category=args.category,
            license=args.license,
            duration=args.duration,
            page_size=args.limit
        )
        
        if args.json:
            print(json.dumps(data, indent=2))
            return
            
        results = data.get("results", [])
        total = data.get("result_count", 0)
        print(f"Found {total} audio results for '{args.query}' (showing top {len(results)}):\n")
        
        for i, item in enumerate(results, 1):
            title = item.get("title", "Untitled")
            creator = item.get("creator", "Unknown")
            lic = item.get("license", "unknown").upper()
            provider = item.get("provider", "unknown")
            audio_url = item.get("url", "")
            duration = item.get("duration", 0)
            dur_str = f"{duration/1000:.1f}s" if duration else "N/A"
            
            print(f"[{i}] {title}")
            print(f"    Creator: {creator} | License: {lic} | Source: {provider} | Duration: {dur_str}")
            print(f"    URL: {audio_url}\n")
            
        if args.download:
            os.makedirs(args.dest, exist_ok=True)
            for idx in args.download:
                if 1 <= idx <= len(results):
                    target = results[idx - 1]
                    url = target.get("url")
                    title = _safe_filename(target.get("title", f"audio_{idx}"))
                    ext = target.get("filetype", "mp3")
                    if not ext:
                        ext = "mp3"
                    file_name = f"{idx:02d}_{title}.{ext}"
                    out_path = os.path.join(args.dest, file_name)
                    
                    print(f"Downloading [{idx}] to {out_path}...")
                    try:
                        download_file(url, out_path)
                        print(f"✓ Saved: {out_path}")
                        if args.convert_wav:
                            wav_path = convert_audio_to_wav(out_path)
                            print(f"✓ Converted to 48kHz WAV: {wav_path}")
                    except Exception as err:
                        print(f"✗ Failed to download {url}: {err}")
                else:
                    print(f"Invalid index: {idx}")

    elif args.command == "image":
        data = search_images(
            query=args.query,
            license=args.license,
            aspect_ratio=args.aspect_ratio,
            page_size=args.limit
        )
        
        if args.json:
            print(json.dumps(data, indent=2))
            return
            
        results = data.get("results", [])
        total = data.get("result_count", 0)
        print(f"Found {total} image results for '{args.query}' (showing top {len(results)}):\n")
        
        for i, item in enumerate(results, 1):
            title = item.get("title", "Untitled")
            creator = item.get("creator", "Unknown")
            lic = item.get("license", "unknown").upper()
            provider = item.get("provider", "unknown")
            img_url = item.get("url", "")
            
            print(f"[{i}] {title}")
            print(f"    Creator: {creator} | License: {lic} | Source: {provider}")
            print(f"    URL: {img_url}\n")
            
        if args.download:
            os.makedirs(args.dest, exist_ok=True)
            for idx in args.download:
                if 1 <= idx <= len(results):
                    target = results[idx - 1]
                    url = target.get("url")
                    title = _safe_filename(target.get("title", f"img_{idx}"))
                    file_name = f"{idx:02d}_{title}.jpg"
                    out_path = os.path.join(args.dest, file_name)
                    
                    print(f"Downloading [{idx}] to {out_path}...")
                    try:
                        download_file(url, out_path)
                        print(f"✓ Saved: {out_path}")
                    except Exception as err:
                        print(f"✗ Failed to download {url}: {err}")
                else:
                    print(f"Invalid index: {idx}")


if __name__ == "__main__":
    main()

