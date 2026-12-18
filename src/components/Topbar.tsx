import type { User } from "@supabase/supabase-js";
import { AppIcon } from "@/components/AppIcon";
import type { AuthMode } from "@/types/travel";

type TopbarProps = {
  user: User | null;
  onAddMemory: () => void;
  onAuthModeChange: (mode: AuthMode) => void;
};

export function Topbar({ user, onAddMemory, onAuthModeChange }: TopbarProps) {
  return (
    <header className="topbar">
      <div className="breadcrumb"><span>旅の記録</span><span className="breadcrumb-slash">/</span><strong>すべての思い出</strong></div>
      <div className="topbar-actions">
        <span className="privacy-label"><span className="privacy-dot" /> 自分だけの記録</span>
        {user ? (
          <button className="primary-button" type="button" onClick={onAddMemory}>
            <AppIcon name="camera" size={17} /> 思い出を追加
          </button>
        ) : (
          <button className="primary-button" type="button" onClick={() => onAuthModeChange("sign-in")}>
            ログイン <AppIcon name="arrow" size={16} />
          </button>
        )}
      </div>
    </header>
  );
}
