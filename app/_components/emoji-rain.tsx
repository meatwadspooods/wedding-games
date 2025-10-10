"use client";

import { useEffect, useState } from "react";

interface Emoji {
  id: number;
  emoji: string;
  left: number;
  duration: number;
  delay: number;
}

export default function EmojiRain() {
  const [emojis, setEmojis] = useState<Emoji[]>([]);
  const emojiOptions = ["🇵🇰", "🇧🇩", "❤️"];

  useEffect(() => {
    // Generate 20 random falling emojis
    const generatedEmojis: Emoji[] = Array.from({ length: 20 }, (_, i) => ({
      id: i,
      emoji: emojiOptions[Math.floor(Math.random() * emojiOptions.length)],
      left: Math.random() * 100, // Random horizontal position (0-100%)
      duration: 3 + Math.random() * 4, // Random fall duration (3-7 seconds)
      delay: Math.random() * 5, // Random start delay (0-5 seconds)
    }));
    setEmojis(generatedEmojis);
  }, []);

  return (
    <div className="fixed inset-0 overflow-hidden pointer-events-none z-0">
      {emojis.map((emoji) => (
        <div
          key={emoji.id}
          className="absolute text-4xl animate-fall"
          style={{
            left: `${emoji.left}%`,
            top: "-10%",
            animationDuration: `${emoji.duration}s`,
            animationDelay: `${emoji.delay}s`,
          }}
        >
          {emoji.emoji}
        </div>
      ))}
    </div>
  );
}
