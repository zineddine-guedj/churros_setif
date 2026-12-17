/**
 * Text split into words that can rise from a mask (see useReveal). Screen readers get the plain text.
 * Splits only on ordinary spaces, so French no-break spaces keep "?" with its word.
 */
export function Words({ text }: { text: string }) {
  return (
    <>
      <span className="sr-only">{text}</span>
      <span aria-hidden data-words>
        {text.split(/([ \n\t]+)/).map((part, i) =>
          i % 2 ? (
            part
          ) : (
            <span
              key={i}
              className="-mb-[0.12em] inline-block overflow-hidden pb-[0.12em] align-bottom"
            >
              <span data-word className="inline-block">
                {part}
              </span>
            </span>
          ),
        )}
      </span>
    </>
  );
}
