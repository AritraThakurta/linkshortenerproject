import { currentUser } from '@clerk/nextjs/server';
import { redirect } from 'next/navigation';

export default async function Dashboard() {
  const user = await currentUser();

  if (!user) {
    redirect('/sign-in');
  }

  return (
    <div className="p-8">
      <div className="rounded-lg border border-border bg-card p-6">
        <h1 className="text-3xl font-bold text-foreground mb-4">Dashboard</h1>
        <p className="text-muted-foreground">Welcome, {user.firstName || 'User'}!</p>
      </div>
    </div>
  );
}
