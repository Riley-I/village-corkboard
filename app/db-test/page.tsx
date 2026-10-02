import { createClient } from "@/lib/supabase/server";

export default async function DatabaseTestPage() {
  const supabase = await createClient();

  const { data: villages, error } = await supabase
    .from("villages")
    .select("id, name, slug, province")
    .order("name");

  if (error) {
    return (
      <main className="p-8">
        <h1 className="text-2xl font-semibold">Database error</h1>

        <pre className="mt-4 whitespace-pre-wrap">
          {error.message}
        </pre>
      </main>
    );
  }

  return (
    <main className="mx-auto max-w-3xl p-8">
      <h1 className="text-3xl font-semibold">
        Village database test
      </h1>

      <p className="mt-2 text-muted-foreground">
        Connected to Supabase successfully.
      </p>

      <ul className="mt-8 space-y-3">
        {villages?.map((village) => (
          <li
            key={village.id}
            className="rounded-lg border bg-card p-4"
          >
            <strong>{village.name}</strong>

            <span className="ml-2 text-muted-foreground">
              {village.province}
            </span>
          </li>
        ))}
      </ul>
    </main>
  );
}