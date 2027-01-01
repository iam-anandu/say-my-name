import { NameApp } from "@/components/NameApp";
import { AUTHOR_NAME } from "@/lib/config";

export default function Page() {
  return (
    <div className="mx-auto flex min-h-dvh max-w-xl flex-col px-5">
      <NameApp />
      <footer className="border-t-2 border-ink py-6">
        Built by <strong>{AUTHOR_NAME}</strong>
      </footer>
    </div>
  );
}
