// Normalize spoken arithmetic before passing it to the same parser as typed math.
function spokenArithmetic(text) {
  const small = "zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen".split(" ");
  const tens = "twenty thirty forty fifty sixty seventy eighty ninety".split(" ");
  const values = new Map(small.map((word, i) => [word, i]));
  tens.forEach((word, i) => values.set(word, (i + 2) * 10));

  // Repair misplaced spaces around an operator only when both sides are numbers.
  const compact = text.replace(/\s/g, "");
  const pair = compact.match(/^([a-z]+|\d+)(plus|minus|times|multipliedby|dividedby)([a-z]+|\d+)$/);
  if (pair) {
    const number = word => values.get(word) ?? (/^\d+$/.test(word) ? word : null);
    const left = number(pair[1]), right = number(pair[3]);
    const operators = { plus: "+", minus: "-", times: "*", multipliedby: "*", dividedby: "/" };
    if (left !== null && right !== null) return left + " " + operators[pair[2]] + " " + right;
  }
  const compound = new RegExp("\\b(" + tens.join("|") + ")[ -](" + small.slice(1, 10).join("|") + ")\\b", "g");
  return text
    .replace(compound, (_, a, b) => values.get(a) + values.get(b))
    .replace(/\b[a-z]+\b/g, word => values.get(word) ?? word)
    .replace(/\bnegative\b/g, "-")
    .replace(/\bmultiplied by\b/g, "*")
    .replace(/\bpercent\b/g, "%");
}

// Linear expressions are stored as [coefficient, constant].
window.solveStudyMath = function (question) {
  let s = question
    .toLowerCase()
    .trim()
    .replace(/’/g, "'")
    .replace(/\s+/g, " ")
    .replace(/^(?:hey|hi|hello|ok|okay)\b[!,.:\s]*(?:orbit\b[!,.:\s]*)?/, "")
    .replace(/[−–]/g, "-")
    .replace(/×/g, "*")
    .replace(/÷/g, "/")
    .replace(
      /^(?:(?:please|tell me|can you|could you|help me|what is|what's|whats|what|calculate|evaluate|solve for [a-z]|solve|find [a-z] if|find the value of|how much is|the equation|if)\b[\s:,]*)+/,
      "",
    )
    .replace(/[?!.]+$/, "").trim();
  s = spokenArithmetic(s)
    .replace(/\bplus\b/g, "+")
    .replace(/\bminus\b/g, "-")
    .replace(/\btimes\b/g, "*")
    .replace(/\bdivided by\b/g, "/")
    .replace(/\bequals?\b/g, "=")
    .trim();
  const percent = s.match(/^(\d+(?:\.\d+)?)\s*%\s*of\s*(\d+(?:\.\d+)?)$/);
  if (percent) s = percent[1] + "/100*" + percent[2];
  if (!s.includes("=")) s = s.replace(/(\d)\s*x\s*(?=\d)/g, "$1*");
  if (s.length > 180 || !/^[-+*/().\d\s=a-z]+$/.test(s) || /\d\s+\d/.test(s)) return null;
  const vars = [...new Set(s.match(/[a-z]/g) || [])],
    v = vars[0];
  if (vars.length > 1 || (!s.includes("=") && v) || !/\d/.test(s)) return null;
  const fmt = (x) => String(Number(x.toPrecision(12)));
  function parse(str) {
    const t = str.match(/\d+(?:\.\d+)?|\.\d+|[a-z]|[()+*/-]/g) || [];
    let i = 0;
    if (t.join("") !== str.replace(/\s/g, "")) throw Error();
    function atom() {
      const x = t[i++];
      if (x === "(") {
        const y = sum();
        if (t[i++] !== ")") throw Error();
        return y;
      }
      if (x === "-" || x === "+") return atom().map((n) => (x === "-" ? -n : n));
      if (x && x === v) return [1, 0];
      if (!Number.isFinite(Number(x))) throw Error();
      return [0, Number(x)];
    }
    function product() {
      let [a, b] = atom();
      while (i < t.length && ["*", "/", v, "("].includes(t[i])) {
        const op = t[i];
        if (op === "*" || op === "/") i++;
        const [c, d] = atom();
        if (op === "/") {
          if (c || !d) throw Error();
          a /= d;
          b /= d;
        } else {
          if (a && c) throw Error();
          a = a * d + b * c;
          b *= d;
        }
      }
      return [a, b];
    }
    function sum() {
      let [a, b] = product();
      while (["+", "-"].includes(t[i])) {
        const sign = t[i++] === "+" ? 1 : -1;
        const [c, d] = product();
        a += sign * c;
        b += sign * d;
      }
      return [a, b];
    }
    const result = sum();
    if (i !== t.length || !result.every(Number.isFinite)) throw Error();
    return result;
  }
  try {
    const sides = s.split("=");
    if (sides.length > 2) return null;
    const [a, b] = parse(sides[0]);
    if (sides.length === 1) return s + " = " + fmt(b);
    const [c, d] = parse(sides[1]),
      k = a - c,
      r = d - b;
    if (!v) return fmt(b) + (Math.abs(b - d) < 1e-12 ? " = " : " ≠ ") + fmt(d);
    if (!k)
      return r
        ? "No solution. The variable cancels, leaving unequal constants."
        : "Every value works. Both sides simplify to the same expression.";
    if (!Number.isFinite(r / k)) return null;
    const steps = [v + " = " + fmt(r / k)];
    if (c)
      steps.push(
        "Collect the " +
          v +
          " terms on the left and the constants on the right: " +
          fmt(k) +
          v +
          " = " +
          fmt(r) +
          ".",
      );
    else if (b)
      steps.push(
        (b > 0 ? "Subtract " : "Add ") +
          fmt(Math.abs(b)) +
          (b > 0 ? " from" : " to") +
          " both sides: " +
          fmt(k) +
          v +
          " = " +
          fmt(r) +
          ".",
      );
    if (k !== 1)
      steps.push("Divide both sides by " + fmt(k) + ": " + v + " = " + fmt(r / k) + ".");
    return steps.join("\n");
  } catch {
    return null;
  }
};
