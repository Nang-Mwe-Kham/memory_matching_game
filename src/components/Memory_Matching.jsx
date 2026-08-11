import { useEffect, useMemo, useRef, useState } from "react";
import "./Memory_Matching.style.css";

const TOTAL_PAIRS = 10;
const INITIAL_LIVE = 30;

function buildDeck() {
  const deck = Array.from(
    { length: TOTAL_PAIRS },
    (_, index) => index + 1,
  ).flatMap((value) => [
    { id: `${value}-a`, value },
    { id: `${value}-b`, value },
  ]);

  for (let index = deck.length - 1; index > 0; index -= 1) {
    const randomIndex = Math.floor(Math.random() * (index + 1));
    [deck[index], deck[randomIndex]] = [deck[randomIndex], deck[index]];
  }

  return deck;
}

function Memory_Matching() {
  const deck = useMemo(() => buildDeck(), []);
  const [openCards, setOpenCards] = useState([]);
  const [matchedIds, setMatchedIds] = useState(() => new Set());
  const [matchCount, setMatchCount] = useState(0);
  const [live, setLive] = useState(INITIAL_LIVE);
  const [pendingMismatch, setPendingMismatch] = useState(false);

  const openCardsRef = useRef([]);
  const matchedIdsRef = useRef(new Set());
  const pendingMismatchRef = useRef(false);

  const gameStatus =
    matchCount === TOTAL_PAIRS ? "win" : live === 0 ? "lose" : "playing";

  const syncOpenCards = (nextCards) => {
    openCardsRef.current = nextCards;
    setOpenCards(nextCards);
  };

  const syncPendingMismatch = (value) => {
    pendingMismatchRef.current = value;
    setPendingMismatch(value);
  };

  const handleDocumentClick = () => {
    if (!pendingMismatchRef.current) return;
    syncOpenCards([]);
    syncPendingMismatch(false);
  };

  useEffect(() => {
    document.addEventListener("click", handleDocumentClick);
    return () => document.removeEventListener("click", handleDocumentClick);
  }, []);

  const handleCardClick = (card) => {
    if (gameStatus !== "playing") return;
    if (matchedIdsRef.current.has(card.id)) return;

    if (pendingMismatchRef.current) {
      syncOpenCards([]);
      syncPendingMismatch(false);
    }

    const currentOpenCards = openCardsRef.current;

    if (currentOpenCards.length === 1 && currentOpenCards[0].id === card.id) {
      return;
    }

    if (currentOpenCards.length === 0) {
      syncOpenCards([card]);
      return;
    }

    const firstCard = currentOpenCards[0];
    const secondCard = card;
    const nextOpenCards = [firstCard, secondCard];

    syncOpenCards(nextOpenCards);

    if (firstCard.value === secondCard.value) {
      const matchedPair = new Set(matchedIdsRef.current);
      matchedPair.add(firstCard.id);
      matchedPair.add(secondCard.id);
      matchedIdsRef.current = matchedPair;
      setMatchedIds(matchedPair);
      setMatchCount((count) => count + 1);
      syncOpenCards([]);
      return;
    }

    setLive((current) => Math.max(0, current - 1));
    syncPendingMismatch(true);
  };

  const isCardRevealed = (card) =>
    openCards.some((openCard) => openCard.id === card.id) ||
    matchedIds.has(card.id);

  const statusMessage =
    gameStatus === "win" ? "You WIN" : gameStatus === "lose" ? "You LOST" : "";

  return (
    <main className="memory-game-page">
      <section className="memory-game-board" aria-label="Memory matching game">
        <h1 className="memory-game-title">Memory Matching</h1>

        <div className="memory-game-grid" role="grid" aria-label="Cards">
          {deck.map((card) => {
            const revealed = isCardRevealed(card);
            const matched = matchedIds.has(card.id);

            return (
              <button
                key={card.id}
                type="button"
                className={[
                  "memory-game-card",
                  revealed ? "memory-game-card--revealed" : "",
                  matched ? "memory-game-card--matched" : "",
                ]
                  .filter(Boolean)
                  .join(" ")}
                onClick={() => handleCardClick(card)}
                aria-label={revealed ? `Card ${card.value}` : "Hidden card"}
                aria-pressed={revealed}
                disabled={gameStatus !== "playing" && !revealed}
              >
                <span className="memory-game-card-value">
                  {revealed ? card.value : ""}
                </span>
              </button>
            );
          })}
        </div>

        <footer className="memory-game-footer">
          <div className="memory-game-stat">
            <span className="memory-game-stat-label">Match:</span>
            <span>{matchCount}</span>
          </div>

          <div className="memory-game-stat">
            <span className="memory-game-stat-label">Live:</span>
            <span>{live}</span>
          </div>

          <div className="memory-game-status">{statusMessage}</div>
        </footer>
      </section>
    </main>
  );
}

export default Memory_Matching;
