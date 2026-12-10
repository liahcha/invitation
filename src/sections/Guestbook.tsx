import { useCallback, useEffect, useState, type FormEvent } from 'react';
import type { WeddingData } from '../schema/wedding.schema';
import {
  createGuestbook,
  deleteGuestbook,
  getGuestbookCooldownRemaining,
  listGuestbook,
  markGuestbookPosted,
  type GuestbookItem,
} from '../lib/api';
import { formatShortDate } from '../lib/format';
import { useToast } from '../hooks/useToast';
import { Section } from '../components/Section';
import { Button } from '../components/Button';
import { SkeletonList } from '../components/Skeleton';
import styles from './Guestbook.module.css';

interface GuestbookProps {
  data: WeddingData;
  visible: boolean;
}

export function Guestbook({ data, visible }: GuestbookProps) {
  const { showToast } = useToast();
  const { pageSize, showList, requirePassword, maxLength } = data.features.guestbook;

  const [items, setItems] = useState<GuestbookItem[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(false);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [listError, setListError] = useState<string | null>(null);

  // Form states
  const [name, setName] = useState('');
  const [message, setMessage] = useState('');
  const [password, setPassword] = useState('');
  const [honey, setHoney] = useState('');
  const [formError, setFormError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [cooldown, setCooldown] = useState<number>(() => getGuestbookCooldownRemaining());

  // Delete modal
  const [deleteTarget, setDeleteTarget] = useState<GuestbookItem | null>(null);
  const [deletePw, setDeletePw] = useState('');
  const [deleteError, setDeleteError] = useState<string | null>(null);
  const [deleting, setDeleting] = useState(false);

  const fetchPage = useCallback(
    async (nextPage: number, append: boolean) => {
      if (!visible || !showList) return;
      if (append) setLoadingMore(true);
      else setLoading(true);
      setListError(null);

      const res = await listGuestbook(nextPage, pageSize);
      if (append) setLoadingMore(false);
      else setLoading(false);

      if (!res.ok) {
        setListError(res.message);
        return;
      }

      setItems((prev) => (append ? [...prev, ...res.data.items] : res.data.items));
      setTotal(res.data.total);
      setHasMore(res.data.hasMore);
      setPage(nextPage);
    },
    [pageSize, showList, visible],
  );

  useEffect(() => {
    if (!visible) return;
    void fetchPage(1, false);
  }, [fetchPage, visible, data.api.endpoint]);

  useEffect(() => {
    if (cooldown <= 0) return;
    const timer = window.setInterval(() => {
      const rem = getGuestbookCooldownRemaining();
      setCooldown(rem);
    }, 1000);
    return () => window.clearInterval(timer);
  }, [cooldown]);

  if (!visible) return null;

  const overLimit = message.length > maxLength;

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setFormError(null);

    const remaining = getGuestbookCooldownRemaining();
    if (remaining > 0) {
      setCooldown(remaining);
      setFormError(`잠시 후 (${remaining}초) 다시 작성할 수 있습니다.`);
      return;
    }

    const trimmedName = name.trim();
    const trimmedMsg = message.trim();
    if (!trimmedName || !trimmedMsg) {
      setFormError('이름과 축하 메시지를 모두 입력해 주세요.');
      return;
    }
    if (trimmedMsg.length > maxLength) {
      setFormError(`메시지는 최대 ${maxLength}자까지 입력할 수 있습니다.`);
      return;
    }
    if (requirePassword && password.trim().length < 4) {
      setFormError('삭제용 비밀번호 4자리 이상을 입력해 주세요.');
      return;
    }

    const tempId = `opt_${Date.now()}`;
    const todayStr = new Date().toISOString().slice(0, 10);
    const optimisticItem: GuestbookItem = {
      id: tempId,
      createdAt: todayStr,
      name: trimmedName,
      message: trimmedMsg,
      optimistic: true,
    };

    // 9.1 Optimistic UI
    setSubmitting(true);
    setItems((prev) => [optimisticItem, ...prev]);

    const res = await createGuestbook({
      name: trimmedName,
      message: trimmedMsg,
      password: password.trim(),
      honey: honey || undefined,
    });
    setSubmitting(false);

    if (!res.ok) {
      // 롤백 + 에러 토스트 (입력값은 보존 — FUNC-26)
      setItems((prev) => prev.filter((item) => item.id !== tempId));
      setFormError(res.message);
      showToast(res.message, 'error');
      return;
    }

    // 낙관적 항목 확정
    setItems((prev) =>
      prev.map((item) =>
        item.id === tempId ? { ...item, id: res.data.id, optimistic: false } : item,
      ),
    );
    setTotal((prev) => prev + 1);
    setName('');
    setMessage('');
    setPassword('');
    markGuestbookPosted();
    setCooldown(getGuestbookCooldownRemaining());
    showToast('축하 메시지가 등록되었습니다.');
  };

  const handleDeleteConfirm = async (e: FormEvent) => {
    e.preventDefault();
    if (!deleteTarget) return;
    setDeleteError(null);
    if (!deletePw.trim()) {
      setDeleteError('비밀번호를 입력해 주세요.');
      return;
    }

    setDeleting(true);
    const res = await deleteGuestbook(deleteTarget.id, deletePw.trim());
    setDeleting(false);

    if (!res.ok) {
      setDeleteError(res.message);
      return;
    }

    setItems((prev) => prev.filter((item) => item.id !== deleteTarget.id));
    setTotal((prev) => Math.max(0, prev - 1));
    setDeleteTarget(null);
    setDeletePw('');
    showToast('방명록 글이 삭제되었습니다.');
  };

  const remainingCount = Math.max(0, total - items.length);

  return (
    <Section id="guestbook" kicker="GUESTBOOK" title="축하의 마음을 남겨주세요">
      <form onSubmit={handleSubmit} noValidate className={styles.formCard}>
        {/* 허니팟 */}
        <div className="sr-only" aria-hidden="true">
          <label htmlFor="gb-website">웹사이트</label>
          <input
            id="gb-website"
            name="website"
            type="text"
            tabIndex={-1}
            autoComplete="off"
            value={honey}
            onChange={(e) => setHoney(e.target.value)}
          />
        </div>

        <div className={styles.rowInputs}>
          <div className={styles.field}>
            <label htmlFor="gb-name" className={styles.label}>
              이름
            </label>
            <input
              id="gb-name"
              type="text"
              maxLength={20}
              placeholder="이름"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className={styles.input}
            />
          </div>

          {requirePassword && (
            <div className={styles.field}>
              <label htmlFor="gb-password" className={styles.label}>
                비밀번호 (4자리)
              </label>
              <input
                id="gb-password"
                type="password"
                inputMode="numeric"
                maxLength={12}
                placeholder="삭제용 비밀번호"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className={styles.input}
              />
            </div>
          )}
        </div>

        <div className={styles.field}>
          <div className={styles.labelRow}>
            <label htmlFor="gb-message" className={styles.label}>
              축하 메시지
            </label>
            <span
              className={`${styles.counter} ${overLimit || message.length >= maxLength ? styles.counterWarn : ''}`}
              aria-live="polite"
            >
              {message.length}/{maxLength}
            </span>
          </div>
          <textarea
            id="gb-message"
            rows={3}
            placeholder="신랑·신부에게 따뜻한 축하를 남겨주세요"
            value={message}
            onChange={(e) => {
              const val = e.target.value;
              // FUNC-17: 300자 초과 차단
              if (val.length <= maxLength) {
                setMessage(val);
              }
            }}
            className={styles.textarea}
          />
        </div>

        {formError && (
          <p className={styles.error} role="alert">
            {formError}
          </p>
        )}

        <Button
          type="submit"
          variant="primary"
          fullWidth
          disabled={submitting || cooldown > 0}
        >
          {submitting
            ? '등록 중…'
            : cooldown > 0
              ? `${cooldown}초 후 다시 작성 가능`
              : '작성하기'}
        </Button>

        <p className={styles.privacy}>
          방명록은 청첩장에 공개됩니다. 전화번호 등 개인정보는 입력하지 말아 주세요.
        </p>
      </form>

      {showList && (
        <div className={styles.listWrap} data-testid="guestbook-list">
          {loading ? (
            <SkeletonList count={3} />
          ) : listError ? (
            <div className={styles.emptyBox}>
              <p className={styles.emptyText}>{listError}</p>
              <Button variant="outline" onClick={() => void fetchPage(1, false)}>
                다시 불러오기
              </Button>
            </div>
          ) : items.length === 0 ? (
            <div className={styles.emptyBox}>
              <p className={styles.emptyText}>첫 번째 축하 메시지를 남겨주세요.</p>
            </div>
          ) : (
            <>
              <ul className={styles.list}>
                {items.map((item) => (
                  <li
                    key={item.id}
                    className={`${styles.item} ${item.optimistic ? styles.optimistic : ''}`}
                  >
                    <div className={styles.itemHead}>
                      <strong className={styles.itemName}>{item.name}</strong>
                      <div className={styles.itemMeta}>
                        <time className={styles.itemDate}>{formatShortDate(item.createdAt)}</time>
                        {!item.optimistic && (
                          <button
                            type="button"
                            className={styles.moreBtn}
                            onClick={() => {
                              setDeleteTarget(item);
                              setDeletePw('');
                              setDeleteError(null);
                            }}
                            aria-label={`${item.name}님의 방명록 삭제`}
                          >
                            ⋯
                          </button>
                        )}
                      </div>
                    </div>
                    <p className={styles.itemMsg}>{item.message}</p>
                  </li>
                ))}
              </ul>

              {hasMore && (
                <div className={styles.loadMoreWrap}>
                  <Button
                    variant="outline"
                    fullWidth
                    disabled={loadingMore}
                    onClick={() => void fetchPage(page + 1, true)}
                  >
                    {loadingMore
                      ? '불러오는 중…'
                      : `더보기${remainingCount > 0 ? ` (${remainingCount})` : ''}`}
                  </Button>
                </div>
              )}
            </>
          )}
        </div>
      )}

      {deleteTarget && (
        <div
          className={styles.modalBackdrop}
          role="dialog"
          aria-modal="true"
          aria-label="방명록 삭제"
          onClick={(e) => {
            if (e.target === e.currentTarget) setDeleteTarget(null);
          }}
        >
          <form onSubmit={handleDeleteConfirm} className={styles.modalCard}>
            <h3 className={styles.modalTitle}>방명록 삭제</h3>
            <p className={styles.modalDesc}>
              작성 시 입력한 비밀번호를 입력해 주세요.
            </p>
            <label htmlFor="gb-delete-pw" className="sr-only">
              삭제 비밀번호
            </label>
            <input
              id="gb-delete-pw"
              type="password"
              inputMode="numeric"
              autoFocus
              placeholder="비밀번호"
              value={deletePw}
              onChange={(e) => setDeletePw(e.target.value)}
              className={styles.input}
            />
            {deleteError && (
              <p className={styles.error} role="alert">
                {deleteError}
              </p>
            )}
            <div className={styles.modalActions}>
              <Button variant="outline" onClick={() => setDeleteTarget(null)} fullWidth>
                취소
              </Button>
              <Button type="submit" variant="primary" disabled={deleting} fullWidth>
                {deleting ? '삭제 중…' : '삭제하기'}
              </Button>
            </div>
          </form>
        </div>
      )}
    </Section>
  );
}
