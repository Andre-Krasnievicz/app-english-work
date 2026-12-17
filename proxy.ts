import { NextResponse, type NextRequest } from "next/server";

/**
 * Protects the teacher area (/teacher and /api/teacher) with a password.
 * Set TEACHER_PASSWORD in .env.local. With no password set, the area is open (handy for local testing).
 * The browser asks for a username and password: the username can be anything.
 */
export function proxy(req: NextRequest) {
  const password = process.env.TEACHER_PASSWORD;
  if (!password) return NextResponse.next();

  const header = req.headers.get("authorization") ?? "";
  const [scheme, encoded] = header.split(" ");
  if (scheme === "Basic" && encoded) {
    const decoded = atob(encoded);
    const given = decoded.slice(decoded.indexOf(":") + 1);
    if (given === password) return NextResponse.next();
  }

  return new NextResponse("Teacher area: password required.", {
    status: 401,
    headers: { "WWW-Authenticate": 'Basic realm="Teacher", charset="UTF-8"' },
  });
}

export const config = {
  matcher: ["/teacher/:path*", "/api/teacher/:path*"],
};
