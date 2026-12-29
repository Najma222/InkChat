import {
  ACCENTS,
  READER_ID,
  type Character,
  type ChatMessage,
  type GenreMode,
  type InkChatSession,
  type QuizItem,
  type StickerArchetype,
  type StickerExpression,
} from "@/types/inkchat";

export interface Preset {
  id: string;
  label: string;
  hint: string;
  mascot: StickerArchetype;
  color: string;
  sourceText: string;
  session: InkChatSession;
}

type CastRow = [id: string, name: string, role: string, avatar: StickerArchetype, speaker: string];
type Line = [sender: string, text: string, sticker?: [StickerArchetype, StickerExpression, string]];

function build(genreMode: GenreMode, title: string, cast: CastRow[], lines: Line[], takeaways: string[], quiz: QuizItem[]): InkChatSession {
  const characters: Character[] = cast.map(([id, name, role, avatar, speaker], i) => ({
    id, name, role, avatar, speaker, avatarBg: ACCENTS[i % ACCENTS.length],
  }));
  let n = 0;
  const messages: ChatMessage[] = lines.map(([senderId, text, s], i) => {
    if (!s) return { id: `m${i}`, senderId, text };
    const k = n++;
    return {
      id: `m${i}`, senderId, text,
      sticker: { id: `s${i}`, archetype: s[0], expression: s[1], caption: s[2], accentColor: ACCENTS[k % 4], tilt: [-6, 5, -3, 7, -5, 4][k % 6] },
    };
  });
  return { title, genreMode, characters, messages, takeaways, quiz };
}

