# GitHub Actions로 급식 봇 설정하기

PC를 켜 두지 않아도, GitHub에서 **매일 정해진 시간**에 급식을 Instagram에 올려 줍니다.

---

## 1단계: GitHub 계정 & 저장소 만들기

### 1-1. GitHub 가입 (이미 있으면 건너뛰기)
- https://github.com 접속
- **Sign up**으로 이메일로 가입

### 1-2. 새 저장소 만들기
1. 로그인 후 오른쪽 위 **+** → **New repository**
2. **Repository name**: `school-lunch` (원하는 이름)
3. **Public** 선택
4. **Add a README file** 체크 해제 (이미 로컬에 있음)
5. **Create repository** 클릭

---

## 2단계: 프로젝트 코드 올리기 (Push)

로컬 프로젝트 폴더에서 터미널(또는 PowerShell)을 열고 실행하세요.

### 2-1. Git이 없으면 설치
- https://git-scm.com/download/win 에서 Git 설치 후, 터미널을 다시 열기

### 2-2. 프로젝트 폴더로 이동
```bash
cd C:\Users\희강\Desktop\school-lunch-master
```

### 2-3. Git 저장소로 만들기 (처음 한 번만)
```bash
git init
```

### 2-4. 올릴 파일 추가
```bash
git add .
```
- `.env`는 `.gitignore`에 있어서 **자동으로 제외**됩니다 (비밀번호가 안 올라감)

### 2-5. NotoSansKR-Regular.ttf 포함 여부 확인
- **NotoSansKR-Regular.ttf**가 프로젝트 폴더에 있어야 합니다.
- 없으면 추가: `git add NotoSansKR-Regular.ttf`

### 2-6. 첫 커밋
```bash
git commit -m "Add school lunch bot"
```

### 2-7. GitHub 저장소 연결
- 1단계에서 만든 저장소 주소로 바꾸세요.  
  예: `https://github.com/내아이디/school-lunch.git`
```bash
git remote add origin https://github.com/내아이디/school-lunch.git
```

### 2-8. 올리기
```bash
git branch -M main
git push -u origin main
```
- GitHub 로그인 창이 뜨면 로그인 (또는 토큰 입력)

---

## 3단계: Secrets 설정 (비밀 정보)

GitHub에서 **비밀번호·API키**를 안전하게 넣어 줍니다.

1. 저장소 페이지에서 위 메뉴 **Settings** 클릭
2. 왼쪽 아래 **Secrets and variables** → **Actions** 클릭
3. **New repository secret** 버튼 클릭
4. 아래 5개를 **하나씩** 추가 (Name 정확히, Value에 실제 값)

| Name (정확히 입력) | Value (본인 값) |
|-------------------|----------------|
| `INSTAGRAM_ID` | 인스타그램 로그인 아이디 |
| `INSTAGRAM_PASSWORD` | 인스타그램 비밀번호 |
| `NEIS_API_KEY` | 나이스 API 인증키 |
| `ATPT_OFCDC_SC_CODE` | 교육청 코드 (예: Q10) |
| `SD_SCHUL_CODE` | 학교 코드 (예: 8490081) |

- Name은 대소문자 구분하므로 **그대로** 입력
- Value는 `.env`에 넣었던 값과 동일하게

---

## 4단계: 실행 시간 확인/변경

- **기본**: 매일 **한국 시간 오전 8시**에 1회 실행
- 변경하려면:
  1. 저장소에서 `.github/workflows/school-lunch.yml` 파일 열기
  2. **연필 아이콘(Edit)** 클릭
  3. `cron: '0 23 * * *'` 부분 수정  
     - 한국시간 8시 = UTC 23시 → `0 23 * * *`  
     - 한국시간 7시 = UTC 22시 → `0 22 * * *`  
     - 한국시간 9시 = UTC 0시(다음날) → `0 0 * * *`
  4. **Commit changes**로 저장

---

## 5단계: 동작 확인

### 자동 실행 (매일)
- 설정한 시간이 되면 자동으로 실행됩니다.
- **Actions** 탭에서 실행 기록을 볼 수 있습니다.

### 수동 실행 (테스트용)
1. 저장소 페이지에서 위 메뉴 **Actions** 클릭
2. 왼쪽에서 **School Lunch to Instagram** 워크플로 선택
3. 오른쪽 **Run workflow** → **Run workflow** 버튼 클릭
4. 몇 분 후 새로 고침하면 실행 결과(초록 체크 / 빨간 X)가 보입니다.
5. 성공 시 Instagram에 급식 게시물이 올라갑니다.

### 실패했을 때
- **Actions** → 실패한 실행 클릭 → 실패한 단계(빨간 X) 클릭
- 로그에서 에러 메시지 확인
- 흔한 원인: Secrets 이름 오타, 폰트 파일 없음, 인스타/나이스 로그인 오류

---

## 요약 체크리스트

- [ ] GitHub 저장소 생성
- [ ] 로컬 코드 push (NotoSansKR-Regular.ttf 포함)
- [ ] Secrets 5개 등록 (INSTAGRAM_ID, INSTAGRAM_PASSWORD, NEIS_API_KEY, ATPT_OFCDC_SC_CODE, SD_SCHUL_CODE)
- [ ] Actions에서 "Run workflow"로 한 번 수동 실행 테스트
- [ ] 매일 정해진 시간에 자동 실행되는지 다음 날 확인

이후에는 PC를 켜 두지 않아도 매일 설정한 시간에 급식이 자동으로 올라갑니다.
