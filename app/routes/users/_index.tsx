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
      <p className="text-xs tracking-[0.3em] text-muted-foreground mb-4">DEMO</p>
      <h1 className="text-6xl md:text-8xl font-bold leading-none text-primary mb-6">Dynamic Routing & D1 Database</h1>
      <p className="text-muted-foreground mb-12">D1 + Drizzle で取得</p>

      {users.length === 0 ? (
        <p className="text-muted-foreground">ユーザーがいません</p>
      ) : (
        <div className="flex flex-col gap-4 max-w-md w-full">
          {users.map((user) => (
            <a
              key={user.id}
              href={`/users/${user.id}`}
              className="p-4 border border-muted hover:border-foreground/20 transition-colors text-left"
            >
              <p className="text-lg font-bold text-primary">{user.name ?? "No Name"}</p>
            </a>
          ))}
        </div>
      )}
    </div>
  );
}
