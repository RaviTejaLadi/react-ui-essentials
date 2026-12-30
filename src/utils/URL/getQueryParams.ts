// URL Utilities

export const getQueryParams = <T = string>(url: string = window.location.href): Record<string, T> => {
  const params: Record<string, T> = {} as Record<string, T>;
  new URL(url).searchParams.forEach((value, key) => {
    params[key] = value as T;
  });
  return params;
};
