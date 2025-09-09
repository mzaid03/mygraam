import Link from "next/link";
export default function Home() {
  return (
    <main className="min-h-screen grid place-items-center">
      <div className="space-y-4 text-center">
        <h1 className="text-2xl font-bold">Welcome to MyGram</h1>
        <Link className="underline" href="/login">Go to Login</Link>
      </div>
    </main>
  );
}
