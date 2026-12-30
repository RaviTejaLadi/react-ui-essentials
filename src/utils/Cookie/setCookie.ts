// Cookie Utilities

export const setCookie = (
  name: string,
  value: string,
  days: number = 7
): void => {
  const date = new Date();
  date.setTime(date.getTime() + days * 24 * 60 * 60 * 1000);
  document.cookie = `${name}=${value};expires=${date.toUTCString()};path=/`;
};
