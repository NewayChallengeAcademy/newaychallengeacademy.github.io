window.orbitBulletin = async function (question, signal) {
  if (/\b(?:world|international|global|sports?|election|football|weather|national|science|technology|business)\b/i.test(question) && !/\b(?:school|neway)\b/i.test(question)) return;
  if (!/(?:\b(?:telegram|neway news|school (?:events?|news|announcements?|notices?|updates?)|(?:latest|recent|our|summari[zs]e|new|today.?s|any) (?:school )?(?:announcements?|events?|updates?|news|notices?)|what.s (?:happening|new) (?:at|in) (?:school|neway))\b|የትምህርት ቤቱ ዜና|ማስታወቂያ|የቅርብ ጊዜ ዜና|oduu (?:mana barumsaa|haaraa))/i.test(question)) return;
  signal?.throwIfAborted();
  const am=/[ሀ-ፚ]/.test(question);
  return {
    tool:am?"የትምህርት ቤቱ ዜና":"School news",
    answer:am?"የቅርብ ጊዜ ማስታወቂያዎችን በትምህርት ቤቱ የቴሌግራም ገጽ ላይ ይመልከቱ።":"Open the school bulletin for events. The school’s Telegram channel has the latest announcements.",
    sources:[{title:"News and events",url:"news.html"},{title:"School announcements",url:"https://t.me/newaychallenge"}]
  };
};
