import Image from "next/image";

export default function DisplayPage() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-zinc-50 font-sans dark:bg-black">
      <main className="flex min-h-screen w-full max-w-4xl flex-col items-center justify-between py-32 px-16 bg-white dark:bg-black sm:items-start">
        <div className="mb-6">
          <a
            href="/"
            className="text-blue-600 hover:text-blue-700 dark:text-blue-400 dark:hover:text-blue-300 text-sm font-medium"
          >
            ← Back to Home
          </a>
        </div>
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
            Display Values
          </h1>
          <p className="max-w-md text-lg leading-8 text-zinc-600 dark:text-zinc-400">
            View labor rates, material costs, and equipment analysis.
          </p>
        </div>
        <div className="flex flex-col gap-4 text-base font-medium w-full sm:w-auto">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 w-full sm:w-auto">
            <a
              className="flex h-12 w-full items-center justify-center gap-2 rounded-full bg-blue-600 px-6 text-white transition-colors hover:bg-blue-700 sm:w-[200px]"
              href="/display/labor"
            >
              Labor Rates Display
            </a>
            <a
              className="flex h-12 w-full items-center justify-center gap-2 rounded-full bg-green-600 px-6 text-white transition-colors hover:bg-green-700 sm:w-[200px]"
              href="/display/material"
            >
              Material Rates Display
            </a>
            <a
              className="flex h-12 w-full items-center justify-center gap-2 rounded-full bg-purple-600 px-6 text-white transition-colors hover:bg-purple-700 sm:w-[200px]"
              href="/display/equipment"
            >
              Equipment Rates Display
            </a>
            <a
              className="flex h-12 w-full items-center justify-center gap-2 rounded-full bg-orange-600 px-6 text-white transition-colors hover:bg-orange-700 sm:w-[200px]"
              href="/display/analysis"
            >
              Analysis Rates Display
            </a>
            <a
              className="flex h-12 w-full items-center justify-center gap-2 rounded-full bg-amber-600 px-6 text-white transition-colors hover:bg-amber-700 sm:w-[200px]"
              href="/display/analysis-per-unit"
            >
              Unit Rate Analysis per unit
            </a>
            <a
              className="flex h-12 w-full items-center justify-center gap-2 rounded-full bg-teal-600 px-6 text-white transition-colors hover:bg-teal-700 sm:w-[200px]"
              href="/display/boq"
            >
              BOQ Display
            </a>
            <a
              className="flex h-12 w-full items-center justify-center gap-2 rounded-full bg-cyan-600 px-6 text-white transition-colors hover:bg-cyan-700 sm:w-[200px]"
              href="/display/project-summary"
            >
              Project Summary
            </a>
          </div>
        </div>
      </main>
    </div>
  );
}
