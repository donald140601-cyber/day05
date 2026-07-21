// ============================================================
// 공통 유틸 — 여러 곳에서 똑같이 반복되던 코드를 한군데로 모았습니다.
// ============================================================

// DOM 요소 하나 가져오기 — document.getElementById 의 짧은 이름.
export const $ = (id) => document.getElementById(id)

// 날짜를 "7. 21. 오전 02:21" 같은 사람이 읽는 형태로.
export function formatDate(iso) {
  const d = new Date(iso)
  return d.toLocaleString('ko-KR', {
    month: 'numeric',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  })
}

// 상태 배너에 글자/색을 바꾸는 함수를 만들어 돌려줍니다.
// (어떤 요소에 표시할지 한 번만 정해두고 계속 재사용)
export function createStatus(el) {
  return (kind, text) => {
    el.textContent = text
    el.className = `status status--${kind === 'ok' ? 'ok' : 'bad'}`
  }
}

// Supabase 응답의 { error } 처리 패턴을 한군데로.
// 에러가 있으면 상태 배너에 "<라벨> 실패: <메시지>" 를 찍고 true 를 돌려줍니다.
export function reportError(result, setStatus, label) {
  if (result.error) {
    setStatus('bad', `${label} 실패: ${result.error.message}`)
    return true
  }
  return false
}
