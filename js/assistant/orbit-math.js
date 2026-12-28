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

  // Read scale words without rounding large integers through Number. Each
  // group contributes an exact amount, e.g. "1 million 2 hundred thousand".
  const scales = new Map([["thousand",1000n],["million",1000000n],["billion",1000000000n],["trillion",1000000000000n]]);
  const suffix = {k:"thousand",m:"million",b:"billion",t:"trillion"};
  const commas = n => String(n).replace(/^(-?)(\d+)/, (_, sign, digits) => sign + digits.replace(/\B(?=(\d{3})+(?!\d))/g,","));
  function decimalInput(s) {
    if(s.length>48) invalid();
    return rational(BigInt(s.replace(".","")),10n**BigInt((s.split(".")[1]||"").length));
  }
  function readGroups(raw) {
    const tokens=raw.replace(/,|\band /g,"").split(" ");
    let total=zero, previous, i=0;
    while(i<tokens.length){
      let part=decimalInput(tokens[i++]);
      if(tokens[i]==="hundred"){
        i++;
        part=mul(part,integer(100));
        if(/^\d/.test(tokens[i])){
          const rest=decimalInput(tokens[i++]);
          if(rest.n>=100n*rest.d)invalid();
          part=add(part,rest);
        }
      }
      // Consecutive ascending scales multiply, e.g. "100 thousand billion".
      let factor=1n;
      while(scales.has(tokens[i])){
        const next=scales.get(tokens[i++]);
        if(next<=factor)invalid();
        factor*=next;
      }
      const item=mul(part,integer(factor));
      if(previous && (factor>=previous || item.n>=previous*item.d))invalid();
      total=add(total,item);
      previous=factor;
    }
    return decimal(total)??invalid();
  }
  function quantities(s,notes) {
    // Require valid groups of three so a list of numbers cannot become one.
    s=s.replace(/\d+(?:,\d+)+/g,raw=>{
      if(!/^\d{1,3}(?:,\d{3})+$/.test(raw))invalid();
      return raw.replace(/,/g,"");
    }).replace(/\b(\d+) and (?:1 |a )?half\b/g,"$1.5")
      .replace(/\b(?:1 |a )?half (?:a )?(?=(?:million|billion|trillion)\b)/g,"0.5 ")
      .replace(/\ba (?=(?:hundred|thousand|million|billion|trillion)\b)/g,"1 ")
      .replace(/(^|\b(?:by|times|plus|minus|over) |[+*/÷(-] *)(?=(?:hundred|thousand|million|billion|trillion)\b)/g,prefix=>prefix+"1 ")
      .replace(/\b(?:(\d+) )?point ((?:\d+ )*\d+)\b/g,(_,a,b)=>(a||"0")+"."+b.replace(/ /g,""));
    // A letter in an equation may be an unknown (e.g. 2k + 4 = 8).
    if(!/=|\bequals?\b|derivative|differentiate|integr|d\/d|∫|\bcircle\b/.test(s)){
      s=s.replace(/(\d|\bhundred) *([kmbt])\b/g,(_,digit,key)=>digit+" "+suffix[key]);
    }
    return s.replace(/(?:\d+(?:\.\d+)?|\.\d+)(?: (?:hundred|thousand|million|billion|trillion)\b(?:,? (?:and )?(?:\d+(?:\.\d+)?|\.\d+)\b)?)+/g,raw=>{
      const value=readGroups(raw);
      if(notes.length<3 && (s===raw || /thousand|million|billion|trillion/.test(raw)))notes.push(raw.replace(/\d+(?:\.\d+)?/g,commas)+" = "+commas(value));
      return value;
    });
  }
  function sayInteger(value) {
    if(value<0n)return "negative "+sayInteger(-value);
    if(value<20n)return small[Number(value)];
    for (const [name,size] of [...scales].reverse()) {
      if(value<size)continue;
      if(value%size===0n)return (value/size)+" "+name;
      const scaled=decimal(rational(value,size));
      if(scaled?.length<=6)return scaled+" "+name;
      break;
    }
    return String(value);
  }
  function simplePair(expr){
    // Strip parentheses only when both operands are explicitly separated.
    // In 2(3)+4, joining the first two numbers would change the expression.
    const flat=expr.replace(/\s+/g,"");
    return flat.match(/^(\d+)([+*/-])(\d+)$/)||flat.match(/^\((\d+)\)([+*/-])\((\d+)\)$/);
  }
  function spokenArithmetic(expr,result) {
    const m=simplePair(expr);
    if(!m||!exact(result)||result.d!==1n)return;
    const a=sayInteger(BigInt(m[1])),b=sayInteger(BigInt(m[3])),out=sayInteger(result.n);
    const op=m[2];
    if(m[1].length<4&&m[3].length<4){
      return (a+" "+({"+":"plus","-":"minus","*":"times","/":"divided by"})[op]+" "+b+" is "+out+".").replace(/^[a-z]/,c=>c.toUpperCase());
    }
    const short="The answer is "+out+".";
    if(a.length+b.length>55)return short;
    const operation={"+":"Add "+a+" and "+b,"-":"Subtract "+b+" from "+a,"*":"Multiply "+a+" by "+b,"/":"Divide "+a+" by "+b};
    return short+" "+operation[op]+".";
  }

  function normalize(question,notes) {
    let s = question.trim().toLowerCase().replace(/’/g, "'").replace(/\s+/g, " ")
      .replace(/^(?:hey|hi|hello|ok|okay)\b[!,.: ]*/, "")
      .replace(/^orbit\b[!,.: ]*/, "")
      .replace(/([a-z])!+$/, "$1").replace(/[?.]+$/, "").trim().replace(/[, ]+please$/, "")
      .replace(/(?:[, ]+(?:and )?(?:explain (?:it )?|show (?:me )?(?:the |your )?)?(?:step[ -]by[ -]step|all (?:the )?steps|steps|working|work|how to solve it|with steps|in detail))$/i,"")
      .replace(/[−–]/g, "-").replace(/[×·]/g, "*")
      .replace(/²/g, "^2").replace(/³/g, "^3").replace(/π/g, "pi")
      .replace(/\*\*/g, "^");
    // Strip only complete leading phrases; unmatched prose must fail to parse.
    const intro = /^(?:please|tell me|can you|could you|would you|help me|explain|show me|work out|what do you get (?:if|when) you|the answer to|what does|what will|how much (?:does|will)|how (?:do (?:i|you)|can i|to)|step[ -]by[ -]step|what is|what's|whats|how much is|how much are|how many is|what are|calculate|evaluate|simplify|solve|find the value of|find|the equation)\b[,: ]*/;
    while (intro.test(s)) s = s.replace(intro, "");
    s=s.replace(/^(?:know |tell me )?what (.+?) is$/,"$1")
      .replace(/^(?:a |1 )?(hundred|thousand|million|billion|trillion) mean$/,"1 $1")
      .replace(/ (?:is )?equal to$/,"")
      .replace(/ divide by /g," divided by ").replace(/ multiply by /g," multiplied by ");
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
      .replace(/^(?:the )?(sum|product|difference) of (.+) and (.+)$/, (_, op, a, b) =>
        "(" + a + ")" + ({sum:"+", product:"*", difference:"-"})[op] + "(" + b + ")")
      .replace(/^add (.+) to (.+)$/, "($1)+($2)")
      .replace(/^add (.+) and (.+)$/, "($1)+($2)")
      .replace(/^subtract (.+) from (.+)$/, "($2)-($1)")
      .replace(/^multiply (.+) (?:by|with) (.+)$/, "($1)*($2)")
      .replace(/^multiply (.+) and (.+)$/, "($1)*($2)")
      .replace(/^divide (.+) by (.+)$/, "($1)/($2)")
      .replace(/ (?:equal|equals|come to|make|give|be)$/,"")
      .replace(/, (plus|minus|times|multiplied by|divided by)\b/g, " $1")
      .replace(/^(?:write |convert |express )?(.+) (?:as |in |to )(?:a )?(?:digits|numerals|numbers?)$/, "$1")
      .replace(/([^=])= *$/,"$1");
    s = quantities(s,notes)
      .replace(/\b(\d+|a)[ -](half|halves|third|quarter|fourth|fifth|sixth|seventh|eighth|ninth|tenth)s?\b/g,
        (_, n, d) => "(" + (n === "a" ? 1 : n) + "/" + parts[d] + ")")
      .replace(/\bhalf\b/g, "(1/2)")
      .replace(/\b(?:the )?square root of\b|√/g, "sqrt ")
      .replace(/\b(?:the )?cube root of\b|∛/g, "cbrt ")
      .replace(/\b(?:raised )?to the power (?:of )?/g, "^")
      .replace(/\bsquared\b/g, "^2").replace(/\bcubed\b/g, "^3")
      .replace(/\b(?:minus|negative)\b/g, "-").replace(/\bplus\b/g, "+")
      .replace(/\b(?:times|multiplied by)\b/g, "*")
      // A fraction after ÷ is a single divisor. Keep its denominator attached.
      .replace(/(?:÷|\bdivided by\b)\s*(-?\d+\s*\/\s*\d+)(?![.\d])/g,"/($1)")
      .replace(/^(\d+\/\d+) +\/ +(\d+\/\d+)$/,"($1)/($2)")
      .replace(/\b(?:divided by|over)\b|÷/g, "/").replace(/\b(?:is )?equals?(?: to)?\b/g, "=")
      .replace(/\bpercent(?:age)?\b/g, "%").replace(/\bdegrees?\b/g, "°")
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
        const hint={
          sqrt:"Find the nonnegative number whose square is "+fmt(q)+". ",
          cbrt:"Find the number whose cube is "+fmt(q)+". ",
          ln:"Find the exponent of e that gives "+fmt(q)+". ",
          log:"Find the exponent of 10 that gives "+fmt(q)+". ",
          abs:"Measure the distance from zero. "
        }[token]||("Use "+(degrees?"degree":"radian")+" mode. ");
        steps.push(hint+label + "(" + fmt(q) + unit + ")" + relation(r) + fmt(r));
        if (["sqrt", "cbrt"].includes(token) && exact(r)) {
          steps.push("Check by raising it back to the original power. " + grouped(fmt(r)) + (token === "sqrt" ? "²" : "³") + " = " + fmt(q));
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
          steps.push("Start at " + left + ". Count " + direction + " " + right + (y.n===1n?" place. You land on ":" places. You pass through ") + count.join(", ") + ".");
        } else if (["+", "-"].includes(op) && exact(x) && exact(y) && x.d !== y.d &&
            (left.includes("/") || right.includes("/")) && num(y) > 0) {
          const d = x.d * y.d / gcd(x.d, y.d);
          line += " = " + (x.n * d / x.d) + "/" + d + " " + signs[op] + " " + (y.n * d / y.d) + "/" + d;
        } else if (op === "^" && exact(y) && y.d === 1n && y.n >= 2 && y.n <= 5) {
          line += " = " + Array(Number(y.n)).fill(grouped(left)).join(" × ");
        } else if (op === "*" && exact(y) && y.d === 1n && y.n >= 2 && y.n <= 5 && x.d === 1n && num(x) > 0) {
          line += " = " + Array(Number(y.n)).fill(left).join(" + ");
        }
        const action={"+":"Add","-":"Subtract","*":"Multiply","/":"Divide","^":"Evaluate the power"}[op];
        steps.push(action+". "+line + relation(r) + fmt(r));
      }
      return out;
    }
    // Powers bind more tightly than unary minus, and associate to the right.
    function signed() {
      if (take("-")) {
        const before = steps.length;
        const p = signed().map(neg);
        if (p.length === 1 && steps.length > before) {
          steps.push("Apply the minus sign. −(" + fmt(neg(p[0])) + ")" + relation(p[0]) + fmt(p[0]));
        }
        return p;
      }
      if (take("+")) return signed();
      let p = operand();
      if (take("^")) p = calculate(p, "^", signed());
      if (take("%")) {
        if (p.length !== 1) invalid();
        const q = p[0], r = div(q, integer(100));
        steps.push("Percent means out of 100. "+fmt(q) + "% = " + fmt(q) + " ÷ 100" + relation(r) + fmt(r));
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

  // Both forms use the same exact calculation. Keep a voice turn short,
  // with the operation or rule that led to the result.
  function worked(answer,steps,spoken,reason){
    if(spoken){
      // Omit redundant decimal expansions without dropping a second root.
      const short=answer.replace(/(-?\d+\/\d+) (?:=|≈) -?[\d.]+(?:e[-+]?\d+)?/gi,"$1")
        .replace(/^Answer: /,"The answer is ").replace(/^Answer ≈ /,"The answer is about ")
        .replace(/ ≈ /g," is about ");
      return (short.replace(/[.]?$/,".")+" "+(reason||steps[0]||"")).trim();
    }
    return [...steps.filter(Boolean).map((s,i)=>(i+1)+". "+s),answer].join("\n");
  }
  function solve(left, right, v, show, spoken, original) {
    if (!left.every(exact) || !right.every(exact)) invalid();
    const p=combine(left,"-",right);
    if(p.length>3) invalid();
    const [c,b,a]=p;
    const steps=[];
    if(/[()]/.test(original))steps.push("Simplify each side. "+polynomial(left,v)+" = "+polynomial(right,v));
    const reduced=polynomial(p,v)+" = 0";
    const collect="Bring all terms to the left and combine like terms. "+reduced;
    if(!b){
      return worked(!num(c)?"Every real value of "+v+" works.":"No solution.",
        ["Cancel the matching "+v+" terms on both sides. "+fraction(c)+" = 0",!num(c)?"This is always true.":"This equality is impossible."],spoken);
    }
    if(!a){
      const x=div(neg(c),b),rhs=fraction(neg(c));
      if(right.length>1||left.length>2)steps.push(collect);
      if((num(left[0])&&right.length===1) || (right.length>1&&num(c))){
        const k=right.length>1?c:left[0];
        steps.push((num(k)<0?"Add ":"Subtract ")+fraction(abs(k))+(num(k)<0?" to":" from")+" both sides. "+polynomial([zero,b],v)+" = "+rhs);
      }
      if(b.n!==b.d)steps.push("Divide both sides by "+fraction(b)+" to leave "+v+" alone. "+v+" = "+rhs+" ÷ "+grouped(fraction(b))+" = "+fraction(x));
      if(!steps.length)steps.push("The variable is already alone on one side.");
      const check=side=>side.reduceRight((sum,q)=>add(q,mul(sum,x)),zero);
      try {
        const l=check(left),r=check(right);
        if(l.n===r.n&&l.d===r.d)steps.push("Check by substituting "+fraction(x)+" for "+v+". Both sides give "+fraction(l)+".");
      } catch{ /* A correct solution can have very large intermediate products. */ }
      return worked(v+" = "+show(x),steps,spoken,steps[0].split(". ")[0]+".");
    }
    steps.push(collect);
    const d=add(mul(b,b),neg(mul(integer(4),mul(a,c))));
    steps.push("Find the discriminant. b² − 4ac = "+grouped(fraction(b))+"² − 4 × "+
      grouped(fraction(a))+" × "+grouped(fraction(c))+" = "+fraction(d));
    if(num(d)<0)return worked("No real solutions.",[...steps,"A negative discriminant has no real square root."],spoken,"The discriminant is negative.");
    const den=mul(integer(2),a),r=root(d,2);
    steps.push("Use the quadratic formula. "+v+" = ("+fraction(neg(b))+" ± √("+fraction(d)+")) ÷ "+grouped(fraction(den)));
    let roots=[div(add(neg(b),r),den)];
    if(num(d)){
      if(exact(r))roots.push(div(add(neg(b),neg(r)),den));
      else{
        const large=div(add(neg(b),num(b)>0?neg(r):r),den);
        roots=[large,div(div(c,a),large)];
      }
      steps.push("Use the plus sign once and the minus sign once."+(exact(r)?" The square root is "+fraction(r)+".":""));
    }else steps.push("The square root is zero, so both signs give the same result.");
    roots.sort((x,y)=>num(x)-num(y));
    return worked(roots.map(x=>v+relation(x)+show(x)).join(" or "),steps,spoken,"Use the quadratic formula with a discriminant of "+fraction(d)+".");
  }

  // Give the two fractions a shared unit before combining them. Keep each
  // entered numerator and denominator visible, including unreduced inputs.
  function fractions(s,spoken){
    const m=s.replace(/\s/g,"").replace(/\((-?\d+\/\d+)\)/g,"$1").match(/^(-?\d+)\/(\d+)([+*/-])(-?\d+)\/(\d+)$/);
    if(!m || (m[3]==="/"&&!/\/\s*\(/.test(s)))return;
    const [,an,ad,op,bn,bd]=m;
    const a=BigInt(an),b=BigInt(ad),c=BigInt(bn),d=BigInt(bd);
    if(!b||!d)invalid();
    const result=combine([rational(a,b)],op,[rational(c,d)])[0];
    const steps=[];
    let n,k;
    const plus=op==="+";
    if(plus||op==="-"){
      k=b*d/gcd(b,d);
      const u=a*k/b,w=c*k/d;
      n=plus?u+w:u-w;
      if(b!==d){
        steps.push("Use "+k+" as the common denominator. It is the smallest multiple of both "+b+" and "+d+".");
        steps.push("Scale the top and bottom by the same factor. "+a+"/"+b+" = "+u+"/"+k+" and "+c+"/"+d+" = "+w+"/"+k);
      }
      steps.push((plus?"Add":"Subtract")+" the numerators and keep the denominator. ("+u+" "+signs[op]+" "+grouped(String(w))+")/"+k+" = "+n+"/"+k);
    }else{
      if(op==="/"){
        if(!c)invalid();
        steps.push("Divide by multiplying by the reciprocal. "+a+"/"+b+" × "+(c<0n?"-":"")+d+"/"+(c<0n?-c:c));
      }
      const otherTop=op==="*"?c:c<0n?-d:d,otherBase=op==="*"?d:c<0n?-c:c;
      n=a*otherTop;k=b*otherBase;
      steps.push("Multiply the numerators. "+a+" × "+grouped(String(otherTop))+" = "+n);
      steps.push("Multiply the denominators. "+b+" × "+otherBase+" = "+k);
    }
    const factor=k/result.d;
    if(factor!==1n)steps.push("Divide the top and bottom by "+factor+". "+n+"/"+k+" = "+fraction(result));
    if(steps.length===1)steps.unshift("Both fractions are already in equal-sized parts.");
    return worked("Answer: "+fraction(result),steps,spoken,steps[0].split(". ")[0]+".");
  }

  function arithmeticSteps(expr,x,steps){
    const m=expr.replace(/\s+/g,"").match(/^(\d{1,7})([+*/-])(\d{1,6})$/);
    if(!m)return steps;
    const a=+m[1],op=m[2],b=+m[3],out=fraction(x);
    if(['+','-'].includes(op)&&b>=11&&b%10!==0){
      const sign=signs[op],tens=b-b%10,units=b-tens;
      const part=op==='+'?a+tens:a-tens;
      return ["Split "+b+" into "+tens+" and "+units+".","Use the multiple of ten first. "+a+" "+sign+" "+tens+" = "+part,
        "Finish with the ones. "+part+" "+sign+" "+units+" = "+out];
    }
    if(op==='*'&&b>5&&b%10!==0){
      const base=b>10?b-b%10:5,rest=b-base;
      return ["Split "+b+" into "+base+" and "+rest+".",
        "Multiply each part by "+a+". "+a+" × "+base+" = "+(a*base)+" and "+a+" × "+rest+" = "+(a*rest),
        "Add the products. "+(a*base)+" + "+(a*rest)+" = "+out];
    }
    if(op==='/'){
      const whole=Math.floor(a/b),rem=a%b;
      if(rem)return ["Fit "+b+" into "+a+" in whole groups. "+b+" × "+whole+" = "+b*whole,
        "Find the remainder. "+a+" − "+b*whole+" = "+rem,
        "Count the leftover part of a group. "+whole+" + "+rem+"/"+b+" = "+out];
      if(whole>10&&whole%10){
        const t=whole-whole%10,u=whole%10;
        return ["Split "+a+" into multiples of "+b+". "+a+" = "+b*t+" + "+b*u,
          "Divide each by "+b+". "+b*t+" ÷ "+b+" = "+t+" and "+b*u+" ÷ "+b+" = "+u,
          "Add the groups. "+t+" + "+u+" = "+out];
      }
      return ["Find how many groups of "+b+" make "+a+". "+a+" ÷ "+b+" = "+out,
        "Check by multiplying. "+out+" × "+b+" = "+a];
    }
    if(steps.length===1)steps.push("Check with the inverse operation. "+(op==='*'?(b?out+" ÷ "+b+" = "+a:"Any number times zero is zero."):out+(op==='+'?' − ':' + ')+b+" = "+a));
    return steps;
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

  function circle(s,spoken){
    const m=s.match(/^(?:the )?(area|circumference|perimeter) (?:of (?:a |the )?)?circle (?:with |having |if |of )?(?:a |the )?(radius|diameter)(?: of| is| =|=)? *(\d+(?:\.\d+)?) *(mm|cm|km|m|in|ft)?$/);
    if(!m || !Number(m[3]) || m[3].length>12)return;
    const [,kind,measure,amount,unit='']=m;
    const size=parse(amount,{steps:[],fmt:fraction})[0],area=kind==='area';
    const r=measure==='diameter'?div(size,integer(2)):size;
    const radius=decimal(r);
    const unitLabel=unit?' '+unit+(area?'²':''):area?' square units':' units';
    const exactCoefficient=mul(area?r:integer(2),r);
    const coefficient=decimal(exactCoefficient)||fraction(exactCoefficient);
    const approxValue=Number((num(exactCoefficient)*Math.PI).toPrecision(6));
    const steps=measure==='diameter'?['The radius is half the diameter. r = '+amount+' ÷ 2 = '+radius+(unit?' '+unit:'')]:[];
    steps.push(area?'Use the formula for the space inside the circle. A = πr²':'Use the distance around the circle. C = 2πr');
    steps.push((area?'Square the radius. '+radius+' × '+radius:'Double the radius. 2 × '+radius)+' = '+coefficient);
    steps.push('Multiply by π. '+coefficient+'π ≈ '+approxValue);
    const value=approxValue+unitLabel;
    return spoken?'The '+kind+' is about '+value+'. The radius is '+radius+(unit?' '+unit:'')+'.':
      worked('Answer: '+coefficient+'π'+unitLabel+' ≈ '+value,steps,false);
  }
  window.orbitCalculate = function (question,{spoken=false}={}) {
    if (typeof question !== "string" || question.length > 300 || /[²³]{2}|\.\./.test(question)) return null;
    try {
      const notes=[];
      let s = normalize(question,notes);
      const shape=circle(s,spoken);
      if(shape)return shape;
      const mixed=fractions(s,spoken);
      if(mixed)return mixed;
      const percent = s.match(/^what % of (\d+(?:\.\d+)?) is (\d+(?:\.\d+)?)$/);
      const ofTotal = s.match(/^(\d+(?:\.\d+)?) is what % of (\d+(?:\.\d+)?)$/);
      if (percent || ofTotal) {
        const [, part, total] = ofTotal || [null, percent[2], percent[1]];
        const q = parse(part + "/" + total + "*100", {steps: [], fmt: fraction})[0];
        const value = decimal(q) || approx(num(q));
        const share=div(q,integer(100));
        return worked("Answer" + (decimal(q) ? ": " : " ≈ ") + value + "%",
          ["Divide the part by the whole. "+part+" ÷ "+total+" = "+(decimal(share)||fraction(share)),
           "Convert the share to a percentage. "+grouped(decimal(share)||fraction(share))+" × 100"+(decimal(q)?" = ":" ≈ ")+value],spoken,
          "Divide the part by the whole and multiply by 100.");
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
        const [result,...steps]=calculus(left,ctx.v||target||"x",integrate).split("\n");
        return worked(result,steps,spoken);
      }
      if (sides.length === 2 && sides[1].trim()) {
        const right = parse(sides[1], ctx);
        if (target && target !== ctx.v) return null;
        if (ctx.v) return solve(left,right,ctx.v,show,spoken,s);
        if (!exact(left[0]) || !exact(right[0])) return null;
        const equal = !num(add(left[0], neg(right[0])));
        return worked(fmt(left[0]) + (equal ? " = " : " ≠ ") + fmt(right[0]),ctx.steps,spoken);
      }
      if(!ctx.v && !ctx.steps.length && notes.length===1 && /^\d+(?:\.\d+)?$/.test(s))
        return spoken?"That is "+commas(s)+".":notes[0]+".";
      if (ctx.v || !ctx.steps.length) return null;
      const result = left[0];
      if(spoken){
        const short=spokenArithmetic(s,result);
        if(short)return short;
      }
      const display=show(result);
      const headline = (exact(result) ? "Answer: " : "Answer ≈ ") + (notes.length && /^-?\d+$/.test(display) ? commas(display) : display);
      const steps=arithmeticSteps(s,result,ctx.steps);
      if(ctx.steps===steps && steps.length>1 && /[+\-]/.test(s) && /[*/]/.test(s) && !s.includes("%")){
        steps.unshift(s.includes("(")?"Work inside parentheses first, then follow the order of operations.":"Do powers, then multiplication and division, before adding or subtracting.");
      }
      let reason=steps[0].split(". ")[0]+".";
      if(steps.length>1&&/^(Add|Subtract|Divide|Multiply)\.$/.test(reason))reason=steps[1].split(". ")[0]+".";
      if(steps[0].startsWith("Start at "))reason=steps[0].split(". ").slice(0,2).join(". ")+".";
      if(reason==="Multiply."||reason==="Add."||reason==="Subtract."||reason==="Divide.")reason=steps[0];
      if(notes.length && !spoken){
        const simple=simplePair(s);
        if(simple && exact(result) && result.d===1n){
          const [,a,op,b]=simple;
          const operation={"+":"Add","-":"Subtract","*":"Multiply","/":"Divide"}[op];
          const parts=["Write the amounts in digits. "+notes.join(" and ")+".",
            operation+". "+commas(a)+" "+signs[op]+" "+commas(b)+" = "+commas(display)+"."];
          if(op==="/")parts.push("Check by multiplying. "+commas(display)+" × "+commas(b)+" = "+commas(a)+".");
          return worked(headline,parts,false);
        }
        steps.unshift("Write the amounts in digits. "+notes.join(" and ")+".");
      }
      return worked(headline,steps,spoken,reason);
    } catch {
      return null;
    }
  };
})();
