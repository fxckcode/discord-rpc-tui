"use client";

import { useState } from "react";
import type { Presence } from "@/types";

export function usePresencePreview(profiles: Presence[]) {
  const [selectedId, setSelectedId] = useState(profiles[0].id);
  const presence =
    profiles.find((profile) => profile.id === selectedId) ?? profiles[0];
  return { presence, handleSelect: setSelectedId };
}
