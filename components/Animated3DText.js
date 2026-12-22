"use client";

import React, { useMemo } from "react";

function buildWordGroups(rawText) {
  const words = String(rawText || "").split(" ");
  let offset = 0;

  return words.map((word) => {
    const startOffset = offset;
    const chars = Array.from(word).map((char, idx) => ({
      char: char === " " ? "\u00A0" : char,
      index: startOffset + idx,
    }));
    const spaceIndex = startOffset + chars.length;
    offset = spaceIndex + 1;
    return { word, chars, spaceIndex };
  });
}

export default function Animated3DText({
  text,
  as: Component = "span",
  id,
  className = "",
  charClassName = "bg-gradient-to-r from-white via-blue-100 to-purple-200 bg-clip-text text-transparent",
  staggerMs = 35,
  initialDelayMs = 0,
}) {
  const wordGroups = useMemo(() => buildWordGroups(text), [text]);

  return (
    <Component
      id={id}
      aria-label={text}
      className={`hero-3d-container ${className}`.trim()}
    >
      {wordGroups.map((group, wordIdx) => (
        <React.Fragment key={`${group.word}-${wordIdx}`}>
          <span
            aria-hidden="true"
            className="hero-word-group inline-block whitespace-nowrap"
          >
            {group.chars.map(({ char, index }) => (
              <span
                key={index}
                className={`hero-letter-reveal ${charClassName}`.trim()}
                style={{
                  animationDelay: `${initialDelayMs + index * staggerMs}ms`,
                }}
              >
                {char}
              </span>
            ))}
          </span>
          {wordIdx < wordGroups.length - 1 && (
            <>
              <span
                aria-hidden="true"
                className="hero-letter-reveal"
                style={{
                  animationDelay: `${initialDelayMs + group.spaceIndex * staggerMs}ms`,
                }}
              >
                {"\u00A0"}
              </span>
              <wbr />
            </>
          )}
        </React.Fragment>
      ))}
    </Component>
  );
}
