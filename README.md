# 둥켓몬 카드게임 (Dungket) — Android APK 빌드

> HTML5 카드 배틀 게임 **둥켓몬 카드게임** (원작: 엘레멘트 포켓 / Element Pocket)을
> [Capacitor 7](https://capacitorjs.com/) Android 셸로 감싸서 GitHub Actions에서 **debug APK**를 자동으로 만들어 주는 저장소입니다.

- 앱 ID: `com.dungket.elementpocket`
- 앱 표시 이름: **둥켓몬 카드게임**
- 웹게임 소스: [`www/`](www/) · 런처 아이콘 원본: [`icon.png`](icon.png) · 타이틀 포스터 원본: [`assets/dungket-title.png`](assets/dungket-title.png)

## 폴더 구성

| 경로 | 설명 |
| --- | --- |
| `www/` | 게임 본체 (HTML/CSS/JS + `assets/` 이미지). Capacitor가 APK 안에 넣는 웹 앱 |
| `capacitor.config.json` | `appId`, `appName`(둥켓몬 카드게임), `webDir: www` |
| `package.json` | Capacitor 7 의존성 (`@capacitor/core`, `@capacitor/cli`, `@capacitor/android` **7.6.x 고정**) |
| `ci/build-apk.yml` | APK 자동 빌드 워크플로 원본 (GitHub App 토큰에 `workflows` 권한이 없어 이 저장소에는 `ci/`에 보관 — 아래 “워크플로 설치” 참고) |
| `icon.png` | 런처 아이콘 원본 (정사각형, 공식 포스터 ex_v5에서 문구 없는 상단 영역을 크롭) |
| `assets/dungket-title.png` | 공식 타이틀/스플래시 포스터 원본 (ex_v5) |
| `android-res/` | `icon.png`·포스터로 미리 만들어 둔 Android 아이콘/스플래시 리소스 (빌드 시 `android/app/src/main/res`에 덮어씀) |
| `scripts/make_branding.py` | `icon.png` / `assets/dungket-title.png` → `android-res/` 재생성 스크립트 (Python 3 + Pillow) |
| `scripts/apply-branding.sh` | `android-res/` → Capacitor Android 프로젝트 `res/`로 복사 |

## 🚀 자동 APK 빌드 (GitHub Actions)

> **최초 1회 — 워크플로 설치:** Pickle GitHub 앱 토큰에는 GitHub `workflows` 권한이 없어 `.github/workflows/` 파일을 대신 올릴 수 없습니다.
> GitHub 웹/앱에서 `.github/workflows/build-apk.yml` 새 파일을 만들어 [`ci/build-apk.yml`](ci/build-apk.yml) 내용(YAML 전체)을 그대로 붙여 넣고 커밋하면 준비 완료입니다.
> 그 순간(main push)부터 아래 워크플로가 자동으로 실행됩니다.

`main` 브랜치에 push하거나, GitHub 저장소의 **Actions 탭 → Build Android APK → Run workflow**로 바로 실행할 수 있습니다.

1. Checkout (`actions/checkout@v4`)
2. Node.js 20 (`actions/setup-node@v4`)
3. Java: `ci/build-apk.yml`은 Java 21 Temurin(`actions/setup-java@v4`)을 씁니다. Capacitor 7.6 Android 라이브러리(`@capacitor/android/capacitor/build.gradle`)가 `JavaVersion.VERSION_21`로 컴파일되어 Java 17로는 `invalid source release: 21` 오류가 나기 때문입니다. **현재 저장소의 `.github/workflows/build-apk.yml`이 Java 17로 되어 있어도**, `scripts/apply-branding.sh`가 러너 내장 JDK 21(`JAVA_HOME_21_X64`)을 `android/gradle.properties`의 `org.gradle.java.home`으로 지정해 빌드됩니다.
4. Android SDK는 ubuntu-latest 러너 내장본 사용 (`ANDROID_HOME=/usr/local/lib/android/sdk`, android-35 platform / build-tools 35.0.0·34.0.0 / platform-tools 내장 — 별도 설치 스텝 없음). `android-actions/setup-android@v3`는 `sdkmanager tools` 호출이 최신 SDK 저장소에서 `tools` 패키지 부재로 실패하여 사용하지 않습니다.
5. `npm install` (package.json/lock의 Capacitor **7.6.x** 설치 — 8/9는 Node 22/24가 필요해서 고정)
6. `npx cap add android` (없을 때만) → `npx cap sync android`
7. `bash scripts/apply-branding.sh` — 런처 아이콘/스플래시 적용 + Gradle JDK 21 지정
8. `cd android && ./gradlew assembleDebug`
9. `android/app/build/outputs/apk/debug/app-debug.apk` → **`dungket-debug-apk`** 아티팩트로 업로드

빌드가 끝나면 Actions 실행 화면의 **Artifacts**에서 `dungket-debug-apk.zip`을 받아 압축을 풀고
`app-debug.apk`를 안드로이드 폰에 설치(출처를 알 수 없는 앱 설치 허용)하면 됩니다.

### 로컬에서 직접 빌드하려면

```bash
# Node 20+, JDK 17, Android SDK (compileSdk 35) 필요
npm install
npx cap add android        # 최초 1회
npx cap sync android
bash scripts/apply-branding.sh
cd android && ./gradlew assembleDebug
```

## 🎨 아이콘 / 타이틀 포스터 바꾸기

- **런처 아이콘**: `icon.png`를 정사각형 이미지로 교체 → `python3 scripts/make_branding.py` → `android-res/` 커밋
- **포스터/스플래시**: `assets/dungket-title.png` 교체 → `python3 scripts/make_branding.py` 실행
  (타이틀 화면 배경은 `www/assets/title-screen.jpg`이므로, 포스터를 바꾸면 이 파일도 같은 3:4 이미지로 바꿔 주세요)
- 스크립트 실행 환경에는 Python 3와 Pillow가 필요합니다 (`pip install pillow`).

## 🖼 타이틀 화면 연출

`www/index.html` + `www/styles.css`:

1. 앱을 켜면 공식 포스터(`www/assets/title-screen.jpg`, 3:4)를 **순백 배경에 크롭 없이(`object-fit: contain`)** 아무것도 가리지 않고 **3초 동안** 보여줍니다. (중복 HTML 로고·다크 스크림·버튼 없음)
2. 정확히 **3,000ms** 뒤, 포스터 속 중앙 얼굴의 웃는 입 위치에서 금색 **`게임 시작`** 버튼이 `scale(0)` → `cubic-bezier(0.34, 1.56, 0.64, 1)` 바운딩으로 톡 튀어나와 입 아래에 안정적으로 자리 잡습니다.
3. `게임 시작`을 누르면 타이틀 화면이 부드럽게 페이드아웃되며 게임으로 들어갑니다.

## 📴 오프라인(APK 단독) 동작 메모

원작 서버(`app.py`, Flask)는 Pickle 미니앱으로 돌릴 때 개인 저장·온라인 기능을 담당했습니다.
APK에는 서버가 없으므로 `www/state.js`의 저장 계층을 **localStorage 백업형**으로 보완했습니다.

- **APK에서 그대로 동작**: 가챠(팩 뽑기·천장), AI 배틀, 도감, 덱 편집/자동 구성, 카드 강화, 일일 미션, 전적 — 모두 오프라인으로 진행되며 `localStorage`(`ep_*` 키)에 저장됩니다.
- 서버(`api/save`)가 응답하는 환경(예: Pickle 미니앱/웹 서버)에서는 기존처럼 서버 저장을 우선 사용합니다.
- **서버가 있어야 하는 온라인 전용 기능**: 친구 PvP 방 대전, 교환(trade), 원더픽, 덱 슬롯 서버 저장, 출석 체크, 칭호/프로필, 도감 보상 수령, 배틀 히스토리 서버 기록.
  APK에서는 해당 API 호출이 조용히 실패(`{ ok: false, offline: true }`)하도록 처리되어 게임 진행에 지장을 주지 않습니다.
- `www/features.js`, `www/pvp.js`의 `api()`는 네트워크 오류 시 reject 대신 `{ ok:false, offline:true }`를 돌려줍니다.

## 📋 원본(`element-pocket`)과 달라진 점

| 항목 | 원본 | 이 저장소 |
| --- | --- | --- |
| 앱/타이틀 이름 | 엘레멘트 포켓 (Element Pocket) | **둥켓몬 카드게임 (Dungket)** — `capacitor.config.json`, `package.json`, `README.md`, `www/index.html` |
| 타이틀 화면 | `assets/title-screen.jpg` + HTML 로고/스크림 + 버튼 즉시 표시 | 공식 포스터(ex_v5)를 3초간 그대로 → 입에서 `게임 시작` 버튼 팝 |
| 저장소 | 서버(`api/save`) 전용 `mem` | 서버 우선 + **localStorage 백업**(오프라인 APK 지원) |
| `app.py` | Flask 서버 | 저장소에서 제외 (APK는 정적 `www/`만 사용) |
| 런처 아이콘/스플래시 | Capacitor 기본 | `android-res/` (둥켓몬 포스터/아이콘) |

## 참고

- `package.json`의 Capacitor 버전을 `^7.6.11`로 고정한 이유: 최신 Capacitor 8/9는 각각 Node 22/24 이상이 필요합니다. 워크플로는 Node 20 + Java 17 기준으로 검증된 **Capacitor 7** (compileSdk 35, AGP 8.7.2, Gradle 8.11.1)을 사용합니다.
- debug APK는 테스트/개인 설치용 서명으로 빌드됩니다. 스토어 배포용 release 서명은 별도로 설정해야 합니다.
