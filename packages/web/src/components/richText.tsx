export default function RichText({ children }: { children: string }) {
  return <>{parse(children)}</>;
}

const styles = {
  "**": "strong",
  __: "u",
  "``": "em",
  "~~": "s",
} as const;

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
    const marker = text.slice(i, i + 2);

    if (marker in styles) {
      const end = findClosing(text, marker, i + 2);

      if (end !== -1) {
        flush();

        const Tag = styles[marker as keyof typeof styles];

        result.push(<Tag key={i}>{parse(text.slice(i + 2, end))}</Tag>);

        i = end + 2;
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
