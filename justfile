set shell := ["bash", "-euo", "pipefail", "-c"]

app_name := "asyar"
app := "/Applications" / app_name + ".app"
bundle := "asyar-launcher/src-tauri/target/release/bundle/macos" / app_name + ".app"
extensions_out := "asyar-launcher/src-tauri/target/extensions"
extensions_dir := home_directory() / "Library/Application Support/org.asyar/extensions"
archive_dir := env("XDG_DATA_HOME", home_directory() / ".local/share") / "asyar-builds"

_default:
    @just --list --unsorted --list-heading '' --list-prefix='- '

# sync fork with upstream, then rebase local changes (pass a sha to stop there)
pull sha="":
    #!/usr/bin/env bash
    set -euo pipefail
    if [[ -n "{{ sha }}" ]]; then
        git fetch upstream
        target=$(git rev-parse --verify "{{ sha }}^{commit}")
        echo "→ rebasing onto $target"
        git rebase --autostash "$target"
    else
        echo "→ syncing fork with upstream"
        gh repo sync xi-guan/asyar
        echo "→ pulling from origin with rebase"
        git pull --rebase --autostash origin main
    fi
    echo "✓ pull complete"

# install workspace dependencies and run asyar doctor
setup:
    node setup.mjs

# build asyar.app and everything in extensions/, sign with your own cert, archive the old app, install both
install: _build
    #!/usr/bin/env bash
    set -euo pipefail
    just _quit
    just _archive
    echo "→ installing {{ app }}"
    ditto "{{ bundle }}" "{{ app }}"
    just _install_extensions
    open "{{ app }}"
    echo "✓ installed and launched {{ app }}"

# wipe node_modules, run setup, then install
reinstall:
    #!/usr/bin/env bash
    set -euo pipefail
    read -r -p "Delete every node_modules in this repo and reinstall dependencies? [y/N] " ans
    [[ "$ans" =~ ^[yY]$ ]] || exit 0
    echo "→ removing node_modules"
    find . -name node_modules -type d -prune -not -path './asyar-launcher/src-tauri/target/*' -exec rm -rf {} +
    just setup
    just install

