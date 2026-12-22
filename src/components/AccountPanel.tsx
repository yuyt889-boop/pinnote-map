import type { User } from "@supabase/supabase-js";
import { AppIcon } from "@/components/AppIcon";
import type { AuthMode } from "@/types/travel";

type AccountPanelProps = {
  user: User | null;
  savedCount: number;
  setupNeeded: boolean;
  onSignOut: () => void;
  onAuthModeChange: (mode: AuthMode) => void;
};

export function AccountPanel({
  user,
  savedCount,
  setupNeeded,
  onSignOut,
  onAuthModeChange,
}: AccountPanelProps) {
  return (
    <section className="account-panel" aria-labelledby="account-title">
      <header className="account-panel-heading">
        <p className="eyebrow">YOUR ACCOUNT</p>
        <h1 id="account-title">アカウント</h1>
        <p>ログイン状態や、保存した旅の思い出を確認できます。</p>
      </header>
      {setupNeeded && (
        <div className="account-setup-note" role="status">
          アカウント機能を使うには、SupabaseのURLと公開キーを<code>.env.local</code>に設定してください。
        </div>
      )}
      {user ? (
        <>
          <div className="account-profile-card">
            <span className="account-avatar">{(user.email?.[0] ?? "Y").toUpperCase()}</span>
            <div className="account-profile-copy">
              <strong>{user.email || "メールアドレス未設定"}</strong>
              <span>ログイン中</span>
            </div>
            <span className="account-status"><span />有効</span>
          </div>
          <div className="account-summary">
            <div className="account-summary-card">
              <span>保存した思い出</span>
              <strong>{savedCount}</strong>
              <small>枚の写真を記録中</small>
            </div>
            <div className="account-summary-card">
              <span>公開範囲</span>
              <strong>自分だけ</strong>
              <small>写真と場所は非公開です</small>
            </div>
          </div>
          <div className="account-privacy-card">
            <AppIcon name="pin" size={19} />
            <div>
              <strong>思い出はプライベートに保存</strong>
              <p>保存した写真や場所は、このアカウントからのみ確認できます。</p>
            </div>
          </div>
          <div className="account-actions">
            <div>
              <strong>この端末からログアウト</strong>
              <p>次回利用時には、もう一度ログインしてください。</p>
            </div>
            <button className="account-sign-out" type="button" onClick={onSignOut}>ログアウト</button>
          </div>
        </>
      ) : (
        <>
          <div className="account-guest-card">
            <span className="account-avatar account-avatar-guest"><AppIcon name="user" size={24} /></span>
            <h2>自分だけの旅の地図を作ろう</h2>
            <p>ログインすると、写真や訪れた場所を保存して、いつでも振り返ることができます。</p>
            <div className="account-guest-actions">
              <button className="primary-button" type="button" disabled={setupNeeded} onClick={() => onAuthModeChange("sign-in")}>ログイン</button>
              <button className="account-secondary-button" type="button" disabled={setupNeeded} onClick={() => onAuthModeChange("sign-up")}>新規登録</button>
            </div>
          </div>
        </>
      )}
    </section>
  );
}
