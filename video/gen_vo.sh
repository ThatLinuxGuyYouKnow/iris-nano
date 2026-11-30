#!/usr/bin/env bash
# Generate Iris VO wavs with Deepgram Aura-2. Usage:
#   ./gen_vo.sh YOUR_WORKING_KEY [voice]
# Voice default: aura-2-thalia-en (calm female). Alternatives: aura-2-helena-en, aura-2-apollo-en.
# The key supplied in chat (cd29...3d34) returned 401 INVALID_AUTH on 2026-11-30 — mint a new one at
# https://console.deepgram.com -> API Keys, then run this. Each line < 2000 chars (Aura limit).
set -euo pipefail
KEY="${1:-}"; VOICE="${2:-aura-2-thalia-en}"
if [ -z "$KEY" ]; then echo "usage: ./gen_vo.sh DEEPGRAM_KEY [voice]"; exit 1; fi
OUT="$(dirname "$0")/hyperframes/assets/vo"; mkdir -p "$OUT"

speak () { # $1=file $2=text
  curl -s --request POST --header "Content-Type: application/json" \
    --header "Authorization: Token $KEY" \
    --data "$(python3 -c 'import json,sys; print(json.dumps({"text": sys.argv[1]}))' "$2")" \
    --url "https://api.deepgram.com/v1/speak?model=$VOICE&encoding=linear16&container=wav&sample_rate=24000" \
    --output "$OUT/$1" --fail-with-body --silent || { echo "FAILED: $1"; exit 1; }
  echo "ok $1 ($(stat -c%s "$OUT/$1") bytes)"
}

speak vo-00-intro.wav "Most of the web is unreadable for millions of people. ... Ninety-five percent of top sites fail basic accessibility. Tiny gray text. No headings. No labels. ... If you have dyslexia or ADHD, a dense page is a wall. ... Iris knocks that wall down, right where you read."
speak vo-01-profiles.wav "Pick what you need. Dyslexia. ADHD. Screen reader. Focus. ... Tick any combo — dyslexia plus ADHD is common. ... Iris builds one fix from your profiles."
speak vo-02-type.wav "First, type you can actually read. Bigger characters. Generous spacing. Warm paper instead of glare white. ... Studies show readability keeps climbing up to eighteen-point type with roomy line spacing."
speak vo-03-highlight.wav "Key phrases light up in calm yellow. ... Your eye lands where the meaning is, and when attention drifts, you find your way back."
speak vo-04-plain.wav "Hard paragraphs get a plain-language version beside the original. ... Nothing is destroyed — flip the toggle any time. ... And a short summary sits on top, so you get the point before you commit."
speak vo-05-at.wav "Underneath, Iris repairs the page for assistive tech. Real landmarks. Real headings. A skip link. Descriptions for images. ... What was soup becomes something a screen reader can narrate cleanly."
speak vo-06-hybrid.wav "Press read, and Iris voices the summary out loud. ... And here is the badge that matters. On-device Gemini Nano when your machine has it — private, free, offline. Cloud Gemini when it does not. ... One Firebase AI Logic call routes it automatically."
speak vo-07-outro.wav "Every inaccessible article becomes readable where it already lives. No new app. No pasting. No harvesting your reading. ... Sensitive pages stay on your device. Everyone else still gets the fix from the cloud. ... Iris. One click. Readable for everyone. ... On-device first, cloud when needed."
echo "done -> $OUT"
echo "fallback (no key / free): npx hyperframes tts --text-file ../VO_SCRIPTS.md --out $OUT (Kokoro, local, needs: pip install kokoro-onnx soundfile)"
