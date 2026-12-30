import Link from "next/link";

export default function CardNotFound() {
  return (
    <main className="mx-auto flex min-h-screen max-w-md flex-col items-center justify-center px-6 text-center">
      <h1 className="font-headline text-2xl font-bold text-white">Namecard not found</h1>
      <p className="font-body mt-3 text-sm text-white/60">
        This profile does not exist or was removed in Contact Admin.
      </p>
      <Link
        href="/"
        className="font-headline mt-6 rounded-full border border-[#D89C13]/40 px-5 py-2 text-sm font-semibold"
        style={{ color: "#EED89D" }}
      >
        Back home
      </Link>
    </main>
  );
}
