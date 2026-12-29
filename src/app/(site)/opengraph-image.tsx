import { createEsvSocialShareImage } from "@/lib/social-share-image";

export const alt =
  "Everyday Service Volunteers — Serving Humanity Everyday";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpenGraphImage() {
  return createEsvSocialShareImage();
}
