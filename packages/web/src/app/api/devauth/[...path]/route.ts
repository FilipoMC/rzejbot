import { NextRequest } from "next/server";
import { auth, getEmployeeById } from "@/lib/auth";

async function proxyToApi(
  request: NextRequest,
  { params }: { params: Promise<{ path: string[] }> },
) {
  const session = await auth();

  if (!session?.user?.id) {
    return Response.json({ ok: false, error: "Unauthorized" }, { status: 401 });
  }

  const employee = await getEmployeeById(Number(session.user.id));

  if (!employee || employee.role !== "Dev") {
    return Response.json({ ok: false, error: "Forbidden" }, { status: 403 });
  }

  const token = process.env.API_TOKEN;

  if (!token) {
    return Response.json({ ok: false, error: "Server error" }, { status: 500 });
  }

  const { path } = await params;

  if (path[0] === "devauth") {
    return Response.json({ ok: false, error: "Invalid path" }, { status: 400 });
  }

  const target = new URL(
    `/api/${path.map(encodeURIComponent).join("/")}${request.nextUrl.search}`,
    request.url,
  );

  const headers = new Headers(request.headers);

  headers.delete("cookie");
  headers.delete("host");
  headers.delete("content-length");
  headers.set("Authorization", `Bearer ${token}`);

  const response = await fetch(target, {
    method: request.method,
    headers,
    cache: "no-store",
    redirect: "manual",
  });

  if (
    response.status === 404 &&
    response.headers.get("content-type")?.includes("text/html")
  ) {
    return Response.json(
      { ok: false, error: "API endpoint not found" },
      { status: 404 },
    );
  }

  return new Response(request.method === "HEAD" ? null : response.body, {
    status: response.status,
    statusText: response.statusText,
    headers: response.headers,
  });
}

export { proxyToApi as GET, proxyToApi as HEAD };
