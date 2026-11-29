import * as stylex from "@stylexjs/stylex";
import { useEffect, useRef } from "react";
import { mountAvatar, type AvatarOptions, type MountedAvatar } from "./engine/dom/index.ts";
import type { AvatarMaterial } from "./engine/types.ts";
import { ant } from "./ant";

interface MascotProps {
  color: string;
  size: number;
  material?: AvatarMaterial;
  live?: boolean;
  /** The accessible name. "" marks the mascot decorative, for a row that already shows the name. */
  label: string;
}

export function Mascot({ color, size, material = "matte", live = false, label }: MascotProps) {
  const options: AvatarOptions = {
    definition: ant,
    color,
    material,
    followPointer: live,
    still: !live,
    label,
  };
  const host = useRef<HTMLSpanElement>(null);
  const avatar = useRef<MountedAvatar | null>(null);

  useEffect(() => {
    if (!host.current) return;
    const mounted = mountAvatar(host.current, options);
    avatar.current = mounted;
    return () => {
      mounted.destroy();
      avatar.current = null;
    };
  }, []);
  useEffect(() => avatar.current?.update(options));

  return <span ref={host} {...stylex.props(styles.host)} style={{ width: size, height: size }} />;
}

const styles = stylex.create({
  host: {
    display: "inline-block",
    flexShrink: 0,
  },
});
