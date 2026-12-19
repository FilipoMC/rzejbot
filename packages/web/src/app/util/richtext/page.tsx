"use client";

import RichText from "@/components/richText";
import { Separator } from "@/components/ui/separator";
import { Textarea } from "@/components/ui/textarea";
import { useState } from "react";

export default function RichTextUtilPage() {
  const [output, setOutput] = useState("");

  return (
    <div className="flex flex-col w-full max-w-200 self-center items-center gap-10 mt-10 mb-10">
      <Textarea
        required
        onChange={(e) => {
          setOutput(e.target.value);
        }}
      />
      <Separator />
      <div className="whitespace-pre-wrap">
        <RichText>{output}</RichText>
      </div>
    </div>
  );
}
