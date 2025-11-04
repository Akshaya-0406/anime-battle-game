export const CHARACTERS = [
  {
    name: "Naruto",
    color: "#03e1fa",
    avatar: "🌀", // emoji, can use images
    special: "Rasengan",
    specialColor: "#36e1fc",
    specialSound: "naruto-special.mp3",
    attack: 10,
  },
  {
    name: "Sasuke",
    color: "#803bfa",
    avatar: "⚡",
    special: "Chidori",
    specialColor: "#b87cff",
    specialSound: "sasuke-special.mp3",
    attack: 11,
  },
  {
    name: "Goku",
    color: "#299af0",
    avatar: "🔥",
    special: "Kamehameha",
    specialColor: "#30aaff",
    specialSound: "goku-special.mp3",
    attack: 12,
  },
  {
    name: "Tanjiro",
    color: "#23e0c0",
    avatar: "🌊",
    special: "Water Slash",
    specialColor: "#63ffd6",
    specialSound: "tanjiro-special.mp3",
    attack: 10,
  },
];

export function getRandomInt(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}
