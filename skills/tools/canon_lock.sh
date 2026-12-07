#!/bin/bash
# canon_lock.sh — make the studio canon read-only for every agent.
#
#   skills/tools/canon_lock.sh status        show which listed files are locked (anyone)
#   skills/tools/canon_lock.sh verify        check locked files against CHECKSUMS.sha256 (anyone)
#   sudo skills/tools/canon_lock.sh lock     set the macOS system-immutable flag (owner, Mac password)
#   sudo skills/tools/canon_lock.sh unlock   clear it so the owner can edit (owner, Mac password)
#
# "schg" (system immutable) blocks writing, renaming and deleting for every user, including the owner.
# Only root can clear it, and sudo asks for the Mac password, so an agent cannot unlock on its own.
# The list of protected paths is docs/canon/LOCKED_FILES.txt.
set -euo pipefail

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/../.." && pwd)"
LIST="${ROOT}/docs/canon/LOCKED_FILES.txt"
SUMS="${ROOT}/docs/canon/CHECKSUMS.sha256"
cd "${ROOT}"
shopt -s nullglob dotglob

need_root() {
  if [ "$(id -u)" -ne 0 ]; then
    echo "This needs the owner's password. Run: sudo $0 $1" >&2
    exit 1
  fi
}

# Print every protected path: files, then (for "dir/" lines) the folders themselves.
targets() {
  local line p
  while IFS= read -r line || [ -n "${line}" ]; do
    line="${line%%#*}"
    line="$(echo "${line}" | sed -e 's/^[[:space:]]*//' -e 's/[[:space:]]*$//')"
    [ -z "${line}" ] && continue
    if [[ "${line}" == */ ]]; then
      [ -d "${line}" ] || { echo "missing folder: ${line}" >&2; continue; }
      find "${line%/}" -type f ! -name '.DS_Store' -print
      find "${line%/}" -type d -print
    else
      for p in ${line}; do
        [ -e "${p}" ] && [ ! -L "${p}" ] && echo "${p}"
      done
    fi
  done < "${LIST}"
}

files_only() { targets | while IFS= read -r p; do [ -f "${p}" ] && echo "${p}"; done; }

flags_of() { ls -ldO "$1" | awk '{print $5}'; }

case "${1:-status}" in
  status)
    locked=0; open=0
    while IFS= read -r p; do
      if flags_of "${p}" | grep -q schg; then locked=$((locked+1)); else open=$((open+1)); echo "NOT LOCKED: ${p}"; fi
    done < <(targets)
    echo "locked: ${locked}   not locked: ${open}"
    ;;
  verify)
    [ -f "${SUMS}" ] || { echo "No checksums yet. The owner runs: sudo $0 lock"; exit 1; }
    if shasum -a 256 -c --quiet "${SUMS}"; then echo "OK: every locked file matches its fingerprint."; else echo "CHANGED: see the lines above." >&2; exit 2; fi
    ;;
  lock)
    need_root lock
    # Fingerprints first (the checksum file sits inside docs/canon, which is about to be locked).
    chflags noschg "docs/canon" "${SUMS}" 2>/dev/null || true
    files_only | grep -v "CHECKSUMS.sha256" | sort | xargs -I{} shasum -a 256 "{}" > "${SUMS}"
    chown "${SUDO_USER:-$(stat -f %Su "${LIST}")}" "${SUMS}" 2>/dev/null || true
    n=0
    while IFS= read -r p; do chflags schg "${p}"; n=$((n+1)); done < <(targets; echo "${SUMS}")
    echo "Locked ${n} paths. Agents can read them but cannot change, rename or delete them."
    ;;
  unlock)
    need_root unlock
    n=0
    while IFS= read -r p; do chflags noschg "${p}"; n=$((n+1)); done < <(targets; [ -e "${SUMS}" ] && echo "${SUMS}")
    echo "Unlocked ${n} paths. Edit what you need, then re-lock: sudo $0 lock"
    ;;
  *)
    echo "usage: $0 status|verify|lock|unlock" >&2; exit 64 ;;
esac
