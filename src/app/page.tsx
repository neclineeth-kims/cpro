import Image from "next/image";

export default function Home() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-zinc-50 font-sans dark:bg-black">
      <main className="flex min-h-screen w-full max-w-4xl flex-col items-center justify-between py-32 px-16 bg-white dark:bg-black sm:items-start">
        <Image
          className="dark:invert"
          src="/next.svg"
          alt="Next.js logo"
          width={100}
          height={20}
          priority
        />
        <div className="flex flex-col items-center gap-6 text-center sm:items-start sm:text-left">
          <h1 className="max-w-xs text-3xl font-semibold leading-10 tracking-tight text-black dark:text-zinc-50">
            Civil Construction Unit Rate Analysis
          </h1>
          <p className="max-w-md text-lg leading-8 text-zinc-600 dark:text-zinc-400">
            Manage labor rates, material costs, and unit cost analysis for construction projects.
          </p>
        </div>
        <div className="flex flex-col gap-6 text-base font-medium w-full sm:w-auto">
          <a
            className="flex h-16 w-full items-center justify-center gap-2 rounded-full bg-blue-600 px-8 text-white transition-colors hover:bg-blue-700 shadow-lg text-lg font-semibold sm:w-[300px]"
            href="/input"
          >
            Input Values
          </a>
          <a
            className="flex h-16 w-full items-center justify-center gap-2 rounded-full bg-green-600 px-8 text-white transition-colors hover:bg-green-700 shadow-lg text-lg font-semibold sm:w-[300px]"
            href="/display"
          >
            Display Values
          </a>
        </div>
      </main>
    </div>
  );
}
