export const both = (en, ua) => ({ en, ua });

export const out = (w, en, ua, extra = {}) => ({
  w,
  ...extra,
  text: both(en, ua),
});

export const nothing = (en, ua) => out(1, en, ua);

export const leave = (en, ua) => ({
  icon: "footsteps",
  label: both("Leave", "Піти"),
  outcomes: [out(1, en, ua, { health: 2 })],
});
