import { AccountBar } from "@/components/account-bar";
import { ComingSoon } from "@/components/coming-soon";
import { Protected } from "@/components/protected";

export default function DashboardPage() {
  return (
    <Protected>
      <AccountBar />
      <ComingSoon title="Dashboard" />
    </Protected>
  );
}
