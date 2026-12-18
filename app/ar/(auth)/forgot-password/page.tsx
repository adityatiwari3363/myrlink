import { AuthScreen } from "@/components/auth/AuthScreen";
export default async function Page({
  searchParams,
}: {
  searchParams: Promise<{
    error?: string;
    expired?: string;
    recovered?: string;
    loggedOut?: string;
  }>;
}) {
  const query = await searchParams;
  const notice =
    query.expired === "1"
      ? "expired"
      : query.recovered === "1"
        ? "recovered"
        : query.loggedOut === "1"
          ? "loggedOut"
          : undefined;
  return (
    <AuthScreen
      kind="forgot-password"
      locale="ar"
      error={Boolean(query.error)}
      notice={notice}
    />
  );
}
