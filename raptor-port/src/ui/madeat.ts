/* WHEN HE PRESSED, not when the page got round to hearing it (walk W5's G5-02, 23 Dec 26): an answer that changes the squadron keeps the page busy,
   and the second tap, made 60 to 180 ms after the first, was heard 0.6 to 0.8 s after it. The browser writes the time on the press itself; a
   made-up press that carries another clock's time is taken as made when heard. One home: the question cards' second tap (AskCard.tsx) and the
   Leave War grid's guard (leavewar/ui/Matrix.tsx guardGrid) ask the same clock. */
export const madeAt = (e: Event): number => { const now = performance.now(); return e.timeStamp > 0 && e.timeStamp <= now ? e.timeStamp : now }
