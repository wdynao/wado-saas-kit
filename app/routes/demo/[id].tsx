import { eq } from "drizzle-orm";
import { Button, Chip } from "@heroui/react";
import type { Route } from "./+types/[id]";
import { createDb, users } from "~/infra/database";

export const loader = async ({ params, context }: Route.LoaderArgs) => {
  const db = createDb(context.cloudflare.env.DB);
  const user = await db.select().from(users).where(eq(users.id, params.id)).get();
  if (!user) throw new Response("Not Found", { status: 404 });
  return { user };
};

export default function UserDetail({ loaderData }: Route.ComponentProps) {
  const { user } = loaderData;
  return (
    <div className="flex flex-col items-center text-center px-6 py-24">
      <Chip size="sm" variant="bordered" className="mb-4">動的ルート /demo/{user.id}</Chip>
      <h1 className="text-6xl md:text-8xl font-bold leading-none text-primary mb-4">{user.name ?? "No Name"}</h1>
      <p className="text-muted-foreground mb-8">{user.email}</p>
      <Button as="a" href="/demo" variant="bordered">← 戻る</Button>
    </div>
  );
}
