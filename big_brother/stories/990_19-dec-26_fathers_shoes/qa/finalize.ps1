# Mux master MP4 (captioned + clean), cut Short A & Short B from exact timeline.json shot ranges, and deliver.
$ErrorActionPreference = "Stop"
$Story = Split-Path -Parent $PSScriptRoot
$Ws = Split-Path -Parent (Split-Path -Parent (Split-Path -Parent $Story))
$OutDir = Join-Path $Ws "output_video\big_brother\990_19-dec-26_fathers_shoes"
New-Item -ItemType Directory -Force -Path $OutDir | Out-Null

$Aud = Join-Path $Story "audio\master.wav"
$PicCap = Join-Path $Story "out\picture.mp4"
$PicClean = Join-Path $Story "out\picture_clean.mp4"
$MainCap = Join-Path $Story "out\Fathers_Shoes.mp4"
$MainClean = Join-Path $Story "out\Fathers_Shoes_Clean.mp4"

ffmpeg -y -loglevel error -i $PicCap -i $Aud -c:v copy -c:a aac -b:a 192k -ar 48000 -ac 2 -shortest -movflags +faststart $MainCap
if (Test-Path $PicClean) {
  ffmpeg -y -loglevel error -i $PicClean -i $Aud -c:v copy -c:a aac -b:a 192k -ar 48000 -ac 2 -shortest -movflags +faststart $MainClean
}

# Build 2 Shorts cuts (§9) from exact shot boundaries in timeline.json
$tl = Get-Content (Join-Path $Story "timeline.json") -Raw | ConvertFrom-Json
$smap = @{}
foreach ($s in $tl.shots) { $smap[$s.id] = $s }

function Cut-Short($shotIds, $outPath) {
  $tmpDir = Join-Path $Story "out\tmp_cut"
  New-Item -ItemType Directory -Force -Path $tmpDir | Out-Null
  $listFile = Join-Path $tmpDir "concat.txt"
  $lines = @()
  $i = 0
  foreach ($sid in $shotIds) {
    $sh = $smap[$sid]
    $segOut = Join-Path $tmpDir "seg_$i.mp4"
    $dur = [math]::Round($sh.t1 - $sh.t0, 3)
    ffmpeg -y -loglevel error -ss $sh.t0 -t $dur -i $MainCap -c:v libx264 -preset fast -crf 18 -pix_fmt yuv420p -c:a aac -b:a 192k -ar 48000 -ac 2 $segOut
    $lines += "file '$($segOut.Replace('\','/'))'"
    $i++
  }
  Set-Content -Path $listFile -Value ($lines -join "`n") -Encoding ASCII
  ffmpeg -y -loglevel error -f concat -safe 0 -i $listFile -c copy -movflags +faststart $outPath
  Remove-Item -Recurse -Force $tmpDir
}

Cut-Short @("S05","S06","S07","S09","S12") (Join-Path $OutDir "Short_A_He_Put_The_Shoes_Back.mp4")
Cut-Short @("S03","S07","S11","S12") (Join-Path $OutDir "Short_B_Sorry_Dad.mp4")

Copy-Item $MainCap (Join-Path $OutDir "Fathers_Shoes.mp4") -Force
if (Test-Path $MainClean) { Copy-Item $MainClean (Join-Path $OutDir "Fathers_Shoes_Clean.mp4") -Force }
Copy-Item (Join-Path $Story "out\Fathers_Shoes.srt") (Join-Path $OutDir "Fathers_Shoes.srt") -Force
Copy-Item (Join-Path $Story "qa\Cover_Vertical.jpg") (Join-Path $OutDir "Cover_Vertical.jpg") -Force
Copy-Item (Join-Path $Story "qa\Cover_Horizontal.jpg") (Join-Path $OutDir "Cover_Horizontal.jpg") -Force
Copy-Item (Join-Path $Story "publish_guide.md") (Join-Path $OutDir "publish_guide.md") -Force
Copy-Item (Join-Path $Story "CREDITS.md") (Join-Path $OutDir "CREDITS.md") -Force
if (Test-Path (Join-Path $Story "qa\cues_report.json")) {
  Copy-Item (Join-Path $Story "qa\cues_report.json") (Join-Path $OutDir "cues_report.json") -Force
}

Write-Output "DELIVERED -> $OutDir"
Get-ChildItem $OutDir | Format-Table Name, Length -AutoSize
