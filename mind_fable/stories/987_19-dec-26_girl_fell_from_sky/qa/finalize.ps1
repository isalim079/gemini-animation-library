# Mux final video + copy deliverables into output_video/mind_fable/987_19-dec-26_girl_fell_from_sky/
$ErrorActionPreference = "Stop"
$Story = Split-Path -Parent $PSScriptRoot
$Ws = Split-Path -Parent (Split-Path -Parent (Split-Path -Parent $Story))
$OutDir = Join-Path $Ws "output_video\mind_fable\987_19-dec-26_girl_fell_from_sky"
New-Item -ItemType Directory -Force -Path $OutDir | Out-Null

$Pic = Join-Path $Story "out\picture.mp4"
$Aud = Join-Path $Story "audio\master.wav"
$FinalLocal = Join-Path $Story "out\final_short.mp4"
$FinalDeliver = Join-Path $OutDir "The_Girl_Who_Fell_From_The_Sky.mp4"

# Mux picture + mastered 48 kHz audio (AAC 192k, faststart)
ffmpeg -y -loglevel error -i $Pic -i $Aud -c:v copy -c:a aac -b:a 192k -ar 48000 -ac 2 -shortest -movflags +faststart $FinalLocal

Copy-Item $FinalLocal $FinalDeliver -Force
Copy-Item (Join-Path $Story "qa\Cover.jpg") (Join-Path $OutDir "Cover.jpg") -Force
Copy-Item (Join-Path $Story "qa\Cover.jpg") (Join-Path $Story "Cover.jpg") -Force
Copy-Item (Join-Path $Story "publish_guide.md") (Join-Path $OutDir "publish_guide.md") -Force
Copy-Item (Join-Path $Story "CREDITS.md") (Join-Path $OutDir "CREDITS.md") -Force
if (Test-Path (Join-Path $Story "qa\cues_report.json")) {
  Copy-Item (Join-Path $Story "qa\cues_report.json") (Join-Path $OutDir "cues_report.json") -Force
}
Copy-Item $FinalDeliver (Join-Path $Story "The_Girl_Who_Fell_From_The_Sky.mp4") -Force

Write-Output "DELIVERED -> $OutDir"
Get-ChildItem $OutDir | Format-Table Name, Length -AutoSize
