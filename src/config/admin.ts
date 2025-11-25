export const ADMIN_PASSWORD = "admin";

export function isAdminAuthenticated(): boolean {
  return localStorage.getItem("isAdminSession") === "true";
}

export function setAdminAuthenticated(value: boolean): void {
  if (value) {
    localStorage.setItem("isAdminSession", "true");
  } else {
    localStorage.removeItem("isAdminSession");
  }
}

export function checkAdminPassword(password: string): boolean {
  return password === ADMIN_PASSWORD;
}
