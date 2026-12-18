import type { User } from "@supabase/supabase-js";
import type { AuthMode } from "@/types/travel";

type MobileAccountPanelProps = {
  user: User | null;
  onSignOut: () => void;
  onAuthModeChange: (mode: AuthMode) => void;
};

export function MobileAccountPanel({ user, onSignOut, onAuthModeChange }: MobileAccountPanelProps) {
  return (
    <section className="mobile-account-panel" aria-label="アカウント">
      <p className="eyebrow">アカウント</p>
      {user ? (
        <>
          <h2>旅の記録を保存中</h2>
          <p className="mobile-account-email">{user.email}</p>
          <p className="mobile-account-description">保存した写真や場所は、このアカウントからいつでも確認できます。</p>
          <button className="primary-button" type="button" onClick={onSignOut}>ログアウト</button>
        </>
      ) : (
        <>
          <h2>旅の思い出を残そう</h2>
          <p className="mobile-account-description">ログインすると、写真や訪れた場所を自分だけの地図に保存できます。</p>
          <div className="mobile-account-actions">
            <button className="primary-button" type="button" onClick={() => onAuthModeChange("sign-in")}>ログイン</button>
            <button className="mobile-secondary-button" type="button" onClick={() => onAuthModeChange("sign-up")}>新規登録</button>
          </div>
        </>
      )}
    </section>
  );
}
