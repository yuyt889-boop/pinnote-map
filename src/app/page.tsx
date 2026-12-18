"use client";

import type { SupabaseClient, User } from "@supabase/supabase-js";
import { FormEvent, useEffect, useMemo, useState } from "react";
import { createSupabaseBrowserClient } from "@/lib/supabase";
import { AuthDialog } from "@/components/AuthDialog";
import { UploadDialog } from "@/components/UploadDialog";
import { Sidebar } from "@/components/Sidebar";
import { Topbar } from "@/components/Topbar";
import { MobileAccountPanel } from "@/components/MobileAccountPanel";
import { MapPanel, initialCenter } from "@/components/MapPanel";
import { MemoriesPanel } from "@/components/MemoriesPanel";
import type { AuthMode, Coordinates, Photo } from "@/types/travel";

const maxFileSize = 10 * 1024 * 1024;
const allowedTypes = ["image/jpeg", "image/png", "image/webp"];
const googleMapsKey = process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY ?? "";

export default function Home() {
  const supabase = useMemo<SupabaseClient | null>(() => {
    return createSupabaseBrowserClient();
  }, []);

  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(!supabase);
  const [photos, setPhotos] = useState<Photo[]>([]);
  const [selectedLocation, setSelectedLocation] = useState<Coordinates | null>(null);
  const [activePhoto, setActivePhoto] = useState<Photo | null>(null);
  const [authMode, setAuthMode] = useState<AuthMode | null>(null);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [caption, setCaption] = useState("");
  const [uploadFile, setUploadFile] = useState<File | null>(null);
  const [showUploader, setShowUploader] = useState(false);
  // スマホ下部ナビで表示する画面を切り替える。
  const [mobileTab, setMobileTab] = useState<"map" | "memories" | "account">("map");
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState("");
  const [errorMessage, setErrorMessage] = useState("");
  const [refreshKey, setRefreshKey] = useState(0);

  useEffect(() => {
    if (!supabase) return;

    let active = true;
    supabase.auth.getSession().then(({ data, error }) => {
      if (!active) return;
      if (error) setErrorMessage(`ログイン状態を確認できませんでした: ${error.message}`);
      setUser(data.session?.user ?? null);
      setAuthReady(true);
    });

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null);
      if (!session) setPhotos([]);
      setNotice("");
      setErrorMessage("");
    });

    return () => {
      active = false;
      subscription.unsubscribe();
    };
  }, [supabase]);

  useEffect(() => {
    if (!supabase || !user) return;

    let active = true;
    void (async () => {
      const { data, error } = await supabase
        .from("photos")
        .select("id, caption, latitude, longitude, inserted_at, storage_path")
        .eq("user_id", user.id)
        .order("inserted_at", { ascending: false });

      if (!active) return;
      if (error) {
        setErrorMessage(`写真を読み込めませんでした: ${error.message}`);
        return;
      }

      const results = await Promise.all(
        (data ?? []).map(async (photo) => {
          const { data: signed, error: signedError } = await supabase.storage
            .from("travel-photos")
            .createSignedUrl(photo.storage_path, 3600);
          if (signedError) {
            setErrorMessage(`保存した写真を開けませんでした: ${signedError.message}`);
            return null;
          }
          return { ...photo, signedUrl: signed.signedUrl } as Photo;
        }),
      );
      if (active) setPhotos(results.filter((photo): photo is Photo => photo !== null));
    })();

    return () => {
      active = false;
    };
  }, [supabase, user, refreshKey]);

  async function handleAuth(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!supabase) return;
    setBusy(true);
    setErrorMessage("");
    setNotice("");

    const result = authMode === "sign-up"
      ? await supabase.auth.signUp({ email, password })
      : await supabase.auth.signInWithPassword({ email, password });

    setBusy(false);
    if (result.error) {
      setErrorMessage(`認証に失敗しました: ${result.error.message}`);
      return;
    }
    if (authMode === "sign-up" && !result.data.session) {
      setNotice("確認メールを受信トレイで確認し、メールアドレスを認証してからログインしてください。");
    } else {
      setNotice("ログインしました。旅の思い出をご覧いただけます。");
    }
    setAuthMode(null);
    setPassword("");
  }

  async function handleSignOut() {
    if (!supabase) return;
    const { error } = await supabase.auth.signOut();
    if (error) setErrorMessage(`ログアウトできませんでした: ${error.message}`);
  }

  async function handleUpload(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!supabase || !user || !uploadFile || !selectedLocation) return;
    if (!allowedTypes.includes(uploadFile.type)) {
      setErrorMessage("JPEG、PNG、WebP形式の画像を選択してください。");
      return;
    }
    if (uploadFile.size > maxFileSize) {
      setErrorMessage("写真のサイズは10 MB以下にしてください。");
      return;
    }

    setBusy(true);
    setErrorMessage("");
    setNotice("");
    const extension = uploadFile.type.split("/")[1].replace("jpeg", "jpg");
    const storagePath = `${user.id}/${crypto.randomUUID()}.${extension}`;
    const { error: uploadError } = await supabase.storage
      .from("travel-photos")
      .upload(storagePath, uploadFile, {
        contentType: uploadFile.type,
        cacheControl: "3600",
        upsert: false,
      });

    if (uploadError) {
      setBusy(false);
      setErrorMessage(`写真をアップロードできませんでした: ${uploadError.message}`);
      return;
    }

    const { error: insertError } = await supabase.from("photos").insert({
      user_id: user.id,
      storage_path: storagePath,
      caption: caption.trim(),
      latitude: selectedLocation.lat,
      longitude: selectedLocation.lng,
    });

    if (insertError) {
      const { error: cleanupError } = await supabase.storage
        .from("travel-photos")
        .remove([storagePath]);
      setBusy(false);
      setErrorMessage(
        cleanupError
          ? `写真の情報を保存できませんでした（${insertError.message}）。アップロードしたファイルの削除にも失敗しました（${cleanupError.message}）。`
          : `写真の情報を保存できませんでした: ${insertError.message}`,
      );
      return;
    }

    setBusy(false);
    setShowUploader(false);
    setCaption("");
    setUploadFile(null);
    setNotice("思い出を地図に保存しました。");
    setRefreshKey((key) => key + 1);
  }

  function choosePhoto(photo: Photo) {
    setActivePhoto(photo);
    setSelectedLocation({ lat: photo.latitude, lng: photo.longitude });
    setMobileTab("map");
  }

  const savedCount = photos.length;
  const setupNeeded = !supabase;

  return (
    <main className="app-shell">
      <Sidebar
        user={user}
        savedCount={savedCount}
        mobileTab={mobileTab}
        onTabChange={setMobileTab}
        onActivePhotoClear={() => setActivePhoto(null)}
        onSignOut={handleSignOut}
        onAuthModeChange={setAuthMode}
      />

      <section className="workspace">
        <header className="topbar">
          <div className="breadcrumb"><span>旅の記録</span><span className="breadcrumb-slash">/</span><strong>すべての思い出</strong></div>
          <div className="topbar-actions">
            <span className="privacy-label"><span className="privacy-dot" /> 自分だけの記録</span>
            {user ? (
              <button className="primary-button" type="button" onClick={() => {
                setErrorMessage("");
                if (!selectedLocation) {
                  setNotice("先に地図上の場所を選び、そこに写真を追加してください。");
                  return;
                }
                setShowUploader(true);
              }}>
                <AppIcon name="camera" size={17} /> 思い出を追加
              </button>
            ) : (
              <button className="primary-button" type="button" onClick={() => setAuthMode("sign-in")}>
                ログイン <AppIcon name="arrow" size={16} />
              </button>
            )}
          </div>
        </header>

        <div className="content" data-mobile-tab={mobileTab}>
          <div className="intro-row">
            <div>
              <p className="eyebrow">旅の記憶を、ひとつずつ</p>
              <p className="intro-copy">心に残る場所を、写真と一緒に記録しよう。</p>
            </div>
            <div className="memory-total"><span>{String(savedCount).padStart(2, "0")}</span><small>保存した思い出</small></div>
          </div>

          {(setupNeeded || !googleMapsKey) && (
            <div className="setup-notice">
              <span className="setup-icon">i</span>
              <span>
                {setupNeeded
                  ? <>{!supabase && "Supabaseが設定されていません。 "}{!googleMapsKey && "Google Mapsが設定されていません。 "}<code>.env.local</code>に公開用の設定値を追加してください。詳しくは<strong>README.md</strong>をご覧ください。</>
                  : <>地図のプレビューを表示しています。地図を操作して場所を選ぶには、<code>.env.local</code>に<code>NEXT_PUBLIC_GOOGLE_MAPS_API_KEY</code>を設定してください。</>}
              </span>
            </div>
          )}
          {notice && <div className="inline-notice" role="status">{notice}</div>}
          {errorMessage && <div className="inline-error" role="alert">{errorMessage}</div>}

          <section className="mobile-account-panel" aria-label="アカウント">
            <p className="eyebrow">アカウント</p>
            {user ? (
              <>
                <h2>旅の記録を保存中</h2>
                <p className="mobile-account-email">{user.email}</p>
                <p className="mobile-account-description">保存した写真や場所は、このアカウントからいつでも確認できます。</p>
                <button className="primary-button" type="button" onClick={handleSignOut}>ログアウト</button>
              </>
            ) : (
              <>
                <h2>旅の思い出を残そう</h2>
                <p className="mobile-account-description">ログインすると、写真や訪れた場所を自分だけの地図に保存できます。</p>
                <div className="mobile-account-actions">
                  <button className="primary-button" type="button" onClick={() => setAuthMode("sign-in")}>ログイン</button>
                  <button className="mobile-secondary-button" type="button" onClick={() => setAuthMode("sign-up")}>新規登録</button>
                </div>
              </>
            )}
          </section>

          <div className="map-layout">
            <section className="map-panel" aria-label="旅行の地図">
              <div className="map-toolbar">
                <div className="map-toolbar-title"><span className="live-dot" /> 地図 <span className="map-toolbar-separator">·</span> <span className="map-location-label">{selectedLocation ? "場所を選択中" : "東京、日本"}</span></div>
                <button className="map-action" type="button" onClick={() => {
                  setSelectedLocation(initialCenter);
                  setActivePhoto(null);
                  setNotice("東京を選択しました。写真を追加して思い出を保存できます。");
                }}>
                  <AppIcon name="pin" size={15} /> <span>東京を選択</span>
                </button>
              </div>
              <div className="map-canvas">
                <LocationMap
                  photos={photos}
                  selectedLocation={selectedLocation}
                  googleMapsKey={googleMapsKey}
                  onLocationSelect={(location) => {
                    setSelectedLocation(location);
                    setActivePhoto(null);
                    setNotice("場所を選択しました。ログインして写真を追加すると、思い出を保存できます。");
                  }}
                  onPhotoSelect={choosePhoto}
                />
                <div className="map-hint"><span className="hint-pin"><AppIcon name="pin" size={15} /></span><span>地図をクリックして場所を選択</span></div>
                {activePhoto && (
                  <div className="photo-popover">
                    <button className="popover-close" type="button" aria-label="写真の詳細を閉じる" onClick={() => setActivePhoto(null)}><AppIcon name="close" size={15} /></button>
                    <Image src={activePhoto.signedUrl} alt={activePhoto.caption || "旅の思い出"} width={150} height={96} unoptimized />
                    <div className="popover-caption">{activePhoto.caption || "忘れたくないひととき"}</div>
                    <div className="popover-date">{formatDate(activePhoto.inserted_at)}</div>
                  </div>
                )}
              </div>
              <div className="map-footer">
                <span><span className="legend-dot" /> あなたの思い出</span>
                <span className="map-footer-note">保存した場所はあなただけが見られます</span>
              </div>
            </section>

            <aside className="memories-panel">
              <div className="memories-heading">
                <div><p className="eyebrow">旅のひとコマ</p><h2>最近の思い出</h2></div>
                <span className="memories-number">{String(savedCount).padStart(2, "0")}</span>
              </div>

              {photos.length > 0 ? (
                <div className="memory-list">
                  {photos.slice(0, 8).map((photo) => (
                    <button
                      className={`memory-card${activePhoto?.id === photo.id ? " memory-card-active" : ""}`}
                      key={photo.id}
                      type="button"
                      onClick={() => choosePhoto(photo)}
                    >
                      <Image src={photo.signedUrl} alt="" width={56} height={56} unoptimized className="memory-thumb" />
                      <span className="memory-card-copy">
                        <strong>{photo.caption || "忘れたくないひととき"}</strong>
                        <span><AppIcon name="pin" size={12} /> {photo.latitude.toFixed(3)}, {photo.longitude.toFixed(3)}</span>
                        <small>{formatDate(photo.inserted_at)}</small>
                      </span>
                    </button>
                  ))}
                </div>
              ) : (
                <div className="empty-memories">
                  <div className="empty-illustration">
                    <span className="empty-sun" />
                    <span className="empty-hill hill-back" />
                    <span className="empty-hill hill-front" />
                    <span className="empty-pin"><AppIcon name="pin" size={20} /></span>
                  </div>
                  <h3>ここから旅の記録が始まります</h3>
                  <p>お気に入りの場所にピンを立て、写真を追加して、地図に思い出を残しましょう。</p>
                  {!user && (
                    <button className="text-button" type="button" onClick={() => setAuthMode("sign-up")}>アカウントを作成 <AppIcon name="arrow" size={15} /></button>
                  )}
                  {user && !showUploader && (
                    <button className="text-button" type="button" onClick={() => {
                      if (!selectedLocation) {
                        setNotice("先に地図上の場所を選び、そこに写真を追加してください。");
                      } else {
                        setShowUploader(true);
                      }
                    }}>最初の写真を追加 <AppIcon name="arrow" size={15} /></button>
                  )}
                </div>
              )}
              <div className="memories-footer">
                <span>いつか、このピンがあなただけの物語に。</span>
                <span className="footer-sparkle">✳</span>
              </div>
            </aside>
          </div>
          <footer className="page-footer"><span>心に残る場所のための旅の記録。</span><span>あなただけのプライベートマップ <span className="footer-lock">·</span></span></footer>
        </div>
      </section>

      {authMode && (
        <AuthDialog
          mode={authMode}
          email={email}
          password={password}
          busy={busy}
          setupNeeded={setupNeeded}
          onEmailChange={setEmail}
          onPasswordChange={setPassword}
          onSubmit={handleAuth}
          onClose={() => setAuthMode(null)}
          onModeChange={setAuthMode}
        />
      )}

      {showUploader && user && selectedLocation && (
        <UploadDialog
          selectedLocation={selectedLocation}
          caption={caption}
          uploadFile={uploadFile}
          busy={busy}
          onCaptionChange={setCaption}
          onFileChange={setUploadFile}
          onSubmit={handleUpload}
          onClose={() => setShowUploader(false)}
        />
      )}
      <span className="sr-only" aria-live="polite">{authReady ? "" : "旅の記録を読み込み中"}</span>
    </main>
  );
}
