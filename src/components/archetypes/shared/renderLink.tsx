import * as React from "react";

/** Renders an `href` as a link: the consumer's router link, or a plain `<a>` by default. */
export type RenderLink = (href: string, children: React.ReactNode) => React.ReactElement;

export const defaultRenderLink: RenderLink = (href, children) => <a href={href}>{children}</a>;
