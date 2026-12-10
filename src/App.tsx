import { lazy, Suspense, useEffect, useMemo, useState } from 'react';
import { useWeddingData } from './hooks/useWeddingData';
import { ToastProvider } from './hooks/useToast';
import { setApiTransport } from './lib/api';
import { computeSectionVisibility } from './lib/visibility';
import { hasValue } from './schema/wedding.schema';
import { InvitationView } from './InvitationView';
import { resolveFixture, type FixturePresetId } from './dev/fixtures';
import { createMockTransport } from './dev/mockApi';

const QaToolbar = lazy(() => import('./dev/QaToolbar'));

function isQaModeAllowed(): boolean {
  if (import.meta.env.DEV) return true;
  if (typeof window === 'undefined') return false;
  return new URLSearchParams(window.location.search).get('qa') === '1';
}

function getInitialPreset(): FixturePresetId {
  if (typeof window === 'undefined') return 'actual';
  const param = new URLSearchParams(window.location.search).get('preset');
  if (param === 'sample-full' || param === 'address-only' || param === 'minimal-tbd' || param === 'actual') {
    return param;
  }
  return 'actual';
}

function getInitialMock(): boolean {
  if (typeof window === 'undefined') return false;
  const params = new URLSearchParams(window.location.search);
  if (params.get('mock') === '0') return false;
  if (params.get('mock') === '1') return true;
  // 로컬 개발 환경에서는 Apps Script 배포 전에도 방명록·RSVP를 즉시 체험할 수 있도록 기본 활성
  return Boolean(import.meta.env.DEV);
}

export function App() {
  const qaAllowed = useMemo(() => isQaModeAllowed(), []);
  const state = useWeddingData();
  const [preset, setPreset] = useState<FixturePresetId>(() => (qaAllowed ? getInitialPreset() : 'actual'));
  const [mockApiEnabled, setMockApiEnabled] = useState<boolean>(() => (qaAllowed ? getInitialMock() : false));

  const realEndpointReady = state.status === 'ready' && hasValue(state.data.api.endpoint);
  const effectiveMock = qaAllowed && mockApiEnabled && !realEndpointReady;

  useEffect(() => {
    if (effectiveMock) {
      setApiTransport(createMockTransport());
    } else {
      setApiTransport(null);
    }
    return () => setApiTransport(null);
  }, [effectiveMock]);

  if (state.status === 'loading') {
    return (
      <div className="app-shell" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: '100dvh' }}>
        <p style={{ color: 'var(--color-text-secondary)', fontSize: '15px' }}>청첩장을 불러오는 중입니다…</p>
      </div>
    );
  }

  if (state.status === 'error') {
    return (
      <div className="app-shell" style={{ padding: '64px 24px', textAlign: 'center' }}>
        <h1 style={{ fontFamily: 'var(--font-serif)', fontSize: '20px', fontWeight: 400 }}>
          {state.message}
        </h1>
        {import.meta.env.DEV && state.details && (
          <pre
            style={{
              marginTop: '16px',
              padding: '12px',
              textAlign: 'left',
              fontSize: '12px',
              background: '#FFFFFF',
              border: '1px solid var(--color-line)',
              overflowX: 'auto',
            }}
          >
            {state.details}
          </pre>
        )}
      </div>
    );
  }

  const active = qaAllowed
    ? resolveFixture(preset, state.data, state.gallery)
    : { data: state.data, gallery: state.gallery };

  const visibility = computeSectionVisibility(active.data, active.gallery, {
    mockApiActive: effectiveMock,
  });

  return (
    <ToastProvider>
      <InvitationView
        key={`${preset}-${effectiveMock ? 'mock' : 'real'}`}
        data={active.data}
        gallery={active.gallery}
        mockApiActive={effectiveMock}
      />

      {qaAllowed && (
        <Suspense fallback={null}>
          <QaToolbar
            preset={preset}
            onPresetChange={setPreset}
            mockApiEnabled={effectiveMock}
            onToggleMockApi={setMockApiEnabled}
            visibility={visibility}
          />
        </Suspense>
      )}
    </ToastProvider>
  );
}

export default App;
