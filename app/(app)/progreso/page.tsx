import { ComingSoon } from "@/components/coming-soon";
import { Protected } from "@/components/protected";

export default function ProgresoPage() {
  return (
    <Protected>
      <ComingSoon title="Progreso" />
    </Protected>
  );
}
