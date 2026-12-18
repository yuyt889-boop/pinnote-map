import type { FormEvent } from "react";
import { AppIcon } from "@/components/AppIcon";
import type { AuthMode } from "@/types/travel";

type AuthDialogProps = {
  mode: AuthMode;
  email: string;
  password: string;
  busy: boolean;
  setupNeeded: boolean;
  onEmailChange: (value: string) => void;
  onPasswordChange: (value: string) => void;
  onSubmit: (event: FormEvent<HTMLFormElement>) => void;
  onClose: () => void;
  onModeChange: (mode: AuthMode) => void;
};

export function AuthDialog({
  mode,
  email,
  password,
  busy,
  setupNeeded,
  onEmailChange,
  onPasswordChange,
  onSubmit,
  onClose,
  onModeChange,
}: AuthDialogProps) {
  return (
    <div className="modal-backdrop" onMouseDown={(event) => {
      if (event.target === event.currentTarget) onClose();
    }}>
      <section className="dialog-card" role="dialog" aria-modal="true" aria-labelledby="auth-title">
        <button className="dialog-close" type="button" aria-label="閉じる" onClick={onClose}><AppIcon name="close" /></button>
        <span className="dialog-mark"><AppIcon name="pin" size={23} /></span>
        <p className="eyebrow">あなただけの旅の記録</p>
        <h2 id="auth-title">{mode === "sign-in" ? "おかえりなさい。" : "旅の思い出を残そう。"}</h2>
        <p className="dialog-copy">{mode === "sign-in" ? "ログインして、保存した場所を見てみましょう。" : "お気に入りの場所を記録する、あなただけの地図を作りましょう。"}</p>
        <form className="dialog-form" onSubmit={onSubmit}>
          <label htmlFor="email">メールアドレス</label>
          <input id="email" type="email" autoComplete="email" value={email} onChange={(event) => onEmailChange(event.target.value)} required />
          <label htmlFor="password">パスワード</label>
          <input id="password" type="password" autoComplete={mode === "sign-in" ? "current-password" : "new-password"} minLength={6} value={password} onChange={(event) => onPasswordChange(event.target.value)} required />
          <button className="primary-button dialog-submit" type="submit" disabled={busy || setupNeeded}>{busy ? "処理中…" : mode === "sign-in" ? "ログイン" : "アカウントを作成"} <AppIcon name="arrow" size={16} /></button>
        </form>
        {setupNeeded && <p className="dialog-hint">先にSupabaseのURLと公開キーを<code>.env.local</code>に設定してください。</p>}
        <p className="dialog-switch">
          {mode === "sign-in" ? "初めてご利用ですか？" : "すでにアカウントをお持ちですか？"}{" "}
          <button type="button" onClick={() => onModeChange(mode === "sign-in" ? "sign-up" : "sign-in")}>
            {mode === "sign-in" ? "新規登録" : "ログイン"}
          </button>
        </p>
      </section>
    </div>
  );
}
