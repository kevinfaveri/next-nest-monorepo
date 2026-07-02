'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Realtime } from 'ably';
import { useEffect, useState } from 'react';

export type User = { id: number; name: string; email: string };

const apiUrl = process.env.NEXT_PUBLIC_API_URL;
const ablyKey = process.env.NEXT_PUBLIC_ABLY_KEY;

export function Users({ initialUsers }: { initialUsers: User[] }) {
  const queryClient = useQueryClient();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');

  const { data: users } = useQuery<User[]>({
    queryKey: ['users'],
    queryFn: () => fetch(`${apiUrl}/users`).then((res) => res.json()),
    initialData: initialUsers,
    refetchInterval: ablyKey ? false : 3000,
  });

  const createUser = useMutation({
    mutationFn: (body: { name: string; email: string }) =>
      fetch(`${apiUrl}/users`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      }),
    onSuccess: () => {
      setName('');
      setEmail('');
      queryClient.invalidateQueries({ queryKey: ['users'] });
    },
  });

  useEffect(() => {
    if (!ablyKey) return;
    const ably = new Realtime({ key: ablyKey });
    const channel = ably.channels.get('users');
    channel.subscribe('user.created', () =>
      queryClient.invalidateQueries({ queryKey: ['users'] }),
    );
    return () => ably.close();
  }, [queryClient]);

  return (
    <div className="space-y-6">
      <form
        className="flex gap-2"
        onSubmit={(e) => {
          e.preventDefault();
          createUser.mutate({ name, email });
        }}
      >
        <input
          className="w-full rounded border border-zinc-700 bg-zinc-900 px-2 py-1"
          placeholder="Name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          required
        />
        <input
          className="w-full rounded border border-zinc-700 bg-zinc-900 px-2 py-1"
          placeholder="Email"
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
        />
        <button
          className="rounded bg-violet-600 px-3 py-1 font-medium hover:bg-violet-500"
          disabled={createUser.isPending}
        >
          Add
        </button>
      </form>
      <ul className="divide-y divide-zinc-800">
        {users.map((user) => (
          <li key={user.id} className="py-2">
            <span className="font-medium">{user.name}</span>{' '}
            <span className="text-zinc-400">{user.email}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
