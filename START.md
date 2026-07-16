# 30분 실습 — 5단계 관통하기

만들 것: **이름 입력 → 저장 → 목록에 표시**. 딱 이것만 합니다.
목적은 앱이 아니라 **흐름을 눈으로 보는 것**입니다.

| 단계 | 내용 | 상태 |
|---|---|---|
| 1 | 컴퓨터에 폴더 | ✅ 됨 (`F:\ai-course\day05`) |
| 2 | GitHub 저장소 | ⬜ F단계에서 |
| 3 | 코드 | ✅ 만들어 둠 |
| 4 | Supabase 테이블 | ⬜ C단계에서 |
| 5 | 환경변수 | ⬜ D단계에서 |

---

## A. 라이브러리 설치 (2분)

먼저 VS Code에서 **이 폴더를 열어야 합니다** — `File → Open Folder` → `F:\ai-course\day05`

그 다음 터미널 열고 (`Ctrl` + `` ` ``):

```bash
npm install
```

> 이건 "이 앱이 쓰는 부품들 받아오기"입니다. `node_modules` 폴더가 생기는데,
> 용량이 커서 GitHub엔 안 올립니다. (`.gitignore`에 이미 넣어뒀습니다)

---

## B. Supabase 프로젝트 만들기 (5분)

1. https://supabase.com/dashboard 접속
2. **New project** 클릭
3. Name: `ai-test`, Region: **Northeast Asia (Seoul)** 선택
4. Database Password는 아무거나 정하고 **어딘가 적어두세요**
5. **Create new project** → 2분쯤 기다립니다

---

## C. 테이블 만들기 = 4단계 (3분)

대시보드 왼쪽 메뉴에서 **SQL Editor** (터미널 모양 아이콘) 클릭 →
`supabase-setup.sql` 파일 내용을 **통째로 복사해서 붙여넣고** → **Run**

> 지난번처럼 Table Editor에서 손으로 컬럼 하나씩 넣어도 되지만,
> SQL로 하면 **테이블 + 자물쇠 + 열쇠가 한 번에** 끝납니다.
> 파일을 열어보시면 어떤 줄이 뭘 하는지 주석으로 다 적어놨습니다.

성공하면 Table Editor에 `members` 테이블이 보입니다.

---

## D. 열쇠 가져오기 = 5단계 (3분)

1. 대시보드 왼쪽 아래 **⚙ Settings** → **API** 클릭
2. 값 2개를 복사합니다:

| 화면에 보이는 이름 | 어디에 붙여넣나 |
|---|---|
| **Project URL** | `.env.local` 의 `VITE_SUPABASE_URL=` 뒤 |
| **anon** `public` | `.env.local` 의 `VITE_SUPABASE_ANON_KEY=` 뒤 |

3. VS Code에서 `.env.local` 파일 열어서 `여기에_붙여넣기` 자리를 바꾸세요.

**결과는 이런 모양이 됩니다:**

```
VITE_SUPABASE_URL=https://abcdefgh.supabase.co
VITE_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ...
```

> ⚠️ 바로 아래 `service_role` 키도 보일 텐데 **손대지 마세요.** 그건 마스터키입니다.

---

## E. 실행 (1분)

```bash
npm run dev
```

터미널에 뜨는 `http://localhost:5173` 을 `Ctrl` + 클릭.

- 초록색 **"연결 성공"** → 5단계 전부 통과하신 겁니다
- 빨간색 → 아래 문제해결 참고

이름 넣고 저장 → 목록에 뜨면 완성입니다.
**Supabase 대시보드의 Table Editor를 새로고침해보세요. 방금 넣은 이름이 거기 있습니다.**
그게 이 실습의 핵심 장면입니다 — 내 브라우저에서 친 글자가 인터넷 창고에 들어간 것.

---

## F. GitHub에 올리기 = 2단계 (3분)

이 폴더는 아직 git 저장소가 아닙니다. **버튼 하나로 한 번에 됩니다.**

VS Code 왼쪽 **나뭇가지 아이콘**(Source Control) 클릭 →
**Publish to GitHub** 버튼 클릭

1. 저장소 이름은 `day05` 그대로 두기
2. **Private** 선택 (수업용이니 비공개 권장)
3. 올릴 파일 목록이 뜨면 전체 선택 → OK

이 버튼 하나가 세 가지를 한꺼번에 합니다:
`git init` (저장소 만들기) + GitHub에 원격 저장소 생성 + 첫 push.
터미널로 하면 명령어 5줄인데, 버튼이 대신 해줍니다.

**★ 여기서 반드시 확인하실 것:**
올릴 파일 목록에 **`.env.local`이 없어야 합니다.**
없다면 `.gitignore`가 제대로 일한 겁니다 — 열쇠는 내 컴퓨터에만 남았어요.
**만약 목록에 보이면 체크를 해제하고, 저에게 알려주세요.**

이후부터는 파일 고칠 때마다 → 메시지 입력 → **✓ Commit** → **Sync Changes**.

---

## 문제해결

| 증상 | 원인 | 해결 |
|---|---|---|
| "환경변수가 없습니다" | `.env.local` 미입력 | D단계 다시 / **서버 재시작 필수** |
| 저장은 되는데 목록이 0명 | RLS 정책 없음 | C단계 SQL 다시 실행 |
| "저장 실패: new row violates..." | RLS 정책 없음 | 위와 동일 |
| `npm` 명령어를 못 찾음 | Node.js 미설치 | https://nodejs.org 에서 LTS 설치 후 VS Code 재시작 |

> **`.env.local`을 고쳤으면 반드시 서버를 껐다 켜야 합니다.**
> 터미널에서 `Ctrl` + `C` → `npm run dev`.
> 환경변수는 시작할 때 딱 한 번만 읽습니다. 이걸 몰라서 30분 헤매는 사람 많습니다.

---

## 다 하고 나면

이 5단계가 **maeum이든 회사 홈페이지든 똑같이 반복**됩니다.
테이블 이름과 화면만 달라질 뿐, 뼈대는 방금 하신 그대로입니다.