export const PRESETS: Preset[] = [
  {
    id: "sherlock",
    label: "Sherlock Holmes",
    hint: "The Speckled Band twist",
    mascot: "detective-specs",
    color: "#FFE066",
    sourceText: `The Adventure of the Speckled Band (Arthur Conan Doyle), chapter summary.

Helen Stoner comes to Sherlock Holmes at Baker Street, trembling with fear. She lives at Stoke Moran with her stepfather, Dr Grimesby Roylott, a violent man who once practised in Calcutta and keeps a cheetah and a baboon on the grounds. Her mother left an income that Roylott controls, but a share must be paid to each daughter when she marries. Two years ago Helen's twin sister Julia, about to be married, died in her locked bedroom. On the nights before, Julia had heard a low whistle. Her last words were: "It was the band! The speckled band!"

Now Helen is engaged. Repairs have forced her to move into Julia's old room, next to Roylott's, and last night she heard the same whistle.

Holmes and Watson inspect the house while Roylott is away. The bed is clamped to the floor. A bell-rope hangs beside it but rings no bell. A ventilator opens not to the outside air but into Roylott's room. In Roylott's room they find a safe, a saucer of milk, and a small whip tied in a loop.

That night Holmes and Watson wait in the dark in Helen's room. Hours later they hear a gentle hissing. Holmes strikes a light and lashes at the bell-rope with his cane. Moments later a dreadful cry comes from the next room. They find Roylott dead, a yellow band with brownish speckles around his head. It moves. It is a swamp adder, a deadly Indian snake. Roylott had sent it through the ventilator and down the rope, and called it back with the whistle and the milk. Holmes's blows drove it back to bite its own master.`,
    session: build(
      "fiction",
      "The Speckled Band: locked room, open vent",
      [
        ["helen", "Helen Stoner", "Next on the list", "crown-blob", "ishita"],
        ["holmes", "Sherlock Holmes", "Already suspicious", "detective-specs", "shubh"],
        ["roylott", "Dr Roylott", "Worst stepfather ever", "skeptical-cat", "kabir"],
        [READER_ID, "You", "Reading with the lights on", "book-buddy", "priya"],
      ],
      [
        ["helen", "Mr Holmes, my twin sister died in a locked room two years ago. Last night I heard the same whistle she heard."],
        [READER_ID, "Sorry, a WHISTLE? In a locked room? Helen, please leave that house."],
        ["helen", "Her last words were \"It was the band! The speckled band!\" Nobody ever worked out what she meant.", ["plot-ghost", "shocked", "The speckled WHAT?"]],
        ["roylott", "Family matter. Nothing to see. Kindly ignore my cheetah and my baboon."],
        ["holmes", "Tell me, Helen: who loses money when you marry?"],
        ["helen", "My stepfather. He controls our mother's income, and each daughter gets a share at her wedding. I am engaged now."],
        [READER_ID, "And Julia was about to get married too. Oh no.", ["scribble-thinker", "panicked", "Motive located"]],
        ["holmes", "I have looked at the bedroom. The bed is clamped to the floor. The bell-rope rings no bell. The vent opens into HIS room.", ["detective-specs", "genius", "Fake rope, real clue"]],
        ["roylott", "People decorate in different ways."],
        ["holmes", "You also own a safe, a saucer of milk and a tiny whip. You do not own a pet cat."],
        [READER_ID, "Why does the milk scare me more than the cheetah?", ["skeptical-cat", "smug", "Milk? No cat."]],
        ["holmes", "Watson and I waited in the dark. Then, a soft hiss. I struck a light and lashed at the rope with my cane."],
        ["helen", "And then came that terrible cry from the next room."],
        ["holmes", "The band was a swamp adder. He sent it through the vent and down the rope, then whistled it back.", ["lightning-twist", "shocked", "The band is a SNAKE"]],
        ["roylott", "In my defence, I did not expect it to come back angry."],
        [READER_ID, "So the snake bit its own master. That is the most efficient justice I have ever read.", ["trophy-mic", "dramatic", "Karma has fangs"]],
      ],
      [
        "Every odd object (clamped bed, dummy rope, vent, milk) is a clue that points to one answer.",
        "Roylott's motive is money: each daughter's marriage cuts his income.",
        "The story plays on the word \"band\", so the reader looks for people or cloth, not a snake.",
      ],
      [
        { question: "Why did Roylott want to stop the sisters marrying?", options: ["He disliked their fiancés", "He would lose part of the income", "He wanted to sell the house", "He was afraid of being alone"], correctIndex: 1 },
        { question: "What made the bell-rope suspicious?", options: ["It was brand new silk", "It was cut in half", "It did not ring any bell", "It was in the wrong room"], correctIndex: 2 },
        { question: "How did Roylott die?", options: ["Bitten by his own snake", "Shot by Watson", "Attacked by the cheetah", "Poisoned by the milk"], correctIndex: 0 },
      ],
    ),
  },
  {
    id: "habits",
    label: "Atomic Habits",
    hint: "The 1% compounding rule",
    mascot: "brain-flex",
    color: "#4ECDC4",
    sourceText: `Notes on the 1% rule, the central idea of Atomic Habits by James Clear (reader's summary).

Improving by one percent does not feel like much on any single day. But small gains compound. If you get 1% better each day for a year, you end up about 37 times better (1.01 to the power 365 is about 37.8). If you get 1% worse each day, you fall almost to zero (0.99 to the power 365 is about 0.03). Habits work like compound interest on self-improvement.

The trouble is that results lag behind effort. People expect progress to be a straight line, and when nothing seems to happen for weeks they quit. This gap between what we expect and what we see can be called the valley of disappointment. The work is not wasted; it is being stored. Think of an ice cube in a cold room warming slowly from below freezing. Degree after degree nothing happens, and then at zero degrees Celsius it starts to melt. The last degree did not do all the work.

This is why systems matter more than goals. A goal is the result you want. A system is the process you repeat. Winners and losers often have the same goals, so the goal cannot be what separates them. Fix the inputs and the outputs follow.

The deepest kind of change is identity change. Instead of saying "I want to read more books", say "I am a reader". Every page you read is a vote for that identity. You do not need every vote, only a majority.`,
    session: build(
      "non-fiction",
      "1% better, 37 times later",
      [
        ["tiny", "Tiny Habit", "Small but relentless", "chai-glass", "kavya"],
        ["goal", "Big Goal", "All vision, no plan", "trophy-mic", "rahul"],
        ["system", "The System", "Does the actual work", "brain-flex", "shubh"],
        [READER_ID, "You", "Has 14 half-read books", "book-buddy", "priya"],
      ],
      [
        ["goal", "New year, new us. We are reading 50 books. Starting Monday. Obviously."],
        [READER_ID, "I said that last year. I finished one book, and it was a cookbook."],
        ["tiny", "Hi. Can I suggest two pages tonight?"],
        ["goal", "TWO pages? That is not a goal, that is a rounding error."],
        ["tiny", "Get 1% better every day for a year and you end up about 37 times better.", ["brain-flex", "genius", "1% × 365 = 37x"]],
        [READER_ID, "Wait, 37 TIMES? Not 365 percent?"],
        ["system", "It compounds. 1.01 to the power 365 is about 37.8. Go 1% worse daily and you drop to about 0.03.", ["lightning-twist", "shocked", "Tiny math, huge plot"]],
        ["goal", "Then why do people quit after two weeks?"],
        ["system", "Because results arrive late. You expect a straight line and get a flat one. That is the valley of disappointment.", ["plot-ghost", "dramatic", "Valley of meh"]],
        ["tiny", "Think of an ice cube warming up. Degree after degree, nothing. Then at 0°C it starts to melt.", ["bright-bulb", "genius", "Effort is stored"]],
        [READER_ID, "So the boring days were doing something all along."],
        ["goal", "Fine, but you still need me, right?"],
        ["system", "You pick the direction. But winners and losers often have the same goals. The process is what separates them.", ["crown-blob", "smug", "Systems beat goals"]],
        ["tiny", "One more thing. Don't say \"I want to read more\". Say \"I am a reader\"."],
        ["system", "Every page is a vote for that identity. You don't need every vote, only a majority."],
        [READER_ID, "Two pages tonight, then. I am a reader.", ["book-buddy", "smug", "Vote cast: reader"]],
      ],
      [
        "Small daily gains compound: 1% better each day is about 37 times better in a year.",
        "Results lag behind effort, so a flat stretch is not a failure.",
        "Goals set direction, systems create progress, and identity makes it last.",
      ],
      [
        { question: "1% better every day for a year makes you roughly…", options: ["3.65 times better", "12 times better", "37 times better", "365 times better"], correctIndex: 2 },
        { question: "What does the ice cube example show?", options: ["Progress can be hidden before it shows", "Cold rooms help focus", "The last step does all the work", "Habits melt away"], correctIndex: 0 },
        { question: "Which is an identity-based habit?", options: ["I want to read 50 books", "I should read more", "I will try reading", "I am a reader"], correctIndex: 3 },
      ],
    ),
  },
  {
    id: "entropy",
    label: "Thermodynamics",
    hint: "Entropy exam survival guide",
    mascot: "lightning-twist",
    color: "#FF6B6B",
    sourceText: `Thermodynamics: entropy and the second law. Class 11 and first-year revision notes.

The first law of thermodynamics is conservation of energy: energy can change form but cannot be created or destroyed. It does not tell us which direction a process will go.

The second law gives the direction. In any spontaneous process, the total entropy of the universe (system plus surroundings) increases. For a reversible process the total entropy change is zero. In symbols, ΔS(total) = ΔS(system) + ΔS(surroundings) ≥ 0.

Entropy, S, is a measure of how many microscopic arrangements (microstates) match what we see. Boltzmann's relation is S = k ln W. For heat exchanged reversibly at constant temperature, ΔS = q(rev)/T, with T in kelvin. The SI unit is joule per kelvin (J/K).

Heat flows on its own from hot to cold because the cold body gains more entropy than the hot body loses. A refrigerator moves heat from cold to hot, but only because work is supplied, and it releases more heat into the room, so total entropy still rises.

The entropy of a system can decrease. When water freezes, its entropy falls, but the heat released raises the entropy of the surroundings. Below 0 °C the total increases, so freezing is spontaneous.

Gibbs energy combines these ideas at constant temperature and pressure: ΔG = ΔH − TΔS. If ΔG is negative, the process is spontaneous. At equilibrium ΔG = 0.

Common exam mistakes: using Celsius instead of kelvin; forgetting the surroundings; saying entropy can never decrease (only the total cannot); mixing J and kJ in ΔG problems.`,
    session: build(
      "textbook",
      "Entropy has entered the chat",
      [
        ["entropy", "Entropy (S)", "Makes a mess, on principle", "plot-ghost", "kabir"],
        ["heat", "Heat (q)", "Only goes downhill", "chai-glass", "ishita"],
        ["gibbs", "Gibbs (ΔG)", "Final decision maker", "crown-blob", "shubh"],
        [READER_ID, "You", "Exam is tomorrow", "book-buddy", "priya"],
      ],
      [
        [READER_ID, "Exam in 12 hours. The first law says energy is conserved. So why do I need a second law?"],
        ["heat", "Because the first law never says which WAY things go. My chai could heat itself up and the first law would not object."],
        ["entropy", "That is where I come in. In any spontaneous process, the total entropy of the universe goes up.", ["plot-ghost", "smug", "Total S always rises"]],
        [READER_ID, "Everyone says you mean \"disorder\". Is that it?"],
        ["entropy", "More exact: I count the microscopic arrangements that look the same to you. S = k ln W.", ["brain-flex", "genius", "S = k ln W"]],
        ["heat", "For reversible heat at constant temperature, use ΔS = q(rev)/T. The unit is J/K."],
        [READER_ID, "With T in Celsius, right?"],
        ["gibbs", "NO. Kelvin. Always kelvin. I have seen good students fall here.", ["lightning-twist", "panicked", "Kelvin or zero marks"]],
        [READER_ID, "But water freezes, and ice is more ordered. Didn't entropy just decrease?"],
        ["entropy", "For the water, yes. But freezing releases heat, and that raises the entropy of the surroundings. Below 0°C the total still rises.", ["skeptical-cat", "smug", "Check surroundings!"]],
        ["heat", "Same with a fridge. It pushes me from cold to hot, but it needs work, and it warms your kitchen even more."],
        [READER_ID, "So how do I decide quickly in a problem?"],
        ["gibbs", "Me. ΔG = ΔH − TΔS at constant temperature and pressure. Negative means spontaneous. Zero means equilibrium.", ["crown-blob", "genius", "ΔG < 0? It goes!"]],
        ["gibbs", "And check your units. ΔH is often in kJ and ΔS in J. Convert before you subtract."],
        [READER_ID, "Kelvin, surroundings, kJ to J. I might actually pass.", ["trophy-mic", "dramatic", "Exam survived"]],
      ],
      [
        "Second law: ΔS(total) = ΔS(system) + ΔS(surroundings) ≥ 0. A system alone can lose entropy.",
        "ΔS = q(rev)/T with T in kelvin; the unit is J/K.",
        "ΔG = ΔH − TΔS: negative is spontaneous, zero is equilibrium. Match kJ and J first.",
      ],
      [
        { question: "Water freezes at −5 °C. What happens to entropy?", options: ["Water's rises, total falls", "Water's falls, total rises", "Both fall", "Neither changes"], correctIndex: 1 },
        { question: "Which temperature goes into ΔS = q(rev)/T?", options: ["Celsius", "Fahrenheit", "Any, if consistent", "Kelvin"], correctIndex: 3 },
        { question: "ΔG = 0 means the process is…", options: ["At equilibrium", "Spontaneous", "Impossible", "Releasing heat"], correctIndex: 0 },
      ],
    ),
  },
  {
    id: "dandi",
    label: "The Dandi March",
    hint: "How salt shook an empire",
    mascot: "auto-rickshaw",
    color: "#A78BFA",
    sourceText: `The Salt March, 1930. History revision notes.

Under British rule in India, the salt laws gave the government a monopoly on making and selling salt, and taxed it. Salt was needed by everyone, rich or poor, of every religion, so the tax was felt most by the poor. Gandhi chose it as the target of a new civil disobedience campaign. Many leaders doubted that salt could stir the country.

On 2 March 1930 Gandhi wrote to the Viceroy, Lord Irwin, explaining his plan and asking for change. Irwin did not concede. On 12 March 1930 Gandhi set out on foot from Sabarmati Ashram near Ahmedabad with 78 followers. They walked about 385 kilometres over 24 days to the coastal village of Dandi. He spoke in villages along the way, and crowds grew. Newspapers around the world followed the march.

They reached Dandi on 5 April. On the morning of 6 April Gandhi picked up a lump of salty mud and broke the salt law. Across India people began making salt, boycotting foreign cloth and refusing taxes. In Tamil Nadu, C. Rajagopalachari led a similar march to Vedaranyam. Women took part in large numbers. Around 60,000 people were jailed, including Gandhi in May 1930.

In March 1931 the Gandhi-Irwin Pact was signed. Political prisoners who had not been violent were released, people living near the coast could make salt, and Gandhi agreed to attend the Second Round Table Conference in London. The salt tax itself was not abolished then, but the march showed the world the power of non-violent mass protest.`,
    session: build(
      "history",
      "Salt walked so freedom could run",
      [
        ["salt", "Salt", "Suddenly political", "skeptical-cat", "kavya"],
        ["gandhi", "Gandhi", "Walking, not arguing", "scribble-thinker", "anand"],
        ["irwin", "Lord Irwin", "Viceroy, unbothered (for now)", "crown-blob", "rahul"],
        [READER_ID, "You", "Has a history test", "book-buddy", "priya"],
      ],
      [
        ["gandhi", "2 March 1930. Dear Lord Irwin, I plan to break your salt law. Peacefully. I thought you should know."],
        ["irwin", "He wrote to tell me in advance? About salt? I think we can manage."],
        [READER_ID, "Honest question. Of everything wrong with British rule, why salt?"],
        ["salt", "Because everyone needs me. Rich, poor, every religion. The government had a monopoly on me AND taxed me.", ["bright-bulb", "genius", "Everyone needs salt"]],
        ["gandhi", "12 March. We leave Sabarmati Ashram on foot, 78 followers and me.", ["auto-rickshaw", "smug", "385 km. On foot."]],
        [READER_ID, "How far is Dandi?"],
        ["gandhi", "About 385 kilometres. 24 days. We stop and speak in villages along the way."],
        ["irwin", "The crowds are growing. Why are foreign newspapers calling my office?", ["crown-blob", "panicked", "Viceroy sweating"]],
        ["salt", "6 April, morning, Dandi beach. He bends down and picks up a lump of salty mud. Law broken.", ["lightning-twist", "shocked", "One pinch, law broken"]],
        [READER_ID, "That's it? One handful?"],
        ["salt", "Then the whole country starts making me. C. Rajagopalachari leads a march to Vedaranyam in Tamil Nadu."],
        ["irwin", "We have jailed around 60,000 people. Including him, in May. It is not stopping.", ["plot-ghost", "dramatic", "60,000 jailed"]],
        [READER_ID, "So did the salt tax end?"],
        ["salt", "Not then. But the 1931 Gandhi-Irwin Pact freed non-violent prisoners and let people on the coast make salt."],
        ["gandhi", "And the world saw what non-violent mass protest can do.", ["trophy-mic", "genius", "Peaceful. Powerful."]],
      ],
      [
        "Salt was a unifying target: a monopoly and a tax that touched every Indian.",
        "Sabarmati, 12 March 1930, to Dandi, where the law was broken on 6 April: about 385 km in 24 days.",
        "The Gandhi-Irwin Pact (March 1931) freed non-violent prisoners, but did not abolish the salt tax.",
      ],
      [
        { question: "Why was salt an effective target?", options: ["It was very expensive", "It was imported from Britain", "Everyone needed it and it was taxed", "It was banned"], correctIndex: 2 },
        { question: "When did Gandhi break the salt law at Dandi?", options: ["12 March 1930", "6 April 1930", "2 March 1930", "5 March 1931"], correctIndex: 1 },
        { question: "What did the Gandhi-Irwin Pact NOT do?", options: ["Abolish the salt tax", "Free non-violent prisoners", "Let coastal people make salt", "Lead to a London conference"], correctIndex: 0 },
      ],
    ),
  },
];
