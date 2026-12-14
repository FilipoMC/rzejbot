"use client";

import dynamic from "next/dynamic";

const Studio = dynamic(
  () => import("@prisma/studio-core/ui").then((mod) => mod.Studio),
  { ssr: false },
);

import "@prisma/studio-core/ui/index.css";

import { createPostgresAdapter } from "@prisma/studio-core/data/postgres-core";
import { createStudioBFFClient } from "@prisma/studio-core/data/bff";
import { useMemo } from "react";

export default function DevStudioClient() {
  const adapter = useMemo(() => {
    const executor = createStudioBFFClient({
      url: "/api/query",
    });

    return createPostgresAdapter({ executor });
  }, []);

  return <Studio adapter={adapter} />;
}
