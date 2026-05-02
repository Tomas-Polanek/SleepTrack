const CATEGORIES = [
  { id: "224786751f18d0a50c4b4ea56bc0153e", name: "Výborný" },
  { id: "22882c68163d790a08992459d76eb24c", name: "Dobrý" },
  { id: "7216874b4e8cea94e232b2420eb182d1", name: "Průměrný" },
  { id: "264036ee17edd89b707271d77dd18dc4", name: "Špatný" },
];

function get(id) {
  return CATEGORIES.find((c) => c.id === id) || null;
}

function list() {
  return CATEGORIES;
}

module.exports = { get, list };