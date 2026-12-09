import { ComingSoon } from "@/components/coming-soon";
import { Protected } from "@/components/protected";

export default function NutricionPage() {
  return (
    <Protected>
      <ComingSoon title="Nutrición" />
    </Protected>
  );
}
