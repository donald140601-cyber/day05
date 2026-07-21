// ============================================================
// 순수 로직 모음 — DOM/네트워크에 의존하지 않는 부분을 여기로 분리해
// 단위 테스트가 가능하도록 했습니다. main.js가 이 함수들을 가져다 씁니다.
// ============================================================

// 목록 개수 라벨: "3명"
export function memberCountLabel(rows) {
  return `${rows.length}명`
}

// 상태 표시 CSS 클래스. 'ok'가 아니면 모두 'bad' 취급.
export function statusClass(kind) {
  return `status status--${kind === 'ok' ? 'ok' : 'bad'}`
}

// 데이터가 없을 때 보여줄 안내 메시지
export function emptyStatusMessage(rows) {
  return rows.length === 0
    ? '연결 성공 (아직 데이터 없음 — 정책이 없으면 계속 0개입니다)'
    : '연결 성공'
}

// ISO 문자열을 한국어 로케일 날짜 문자열로 변환
export function formatDate(iso) {
  const d = new Date(iso)
  return d.toLocaleString('ko-KR', {
    month: 'numeric',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  })
}

// members 테이블 조회 (최신순). data 배열 또는 error를 담은 객체를 돌려줍니다.
export async function fetchMembers(supabase) {
  return supabase
    .from('members')
    .select('*')
    .order('created_at', { ascending: false })
}

// members 테이블에 한 줄 추가. 성공하면 true, 실패하면 error 메시지를 돌려줍니다.
export async function insertMember(supabase, name) {
  const { error } = await supabase.from('members').insert({ name })
  if (error) {
    return { ok: false, error: error.message }
  }
  return { ok: true }
}
