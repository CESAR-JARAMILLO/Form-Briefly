import Image from "next/image";

export default function Home() {
  return (
    <div className="flex flex-1 flex-col items-center justify-center bg-zinc-50 px-6 py-24 font-sans">
      <main className="flex w-full max-w-2xl flex-col items-center gap-8 text-center">
        <Image
          src="/icon.svg"
          alt="FormBriefly"
          width={64}
          height={64}
          priority
        />
        <div className="flex flex-col gap-3">
          <h1 className="text-4xl font-semibold tracking-tight text-zinc-950">
            FormBriefly
          </h1>
          <p className="text-lg text-zinc-600">
            One prompt. Client-ready questionnaires.
          </p>
          <p className="text-base text-zinc-500">
            Generate tailored client questionnaires with AI, share a link, and
            collect answers without manually building a form.
          </p>
        </div>
      </main>
    </div>
  );
}
