# Studio Canon — Start Here

> **READ-ONLY.** Everything in `docs/canon/` is locked by the owner with the macOS system-immutable flag.
> Agents read these files and follow them. They never edit, move, rename or delete them, and never try to unlock them.
> Ideas for changes go to `docs/canon_change_requests.md` (not locked), and the agent tells the user.

## What is here

| File | What it is | Who reads it |
|---|---|---|
| [`MASTER_PROMPT.md`](MASTER_PROMPT.md) | The copy-paste prompt that makes any agent produce a Short the studio way | The owner (to paste), every agent |
| [`DIRECTOR_BIBLE.md`](DIRECTOR_BIBLE.md) | Shared three.js film craft: camera, lens, moves, transitions, rotation, light, sets, animation, sound, captions, QA | Every agent, every video |
| [`WORKSPACE_GUIDE.md`](WORKSPACE_GUIDE.md) | Folder map, naming, where files go, working commands, the lock | Every agent |
| [`channels/MIND_FABLE.md`](channels/MIND_FABLE.md) | `@mindFable079`: Zico, Lit Paper Diorama, 1:1 numeric cuts | MindFable videos |
| [`channels/TINY_TRANSISTOR.md`](channels/TINY_TRANSISTOR.md) | T1, 1940s lab diorama, one continuous take, pure SFX | Tiny Transistor videos |
| [`channels/BIG_BROTHER.md`](channels/BIG_BROTHER.md) | `@bigBrother079`: Big Brother, Amber Room, photographer's eye, continuous music | Big Brother videos |
| [`LOCKED_FILES.txt`](LOCKED_FILES.txt) | Every path the lock protects | The lock script |
| `CHECKSUMS.sha256` | Fingerprints of locked files (written at lock time) | `canon_lock.sh verify` |

## Reading order for a new video
1. Your channel sheet in `channels/`.
2. `DIRECTOR_BIBLE.md`.
3. `WORKSPACE_GUIDE.md`.
4. The channel's long guide and voice profile (named in the channel sheet).
5. Follow the phases in `MASTER_PROMPT.md`.

## Precedence (when two sources disagree)
1. The owner's message in chat.
2. The channel sheet.
3. `DIRECTOR_BIBLE.md`.
4. The channel's long guide (`mind_fable/MINDFABLE_MASTER_STYLE_GUIDE.md`, `tiny_transistor/STYLE_GUIDE.md`, `big_brother/STYLE_GUIDE.md`).

## For the owner: changing the canon
```bash
cd /Volumes/Salim_EX/salim/2D_animation_test
sudo skills/tools/canon_lock.sh unlock     # asks for your Mac password
# … edit the files yourself, or tell an agent: "canon is unlocked, apply change request #N"
sudo skills/tools/canon_lock.sh lock       # re-locks and refreshes CHECKSUMS.sha256
skills/tools/canon_lock.sh verify          # anyone, any time: shows whether locked files were changed
```
