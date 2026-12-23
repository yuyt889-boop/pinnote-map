"use client";

import { AppIcon } from "@/components/AppIcon";

type BottomNavProps = {
  activeTab: "map" | "memories" | "account";
  onTabChange: (tab: "map" | "memories" | "account") => void;
};

export function BottomNav({ activeTab, onTabChange }: BottomNavProps) {
  return (
    <nav className="bottom-nav fixed inset-x-0 bottom-0 z-50 flex md:hidden" aria-label="メインナビゲーション">
      <button
        className={`bottom-nav-item${activeTab === "map" ? " bottom-nav-item-active" : ""}`}
        type="button"
        aria-current={activeTab === "map" ? "page" : undefined}
        onClick={() => onTabChange("map")}
      >
        <AppIcon name="home" size={20} />
        <span>ホーム</span>
      </button>
      <button className="bottom-nav-item" type="button" disabled title="検索機能は準備中です" aria-label="検索（準備中）">
        <AppIcon name="search" size={20} />
        <span>検索</span>
      </button>
      <button className="bottom-nav-item" type="button" disabled title="フィルター機能は準備中です" aria-label="フィルター（準備中）">
        <AppIcon name="filter" size={20} />
        <span>フィルター</span>
      </button>
      <button
        className={`bottom-nav-item${activeTab === "account" ? " bottom-nav-item-active" : ""}`}
        type="button"
        aria-current={activeTab === "account" ? "page" : undefined}
        onClick={() => onTabChange("account")}
      >
        <AppIcon name="user" size={20} />
        <span>プロフィール</span>
      </button>
    </nav>
  );
}
