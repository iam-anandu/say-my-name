import { NameApp } from "@/components/NameApp";
import { AUTHOR_NAME, AUTHOR_URL } from "@/lib/config";

export default function Page() {
  return (
    <div className="mx-auto flex min-h-dvh max-w-xl flex-col px-5">
      <NameApp />
      <footer className="border-t-2 border-ink py-3">
        Built by{" "}
        <a
          href={AUTHOR_URL}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex min-h-12 items-center font-bold underline decoration-2 underline-offset-4"
        >
          {AUTHOR_NAME}
        </a>
      </footer>
    </div>
  );
}
