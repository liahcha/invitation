declare global {
  interface Window {
    Kakao?: {
      isInitialized: () => boolean;
      init: (key: string) => void;
      Share?: {
        sendDefault: (options: Record<string, unknown>) => void;
      };
    };
  }
}

const KAKAO_SDK_URL = 'https://t1.kakaocdn.net/kakao_js_sdk/2.7.2/kakao.min.js';

let sdkPromise: Promise<void> | null = null;

/** P-06: 카카오 SDK는 공유 버튼 탭 시 동적 로드 */
function loadKakaoSdk(): Promise<void> {
  if (typeof window === 'undefined') return Promise.reject(new Error('No window'));
  if (window.Kakao) return Promise.resolve();
  if (sdkPromise) return sdkPromise;

  sdkPromise = new Promise((resolve, reject) => {
    const script = document.createElement('script');
    script.src = KAKAO_SDK_URL;
    script.async = true;
    script.onload = () => resolve();
    script.onerror = () => {
      sdkPromise = null;
      reject(new Error('카카오 SDK 로드 실패'));
    };
    document.head.appendChild(script);
  });

  return sdkPromise;
}

export interface KakaoShareParams {
  kakaoJsKey: string;
  title: string;
  description: string;
  imageUrl: string;
  pageUrl: string;
}

export async function shareKakao(params: KakaoShareParams): Promise<{ ok: boolean; message?: string }> {
  try {
    await loadKakaoSdk();
    const Kakao = window.Kakao;
    if (!Kakao || !Kakao.Share) {
      return { ok: false, message: '카카오톡 공유를 불러오지 못했습니다.' };
    }
    if (!Kakao.isInitialized()) {
      Kakao.init(params.kakaoJsKey);
    }
    Kakao.Share.sendDefault({
      objectType: 'feed',
      content: {
        title: params.title,
        description: params.description,
        imageUrl: params.imageUrl,
        link: {
          mobileWebUrl: params.pageUrl,
          webUrl: params.pageUrl,
        },
      },
      buttons: [
        {
          title: '청첩장 보기',
          link: {
            mobileWebUrl: params.pageUrl,
            webUrl: params.pageUrl,
          },
        },
      ],
    });
    return { ok: true };
  } catch {
    return { ok: false, message: '카카오톡 공유 중 오류가 발생했습니다.' };
  }
}
