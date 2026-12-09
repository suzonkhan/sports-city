import Image from "next/image";

import compactNavy from "../../../public/brand/abg-compact-navy.png";
import compactWhite from "../../../public/brand/abg-compact-white.png";
import fullNavy from "../../../public/brand/abg-logo-navy.png";
import fullWhite from "../../../public/brand/abg-logo-white.png";

import { siteConfig } from "@/config/site";
import { cn } from "@/lib/utils";

const variants = {
  /** Without the group name, which is unreadable at header size. */
  compact: { light: compactNavy, dark: compactWhite, sizes: "100px" },
  full: { light: fullNavy, dark: fullWhite, sizes: "200px" },
};

/** Navy artwork on light surfaces, white on dark. Size it with a height or width class. */
export function Logo({
  variant,
  className,
  onDark = false,
}: {
  variant: keyof typeof variants;
  className?: string;
  /** Always white, for surfaces that stay dark in both themes. */
  onDark?: boolean;
}) {
  const { light, dark, sizes } = variants[variant];

  if (onDark) {
    return (
      <Image
        src={dark}
        alt={siteConfig.name}
        sizes={sizes}
        loading="eager"
        className={className}
      />
    );
  }

  return (
    <>
      <Image
        src={light}
        alt={siteConfig.name}
        sizes={sizes}
        className={cn(className, "dark:hidden")}
      />
      <Image
        src={dark}
        alt={siteConfig.name}
        sizes={sizes}
        className={cn(className, "hidden dark:block")}
      />
    </>
  );
}
