// หน้าจอ: DOM และ event (CP5–CP6)
// main.ts ไม่มีกฎของระบบเอง ทุกปุ่มเรียกฟังก์ชันใน borrowRules.ts
// ลำดับทุกครั้ง: event → กฎ → saveItems → render
import type { Equipment } from "../types";
import {
  addItem,
  borrowItem,
  listAvailable,
  removeItem,
  returnItem,
} from "../domain/borrowRules";
import { loadItems, saveItems } from "../data/store";

// ผู้ยืมของแอปนี้
const USER_ID = "ก้อง";

// ---------- หา element ----------
const list = document.querySelector("#equipment-list");
const summary = document.querySelector("#summary");
const message = document.querySelector("#message");
const form = document.querySelector("#add-form");
const input = document.querySelector("#new-name");

if (!(list instanceof HTMLUListElement)) throw new Error("ไม่พบ <ul id=\"equipment-list\">");
if (!(summary instanceof HTMLParagraphElement)) throw new Error("ไม่พบ <p id=\"summary\">");
if (!(message instanceof HTMLParagraphElement)) throw new Error("ไม่พบ <p id=\"message\">");
if (!(form instanceof HTMLFormElement)) throw new Error("ไม่พบ <form id=\"add-form\">");
if (!(input instanceof HTMLInputElement)) throw new Error("ไม่พบ <input id=\"new-name\">");

// ---------- state ----------
let items: Equipment[] = loadItems();

// ---------- แสดงข้อความ ----------
const showMessage = (text: string, kind: "error" | "info" = "error"): void => {
  message.textContent = text;
  message.dataset.kind = kind;
  message.hidden = text === "";
};

// ---------- CP5 render ----------
const render = (current: readonly Equipment[]): void => {
  const availableCount = listAvailable(current).length;
  summary.textContent = `มีอุปกรณ์ ${current.length} รายการ · ว่าง ${availableCount}`;
  list.replaceChildren();

  for (const item of current) {
    const row = document.createElement("li");
    const label = document.createElement("span");
    const status =
      item.status === "available" ? "ว่าง" : (item.borrowedBy ?? "ผู้ยืม");
    label.textContent = `${item.name} · ${status}`;
    row.append(label);

    const action = item.status === "available" ? "borrow" : "return";
    const actionLabel = item.status === "available" ? "ยืม" : "คืน";
    const actionButton = document.createElement("button");
    actionButton.type = "button";
    actionButton.textContent = actionLabel;
    actionButton.dataset.action = action;
    actionButton.dataset.id = String(item.id);
    row.append(actionButton);

    const removeButton = document.createElement("button");
    removeButton.type = "button";
    removeButton.textContent = "ลบ";
    removeButton.dataset.action = "remove";
    removeButton.dataset.id = String(item.id);
    row.append(removeButton);

    list.append(row);
  }
};

// ---------- CP6 event ----------
form.addEventListener("submit", (event) => {
  event.preventDefault();

  try {
    const next = addItem(items, input.value);
    items = next;
    saveItems(items);
    render(items);
    input.value = "";
    showMessage("");
  } catch (err) {
    showMessage(err instanceof Error ? err.message : "เกิดข้อผิดพลาด");
  }
});

list.addEventListener("click", (event) => {
  const target = event.target;
  if (!(target instanceof HTMLButtonElement) || !list.contains(target)) return;

  try {
    const id = Number(target.dataset.id);
    if (!Number.isInteger(id)) throw new Error("ไม่พบรหัสอุปกรณ์");

    let next: Equipment[];
    switch (target.dataset.action) {
      case "borrow":
        next = borrowItem(items, id, USER_ID);
        break;
      case "return":
        next = returnItem(items, id);
        break;
      case "remove":
        next = removeItem(items, id);
        break;
      default:
        throw new Error("ไม่รู้จักคำสั่งนี้");
    }

    items = next;
    saveItems(items);
    render(items);
    showMessage("");
  } catch (err) {
    showMessage(err instanceof Error ? err.message : "เกิดข้อผิดพลาด");
  }
});

render(items);
showMessage(`ยืมในชื่อ ${USER_ID}`, "info");
