export const letters =
  "අ අලියා|ආ ආප්ප|ඇ ඇපල්|ඉ ඉබ්බා|ඊ ඊතලය|උ උකුස්සා|ඌ ඌරා|එ එළුවා|ඔ ඔටුවා|ඕ ඕලු|ක කපුටා|ග ගස|ත තාරකාව|ද දොඩම්|න නයා|ප පොත|බ බල්ලා|ම මල|ය යතුර|ර රෝස|ල ලේනා|ව වඳුරා|ස සමනලයා|හ හාවා"
    .split("|")
    .map((s, i) => {
      const [letter, word] = s.split(" ");
      return {
        i,
        letter,
        word,
        alt: "elephant hopper apple tortoise arrow eagle pig goat camel water-lily crow tree star orange cobra book dog flower key rose squirrel monkey butterfly rabbit".split(
          " ",
        )[i],
      };
    });
export const grades = [6, 7, 8, 9, 10, 11];
export const subjects = ["Science", "Mathematics", "Science & Mathematics"];
export const media = ["සිංහල මාධ්‍ය", "English Medium (Edexcel syllabus)"];
export const formats = ["Group", "Individual"];
export const wa = "https://wa.me/94769274356";
export const phone = "076 927 4356";
export const venue = "Siyathra, Angunakolapelessa";
export const sinhalaVenue = "සියත්‍රා – අඟුණකොළපැලැස්ස";
export const notice = "2027 නව පන්ති ආරම්භය!";
export const promise = [
  "A–Z සරලව!",
  "මුල සිට සම්පූර්ණයෙන්!",
  "සිද්ධාන්ත සරලව!",
  "ප්‍රශ්න පත්‍ර සාකච්ඡාව!",
];
export const papers = "දෛනික ප්‍රශ්න පත්‍ර සාකච්ඡා";
export const menu = [
  ["/", "Home"],
  ["/about", "Teacher"],
  ["/classes", "Classes"],
  ["/edexcel", "Edexcel"],
  ["/journey", "Journey"],
  ["/play", "Play"],
  ["/faq", "FAQ"],
  ["/contact", "Contact"],
];
export const meta: Record<string, string> = {
  ...Object.fromEntries(menu),
  "/about": "About Teacher Poornima",
  "/edexcel": "English Medium · Edexcel",
  "/brain-lab/science": "Science challenges",
  "/brain-lab/maths": "Maths challenges",
  "/journey": "Learning Journey",
  "/letters": "අකුරු ලෝකය",
  "/brain-lab": "Brain Lab",
  "/parents": "Parents & Privacy",
  "/join": "Join 2027",
  "/for-poornima": "For Poornima",
  "/": "Science & Mathematics",
};
// Entry points in the original 24-round sets for the public subject cards.
export const topicStarts: Record<string, [number, number]> = {
  biology: [0, 0],
  chemistry: [16, 16],
  physics: [8, 8],
  number: [8, 8],
  algebra: [12, 16],
  geometry: [17, 17],
};
export const wordGames = [
  "Letter Balloons",
  "Trace the Letter",
  "Flip and Match",
  "Catch the Falling Star",
  "Build the Word",
];
export const paths = [
  "balloons",
  "trace",
  "match",
  "catch",
  "build",
  "pattern",
  "slide",
  "rocket",
  "planets",
  "odd",
];
export const labs = [
  "Pattern Portal",
  "Sliding Lily",
  "Number Rocket",
  "Planet Line-up",
  "Odd One Out",
];
paths.forEach((p, i) => {
  meta[(i < 5 ? "/letters/" : "/brain-lab/") + p] = [...wordGames, ...labs][i];
});
export const games = ["/play", "/letters", "/brain-lab"];

export const shuffle = <T>(a: readonly T[]) => {
  const arr = [...a];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
};
export function graphemes(word: string) {
  if (typeof Intl.Segmenter === "function")
    return [
      ...new Intl.Segmenter("si", { granularity: "grapheme" }).segment(word),
    ].map((g) => g.segment);
  return word.match(/[^\p{M}]\p{M}*/gu) ?? [word];
}
