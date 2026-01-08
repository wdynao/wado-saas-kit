import { Card, CardBody, Chip, Button } from "@heroui/react";

const techs = [
  { name: "Cloudflare Workers", desc: "エッジで動くサーバーレス" },
  { name: "React Router v7", desc: "フルスタックフレームワーク" },
  { name: "HeroUI", desc: "美しいUIコンポーネント" },
  { name: "Tailwind CSS v4", desc: "ユーティリティファーストCSS" },
  { name: "TypeScript", desc: "型安全な開発体験" },
  { name: "Vite", desc: "高速なビルドツール" },
];

const infra = [
  { name: "Cloudflare", desc: "月5ドルから始められる格安でも本格的なインフラ" },
  { name: "D1 + Drizzle", desc: "Cloudflare内蔵SQLite。型安全なクエリ、マイグレーションもコマンド一発" },
  { name: "R2", desc: "S3互換ストレージ。egress無料という狂気" },
  { name: "動的ルーティング", desc: "Next.jsのようなファイルベース。[id].tsxで動的パス" },
];

export default function Index() {
  return (
    <div className="flex flex-col items-center text-center px-6 py-24">
      <div className="flex gap-2 mb-6">
        <Chip size="sm" variant="bordered">爆速ビルド</Chip>
        <Chip size="sm" variant="bordered">エッジで動く</Chip>
        <Chip size="sm" variant="bordered">型安全</Chip>
      </div>
      <h1 className="text-6xl md:text-8xl font-bold leading-none text-primary mb-4">WADO SAAS KIT</h1>
      <p className="text-muted-foreground mb-8 max-w-md">
        格安インフラで動く本格的な爆速SaaSスターターキット<br />
        AWSの請求に怯える日々は終わり。
      </p>
      <Button as="a" href="/demo" variant="bordered" className="mb-16">
        デモを見る →
      </Button>

      <div className="grid grid-cols-2 md:grid-cols-3 gap-4 max-w-2xl mb-16">
        {techs.map(({ name, desc }) => (
          <Card key={name} shadow="none" className="border border-muted bg-background">
            <CardBody className="p-4">
              <p className="text-sm font-medium text-foreground mb-1">{name}</p>
              <p className="text-xs text-muted-foreground">{desc}</p>
            </CardBody>
          </Card>
        ))}
      </div>

      <p className="text-xs tracking-[0.3em] text-muted-foreground mb-6">個人開発のためのインフラ</p>
      <div className="grid grid-cols-2 gap-4 max-w-xl">
        {infra.map(({ name, desc }) => (
          <Card key={name} shadow="none" className="border border-muted bg-background">
            <CardBody className="p-4 text-left">
              <p className="text-lg font-bold text-primary mb-1">{name}</p>
              <p className="text-xs text-muted-foreground">{desc}</p>
            </CardBody>
          </Card>
        ))}
      </div>
    </div>
  );
}
