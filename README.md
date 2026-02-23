# School-Lunch - upload school lunch to instagram

This is a program that automatically uploads school meals to Instagram(data from "나이스 교육정보 개방 포털").

## Usage

Install packages

```bash
npm install
```

### 나이스 API 인증키 발급

1. [나이스 교육정보 개방 포털](https://open.neis.go.kr/)에 접속하여 회원가입
2. 인증키 발급 신청 (웹앱 개발 목적 선택)
3. 학교 정보 조회 API로 학교 코드 확인
   - 교육청 코드(ATPT_OFCDC_SC_CODE)와 학교 코드(SD_SCHUL_CODE) 확인 필요

### 환경 변수 설정

`.env` 파일에 다음 정보를 입력하세요:

```env
ID=(Instagram ID)
PASSWORD=(Instagram Password)
NEIS_API_KEY=(나이스 API 인증키)
ATPT_OFCDC_SC_CODE=(교육청 코드, 예: I10, B10 등)
SD_SCHUL_CODE=(학교 코드, 7자리 숫자)
```

### 학교 코드 찾기

나이스 포털에서 학교 정보 조회 API를 사용하거나, [학교알리미](https://www.schoolinfo.go.kr/)에서 학교 코드를 확인할 수 있습니다.

### 실행

```bash
npm run start
```

또는 개발 모드 (파일 변경 시 자동 재시작):

```bash
npm run dev
```

## 자동화 (Windows)

### 1. 수동 실행
- **start.bat** 더블클릭 → 콘솔 창이 뜨며 실행 (창 닫으면 종료)
- **start-background.vbs** 더블클릭 → 창 없이 백그라운드 실행 (종료하려면 작업 관리자에서 `node` 프로세스 종료)

### 2. PC 켜질 때 자동 실행 (작업 스케줄러)

1. **작업 스케줄러** 열기  
   - `Win + R` → `taskschd.msc` 입력 → Enter

2. **기본 작업 만들기**
   - 오른쪽 "기본 작업 만들기" 클릭
   - 이름: `School Lunch` (원하는 이름)
   - 다음 → **트리거**: "컴퓨터가 시작할 때" 또는 "내가 로그온할 때" 선택
   - 다음 → **동작**: "프로그램 시작" 선택
   - **프로그램/스크립트**:  
     `C:\Users\희강\Desktop\school-lunch-master\start-background.vbs`  
     (또는 `start.bat`으로 창 보이게 실행)
   - **시작 위치**: `C:\Users\희강\Desktop\school-lunch-master`
   - 마침

3. (선택) **고급 설정**
   - 만든 작업 더블클릭 → "가장 높은 권한으로 실행" 필요 시 체크
   - "다음 사용자가 로그온할 때만 실행" 확인

이렇게 하면 PC를 켤 때마다 급식 봇이 자동으로 실행되고, 10분마다 급식을 확인해 Instagram에 올립니다.

---

## PC 없이 실행하기 (추천)

PC를 항상 켜 둘 수 없을 때는 **GitHub Actions**로 매일 정해진 시간에만 실행할 수 있습니다.

### 방법 1: GitHub Actions (무료, 매일 1회)

**상세 단계별 가이드:** [docs/GITHUB-SETUP.md](docs/GITHUB-SETUP.md)

1. **이 프로젝트를 GitHub에 올리기**
   - GitHub에서 새 저장소 만들고, 이 폴더를 push
   - **NotoSansKR-Regular.ttf** 파일도 반드시 포함해서 올리기

2. **Secrets 설정**
   - 저장소 페이지 → Settings → Secrets and variables → Actions
   - "New repository secret"로 아래 5개 추가:

   | Name | 값 (예시) |
   |------|-----------|
   | `INSTAGRAM_ID` | 인스타그램 아이디 |
   | `INSTAGRAM_PASSWORD` | 인스타그램 비밀번호 |
   | `NEIS_API_KEY` | 나이스 API 인증키 |
   | `ATPT_OFCDC_SC_CODE` | 교육청 코드 (예: Q10) |
   | `SD_SCHUL_CODE` | 학교 코드 (예: 8490081) |

3. **실행 시간**
   - 기본: **한국 시간 오전 8시**에 매일 1회 실행
   - 변경하려면 `.github/workflows/school-lunch.yml` 안의 `cron` 값 수정  
     (예: `0 23 * * *` = UTC 23:00 = KST 08:00)

4. **수동 실행**
   - 저장소 → Actions → "School Lunch to Instagram" → "Run workflow" 버튼으로 언제든 한 번 실행 가능

**주의:** Instagram이 다른 지역(서버)에서 로그인되는 것을 의심할 수 있어, 가끔 보안 확인이 뜰 수 있습니다. 그때는 본인 확인 후 다시 실행하면 됩니다.

### 방법 2: 무료 클라우드 VM (24시간 실행)

- **Oracle Cloud Always Free**: 가입 후 항상 무료 VM 1~2대 제공. 여기에 Node 설치 후 `npm run start` 실행해 두면 PC 없이 24시간 10분마다 동작.
- **Google Cloud / AWS 무료 체험** 등도 가능하나, 기간 제한이 있음.

로컬에서 한 번만 실행해 보기 (업로드 1회 후 종료):

```bash
npm run start:once
```

## 주의사항

- 프로그램은 10분마다 자동으로 실행됩니다
- 나이스 API는 매일 업데이트되므로, 당일 급식 정보는 보통 전날 오후에 확인 가능합니다
- API 트래픽 제한이 있을 수 있으니, 나이스 포털에서 확인하세요
- 자동 실행 시 PC가 꺼져 있으면 동작하지 않습니다. 24시간 실행하려면 PC를 켜 두거나, 별도 서버/라즈베리파이 등에서 실행하세요.
