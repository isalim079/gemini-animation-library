# Finalize Big Brother — The Empty Chair (989_20-dec-26_the_empty_chair)
# Muxes captioned & clean 60 fps masters, cuts Short A & Short B, and delivers to output_video/big_brother/
$ErrorActionPreference = "Stop"
$Story = Split-Path -Parent $PSScriptRoot
$Ws = Split-Path -Parent (Split-Path -Parent (Split-Path -Parent $Story))
$OutDir = Join-Path $Ws "output_video\big_brother\989_20-dec-26_the_empty_chair"
New-Item -ItemType Directory -Force -Path $OutDir | Out-Null

$Pic = Join-Path $Story "out\picture.mp4"
$PicClean = Join-Path $Story "out\picture_clean.mp4"
$Aud = Join-Path $Story "audio\master.wav"
$FinalLocal = Join-Path $Story "out\final_short.mp4"
$FinalClean = Join-Path $Story "out\final_clean.mp4"

# 1. Mux captioned & clean masters (SDR Rec.709, AAC 48 kHz 192k stereo, faststart)
ffmpeg -y -loglevel error -i $Pic -i $Aud -c:v copy -c:a aac -b:a 192k -ar 48000 -ac 2 -shortest -movflags +faststart $FinalLocal
ffmpeg -y -loglevel error -i $PicClean -i $Aud -c:v copy -c:a aac -b:a 192k -ar 48000 -ac 2 -shortest -movflags +faststart $FinalClean

# 2. Cut Shorts A & B directly from timeline.json shot timestamps
$tl = Get-Content (Join-Path $Story "timeline.json") -Raw | ConvertFrom-Json
$shots = @{}
foreach ($s in $tl.shots) { $shots[$s.id] = $s }

function Cut-Short($ids, $outPath) {
  $parts = @()
  $idx = 0
  foreach ($sid in $ids) {
    $s = $shots[$sid]
    $tmp = Join-Path $Story "out\part_$idx.mp4"
    ffmpeg -y -loglevel error -ss $s.t0 -to $s.t1 -i $FinalLocal -c:v libx264 -preset fast -crf 17 -pix_fmt yuv420p -c:a aac -b:a 192k -ar 48000 -ac 2 $tmp
    $parts += "file '$($tmp.Replace('\','/'))'"
    $idx++
  }
  $listPath = Join-Path $Story "out\concat.txt"
  Set-Content -Path $listPath -Value ($parts -join "`n") -Encoding ASCII
  ffmpeg -y -loglevel error -f concat -safe 0 -i $listPath -c copy -movflags +faststart $outPath
  Remove-Item (Join-Path $Story "out\part_*.mp4"), $listPath -Force -ErrorAction SilentlyContinue
}

# Short A ("The Empty Chair"): Shots 1 -> 2 -> 7 -> 9
Cut-Short @("S01", "S02", "S07", "S09") (Join-Path $OutDir "Short_A_The_Empty_Chair.mp4")
# Short B ("My Chair Was Empty Too"): Shots 4 -> 6 -> 8 -> 9
Cut-Short @("S04", "S06", "S08", "S09") (Join-Path $OutDir "Short_B_My_Chair_Was_Empty_Too.mp4")

# 3. Copy all deliverables
Copy-Item $FinalLocal (Join-Path $OutDir "The_Empty_Chair.mp4") -Force
Copy-Item $FinalClean (Join-Path $OutDir "The_Empty_Chair_Clean.mp4") -Force
Copy-Item (Join-Path $Story "out\The_Empty_Chair.srt") (Join-Path $OutDir "The_Empty_Chair.srt") -Force
Copy-Item (Join-Path $Story "qa\Cover_Vertical.jpg") (Join-Path $OutDir "Cover_Vertical.jpg") -Force
Copy-Item (Join-Path $Story "qa\Cover_Horizontal.jpg") (Join-Path $OutDir "Cover_Horizontal.jpg") -Force
Copy-Item (Join-Path $Story "publish_guide.md") (Join-Path $OutDir "publish_guide.md") -Force
Copy-Item (Join-Path $Story "CREDITS.md") (Join-Path $OutDir "CREDITS.md") -Force
if (Test-Path (Join-Path $Story "qa\cues_report.json")) {
  Copy-Item (Join-Path $Story "qa\cues_report.json") (Join-Path $OutDir "cues_report.json") -Force
}

Write-Output "DELIVERED -> $OutDir"
Get-ChildItem $OutDir | Format-Table Name, Length -AutoSize
