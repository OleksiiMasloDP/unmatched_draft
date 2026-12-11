const FLAG = "unmatchedFakeData";

export const fakeMode = (() => {
  try {
    const param = new URLSearchParams(window.location.search).get("fakedata");
    if (param === "1") sessionStorage.setItem(FLAG, "1");
    if (param === "0") sessionStorage.removeItem(FLAG);
    return (
      sessionStorage.getItem(FLAG) === "1" ||
      new URLSearchParams(window.location.search).get("lobbydemo") === "1"
    );
  } catch {
    return false;
  }
})();
