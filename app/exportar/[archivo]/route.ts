import { getCurrentUser } from "@/lib/auth/session";
import { getExportData } from "@/lib/data/export";
import { toCsv } from "@/lib/export/csv";
import {
  cardioRows,
  nutritionRows,
  setRows,
  weightRows,
  type CsvTable,
  type ExportData,
} from "@/lib/export/rows";

const CSV = "text/csv; charset=utf-8";
const csv = (table: (data: ExportData) => CsvTable) => (data: ExportData) => {
  const { headers, rows } = table(data);
  return toCsv(headers, rows);
};

const files: Record<
  string,
  { type: string; body: (data: ExportData) => string }
> = {
  "datos.json": {
    type: "application/json; charset=utf-8",
    body: (data) => JSON.stringify(data, null, 2),
  },
  "sets.csv": { type: CSV, body: csv(setRows) },
  "cardio.csv": { type: CSV, body: csv(cardioRows) },
  "peso.csv": { type: CSV, body: csv(weightRows) },
  "nutricion.csv": { type: CSV, body: csv(nutritionRows) },
};

/** Downloads the signed-in user's data. proxy.ts also guards it; a download answers 401, not a redirect. */
export async function GET(
  _request: Request,
  { params }: RouteContext<"/exportar/[archivo]">,
) {
  const { archivo } = await params;
  const file = Object.hasOwn(files, archivo) ? files[archivo] : undefined;
  if (!file) return new Response("No encontrado", { status: 404 });

  const user = await getCurrentUser();
  if (!user) return new Response("Inicia sesión", { status: 401 });

  const body = file.body(await getExportData(user.id, user.email));
  return new Response(body, {
    headers: {
      "Content-Type": file.type,
      "Content-Disposition": `attachment; filename="gymtrack-${archivo}"`,
      "Cache-Control": "no-store",
    },
  });
}
