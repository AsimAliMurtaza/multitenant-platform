import { getCurrentTenant } from "@/lib/tenant";
import { notFound } from "next/navigation";

export default async function HomePage() {
  const tenant = await getCurrentTenant();

  if (!tenant) {
    return (
      <main className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-4xl font-bold">
            Multi-Tenant Platform
          </h1>

          <p className="mt-4 text-gray-600">
            Visit customer1.localhost:3000 or
            customer2.localhost:3000
          </p>
        </div>
      </main>
    );
  }

  return (
    <main
      className="min-h-screen"
      style={{
        backgroundColor: tenant.styling.secondaryColor,
        color: tenant.styling.textColor,
      }}
    >
      <div className="max-w-5xl mx-auto px-6 py-12">
        <img
          src={tenant.logoUrl}
          alt={`${tenant.name} logo`}
          className="h-14 w-auto"
        />

        <div className="mt-12 overflow-hidden rounded-2xl bg-white shadow">
          <img
            src={tenant.imageUrl}
            alt={tenant.name}
            className="w-full h-80 object-cover"
          />

          <div className="p-8">
            <h1 className="text-4xl font-bold">
              {tenant.name}
            </h1>

            <p className="mt-3 text-gray-600">
              This website is powered by our
              multi-tenant platform.
            </p>

            {tenant.form?.enabled && (
              <form className="mt-10 max-w-xl space-y-5">
                <h2 className="text-2xl font-semibold">
                  {tenant.form.title}
                </h2>

                <p className="text-gray-600">
                  {tenant.form.description}
                </p>

                {tenant.form.fields.map(
                  (field: {
                    name: string;
                    label: string;
                    type: string;
                    required: boolean;
                  }) => (
                    <div key={field.name}>
                      <label className="block mb-2 font-medium">
                        {field.label}
                      </label>

                      {field.type === "textarea" ? (
                        <textarea
                          name={field.name}
                          required={field.required}
                          className="w-full rounded-lg border p-3"
                          rows={5}
                        />
                      ) : (
                        <input
                          name={field.name}
                          type={field.type}
                          required={field.required}
                          className="w-full rounded-lg border p-3"
                        />
                      )}
                    </div>
                  )
                )}

                <button
                  type="button"
                  className="rounded-lg px-6 py-3 font-semibold text-white"
                  style={{
                    backgroundColor:
                      tenant.styling.primaryColor,
                    borderRadius:
                      tenant.styling.borderRadius,
                  }}
                >
                  Submit
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    </main>
  );
}