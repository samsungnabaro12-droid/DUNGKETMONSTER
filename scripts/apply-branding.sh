#!/usr/bin/env bash
# Capacitor Android 프로젝트(android/)에 미리 만들어 둔 아이콘·스플래시(android-res/)를 덮어씌웁니다.
# 아이콘/포스터를 바꾸려면 icon.png 또는 assets/dungket-title.png 를 교체한 뒤
#   python3 scripts/make_branding.py
# 를 실행하고 android-res/ 를 커밋하세요.
set -euo pipefail

RES_DIR="android/app/src/main/res"

if [ ! -d android-res ]; then
  echo "android-res/ 가 없어 브랜딩 적용을 건너뜁니다. (python3 scripts/make_branding.py 실행 필요)"
  exit 0
fi

if [ ! -d "$RES_DIR" ]; then
  echo "$RES_DIR 가 없어 브랜딩 적용을 건너뜁니다."
  exit 0
fi

cp -R android-res/. "$RES_DIR/"
echo "브랜딩 리소스 적용 완료: android-res/ -> $RES_DIR"
