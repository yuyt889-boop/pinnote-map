import type { User } from "@supabase/supabase-js";
import Image from "next/image";
import { AppIcon } from "@/components/AppIcon";
import type { AuthMode } from "@/types/travel";

type TopbarProps = {
  user: User | null;
  activeTab: "map" | "memories" | "account";
  onAddMemory: () => void;
  onAuthModeChange: (mode: AuthMode) => void;
};

export function Topbar({ user, activeTab, onAddMemory, onAuthModeChange }: TopbarProps) {
  return (
    <header className="topbar">
      <Image className="topbar-logo block md:hidden" src="/Code_Generated_Image.png" alt="PinNote" width={2302} height={586} priority />
      <div className="breadcrumb hidden md:flex">
        <span>{activeTab === "account" ? "アカウント" : activeTab === "memories" ? "コレクション" : "旅の記録"}</span>
        <span className="breadcrumb-slash">/</span>
        <strong>{activeTab === "account" ? "プロフィール" : activeTab === "memories" ? "思い出" : "すべての思い出"}</strong>
      </div>
      <div className="topbar-actions hidden md:flex">
        <span className="privacy-label"><span className="privacy-dot" /> 自分の記録</span>
        {activeTab !== "account" && user ? (
          <button className="primary-button" type="button" onClick={onAddMemory}>
            <AppIcon name="camera" size={17} /> 思い出を追加
          </button>
        ) : activeTab !== "account" ? (
          <button className="primary-button" type="button" onClick={() => onAuthModeChange("sign-in")}>
            ログイン <AppIcon name="arrow" size={16} />
          </button>
        ) : null}
      </div>
    </header>
  );
}
