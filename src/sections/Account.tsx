import type { AccountData, WeddingData } from '../schema/wedding.schema';
import { hasValue } from '../schema/wedding.schema';
import type { SectionVisibility } from '../lib/visibility';
import { copyText } from '../lib/clipboard';
import { useToast } from '../hooks/useToast';
import { Section } from '../components/Section';
import { Accordion } from '../components/Accordion';
import styles from './Account.module.css';

interface AccountProps {
  data: WeddingData;
  visibility: SectionVisibility;
}

function AccountRows({
  accounts,
  onCopy,
}: {
  accounts: AccountData[];
  onCopy: (acc: AccountData) => void;
}) {
  return (
    <div className={styles.rows}>
      {accounts.map((acc, idx) => (
        <div key={`${acc.role}-${acc.number}-${idx}`} className={styles.row}>
          <div className={styles.info}>
            <p className={styles.owner}>
              <span className={styles.role}>{acc.role}</span>{' '}
              <strong>{hasValue(acc.name) ? acc.name : ''}</strong>
            </p>
            <p className={styles.number}>
              {acc.bank} {acc.number}
            </p>
          </div>

          <div className={styles.actions}>
            <button
              type="button"
              className={styles.copyBtn}
              onClick={() => onCopy(acc)}
              aria-label={`${acc.role} ${acc.bank} 계좌번호 복사`}
            >
              복사
            </button>
            {hasValue(acc.kakaopayUrl) && (
              <a
                href={acc.kakaopayUrl}
                target="_blank"
                rel="noopener noreferrer"
                className={styles.payLink}
              >
                송금
              </a>
            )}
          </div>
        </div>
      ))}
    </div>
  );
}

export function Account({ data, visibility }: AccountProps) {
  const { showToast } = useToast();

  if (!visibility.accounts) return null;

  const handleCopy = async (acc: AccountData) => {
    const text = `${acc.bank} ${acc.number}`;
    const copied = await copyText(text);
    showToast(
      copied ? '계좌번호가 복사되었습니다.' : '복사에 실패했습니다. 번호를 길게 눌러 복사해 주세요.',
      copied ? 'default' : 'error',
    );
  };

  return (
    <Section id="accounts" kicker="ACCOUNT" title="마음 전하실 곳">
      <p className={styles.notice}>{data.accounts.notice}</p>

      <div className={styles.groups}>
        {visibility.validGroomAccounts.length > 0 && (
          <Accordion title="신랑측 계좌번호">
            <AccountRows accounts={visibility.validGroomAccounts} onCopy={handleCopy} />
          </Accordion>
        )}

        {visibility.validBrideAccounts.length > 0 && (
          <Accordion title="신부측 계좌번호">
            <AccountRows accounts={visibility.validBrideAccounts} onCopy={handleCopy} />
          </Accordion>
        )}
      </div>
    </Section>
  );
}
