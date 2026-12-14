const ADMIN_HOME = "/goep-admin/modules";
const CUSTOMER_HOME = "/home";

function isSafeLocalPath(path: string | null | undefined): path is string {
  return Boolean(
    path &&
      path.startsWith("/") &&
      !path.startsWith("//") &&
      !path.startsWith("/\\") &&
      !path.includes("\\"),
  );
}

export function getPostLoginPath(
  roles: string[] | undefined,
  requestedPath?: string | null,
): string {
  const isAdministrator = roles?.some((role) => role !== "USER") ?? false;
  const home = isAdministrator ? ADMIN_HOME : CUSTOMER_HOME;

  if (!isSafeLocalPath(requestedPath)) return home;

  const isAdminPath =
    requestedPath === "/goep-admin" || requestedPath.startsWith("/goep-admin/");

  // Honor a deep link only when it stays within the user's role area.
  if (isAdministrator) return isAdminPath ? requestedPath : home;
  return isAdminPath ? home : requestedPath;
}
