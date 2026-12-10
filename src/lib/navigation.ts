/**
 * 청첩장 내 섹션 이동 헬퍼:
 * - 현재 URL 해시가 이미 동일한 섹션이어도 항상 부드럽게 스크롤
 * - 모달 닫힘 직후나 비동기 데이터 로드 직후에도 안정적으로 대상 섹션에 도달
 */
export function scrollToSection(target: string | null | undefined, behavior: ScrollBehavior = 'smooth'): boolean {
  if (!target || typeof document === 'undefined') return false;
  const id = target.replace(/^#/, '').trim();
  if (!id) return false;

  const el = document.getElementById(id);
  if (!el) return false;

  try {
    if (window.location.hash !== `#${id}`) {
      window.history.replaceState(null, '', `#${id}`);
    }
  } catch {
    // Ignore history API restrictions in sandboxed environments
  }

  if (typeof el.scrollIntoView === 'function') {
    el.scrollIntoView({ behavior, block: 'start' });
  }
  return true;
}
