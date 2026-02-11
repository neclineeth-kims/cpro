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
        <div className="flex flex-col gap-4 text-base font-medium w-full sm:w-auto">
          <h2 className="text-xl font-bold text-black dark:text-zinc-50 mb-2">
            Input Values
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 w-full sm:w-auto">
            <a
              className="flex h-12 w-full items-center justify-center gap-2 rounded-full bg-blue-600 px-6 text-white transition-colors hover:bg-blue-700 sm:w-[200px]"
              href="/labor"
            >
              Labor Rates Input
            </a>
            <a
              className="flex h-12 w-full items-center justify-center gap-2 rounded-full bg-green-600 px-6 text-white transition-colors hover:bg-green-700 sm:w-[200px]"
              href="/material"
            >
              Material Rates Input
            </a>
            <a
              className="flex h-12 w-full items-center justify-center gap-2 rounded-full bg-purple-600 px-6 text-white transition-colors hover:bg-purple-700 sm:w-[200px]"
              href="/equipment"
            >
              Equipment Rates Input
            </a>
            <a
              className="flex h-12 w-full items-center justify-center gap-2 rounded-full bg-orange-600 px-6 text-white transition-colors hover:bg-orange-700 sm:w-[200px]"
              href="/analysis"
            >
              Analysis Rates Input
            </a>
            <a
              className="flex h-12 w-full items-center justify-center gap-2 rounded-full bg-teal-600 px-6 text-white transition-colors hover:bg-teal-700 sm:w-[200px]"
              href="/boq"
            >
              BOQ Input
            </a>
          </div>
          <div className="mt-8 pt-8 border-t border-zinc-300 dark:border-zinc-700 w-full">
            <a
              className="flex h-12 w-full items-center justify-center gap-2 rounded-full bg-zinc-600 px-6 text-white transition-colors hover:bg-zinc-700 sm:w-[200px]"
              href="/display"
            >
              View Displays
            </a>
          </div>
        </div>
      </main>
    </div>
  );
}
