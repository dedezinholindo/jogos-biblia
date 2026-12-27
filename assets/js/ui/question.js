import { shuffle } from "../engine/shuffle.js";

export function element(tag, { className, text } = {}) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
}

export function button(text, action, className = "button") {
  const node = element("button", { className, text });
  node.type = "button";
  node.addEventListener("click", action);
  return node;
}

export function renderOptions(el, labels, ctx, values = labels, randomize = true) {
  const options = element("div", { className: "options" });
  options.setAttribute("role", "radiogroup");
  const indexes = labels.map((_, index) => index);
  const buttons = [];
  let selected;

  for (const index of (randomize ? shuffle(indexes, ctx.optionSeed) : indexes)) {
    const choice = button(labels[index], () => {
      selected = index;
      for (const other of buttons) other.setAttribute("aria-pressed", String(other === choice));
      send.disabled = false;
    }, "button option");
    choice.setAttribute("aria-pressed", "false");
    buttons.push(choice);
    options.append(choice);
  }
  el.append(options);

  const send = button(ctx.t("hud.submit"), () => {
    if (selected !== undefined) ctx.submit(values[selected]);
  }, "button primary send");
  send.disabled = true;
  const actions = element("div", { className: "actions" });
  actions.append(send);
  el.append(actions);
}

export function renderInput(el, ctx, label = ctx.t("hud.input"), hint) {
  const form = element("form", { className: "answer-form" });
  const input = element("input");
  input.id = "answer";
  input.type = "text";
  input.required = true;
  input.autocomplete = "off";
  input.value = ctx.draft ?? "";
  input.addEventListener("input", () => ctx.draft = input.value);
  const caption = element("label", { text: label });
  caption.htmlFor = input.id;
  form.append(caption);
  if (hint) {
    const help = element("small", { text: hint });
    help.id = "answer-hint";
    input.setAttribute("aria-describedby", help.id);
    form.append(help);
  }
  const submit = element("button", { text: ctx.t("hud.submit"), className: "button primary" });
  submit.type = "submit";
  const controls = element("div", { className: "input-row" });
  controls.append(input, submit);
  form.append(controls);
  form.addEventListener("submit", event => {
    event.preventDefault();
    if (input.value.trim()) ctx.submit(input.value);
  });
  el.append(form);
}

export function multipleChoice(difficulty) {
  return difficulty !== "dificil";
}
