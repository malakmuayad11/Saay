import type { Color } from "~/types/themes/Color";

export function setLocalStorageColor(color: Color) {
  localStorage.setItem("color", color);
}

export function getColor() {
  return localStorage.getItem("color");
}
