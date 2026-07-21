import { createClient } from '@supabase/supabase-js'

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

const statusEl = document.getElementById('status')
const formEl = document.getElementById('form')
const nameEl = document.getElementById('name')
const submitEl = document.getElementById('submit')
const listEl = document.getElementById('list')
const countEl = document.getElementById('count')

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
  //
  // try로 감싸는 이유: supabase가 돌려주는 { error }는 서버가 응답한 오류만 담습니다.
  // 인터넷이 끊기거나 URL이 잘못되면 요청 자체가 "던져지는(throw)" 오류가 되는데,
  // 이걸 안 잡으면 화면은 "연결 확인 중…"에서 멈추고 오류는 콘솔로 조용히 사라집니다.
  try {
    const { data, error } = await supabase
      .from('members')
      .select('*')
      .order('created_at', { ascending: false })

    if (error) {
      setStatus('bad', `조회 실패: ${error.message}`)
      return
    }

    render(data)

    // 결과가 0개라도 성공은 성공입니다.
    // 다만 RLS 정책을 안 만들면 항상 0개가 나오니, 그 힌트를 같이 보여줍니다.
    if (data.length === 0) {
      setStatus('ok', '연결 성공 (아직 데이터 없음 — 정책이 없으면 계속 0개입니다)')
    } else {
      setStatus('ok', '연결 성공')
    }
  } catch (err) {
    // 네트워크 오류 등 예외를 화면에 알리고, 위로 다시 던져 호출한 쪽도 알게 합니다.
    setStatus('bad', `조회 실패: ${errorMessage(err)}`)
    throw err
  }
}

// ============================================================
// 저장하기 — API의 "등록(insert)" 창구
// ============================================================
async function addMember(name) {
  // "members 테이블에 이 값 한 줄 넣어줘"
  try {
    const { error } = await supabase.from('members').insert({ name })

    if (error) {
      // RLS 정책이 없으면 대부분 여기서 막힙니다.
      setStatus('bad', `저장 실패: ${error.message}`)
      return false
    }
    return true
  } catch (err) {
    // 네트워크 오류처럼 던져지는 예외도 조용히 넘기지 않고 화면에 알립니다.
    setStatus('bad', `저장 실패: ${errorMessage(err)}`)
    return false
  }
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

function formatDate(iso) {
  const d = new Date(iso)
  return d.toLocaleString('ko-KR', {
    month: 'numeric',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  })
}

function setStatus(kind, text) {
  statusEl.textContent = text
  statusEl.className = `status status--${kind === 'ok' ? 'ok' : 'bad'}`
}

// 던져진 값이 항상 Error 라는 보장이 없어서, 안전하게 사람이 읽을 문구로 바꿔줍니다.
function errorMessage(err) {
  if (err instanceof Error) return err.message
  return String(err)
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

  // finally로 버튼 복구를 보장합니다.
  // 이게 없으면 loadMembers/addMember가 예외를 던졌을 때 버튼이 '저장 중…'에서
  // 영영 멈추고, 사용자는 원인도 모른 채 다시 시도할 수 없게 됩니다.
  try {
    const ok = await addMember(name)
    if (ok) {
      nameEl.value = ''
      await loadMembers()
    }
  } finally {
    submitEl.disabled = false
    submitEl.textContent = '저장'
    nameEl.focus()
  }
})

// 페이지 열리자마자 목록 한 번 불러오기.
// loadMembers 안에서 예외가 화면에 표시되지만, 여기서도 catch로 받아
// "처리되지 않은 Promise 거부"가 콘솔로 조용히 새어나가지 않게 막습니다.
loadMembers().catch(() => {})
