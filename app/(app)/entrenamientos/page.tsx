import { ComingSoon } from "@/components/coming-soon";
import { Protected } from "@/components/protected";

export default function EntrenamientosPage() {
  return (
    <Protected>
      <ComingSoon title="Entrenamientos" />
    </Protected>
  );
}
