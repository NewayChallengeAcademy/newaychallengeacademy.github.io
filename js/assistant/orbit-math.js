// Standalone, local calculator. Only the grammar below can be evaluated.
(() => {
  "use strict";
  const small = "zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen".split(" ");
  const tens = "twenty thirty forty fifty sixty seventy eighty ninety".split(" ");
  const words = new Map(small.map((s, i) => [s, i]));
  tens.forEach((s, i) => words.set(s, 20 + i * 10));
  const compound = new RegExp("\\b(" + tens.join("|") + ")[ -](" + small.slice(1, 10).join("|") + ")\\b", "g");
  const parts = {half: 2, halves: 2, third: 3, quarter: 4, fourth: 4,
    fifth: 5, sixth: 6, seventh: 7, eighth: 8, ninth: 9, tenth: 10};
  const invalid = () => { throw new Error("Unsupported calculation"); };

  function normalize(question) {
    let s = question.trim().toLowerCase().replace(/’/g, "'").replace(/\s+/g, " ")
      .replace(/^(?:hey|hi|hello|ok|okay)\b[!,.: ]*/, "")
      .replace(/^orbit\b[!,.: ]*/, "")
      .replace(/\?+$/, "").trim().replace(/\.$/, "").replace(/[, ]+please$/, "")
      .replace(/[−–]/g, "-").replace(/[×·]/g, "*").replace(/÷/g, "/")
      .replace(/²/g, "^2").replace(/³/g, "^3").replace(/π/g, "pi")
      .replace(/\*\*/g, "^");
    // Strip only complete leading phrases; unmatched prose must fail to parse.
    const intro = /^(?:please|tell me|can you|could you|help me|what is|what's|whats|how much is|calculate|evaluate|simplify|solve|find the value of|find|the equation)\b[,: ]*/;
    while (intro.test(s)) s = s.replace(intro, "");
    // Recover misplaced spaces at the boundary of a number and an operator.
    s = s.replace(/\b([a-z]+) ([a-z]+)(plus|minus|times)\b/g,
      (raw,a,b,op) => words.has(a+b) ? (a+b)+" "+op : raw)
      .replace(/\b([a-z]+|\d+)(plus|minus|times)([a-z]+|\d+)?\b/g,
        (raw,a,op,b) => (words.has(a)||/^\d+$/.test(a)) && (!b||words.has(b)||/^\d+$/.test(b))
          ? a+" "+op+(b?" "+b:"") : raw)
      .replace(/\b(plus|minus|times)([a-z]+|\d+)\b/g,
        (raw,op,b) => words.has(b)||/^\d+$/.test(b) ? op+" "+b : raw);
    s = s.replace(compound, (_, a, b) => words.get(a) + words.get(b))
      .replace(/\b[a-z]+\b/g, w => words.get(w) ?? w)
      .replace(/\b([1-9]) hundred(?: (?:and )?([1-9]\d?)\b)?/g, (_, h, n) => h * 100 + Number(n || 0))
      .replace(/\b(\d+|a)[ -](half|halves|third|quarter|fourth|fifth|sixth|seventh|eighth|ninth|tenth)s?\b/g,
        (_, n, d) => "(" + (n === "a" ? 1 : n) + "/" + parts[d] + ")")
      .replace(/\bhalf\b/g, "(1/2)")
      .replace(/\b(?:the )?square root of\b|√/g, "sqrt ")
      .replace(/\b(?:the )?cube root of\b|∛/g, "cbrt ")
      .replace(/\b(?:raised )?to the power (?:of )?/g, "^")
      .replace(/\bsquared\b/g, "^2").replace(/\bcubed\b/g, "^3")
      .replace(/\b(?:minus|negative)\b/g, "-").replace(/\bplus\b/g, "+")
      .replace(/\b(?:times|multiplied by)\b/g, "*")
      .replace(/\b(?:divided by|over)\b/g, "/").replace(/\b(?:is )?equals?(?: to)?\b/g, "=")
      .replace(/\bpercent(?:age)?\b/g, "%").replace(/\bdegrees?\b/g, "°")
      .replace(/^(?:the )?(sum|product|difference) of (.+) and (.+)$/, (_, op, a, b) =>
        "(" + a + ")" + ({sum:"+", product:"*", difference:"-"})[op] + "(" + b + ")")
      .replace(/^add (.+) (?:and|to) (.+)$/, "($1)+($2)")
      .replace(/^subtract (.+) from (.+)$/, "($2)-($1)")
      .replace(/^multiply (.+) (?:by|and) (.+)$/, "($1)*($2)")
      .replace(/^divide (.+) by (.+)$/, "($1)/($2)")
      .replace(/(\(?\d+ *\/ *\d+\)?) +of\b/g, "$1 *")
      .replace(/([\d)]) *% *of\b/g, "$1%*")
      .trim();
    if (!s.includes("=") && !/derivative|differentiate|integr|d\/d|∫/.test(s)) {
      s = s.replace(/(\d) *x *(?=\d)/g, "$1*");
    }
    return s;
  }

  // Exact, reduced rational coefficients. Use floating point only for
  // approximations such as irrational roots and trigonometric functions.
  function gcd(a, b) {
    while (b) [a, b] = [b, a % b];
    return a;
  }
  function rational(n, d = 1n) {
    if (d === 0n) invalid();
    if (d < 0n) { n = -n; d = -d; }
    const factor = gcd(n < 0n ? -n : n, d);
    n /= factor;
    d /= factor;
    if (n.toString().length > 80 || d.toString().length > 80) invalid();
    return { n, d };
  }
  const integer = n => rational(BigInt(n));
  const zero = integer(0), one = integer(1);
  const exact = q => typeof q !== "number";
  const num = q => exact(q) ? Number(q.n) / Number(q.d) : q;
  const finite = x => Number.isFinite(x) ? x : invalid();
  const neg = q => exact(q) ? rational(-q.n, q.d) : -q;
  const add = (a, b) => exact(a) && exact(b)
    ? rational(a.n * b.d + b.n * a.d, a.d * b.d) : finite(num(a) + num(b));
  const mul = (a, b) => exact(a) && exact(b)
    ? rational(a.n * b.n, a.d * b.d) : finite(num(a) * num(b));
  const div = (a, b) => exact(a) && exact(b)
    ? rational(a.n * b.d, a.d * b.n) : finite(num(a) / num(b));
  const abs = q => num(q) < 0 ? neg(q) : q;
  const approx = x => String(Number(x.toPrecision(12)));
  const fraction = q => exact(q) ? q.n + (q.d === 1n ? "" : "/" + q.d) : approx(q);
  const relation = q => exact(q) ? " = " : " ≈ ";

  function decimal(q) {
    let d = q.d, places = 0, scale = 1n;
    while (scale % d && places < 20) { scale *= 10n; places++; }
    if (scale % d) return null;
    const digits = String(abs(q).n * scale / d).padStart(places + 1, "0");
    return (q.n < 0n ? "-" : "") + (places ? digits.slice(0, -places) + "." + digits.slice(-places) : digits);
  }
  function power(base, exp) {
    if (!num(base) && num(exp) <= 0) invalid();
    if (!exact(base) || !exact(exp) || exp.d !== 1n) return finite(num(base) ** num(exp));
    if (abs(exp).n > 256n) invalid();
    return exp.n < 0n ? rational(base.d ** -exp.n, base.n ** -exp.n)
      : rational(base.n ** exp.n, base.d ** exp.n);
  }
  function root(q, degree) {
    const x = degree === 2 ? Math.sqrt : Math.cbrt;
    if (exact(q)) {
      const result = rational(BigInt(Math.round(x(Number(q.n)))), BigInt(Math.round(x(Number(q.d)))));
      if (result.n ** BigInt(degree) === q.n && result.d ** BigInt(degree) === q.d) return result;
    }
    return finite(x(num(q)));
  }

  // [c, b, a, ...] represents c + bx + ax² + ... . Numeric expressions
  // are just constant polynomials, so the precedence rules are shared.
  function trim(p) {
    while (p.length > 1 && !num(p[p.length - 1])) p.pop();
    return p;
  }
  function multiply(a, b) {
    if (a.length + b.length > 14) invalid();
    const p = Array(a.length + b.length - 1).fill(zero);
    a.forEach((x, i) => b.forEach((y, j) => { p[i + j] = add(p[i + j], mul(x, y)); }));
    return trim(p);
  }
  function combine(a, op, b) {
    if (op === "*") return multiply(a, b);
    if (op === "+" || op === "-") {
      return trim(Array.from({length: Math.max(a.length, b.length)}, (_, i) =>
        add(a[i] || zero, op === "-" ? neg(b[i] || zero) : b[i] || zero)));
    }
    if (b.length !== 1) invalid();
    if (op === "/") return a.map(x => div(x, b[0]));
    if (a.length === 1) return [power(a[0], b[0])];
    const n = num(b[0]);
    if (!Number.isInteger(n) || n < 1 || n > 12) invalid();
    let result = a;
    for (let i = 1; i < n; i++) result = multiply(result, a);
    return result;
  }
  function polynomial(p, v) {
    let s = "";
    for (let i = p.length - 1; i >= 0; i--) {
      const q = p[i];
      if (!num(q)) continue;
      s += num(q) < 0 ? (s ? " − " : "−") : (s ? " + " : "");
      if (!i || abs(q).n !== q.d) s += i ? grouped(fraction(abs(q))) : fraction(abs(q));
      if (i) s += v + (i === 1 ? "" : i === 2 ? "²" : i === 3 ? "³" : "^" + i);
    }
    return s || "0";
  }

  const functions = new Map([
    ["sqrt", q => root(q, 2)], ["cbrt", q => root(q, 3)], ["abs", abs],
    ["ln", q => Math.log(num(q))], ["log", q => Math.log10(num(q))],
    ["sin", q => Math.sin(num(q))], ["cos", q => Math.cos(num(q))],
    ["tan", q => Math.tan(num(q))],
  ]);
  const signs = {"+":"+", "-":"−", "*":"×", "/":"÷", "^":"^"};
  const grouped = s => /[-/]/.test(s) ? "(" + s + ")" : s;

  function parse(s, ctx) {
    const t = s.match(/\d+(?:\.\d+)?|\.\d+|[a-z]+|[()+*/^%°-]/g) || [];
    if (!t.length || t.join("") !== s.replace(/\s/g, "") || t.length > 120) invalid();
    let i = 0;
    const take = token => t[i] === token && ++i;
    const need = token => { if (!take(token)) invalid(); };
    const variable = token => !!token && /^[a-z]$/.test(token);
    const { steps, fmt } = ctx;
    function operand() {
      if (take("(")) {
        const p = sum();
        need(")");
        return p;
      }
      const token = t[i++];
      if (!token) invalid();
      if (token === "pi") return [Math.PI];
      if (variable(token)) {
        if (ctx.v && ctx.v !== token) invalid();
        ctx.v = token;
        return [zero, one];
      }
      if (functions.has(token)) {
        const parens = take("(");
        const negative = !parens && token === "cbrt" && take("-");
        if (!parens && !/^[.\d]/.test(t[i])) invalid();
        const p = parens ? sum() : operand();
        if (p.length !== 1) invalid();
        const q = negative ? neg(p[0]) : p[0], trig = ["sin", "cos", "tan"].includes(token);
        const degrees = trig && take("°");
        if (parens) need(")");
        const argument = degrees ? num(q) * Math.PI / 180 : q;
        if (trig && (Math.abs(num(argument)) > 1e6 ||
            (token === "tan" && Math.abs(Math.cos(num(argument))) < 1e-14))) invalid();
        let r = functions.get(token)(argument);
        if (!exact(r)) finite(r);
        if (degrees && num(q) % 90 === 0) r = integer(Math.round(num(r)));
        const unit = trig ? (degrees ? "°" : " rad") : "";
        const label = token === "log" ? "log₁₀" : token;
        steps.push(label + "(" + fmt(q) + unit + ")" + relation(r) + fmt(r));
        if (["sqrt", "cbrt"].includes(token) && exact(r)) {
          steps.push("Check: " + grouped(fmt(r)) + (token === "sqrt" ? "²" : "³") + " = " + fmt(q));
        }
        return [r];
      }
      if (!/^[.\d]/.test(token) || token.length > 48) invalid();
      const places = (token.split(".")[1] || "").length;
      return [rational(BigInt(token.replace(".", "")), 10n ** BigInt(places))];
    }
    function calculate(a, op, b) {
      const out = combine(a, op, b);
      if (a.length === 1 && b.length === 1) {
        const x = a[0], y = b[0], r = out[0];
        const left = fmt(x), right = fmt(y);
        const rhs = op === "+" || op === "-" ? (right.startsWith("-") ? grouped(right) : right) : grouped(right);
        let line = (op === "^" ? grouped(left) : left) + " " + signs[op] + " " + rhs;
        if (["+", "-"].includes(op) && x.d === 1n && y.d === 1n && x.n >= 0n && x.n <= 20n &&
            y.n > 0n && y.n <= 5n && num(r) >= 0 && !steps.length) {
          const direction = op === "+" ? "forward" : "back";
          const count = Array.from({length: Number(y.n)}, (_, i) => Number(x.n) + (i + 1) * (op === "+" ? 1 : -1));
          steps.push("Start at " + left + ". Count " + direction + " " + right + ": " + count.join(", ") + ".");
        } else if (["+", "-"].includes(op) && exact(x) && exact(y) && x.d !== y.d &&
            (left.includes("/") || right.includes("/")) && num(y) > 0) {
          const d = x.d * y.d / gcd(x.d, y.d);
          line += " = " + (x.n * d / x.d) + "/" + d + " " + signs[op] + " " + (y.n * d / y.d) + "/" + d;
        } else if (op === "^" && exact(y) && y.d === 1n && y.n >= 2 && y.n <= 5) {
          line += " = " + Array(Number(y.n)).fill(grouped(left)).join(" × ");
        } else if (op === "*" && exact(y) && y.d === 1n && y.n >= 2 && y.n <= 5 && x.d === 1n && num(x) > 0) {
          line += " = " + Array(Number(y.n)).fill(left).join(" + ");
        }
        steps.push(line + relation(r) + fmt(r));
      }
      return out;
    }
    // Powers bind more tightly than unary minus, and associate to the right.
    function signed() {
      if (take("-")) {
        const before = steps.length;
        const p = signed().map(neg);
        if (p.length === 1 && steps.length > before) {
          steps.push("Apply the minus sign: −(" + fmt(neg(p[0])) + ")" + relation(p[0]) + fmt(p[0]));
        }
        return p;
      }
      if (take("+")) return signed();
      let p = operand();
      if (take("^")) p = calculate(p, "^", signed());
      if (take("%")) {
        if (p.length !== 1) invalid();
        const q = p[0], r = div(q, integer(100));
        steps.push(fmt(q) + "% = " + fmt(q) + " ÷ 100" + relation(r) + fmt(r));
        return [r];
      }
      return p;
    }
    function product() {
      let p = signed(), divided = false;
      while (i < t.length) {
        const op = t[i];
        if (op === "*" || op === "/") {
          divided = op === "/";
          i++;
          p = calculate(p, op, signed());
        } else if (op === "(" || variable(op) || op === "pi" || functions.has(op)) {
          // 6/2(1+2) has competing readings. Require explicit parentheses.
          if (divided && t[i - 1] !== ")") invalid();
          p = calculate(p, "*", signed());
        } else break;
      }
      return p;
    }
    function sum() {
      let p = product();
      while (t[i] === "+" || t[i] === "-") p = calculate(p, t[i++], product());
      return p;
    }
    const result = sum();
    if (i !== t.length) invalid();
    return result;
  }

  function solve(left, right, v, show) {
    if (!left.every(exact) || !right.every(exact)) invalid();
    const p = combine(left, "-", right);
    if (p.length > 3) invalid();
    const [c, b, a] = p;
    const reduced = "Collect like terms: " + polynomial(p, v) + " = 0";
    if (!b) {
      return (!num(c) ? "Every real value of " + v + " works." : "No solution.") +
        "\nThe " + v + " terms cancel, leaving " + fraction(c) + " = 0.";
    }
    if (!a) {
      const result = div(neg(c), b);
      const lines = [v + " = " + show(result)];
      if (right.length > 1 || left.length > 2) lines.push(reduced);
      const rhs = fraction(neg(c));
      const isolated = polynomial([zero, b], v) + " = " + rhs;
      if (right.length === 1 && num(left[0])) {
        const op = num(left[0]) < 0 ? "Add " : "Subtract ";
        lines.push(op + fraction(abs(left[0])) + (num(left[0]) < 0 ? " to" : " from") + " both sides: " + isolated);
      } else if (right.length > 1 && num(c)) {
        lines.push("Move the constant to the right: " + isolated);
      }
      if (b.n !== b.d) lines.push("Divide both sides by " + fraction(b) + ": " + v + " = " + fraction(result));
      if (lines.length === 1) lines.push("The variable is already isolated.");
      return lines.join("\n");
    }
    const d = add(mul(b, b), neg(mul(integer(4), mul(a, c))));
    const steps = [reduced, "Discriminant: b² − 4ac = " + grouped(fraction(b)) + "² − 4 × " +
      grouped(fraction(a)) + " × " + grouped(fraction(c)) + " = " + fraction(d)];
    if (num(d) < 0) return "No real solutions. The discriminant is negative.\n" + steps.join("\n");
    const den = mul(integer(2), a), r = root(d, 2);
    steps.push("Quadratic formula: " + v + " = (" + fraction(neg(b)) + " ± √(" + fraction(d) +
      ")) ÷ " + grouped(fraction(den)));
    let roots = [div(add(neg(b), r), den)];
    if (num(d)) {
      // Recover the smaller root from the product if cancellation is possible.
      if (exact(r)) roots.push(div(add(neg(b), neg(r)), den));
      else {
        const large = div(add(neg(b), num(b) > 0 ? neg(r) : r), den);
        roots = [large, div(div(c, a), large)];
      }
    }
    roots.sort((x, y) => num(x) - num(y));
    return roots.map(q => v + relation(q) + show(q)).join(" or ") + "\n" + steps.join("\n");
  }

  function calculus(p, v, integrate) {
    if (!p.every(exact)) invalid();
    if (integrate) {
      const integral = [zero, ...p.map((q, i) => div(q, integer(i + 1)))];
      const result = polynomial(integral, v);
      return (result === "0" ? "C" : result + " + C") +
        "\nIncrease each exponent by 1, then divide each coefficient by the new exponent." +
        "\nC is an arbitrary constant. Differentiating gives " + polynomial(p, v) + ".";
    }
    const derivative = p.slice(1).map((q, i) => mul(q, integer(i + 1)));
    return "d/d" + v + " (" + polynomial(p, v) + ") = " + polynomial(derivative, v) +
      "\nMultiply each coefficient by its exponent, then lower the exponent by 1. The derivative of a constant is 0.";
  }

  window.orbitCalculate = function (question) {
    if (typeof question !== "string" || question.length > 300 || /[²³]{2}|\.\./.test(question)) return null;
    try {
      let s = normalize(question);
      const percent = s.match(/^what % of (\d+(?:\.\d+)?) is (\d+(?:\.\d+)?)$/);
      const ofTotal = s.match(/^(\d+(?:\.\d+)?) is what % of (\d+(?:\.\d+)?)$/);
      if (percent || ofTotal) {
        const [, part, total] = ofTotal || [null, percent[2], percent[1]];
        const q = parse(part + "/" + total + "*100", {steps: [], fmt: fraction})[0];
        const value = decimal(q) || approx(num(q));
        return "Answer" + (decimal(q) ? ": " : " ≈ ") + value + "%\nDivide the part by the whole and multiply by 100: " +
          part + " ÷ " + total + " × 100" + (decimal(q) ? " = " : " ≈ ") + value;
      }
      const command = s.match(/^(?:(?:the )?derivative of|differentiate|d\/d([a-z])|integrate|(?:the )?integral of|∫) */);
      const integrate = command && /integr|∫/.test(command[0]);
      let target;
      if (command) {
        s = s.slice(command[0].length);
        const suffix = integrate && s.match(/ *d([a-z])$/);
        if (suffix) s = s.slice(0, -suffix[0].length);
        target = command[1] || (suffix && suffix[1]);
      } else {
        const forVar = s.match(/^(?:for ([a-z])\b[,: ]*|([a-z]) if )/);
        if (forVar) {
          target = forVar[1] || forVar[2];
          s = s.slice(forVar[0].length);
          if (!s.includes("=")) return null;
        }
      }
      const sides = s.split("=");
      if (sides.length > 2 || (command && sides.length > 1)) return null;
      const decimalMode = s.includes(".") || (s.includes("%") && !s.includes("/"));
      const fmt = q => exact(q) && decimalMode ? decimal(q) || fraction(q) : fraction(q);
      function show(q) {
        const value = fmt(q);
        if (!value.includes("/")) return value;
        const dec = decimal(q);
        return value + (dec ? " = " + dec : " ≈ " + approx(num(q)));
      }
      const ctx = { steps: [], fmt };
      const left = parse(sides[0], ctx);
      if (command) {
        if (target && ctx.v && target !== ctx.v) return null;
        return calculus(left, ctx.v || target || "x", integrate);
      }
      if (sides.length === 2 && sides[1].trim()) {
        const right = parse(sides[1], ctx);
        if (target && target !== ctx.v) return null;
        if (ctx.v) return solve(left, right, ctx.v, show);
        if (!exact(left[0]) || !exact(right[0])) return null;
        const equal = !num(add(left[0], neg(right[0])));
        return [fmt(left[0]) + (equal ? " = " : " ≠ ") + fmt(right[0]), ...ctx.steps].join("\n");
      }
      if (ctx.v || !ctx.steps.length) return null;
      const result = left[0];
      const headline = (exact(result) ? "Answer: " : "Answer ≈ ") + show(result);
      return [headline, ...ctx.steps].join("\n");
    } catch {
      return null;
    }
  };
})();
