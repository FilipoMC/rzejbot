export default function RichText({ children }: { children: string }) {
  return <>{parse(children)}</>;
}

const styles = {
  "**": "strong",
  "*": "em",
  __: "u",
  _: "em",
  "~~": "s",
} as const;

const markers = Object.keys(styles).sort((a, b) => b.length - a.length);

function parse(text: string): React.ReactNode[] {
  const result: React.ReactNode[] = [];
  let i = 0;
  let plain = "";

  const flush = () => {
    if (plain) {
      result.push(plain);
      plain = "";
    }
  };

  while (i < text.length) {
    const marker = markers.find((m) => text.startsWith(m, i));

    if (marker) {
      const end = findClosing(text, marker, i + marker.length);

      if (end !== -1) {
        flush();

        const Tag = styles[marker as keyof typeof styles];

        result.push(
          <Tag key={i}>{parse(text.slice(i + marker.length, end))}</Tag>,
        );

        i = end + marker.length;
        continue;
      }
    }

    plain += text[i++];
  }

  flush();
  return result;
}

function findClosing(text: string, marker: string, start: number) {
  return text.indexOf(marker, start);
}
