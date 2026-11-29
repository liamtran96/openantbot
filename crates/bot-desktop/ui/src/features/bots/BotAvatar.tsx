import { Mascot } from "../mascot/Mascot";
import type { Bot } from "./types";

interface BotAvatarProps {
  bot: Pick<Bot, "name" | "color">;
  size: number;
  /** Defaults to the bot's name. Pass "" where the bot's name is already shown next to it. */
  label?: string;
}

export function BotAvatar({ bot, size, label }: BotAvatarProps) {
  return <Mascot color={bot.color} size={size} label={label ?? bot.name} />;
}
