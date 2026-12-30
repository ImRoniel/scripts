# figbrief: design brief -> file + clipboard -> opens Figma.
# Load with:  source ~/scripts/figbrief.sh
_FB_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"

_fb_ask() { # _fb_ask VAR "Question" "hint"
  local v
  [ -n "$3" ] && printf '   (%s)\n' "$3"
  read -rep "> $2: " v
  printf -v "$1" '%s' "${v:-not specified}"
}

_fb_pick() { # _fb_pick VAR "Question" options...
  local var=$1 PS3="Number: " c
  echo; echo "$2"; shift 2
  select c in "$@"; do [ -n "$c" ] && break; done
  printf -v "$var" '%s' "$c"
}

_fb_open() { # open a URL in the Windows browser
  if command -v wslview >/dev/null; then wslview "$1"
  elif command -v powershell.exe >/dev/null; then powershell.exe -NoProfile -Command "Start-Process '$1'" >/dev/null 2>&1
  else echo "Open this link: $1"; fi
}

# Figma Make accepts a prefilled prompt in the URL, compressed with lz-string
_fb_make_url() {
  [ -d "$_FB_DIR/node_modules/lz-string" ] || npm install --silent --prefix "$_FB_DIR" lz-string >/dev/null 2>&1 || return 1
  node -e '
    const L = require(process.argv[1]);
    const p = require("fs").readFileSync(process.argv[2], "utf8");
    console.log("https://www.figma.com/make/new#prompt=" + L.compressToEncodedURIComponent(p));
  ' "$_FB_DIR/node_modules/lz-string" "$1"
}

figbrief() {
  local name problem audience action success platform screens must later vibe brand refs constraints deliverable
  local owner slug out date a list s promptfile url

  echo "=== Design brief (about 3 minutes) ==="
  read -rep "> Project / app name: " name
  [ -z "$name" ] && { echo "Project name is required."; return 1; }

  echo; echo "-- The problem"
  _fb_ask problem  "What is it, and what problem does it solve?" "one or two sentences"
  _fb_ask audience "Who uses it, and in what situation?" "e.g. students checking grades on their phone between classes"
  _fb_ask action   "The ONE most important thing a user must be able to do"
  _fb_ask success  "How will you know the design works?" "e.g. a user finishes sign-up in under a minute"

  echo; echo "-- Scope"
  _fb_pick platform "Platform" "Web (desktop)" "Mobile app" "Web + mobile (responsive)" "Tablet"
  _fb_ask screens "Main screens or flows" "comma-separated, e.g. Sign up, Dashboard, Plant detail"
  _fb_ask must    "Must-have features for the first version" "3 to 5 items"
  _fb_ask later   "Not now (leave for later)" "this keeps the first design small"
  _fb_pick deliverable "What do you want out of Figma?" "Wireframes (low fidelity)" "High-fidelity screens" "Clickable prototype" "Full design system + screens"

  echo; echo "-- Look and feel"
  _fb_ask vibe  "Describe the feel in 3 words" "specific beats vague, e.g. calm, playful, trustworthy"
  case "$vibe" in *odern*|*lean*|*ice*|*etter*) echo "   Tip: words like modern/clean/nice are too vague to choose from. Try describing a feeling." ;; esac
  _fb_ask brand "Brand colors, logo, fonts you already have" "e.g. green #16a34a, Inter font, or 'none yet'"
  _fb_ask refs  "2-3 apps or sites you like, and why" "links or names"
  _fb_ask constraints "Constraints" "deadline, tech (React/Tailwind), accessibility, language"

  owner=$(git config user.name 2>/dev/null); owner=${owner:-$USER}
  slug=$(echo "$name" | tr '[:upper:]' '[:lower:]' | tr -cs 'a-z0-9' '-' | sed 's/^-//;s/-$//')
  if [ -f package.json ]; then mkdir -p design; out="design/brief.md"; else out="${slug:-project}-brief.md"; fi
  if [ -e "$out" ]; then
    read -rp "$out exists. Overwrite? [y/N] " a
    [[ "$a" =~ ^[Yy] ]] || { echo "Cancelled."; return 1; }
  fi
  date=$(date +%F)

  promptfile=$(mktemp)
  {
    printf 'Design %s for "%s".\n' "$platform" "$name"
    printf 'Problem: %s\nUsers: %s\nMost important action: %s\nSuccess means: %s\n' "$problem" "$audience" "$action" "$success"
    printf 'Screens: %s\nMust-have features: %s\nOut of scope: %s\n' "$screens" "$must" "$later"
    printf 'Feel: %s\nBrand: %s\nReferences: %s\nConstraints: %s\n' "$vibe" "$brand" "$refs" "$constraints"
    printf 'Deliver: %s. Use consistent spacing and type scales and reusable components, and show empty, loading and error states.\n' "$deliverable"
  } > "$promptfile"

  {
    printf '# Design brief: %s\n\nOwner: %s | Date: %s | Status: Draft\n\n' "$name" "$owner" "$date"
    printf '## Problem\n%s\n\n## Users\n%s\n\n## Key action\n%s\n\n## Success\n%s\n\n' "$problem" "$audience" "$action" "$success"
    printf '## Scope\n- Platform: %s\n- Deliverable: %s\n- Must-have: %s\n- Not now: %s\n\n### Screens / flows\n' "$platform" "$deliverable" "$must" "$later"
    IFS=',' read -ra list <<< "$screens"
    for s in "${list[@]}"; do s=$(echo "$s" | sed 's/^ *//;s/ *$//'); [ -n "$s" ] && printf -- '- %s\n' "$s"; done
    printf '\n## Look and feel\n- Feel: %s\n- Brand: %s\n- References: %s\n\n## Constraints\n%s\n\n' "$vibe" "$brand" "$refs" "$constraints"
    printf '## Figma file setup\nCover (name, owner, status) | Brief | Inspiration | Wireframes | Design system (colors, type, components) | Screens | Prototype | Archive\n\n'
    printf '## Ready-to-paste prompt\n'
    cat "$promptfile"
  } > "$out"

  echo; echo "Saved: $PWD/$out"
  command -v clip.exe >/dev/null && clip.exe < "$out" && echo "Brief copied to your Windows clipboard."

  _fb_pick a "Open Figma now?" "Figma Make, with this prompt prefilled" "FigJam (paste the brief on a board)" "Blank Figma design file" "No, done"
  case "$a" in
    Figma\ Make*)
      url=$(_fb_make_url "$promptfile") || { echo "Could not build the link (needs npm). Paste the brief into Figma Make yourself."; rm -f "$promptfile"; return 0; }
      _fb_open "$url"; echo "Opened. Sign in if asked, then press Submit in Figma Make." ;;
    FigJam*) _fb_open "https://figjam.new"; echo "Opened. Paste with Ctrl+V." ;;
    Blank*)  _fb_open "https://figma.new"; echo "Opened. Paste the brief into a text layer on your Cover or Brief page." ;;
  esac
  rm -f "$promptfile"
}