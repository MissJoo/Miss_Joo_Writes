import { forwardRef } from "react";
import { Link as RouterLink, type LinkProps } from "react-router-dom";

/**
 * GitHub Pages redirects "/about" to "/about/", so internal links point straight at the final address.
 * Otherwise Google meets a redirect on every link ("Page with redirect" in Search Console).
 */
export const withTrailingSlash = (to: LinkProps["to"]): LinkProps["to"] => {
  if (typeof to !== "string" || !to.startsWith("/")) return to;
  const [, path, rest] = to.match(/^([^?#]*)(.*)$/);
  // Leave files such as /feed.xml alone
  if (path.endsWith("/") || /\.[a-z0-9]+$/i.test(path)) return to;
  return `${path}/${rest}`;
};

export const Link = forwardRef<HTMLAnchorElement, LinkProps>(({ to, ...props }, ref) => (
  <RouterLink ref={ref} to={withTrailingSlash(to)} {...props} />
));
Link.displayName = "Link";
