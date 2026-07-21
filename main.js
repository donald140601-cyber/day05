import { createClient } from '@supabase/supabase-js'
import { $, formatDate, createStatus, reportError } from './utils.js'

// ============================================================
// [5단계 중 5번] 환경변수 — "비밀번호 쪽지 읽어오기"
// ============================================================
// 여기에 키를 직접 적지 않습니다.
// .env.local 파일(쪽지)에 적어두고, 아래처럼 "이름"만 불러옵니다.
// import.meta.env = "쪽지 좀 보여줘" 라는 뜻입니다.
//
// VITE_ 로 시작하는 이름만 읽어올 수 있습니다. (Vite의 규칙)
const url = import.meta.env.VITE_SUPABASE_URL
const key = import.meta.env.VITE_SUPABASE_ANON_KEY

// members 테이블 이름 — 여러 곳에서 쓰므로 한군데에 모아둡니다.
const TABLE = 'members'

const statusEl = $('status')
const formEl = $('form')
const nameEl = $('name')
const submitEl = $('submit')
const listEl = $('list')
const countEl = $('count')

const setStatus = createStatus(statusEl)

// 쪽지가 비어 있으면 여기서 멈추고 알려줍니다.
if (!url || !key) {
  setStatus('bad', '환경변수가 없습니다 → .env.local 파일을 확인하세요')
  submitEl.disabled = true
  throw new Error('.env.local 에 VITE_SUPABASE_URL / VITE_SUPABASE_ANON_KEY 가 필요합니다')
}

// ============================================================
// [5단계 중 4번] Supabase 연결 — "창고 창구에 출입증 내밀기"
// ============================================================
const supabase = createClient(url, key)

// ============================================================
// 목록 불러오기 — API의 "조회(select)" 창구
// ============================================================
async function loadMembers() {
  // "members 테이블에서 전부 꺼내되, 최신순으로 줘"
  const result = await supabase
    .from(TABLE)
    .select('*')
    .order('created_at', { ascending: false })

  if (reportError(result, setStatus, '조회')) return

  const { data } = result
  render(data)

  // 결과가 0개라도 성공은 성공입니다.
  // 다만 RLS 정책을 안 만들면 항상 0개가 나오니, 그 힌트를 같이 보여줍니다.
  if (data.length === 0) {
    setStatus('ok', '연결 성공 (아직 데이터 없음 — 정책이 없으면 계속 0개입니다)')
  } else {
    setStatus('ok', '연결 성공')
  }
}

// ============================================================
// 저장하기 — API의 "등록(insert)" 창구
// ============================================================
async function addMember(name) {
  // "members 테이블에 이 값 한 줄 넣어줘"
  // RLS 정책이 없으면 대부분 여기서 막힙니다.
  const result = await supabase.from(TABLE).insert({ name })

  return !reportError(result, setStatus, '저장')
}

// ============================================================
// 화면 그리기
// ============================================================
function render(rows) {
  countEl.textContent = `${rows.length}명`

  if (rows.length === 0) {
    listEl.innerHTML = '<li class="empty">아직 아무도 없습니다.</li>'
    return
  }

  listEl.innerHTML = rows
    .map(
      (row) => `
      <li class="item">
        <span class="item__name"></span>
        <time class="item__time">${formatDate(row.created_at)}</time>
      </li>`
    )
    .join('')

  // 이름은 textContent로 넣습니다 (사용자 입력을 HTML로 해석하지 않게 — 보안)
  listEl.querySelectorAll('.item__name').forEach((el, i) => {
    el.textContent = rows[i].name
  })
}

// ============================================================
// 버튼 눌렀을 때
// ============================================================
formEl.addEventListener('submit', async (e) => {
  e.preventDefault()

  const name = nameEl.value.trim()
  if (!name) return

  submitEl.disabled = true
  submitEl.textContent = '저장 중…'

  const ok = await addMember(name)
  if (ok) {
    nameEl.value = ''
    await loadMembers()
  }

  submitEl.disabled = false
  submitEl.textContent = '저장'
  nameEl.focus()
})

// 페이지 열리자마자 목록 한 번 불러오기
loadMembers()
