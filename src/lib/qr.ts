const PARAM = "q";

export function encodeQRContent(content: string) {
  const url = new URL(window.location.href);

  url.searchParams.set(PARAM, content);

  return url.toString();
}

export function getSharedQRContent() {
  const params = new URLSearchParams(
    window.location.search
  );

  return params.get(PARAM);
}

export function hasSharedQRContent() {
  return Boolean(getSharedQRContent());
}