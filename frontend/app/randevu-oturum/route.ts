const api = "https://kactanerde.com/api/v1";
const clinicId = 17;
const noStore = { "Cache-Control": "private, no-store" };
type Profile = {
  is_active?: boolean;
  clinics?: { id: number; is_active?: boolean }[];
  roles?: { slug: string; pivot?: { clinic_id?: number } }[];
};

function scoped(profile: Profile) {
  const clinic = profile.clinics?.find(item => item.id === clinicId && item.is_active !== false);
  if (!clinic || profile.is_active === false || profile.roles?.some(role => role.slug === "super_admin")) return null;
  const roles = profile.roles?.filter(role => !role.pivot?.clinic_id || role.pivot.clinic_id === clinicId);
  return { ...profile, clinics: [clinic], roles, current_clinic_id: clinicId };
}

function provider(path: string, authorization: string, body?: string) {
  return fetch(api + path, {
    method: body === undefined ? "GET" : "POST",
    headers: {
      Accept: "application/json", Authorization: authorization, "X-Clinic-Id": String(clinicId),
      "Content-Type": "application/x-www-form-urlencoded",
    },
    body, cache: "no-store", redirect: "error", signal: AbortSignal.timeout(12000),
  });
}

function denied() {
  return Response.json({ message: "Geçersiz e-posta veya şifre" }, { status: 401, headers: noStore });
}

export async function POST(request: Request) {
  if (request.headers.get("origin") !== "https://randevu.izbutuncul.com") return new Response(null, { status: 403 });
  const form = await request.formData();
  const body = new URLSearchParams({
    email: String(form.get("email") ?? ""), password: String(form.get("password") ?? ""),
  });
  const response = await provider("/login", "", body.toString());
  if (!response.ok) return Response.json(await response.json(), { status: response.status, headers: noStore });
  const data = await response.json();
  const user = scoped(data.user);
  if (!user) {
    await provider("/logout", "Bearer " + data.access_token, "");
    return denied();
  }
  return Response.json({ ...data, user }, { headers: noStore });
}

export async function GET(request: Request) {
  const authorization = request.headers.get("authorization");
  if (!authorization?.startsWith("Bearer ")) return denied();
  const response = await provider("/me", authorization);
  if (!response.ok) return new Response(null, { status: response.status, headers: noStore });
  const profile = scoped(await response.json());
  return profile ? Response.json(profile, { headers: noStore }) : denied();
}

