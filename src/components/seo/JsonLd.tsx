/**
 * JSON-LD structured data component.
 * Emits one <script type="application/ld+json"> per schema object.
 */
export function JsonLd({ data }: { data: Record<string, any> | Record<string, any>[] }) {
  const payload = Array.isArray(data) ? data : [data];
  return (
    <>
      {payload.map((obj, i) => (
        <script
          key={i}
          type="application/ld+json"
          suppressHydrationWarning
          dangerouslySetInnerHTML={{ __html: JSON.stringify(obj) }}
        />
      ))}
    </>
  );
}
