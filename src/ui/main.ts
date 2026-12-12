// หน้าจอ: DOM และ event (CP5–CP6)
// main.ts ไม่มีกฎของระบบเอง ทุกปุ่มเรียกฟังก์ชันใน borrowRules.ts
// ลำดับทุกครั้ง: event → กฎ → saveItems → render
import type { Equipment } from "../types";
import { loadItems, saveItems } from "../data/store";
import {
  addItem,
  borrowItem,
  listAvailable,
  removeItem,
  returnItem,
} from "../domain/borrowRules";

// ผู้ยืมของแอปนี้
const USER_ID = "ก้อง";

// ---------- หา element ----------
// querySelector อาจได้ null และได้ type กว้าง ๆ เป็น Element
// จึงเช็คด้วย instanceof ก่อนใช้ (ห้ามใช้ ! หรือ as)
const list = document.querySelector("#equipment-list");
const summary = document.querySelector("#summary");
const message = document.querySelector("#message");
const addForm = document.querySelector("#add-form");
const newNameInput = document.querySelector("#new-name");

if (!(list instanceof HTMLUListElement)) throw new Error('ไม่พบ <ul id="equipment-list">');
if (!(summary instanceof HTMLParagraphElement)) throw new Error('ไม่พบ <p id="summary">');
if (!(message instanceof HTMLParagraphElement)) throw new Error('ไม่พบ <p id="message">');
if (!(addForm instanceof HTMLFormElement)) throw new Error('ไม่พบ <form id="add-form">');
if (!(newNameInput instanceof HTMLInputElement)) throw new Error('ไม่พบ <input id="new-name">');

// ---------- state ----------
// ข้อมูลอยู่ที่ตัวแปรนี้ที่เดียว หน้าจอวาดจากตัวแปรนี้
let items: Equipment[] = loadItems();

// ---------- แสดงข้อความ ----------
// ส่งข้อความว่าง "" เพื่อซ่อน
const showMessage = (text: string, kind: "error" | "info" = "error"): void => {
  message.textContent = text;
  message.dataset.kind = kind;
  message.hidden = text === "";
};

const createButton = (
  label: string,
  action: "borrow" | "return" | "remove",
  id: number,
): HTMLButtonElement => {
  const button = document.createElement("button");
  button.type = "button";
  button.textContent = label;
  button.dataset.action = action;
  button.dataset.id = String(id);
  return button;
};

// ---------- CP5 render ----------
const render = (current: readonly Equipment[]): void => {
  const availableCount = listAvailable(current).length;
  summary.textContent = `มีอุปกรณ์ ${current.length} รายการ · ว่าง ${availableCount}`;

  list.replaceChildren();

  for (const item of current) {
    const li = document.createElement("li");

    const labelSpan = document.createElement("span");
    labelSpan.textContent =
      item.status === "available"
        ? `${item.name} · ว่าง`
        : `${item.name} · ${item.borrowedBy ?? "ไม่ระบุ"}ยืม`;
    li.appendChild(labelSpan);

    if (item.status === "available") {
      li.appendChild(createButton("ยืม", "borrow", item.id));
    } else {
      li.appendChild(createButton("คืน", "return", item.id));
    }

    li.appendChild(createButton("ลบ", "remove", item.id));
    list.appendChild(li);
  }
};

// ---------- CP6 event ----------
addForm.addEventListener("submit", (event) => {
  event.preventDefault();

  try {
    items = addItem(items, newNameInput.value);
    saveItems(items);
    render(items);
    newNameInput.value = "";
    showMessage("");
  } catch (err: unknown) {
    showMessage(err instanceof Error ? err.message : "เกิดข้อผิดพลาด");
  }
});

list.addEventListener("click", (event) => {
  const rawTarget = event.target;
  if (!(rawTarget instanceof Element)) {
    return;
  }

  const button = rawTarget.closest("button");
  if (!(button instanceof HTMLButtonElement)) {
    return;
  }

  const action = button.dataset.action;
  const rawId = button.dataset.id;
  if (rawId === undefined) {
    return;
  }

  const id = Number(rawId);
  if (!Number.isInteger(id)) {
    return;
  }

  try {
    if (action === "borrow") {
      items = borrowItem(items, id, USER_ID);
    } else if (action === "return") {
      items = returnItem(items, id);
    } else if (action === "remove") {
      items = removeItem(items, id);
    } else {
      return;
    }

    saveItems(items);
    render(items);
    showMessage("");
  } catch (err: unknown) {
    showMessage(err instanceof Error ? err.message : "เกิดข้อผิดพลาด");
  }
});

render(items);
showMessage(`ยืมในชื่อ ${USER_ID}`, "info");