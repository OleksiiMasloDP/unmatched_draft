import { both, out, leave } from "../helpers.js";

export const blackWidowEvents = [
  {
    id: "widow_dossier",
    hero: "black-widow",
    icon: "scrollUnfurled",
    tint: "#c93a3a",
    weight: 1,
    title: both("The redacted dossier", "Засекречене досьє"),
    text: both(
      "A folder stamped MISSION lies on a café table. Half the lines are blacked out. The rest describe a target, a time and a place not far from here.",
      "На столику в кав'ярні лежить тека зі штампом МІСІЯ. Половина рядків замальована чорним. Решта описує ціль, час і місце неподалік.",
    ),
    choices: [
      {
        icon: "crossedSwords",
        label: both("Take the mission", "Взятися за місію"),
        outcomes: [
          out(
            3,
            "Clean and quiet. The handler pays in cash.",
            "Чисто й тихо. Куратор платить готівкою.",
            { gold: 40 },
          ),
          out(
            2,
            "The blacked-out lines were the important ones.",
            "Замальовані рядки якраз і були найважливішими.",
            { health: -6 },
          ),
        ],
      },
      {
        icon: "bookPile",
        label: both("Read between the lines", "Читати між рядків"),
        outcomes: [
          out(
            3,
            "You piece together what was hidden. That knowledge is a weapon.",
            "Ти складаєш докупи приховане. Це знання — зброя.",
            { card: "own" },
          ),
          out(2, "Someone saw you reading.", "Хтось бачив, як ти читав.", {
            health: -4,
          }),
        ],
      },
      leave(
        "You leave the folder where it lies.",
        "Ти лишаєш теку там, де вона лежить.",
      ),
    ],
  },
  {
    id: "widow_web",
    hero: "black-widow",
    icon: "robberHand",
    tint: "#a82a3a",
    weight: 1,
    title: both("Red threads", "Червоні нитки"),
    text: both(
      "A corridor crossed by thin red wires, glowing in the dark. Beyond them, a vault door stands half open.",
      "Коридор, перетягнутий тонкими червоними дротами, що світяться в темряві. За ними напіввідчинені двері сховища.",
    ),
    choices: [
      {
        icon: "footsteps",
        label: both("Slip through", "Прослизнути крізь них"),
        outcomes: [
          out(
            3,
            "Not a single wire touched. The vault is yours.",
            "Жодного дроту не зачеплено. Сховище твоє.",
            { gold: 40 },
          ),
          out(2, "An alarm, then the guards.", "Сигналізація, а потім варта.", {
            health: -6,
          }),
        ],
      },
      {
        icon: "shakingHands",
        label: both("Find the inside contact", "Знайти свою людину всередині"),
        outcomes: [
          out(
            3,
            "The contact switches off the alarm and decides to join you.",
            "Твоя людина вимикає сигналізацію й вирішує піти з тобою.",
            { card: "ally" },
          ),
          out(
            2,
            "The contact was a double agent.",
            "Твоя людина виявилася подвійним агентом.",
            { health: -5 },
          ),
        ],
      },
      leave("Not tonight.", "Не сьогодні."),
    ],
  },
  {
    id: "widow_shield",
    hero: "black-widow",
    icon: "shakingHands",
    tint: "#3a5ac9",
    weight: 1,
    title: both("The acting director", "Виконувач обов'язків директора"),
    text: both(
      "A stern woman with a rifle meets you at an abandoned airfield. She has a helicopter, a map and very little patience.",
      "Сувора жінка з гвинтівкою зустрічає тебе на покинутому аеродромі. У неї є гелікоптер, мапа й дуже мало терпіння.",
    ),
    choices: [
      {
        icon: "crossedSwords",
        label: both("Join her operation", "Приєднатися до операції"),
        outcomes: [
          out(
            3,
            "The operation succeeds. She assigns an agent to watch your back.",
            "Операція вдається. Вона виділяє агента, щоб прикривав тобі спину.",
            { card: "ally", health: -2 },
          ),
          out(
            2,
            "The landing zone was hot.",
            "Зона висадки була під обстрілом.",
            { health: -7 },
          ),
        ],
      },
      {
        icon: "firstAidKit",
        label: both("Ask for a medic", "Попросити медика"),
        outcomes: [
          out(
            3,
            "The field medic patches you up properly.",
            "Польовий медик як слід тебе латає.",
            { health: 6 },
          ),
          out(
            2,
            "She has no time for the wounded.",
            "У неї немає часу на поранених.",
            { health: -2 },
          ),
        ],
      },
      leave(
        "You decline and walk off the airfield.",
        "Ти відмовляєшся й ідеш з аеродрому.",
      ),
    ],
  },
];
