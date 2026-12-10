import { useState, type FormEvent } from 'react';
import type { WeddingData } from '../schema/wedding.schema';
import { hasValue } from '../schema/wedding.schema';
import { submitRsvp } from '../lib/api';
import { useToast } from '../hooks/useToast';
import { Section } from '../components/Section';
import { Button } from '../components/Button';
import styles from './Rsvp.module.css';

interface RsvpProps {
  data: WeddingData;
  visible: boolean;
}

export function Rsvp({ data, visible }: RsvpProps) {
  const { showToast } = useToast();
  const [side, setSide] = useState<'groom' | 'bride'>('groom');
  const [attend, setAttend] = useState<'Y' | 'N'>('Y');
  const [name, setName] = useState('');
  const [headcount, setHeadcount] = useState(1);
  const [meal, setMeal] = useState<'Y' | 'N'>('Y');
  const [phone, setPhone] = useState('');
  const [note, setNote] = useState('');
  const [honey, setHoney] = useState('');

  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  if (!visible) return null;

  const { deadline, askMeal, askHeadcount } = data.features.rsvp;

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    const trimmedName = name.trim();
    if (!trimmedName) {
      setErrorMsg('성함을 입력해 주세요.');
      return;
    }

    setSubmitting(true);
    const res = await submitRsvp({
      side,
      name: trimmedName,
      attend,
      headcount: attend === 'Y' && askHeadcount ? headcount : 1,
      meal: attend === 'Y' && askMeal ? meal : '-',
      phone: phone.trim() || undefined,
      note: note.trim() || undefined,
      honey: honey || undefined,
    });
    setSubmitting(false);

    if (!res.ok) {
      // FUNC-26: 네트워크 오류 시 입력값 보존
      setErrorMsg(res.message);
      showToast(res.message, 'error');
      return;
    }

    setSubmitted(true);
    showToast('참석 의사가 전달되었습니다.');
  };

  return (
    <Section id="rsvp" kicker="RSVP" title="참석 의사 전달">
      <div className={styles.card}>
        <p className={styles.intro}>
          축하의 마음으로 참석해 주시는 모든 분들을 귀하게 모실 수 있도록 참석 의사를 미리 전해 주세요.
          {hasValue(deadline) && (
            <span className={styles.deadline}> (회신 마감: {deadline})</span>
          )}
        </p>

        {submitted ? (
          <div className={styles.doneBox} data-testid="rsvp-success">
            <p className={styles.doneTitle}>참석 의사가 정상적으로 전달되었습니다.</p>
            <p className={styles.doneSub}>
              소중한 회신 감사드립니다. 변경 사항이 있다면 다시 제출해 주세요. (가장 최근 응답 기준으로 집계됩니다.)
            </p>
            <Button variant="outline" onClick={() => setSubmitted(false)}>
              응답 다시 작성하기
            </Button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} noValidate className={styles.form}>
            {/* 허니팟 필드 */}
            <div className="sr-only" aria-hidden="true">
              <label htmlFor="rsvp-company">회사명</label>
              <input
                id="rsvp-company"
                name="company"
                type="text"
                tabIndex={-1}
                autoComplete="off"
                value={honey}
                onChange={(e) => setHoney(e.target.value)}
              />
            </div>

            <fieldset className={styles.fieldset}>
              <legend className={styles.label}>구분</legend>
              <div className={styles.segment}>
                <button
                  type="button"
                  className={`${styles.segBtn} ${side === 'groom' ? styles.segActive : ''}`}
                  aria-pressed={side === 'groom'}
                  onClick={() => setSide('groom')}
                >
                  신랑측
                </button>
                <button
                  type="button"
                  className={`${styles.segBtn} ${side === 'bride' ? styles.segActive : ''}`}
                  aria-pressed={side === 'bride'}
                  onClick={() => setSide('bride')}
                >
                  신부측
                </button>
              </div>
            </fieldset>

            <fieldset className={styles.fieldset}>
              <legend className={styles.label}>참석 여부</legend>
              <div className={styles.segment}>
                <button
                  type="button"
                  className={`${styles.segBtn} ${attend === 'Y' ? styles.segActive : ''}`}
                  aria-pressed={attend === 'Y'}
                  onClick={() => setAttend('Y')}
                >
                  참석합니다
                </button>
                <button
                  type="button"
                  className={`${styles.segBtn} ${attend === 'N' ? styles.segActive : ''}`}
                  aria-pressed={attend === 'N'}
                  onClick={() => setAttend('N')}
                >
                  참석이 어렵습니다
                </button>
              </div>
            </fieldset>

            <div className={styles.field}>
              <label htmlFor="rsvp-name" className={styles.label}>
                성함 <span className={styles.req}>*</span>
              </label>
              <input
                id="rsvp-name"
                type="text"
                maxLength={20}
                required
                placeholder="성함을 입력해 주세요"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className={styles.input}
              />
            </div>

            {attend === 'Y' && askHeadcount && (
              <div className={styles.field}>
                <label htmlFor="rsvp-headcount" className={styles.label}>
                  참석 인원 (본인 포함)
                </label>
                <select
                  id="rsvp-headcount"
                  value={headcount}
                  onChange={(e) => setHeadcount(Number(e.target.value))}
                  className={styles.input}
                >
                  {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((n) => (
                    <option key={n} value={n}>
                      {n}명
                    </option>
                  ))}
                </select>
              </div>
            )}

            {attend === 'Y' && askMeal && (
              <fieldset className={styles.fieldset}>
                <legend className={styles.label}>식사 여부</legend>
                <div className={styles.segment}>
                  <button
                    type="button"
                    className={`${styles.segBtn} ${meal === 'Y' ? styles.segActive : ''}`}
                    aria-pressed={meal === 'Y'}
                    onClick={() => setMeal('Y')}
                  >
                    식사 예정
                  </button>
                  <button
                    type="button"
                    className={`${styles.segBtn} ${meal === 'N' ? styles.segActive : ''}`}
                    aria-pressed={meal === 'N'}
                    onClick={() => setMeal('N')}
                  >
                    식사 안 함
                  </button>
                </div>
              </fieldset>
            )}

            <div className={styles.field}>
              <label htmlFor="rsvp-phone" className={styles.label}>
                연락처 (선택)
              </label>
              <input
                id="rsvp-phone"
                type="tel"
                maxLength={20}
                placeholder="010-0000-0000"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className={styles.input}
              />
              <p className={styles.helper}>
                입력하신 연락처는 신랑·신부에게만 전달되며 예식 종료 후 파기됩니다.
              </p>
            </div>

            <div className={styles.field}>
              <label htmlFor="rsvp-note" className={styles.label}>
                전달 말씀 (선택)
              </label>
              <textarea
                id="rsvp-note"
                rows={2}
                maxLength={200}
                placeholder="동반인 안내나 전하실 말씀을 남겨주세요"
                value={note}
                onChange={(e) => setNote(e.target.value)}
                className={styles.textarea}
              />
            </div>

            {errorMsg && (
              <p className={styles.error} role="alert">
                {errorMsg}
              </p>
            )}

            <Button type="submit" variant="primary" fullWidth disabled={submitting}>
              {submitting ? '전달 중…' : '참석 의사 전달하기'}
            </Button>

            <p className={styles.duplicateNote}>
              중복 제출 시 가장 최근 응답 기준으로 집계됩니다.
            </p>
          </form>
        )}
      </div>
    </Section>
  );
}
