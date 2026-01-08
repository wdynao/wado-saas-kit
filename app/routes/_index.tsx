const techs = [
  { name: "Cloudflare Workers", desc: "エッジで動くサーバーレス" },
  { name: "React Router v7", desc: "フルスタックフレームワーク" },
  { name: "HeroUI", desc: "美しいUIコンポーネント" },
  { name: "Tailwind CSS v4", desc: "ユーティリティファーストCSS" },
  { name: "TypeScript", desc: "型安全な開発体験" },
  { name: "Vite", desc: "高速なビルドツール" },
];

export default function Index() {
  return (
    <div className="flex flex-col items-center text-center px-6 py-24">
      <p className="text-xs tracking-[0.3em] text-muted-foreground mb-4">爆速ビルド • エッジで動く • 型安全</p>
      <h1 className="text-6xl md:text-8xl font-bold leading-none text-primary mb-12">W4D0 SAAS KIT</h1>
      <div className="grid grid-cols-2 md:grid-cols-3 gap-6 max-w-2xl">
        {techs.map(({ name, desc }) => (
          <div key={name} className="p-4 border border-muted hover:border-foreground/20 transition-colors">
            <p className="text-sm font-medium text-foreground mb-1">{name}</p>
            <p className="text-xs text-muted-foreground">{desc}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
