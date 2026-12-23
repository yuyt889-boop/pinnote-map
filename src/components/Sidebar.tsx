import Image from "next/image";
import type { User } from "@supabase/supabase-js";
import { AppIcon } from "@/components/AppIcon";
import type { AuthMode } from "@/types/travel";

type SidebarProps = {
  user: User | null;
  savedCount: number;
  mobileTab: "map" | "memories" | "account";
  onTabChange: (tab: "map" | "memories" | "account") => void;
  onActivePhotoClear: () => void;
  onSignOut: () => void;
  onAuthModeChange: (mode: AuthMode) => void;
};

export function Sidebar({
  user,
  savedCount,
  mobileTab,
  onTabChange,
  onActivePhotoClear,
  onSignOut,
  onAuthModeChange,
}: SidebarProps) {
  return (
    <aside className="sidebar hidden md:flex">
      <a className="brand" href="#" aria-label="PinNote ホーム">
        <Image
          className="brand-logo"
          src="/Code_Generated_Image.png"
          alt=""
          width={2302}
          height={586}
          loading="eager"
          fetchPriority="high"
        />
      </a>
      <div className="sidebar-label">あなたの旅の記録</div>
      <button className={`nav-item${mobileTab === "map" ? " nav-item-active" : ""}`} type="button" aria-pressed={mobileTab === "map"} onClick={() => onTabChange("map")}>
        <AppIcon name="compass" size={19} /><span>マップ</span><span className="nav-count">{savedCount}</span>
      </button>
      <div className="sidebar-divider" />
      <div className="collection-heading"><span className="sidebar-label">コレクション</span></div>
      <button className={`collection-item${mobileTab === "memories" ? " nav-item-active" : ""}`} type="button" aria-pressed={mobileTab === "memories"} onClick={() => {
        onActivePhotoClear();
        onTabChange("memories");
      }}>
        <AppIcon name="camera" size={18} /><span>思い出</span><span className="collection-count">{savedCount}</span>
      </button>
      <button className={`account-nav${mobileTab === "account" ? " nav-item-active" : ""}`} type="button" aria-pressed={mobileTab === "account"} onClick={() => onTabChange("account")}>
        <AppIcon name="user" size={19} /><span>アカウント</span>
      </button>
      <div className="sidebar-bottom">
        <div className="sidebar-tip">
          <span className="tip-icon">✳</span>
          <p>訪れた場所には物語がある。<br /><strong>大切な思い出を残そう。</strong></p>
        </div>
        {user ? (
          <div className="profile-row">
            <span className="avatar">{(user.email?.[0] ?? "Y").toUpperCase()}</span>
            <span className="profile-email">{user.email}</span>
            <button className="sign-out" type="button" onClick={onSignOut}>ログアウト</button>
          </div>
        ) : (
          <button className="sidebar-login" type="button" onClick={() => onAuthModeChange("sign-in")}>
            <span className="avatar">Y</span><span>ログイン</span>
          </button>
        )}
      </div>
    </aside>
  );
}
