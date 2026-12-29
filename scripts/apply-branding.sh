#!/usr/bin/env bash
# Capacitor Android 프로젝트(android/)에 미리 만들어 둔 아이콘·스플래시(android-res/)를 덮어씌우고,
# CI 빌드 환경(JDK 21)을 준비합니다.
#
# · 아이콘/포스터를 바꾸려면 icon.png 또는 assets/dungket-title.png 를 교체한 뒤
#     python3 scripts/make_branding.py
#   를 실행하고 android-res/ 를 커밋하세요.
# · Capacitor 7.6 의 Android 라이브러리(node_modules/@capacitor/android/capacitor/build.gradle)는
#   sourceCompatibility/targetCompatibility = JavaVersion.VERSION_21 로 컴파일됩니다.
#   워크플로가 Java 17 로 설정돼 있어도 빌드가 되도록, 러너에 내장된 JDK 21 을
#   android/gradle.properties 의 org.gradle.java.home 으로 지정합니다.
set -euo pipefail

RES_DIR="android/app/src/main/res"

# ── 1) 브랜딩(아이콘/스플래시) 적용 ──────────────────────────────────────────
if [ -d android-res ] && [ -d "$RES_DIR" ]; then
  cp -R android-res/. "$RES_DIR/"
  echo "브랜딩 리소스 적용 완료: android-res/ -> $RES_DIR"
else
  echo "android-res/ 또는 $RES_DIR 가 없어 브랜딩 적용을 건너뜁니다."
fi

# ── 2) Gradle 이 Java 21 로 컴파일하도록 JDK 21 지정 ────────────────────────
JAVA21=""
for cand in "${JAVA_HOME_21_X64:-}" $(ls -d /usr/lib/jvm/*21* 2>/dev/null || true); do
  if [ -n "$cand" ] && [ -x "$cand/bin/javac" ]; then JAVA21="$cand"; break; fi
done

if [ -n "$JAVA21" ]; then
  if [ -f android/gradle.properties ] && ! grep -q '^org.gradle.java.home=' android/gradle.properties; then
    printf '\n# Capacitor 7 Android 라이브러리(Java 21) 컴파일용 JDK\norg.gradle.java.home=%s\n' "$JAVA21" >> android/gradle.properties
  fi
  echo "Gradle JDK(Java 21): $JAVA21"
else
  echo "JDK 21 을 찾지 못했습니다. 현재 JAVA_HOME=$JAVA_HOME 로 계속합니다."
fi