# pick an archived version with fzf and put it back in /Applications
rollback:
    #!/usr/bin/env bash
    set -euo pipefail
    command -v fzf >/dev/null || { echo "fzf required: brew install fzf"; exit 1; }
    shopt -s nullglob
    versions=("{{ archive_dir }}"/*/)
    [[ ${#versions[@]} -gt 0 ]] || { echo "No archived versions in {{ archive_dir }}"; exit 1; }
    pick=$(ls -1t "{{ archive_dir }}" | fzf --header="restore which version?")
    src="{{ archive_dir }}/$pick/{{ app_name }}.app"
    [[ -d "$src" ]] || { echo "✗ $src not found"; exit 1; }
    just _quit
    just _archive
    mv "$src" "{{ app }}"
    rmdir "{{ archive_dir }}/$pick"
    open "{{ app }}"
    echo "✓ rolled back to $pick"

# remove asyar.app from /Applications (app data is kept), optionally the archives
uninstall:
    #!/usr/bin/env bash
    set -euo pipefail
    if [[ -d "{{ app }}" ]]; then
        read -r -p "Delete {{ app }}? App data in ~/Library/Application Support/org.asyar is kept. [y/N] " ans
        if [[ "$ans" =~ ^[yY]$ ]]; then
            just _quit
            rm -rf "{{ app }}"
            echo "✓ removed {{ app }}"
        fi
    else
        echo "{{ app }} is not installed"
    fi
    if [[ -d "{{ archive_dir }}" ]]; then
        read -r -p "Also delete archived versions in {{ archive_dir }} ($(du -sh "{{ archive_dir }}" | cut -f1))? [y/N] " ans
        if [[ "$ans" =~ ^[yY]$ ]]; then
            rm -rf "{{ archive_dir }}"
            echo "✓ removed archives"
        fi
    fi

# run the launcher in dev mode with hot reload (Asyar Dev, isolated data)
dev:
    pnpm dev

# pick heavy build artifacts with fzf and delete them
clean:
    #!/usr/bin/env bash
    set -euo pipefail
    command -v fzf >/dev/null || { echo "fzf required: brew install fzf"; exit 1; }
    items=()
    add() { [[ -e "$1" ]] && items+=("$1 ($(du -sh "$1" | cut -f1)) — $2"); return 0; }
    add asyar-launcher/src-tauri/target "build cache, forces a full Rust rebuild"
    while IFS= read -r d; do add "$d" "downloads"; done < <(find . -name node_modules -type d -prune -not -path './asyar-launcher/src-tauri/target/*')
    add asyar-launcher/build "build output"
    add asyar-launcher/.svelte-kit "build output"
    add asyar-sdk/dist "build output"
    add asyar-ext-builder/dist "build output"
    add "{{ archive_dir }}" "archived installs, used by rollback"
    [[ ${#items[@]} -eq 0 ]] && { echo "Nothing to clean."; exit 0; }
    sel=$(printf '%s\n' "${items[@]}" | fzf --multi --header="TAB toggle, ENTER confirm")
    printf '%s\n' "$sel"
    read -r -p "Delete the above? [y/N] " ans
    [[ "$ans" =~ ^[yY]$ ]] || exit 0
    while IFS= read -r line; do
        p="${line%% (*}"
        rm -rf "$p"
        echo "✓ removed $p"
    done <<< "$sel"

[private]
_build:
    #!/usr/bin/env bash
    set -euo pipefail
    command -v bun >/dev/null || { echo "bun required: https://bun.sh"; exit 1; }
    export pnpm_config_verify_deps_before_run=false
    identity="${ASYAR_SIGNING_IDENTITY:-Apple Development}"
    grep -qF "$identity" < <(security find-identity -v -p codesigning) || { echo "✗ no valid signing identity matching '$identity'"; exit 1; }
    log=$(mktemp); trap 'rm -f "$log"' EXIT
    run_quiet() {
        local label="$1"; shift
        echo "→ $label"
        "$@" >"$log" 2>&1 || { local rc=$?; echo "✗ $label failed:" >&2; cat "$log" >&2; exit $rc; }
    }
    run_quiet "building asyar-sdk" pnpm --dir asyar-sdk run build:all
    run_quiet "building ext-builder sidecar" bash -c 'cd asyar-ext-builder && bun install && bun run build:js'
    rm -rf "{{ extensions_out }}"
    mkdir -p "{{ extensions_out }}"
    shopt -s nullglob
    for manifest in extensions/*/manifest.json; do
        dir=$(dirname "$manifest")
        run_quiet "packing $(basename "$dir")" bash -c 'cd "$1" && node "$2/asyar-sdk/dist/cli/index.js" pack --out "$2/$3"' _ "$dir" "$PWD" "{{ extensions_out }}"
    done
    echo "→ building {{ app_name }}.app (release, signed with '$identity', updater off)"
    APPLE_SIGNING_IDENTITY="$identity" pnpm --dir asyar-launcher tauri build --bundles app \
        --config '{ "bundle": { "createUpdaterArtifacts": false }, "plugins": { "updater": { "endpoints": [] } } }'
    codesign --verify --deep --strict "{{ bundle }}"
    echo "✓ built $(grep -m1 '^Authority=' < <(codesign -dvv "{{ bundle }}" 2>&1))"

[private]
_install_extensions:
    #!/usr/bin/env bash
    set -euo pipefail
    shopt -s nullglob
    mkdir -p "{{ extensions_dir }}"
    for pkg in "{{ extensions_out }}"/*.asyar; do
        tmp=$(mktemp -d "{{ extensions_dir }}/.install-XXXXXX")
        ditto -xk "$pkg" "$tmp"
        id=$(node -p 'JSON.parse(require("fs").readFileSync(process.argv[1], "utf8")).id' "$tmp/manifest.json")
        [[ "$id" =~ ^[A-Za-z0-9][A-Za-z0-9._-]*$ ]] || { echo "✗ bad extension id '$id' in $pkg"; rm -rf "$tmp"; exit 1; }
        chmod 755 "$tmp"
        rm -rf "{{ extensions_dir }}/$id"
        mv "$tmp" "{{ extensions_dir }}/$id"
        echo "✓ installed extension $id"
    done

[private]
_quit:
    #!/usr/bin/env bash
    set -euo pipefail
    pat="{{ app }}/Contents/MacOS/"
    pgrep -f "$pat" >/dev/null || exit 0
    echo "→ quitting running {{ app_name }}"
    pkill -f "$pat"
    for _ in {1..40}; do
        pgrep -f "$pat" >/dev/null || exit 0
        sleep 0.25
    done
    pkill -9 -f "$pat" || true

[private]
_archive:
    #!/usr/bin/env bash
    set -euo pipefail
    [[ -d "{{ app }}" ]] || exit 0
    ver=$(defaults read "{{ app }}/Contents/Info.plist" CFBundleShortVersionString)
    stamp=$(stat -f '%Sm' -t '%Y%m%d-%H%M%S' "{{ app }}")
    dest="{{ archive_dir }}/$ver-$stamp"
    mkdir -p "{{ archive_dir }}"
    mkdir "$dest"
    mv "{{ app }}" "$dest/"
    echo "→ archived previous $ver to $dest"
