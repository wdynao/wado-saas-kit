import { Card, CardBody, Chip } from "@heroui/react";
import type { Route } from "./+types/_index";
import { createDb, users } from "~/infra/database";

export const loader = async ({ context }: Route.LoaderArgs) => {
  const db = createDb(context.cloudflare.env.DB);
  const allUsers = await db.select().from(users).all();
  return { users: allUsers };
};

export default function UserList({ loaderData }: Route.ComponentProps) {
  const { users } = loaderData;
  return (
    <div className="flex flex-col items-center text-center px-6 py-24">
      <Chip size="sm" variant="bordered" className="mb-4">D1 + Drizzle</Chip>
      <h1 className="text-6xl md:text-8xl font-bold leading-none text-primary mb-6">DEMO</h1>
      <p className="text-muted-foreground mb-12">動的ルーティング + Loader でDBからデータ取得</p>

      {users.length === 0 ? (
        <p className="text-muted-foreground">ユーザーがいません（npm run db:seed で追加）</p>
      ) : (
        <div className="flex flex-col gap-4 max-w-md w-full">
          {users.map((user) => (
            <Card key={user.id} as="a" href={`/demo/${user.id}`} isPressable shadow="none" className="border border-muted bg-background">
              <CardBody className="p-4 text-left">
                <p className="text-lg font-bold text-primary">{user.name ?? "No Name"}</p>
                <p className="text-xs text-muted-foreground">{user.email}</p>
              </CardBody>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
