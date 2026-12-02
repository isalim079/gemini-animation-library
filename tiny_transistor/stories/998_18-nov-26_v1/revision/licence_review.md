# Independent audio licence review

Reviewed 19 November 2026. Scope: the audio design, its used-file report, source manifests, and saved primary licence/category pages. The current `audio/out/qa/mix_report.json` uses 16 source recordings. All 16 are represented in source manifests and have affirmative source-page confirmations in `audio/assets/manifests/audit.json`.

## Result

No unresolved licence blocker for the finished narrated video on YouTube or social media, provided delivery remains the finished audiovisual work and does not redistribute the stock music/SFX source material or register it with a rights-management service.

The parent accepted the concrete packaging correction: separate music and SFX stems remain internal. Viewer delivery is MP4, cover, subtitles, credits and verification. The originally planned separate music WAV would have conflicted with Mixkit's restriction against music-only incorporation; it is removed from the delivery plan.

## Evidence checked

- **Mixkit SFX:** Read saved primary `work/license_sfx.html` from [the SFX licence modal](https://mixkit.co/license/modal/sfxFree/). It permits commercial/noncommercial video end products, including YouTube, social media and filmmaking. It prohibits redistributing the asset alone, as stock, with source files, or registering it in a rights-management service.
- **Mixkit music:** Read saved primary `work/license_music.html` from [the music licence modal](https://mixkit.co/license/modal/musicFree/). It permits commercial/noncommercial YouTube and social-media video. It excludes music-only remixes/incorporation and rights-management registration. These terms cover the intended web video; they do not supply a separate music-track redistribution licence.
- **Mixkit item identity:** Independently matched all 17 downloaded candidate IDs and titles against the saved primary category HTML, using each audio-player item ID and the corresponding card title. Both music titles and authors match: `Secret Garden` by Eugenio Mininni (595), `Little Bells` by Diego Nava (506). The used design selects only `Secret Garden`. SFX use the same numeric ID in the source card and WAV URL; music uses the listed MP3 URL. All 17 candidate files decode through ffprobe as expected WAV/MP3 at 44.1 kHz. Source-byte identity against a fresh remote download was not separately tested by this reviewer.
- **Kenney:** Independently opened [Impact Sounds](https://kenney.nl/assets/impact-sounds) and [Sci-fi Sounds](https://kenney.nl/assets/sci-fi-sounds); both primary pack pages identify CC0. The included `revision/sfx/impact/License.txt` and `revision/sfx/scifi/License.txt` agree. Used copies `impactSoft_heavy_001.ogg`, `footstep_concrete_002.ogg`, and `computerNoise_000.ogg` have SHA-256-identical bytes to the previously downloaded pack files. Attribution is optional; courtesy credit is appropriate.
- **Laughter:** Independently opened [File:Laughter(s).ogg](https://commons.wikimedia.org/wiki/File:Laughter(s).ogg). Its item description identifies sagetyrtle, the original Freesound recording 33658, and CC0 1.0. The Wikimedia original link corresponds to the manifest's download. The audio design's copy has SHA-256-identical bytes to the earlier downloaded `revision/sfx/laughter.ogg`. Courtesy credit to sagetyrtle is appropriate; no mandatory attribution is imposed by CC0.

## Used source inventory

- Kenney: three files above.
- Wikimedia/Freesound: `Laughter(s)` by sagetyrtle.
- Music: Mixkit 595, `Secret Garden`, Eugenio Mininni.
- Mixkit SFX: 1131, 1489, 1490, 200, 2177, 2183, 2198, 2858, 2980, 3158, 859.

The generated narrator and reused Flow picture are outside this stock-audio licence review. This report does not claim that model-derived audio-realness scores establish provenance; the primary licences and source files supply that evidence.
