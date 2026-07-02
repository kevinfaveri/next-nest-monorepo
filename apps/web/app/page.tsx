import { Users, type User } from './users';

export default async function Home() {
  const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/users`, {
    cache: 'no-store',
  }).catch(() => null);
  const users: User[] = res?.ok ? await res.json() : [];
  return (
    <main className="mx-auto max-w-md p-8">
      <h1 className="mb-6 text-2xl font-bold">Users</h1>
      <Users initialUsers={users} />
    </main>
  );
}
