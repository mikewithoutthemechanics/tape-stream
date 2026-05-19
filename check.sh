#!/bin/bash
# TapeStream quick integrity check

ROOT="/root/.openclaw/workspace/tape-stream"
echo "🧪 TapeStream Integrity Check"
echo "==========================="
echo ""
PASS=0
FAIL=0

check() {
    desc="$1"
    file="$2"
    pattern="$3"
    if [ -f "$ROOT/$file" ] && grep -q "$pattern" "$ROOT/$file"; then
        echo "✅ $desc"
        ((PASS++))
    else
        echo "❌ $desc"
        ((FAIL++))
    fi
}

# Files exist
check "index.html exists" index.html "<!DOCTYPE html>"
check "Phosphor color var" styles.css "phosphor:"
check "app.js exists" app.js "categories = \["
check "README.md exists" README.md "TapeStream"

# HTML structure
check "Three canvas present" index.html 'id="bg3d"'
check "TV modal present" index.html 'id="tvModal"'
check "Tape grid present" index.html 'id="tapesGrid"'
check "CRT overlay present" index.html 'crt-overlay'

# JS critical paths
check "Three.js scene init" app.js "new THREE.Scene"
check "VHS box factory" app.js "createWireframeBox"
check "Lenis setup" app.js "new Lenis"
check "Category modal open" app.js "openCategory"
check "Barba transition" app.js "barba.init"
check "SweetAlert eject" app.js "Swal.fire"
check "Anime card pulse" app.js "anime({"

# CSS CRT effects
check "Scanline style" styles.css "scanline"
check "CRT flicker" styles.css "flicker"
check "TV screen style" styles.css ".tv-screen"
check "VHS card style" styles.css ".vhs-tape"

echo ""
echo "==========================="
echo "✅ Passed: $PASS"
echo "❌ Failed: $FAIL"
if [ $FAIL -eq 0 ]; then
    echo ""
    echo "🚀 Run: cd $ROOT && ./launch.sh"
    exit 0
else
    echo "⚠️  Some items missing – check above."
    exit 1
fi
