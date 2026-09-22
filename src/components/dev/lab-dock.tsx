"use client";

import { useState } from "react";
import { Btn, DIM, LAB_FONT, LAMP, copyText, panelStyle } from "@/components/dev/lab-ui";
import { SoundLab, resetSound, soundPicks } from "@/components/dev/sound-lab";
import { TypeLab, resetType, typePicks } from "@/components/dev/type-lab";

/**
 * Where the two development labs live: two pills in the top-right corner, one
 * panel open at a time, and one button that turns everything chosen in either
 * into a message to paste back into the chat.
 *
 * Both labs remember their state in localStorage, so a reload or a closed tab
 * loses nothing — and the picks can be read back from there too.
 */

type Tab = "type" | "sound" | null;

function picksText() {
  const t = typePicks();
  const s = soundPicks();
  return [
    "Coastlight lab picks — please make these the real defaults.",
    "",
    "TYPE",
    ...(t.lines.length ? t.lines : ["- (no changes — keep what ships)"]),
    "",
    "SOUND",
    ...s.lines,
    "",
    "```json",
    JSON.stringify({ type: t.data, sound: s.data }, null, 2),
    "```",
  ].join("\n");
}

export function LabDock() {
  const [tab, setTab] = useState<Tab>(null);
  const [copied, setCopied] = useState(false);

  const pill = (id: Exclude<Tab, null>, label: string) => (
    <button
      type="button"
      onClick={() => setTab((t) => (t === id ? null : id))}
      style={{
        padding: "7px 12px",
        borderRadius: 999,
        border: `1px solid ${tab === id ? "rgba(255,214,138,.6)" : "rgba(255,255,255,.14)"}`,
        background: "rgba(10,18,28,.86)",
        backdropFilter: "blur(18px)",
        color: tab === id ? LAMP : "#cfdeea",
        letterSpacing: ".16em",
        textTransform: "uppercase",
        fontFamily: LAB_FONT,
        fontSize: 10,
        cursor: "pointer",
      }}
    >
      {label}
    </button>
  );

  return (
    <div
      data-lab
      data-sfx="off"
      style={{ position: "fixed", top: 16, right: 16, zIndex: 2147483000 }}
    >
      <div style={{ display: "flex", gap: 6, justifyContent: "flex-end" }}>
        {pill("type", "Type lab")}
        {pill("sound", "Sound lab")}
      </div>

      {tab && (
        <div style={panelStyle}>
          {tab === "type" ? <TypeLab /> : <SoundLab />}

          <div
            style={{
              position: "sticky",
              bottom: -14,
              margin: "14px -14px -14px",
              padding: "12px 14px 14px",
              background: "rgba(8,14,22,.98)",
              borderTop: "1px solid rgba(255,255,255,.1)",
            }}
          >
            <Btn
              strong
              style={{ width: "100%" }}
              onClick={async () => {
                const ok = await copyText(picksText());
                setCopied(ok);
                window.setTimeout(() => setCopied(false), 2400);
              }}
            >
              {copied ? "Copied — paste it into the chat" : "Copy my picks (type + sound)"}
            </Btn>
            <div style={{ display: "flex", gap: 6, marginTop: 6 }}>
              <Btn style={{ flex: 1 }} onClick={tab === "type" ? resetType : resetSound}>
                Reset {tab} lab
              </Btn>
            </div>
            <p style={{ margin: "8px 0 0", color: DIM, fontSize: 10, lineHeight: 1.5 }}>
              Picks are saved in this browser as you go.
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
