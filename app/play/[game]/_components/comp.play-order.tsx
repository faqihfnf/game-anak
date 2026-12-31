import { Apple, ItemFace, ItemTile } from "@/components/comp.item-tile";
import { CARD, cardPosition, numberItem, slotSpots, type OrderState } from "@/lib/engines/order";
import type { ViewProps } from "./comp.play-board";
import { shakeClass } from "./use-play-engine";

const HOP_GAP_S = 0.3;
const appleScale = (value: number) => 0.4 + value * 0.42;

export function PlayOrder({ state, shake, control }: ViewProps<OrderState>) {
  const { lifted } = state;
  // The lifted card is drawn last, above the others. Keys keep each element, so its motion is not cut.
  const cards = [...state.cards].sort((a, b) => Number(a.id === lifted?.id) - Number(b.id === lifted?.id));
  return (
    <>
      {slotSpots(state.answer.length).map((spot) => (
        <rect
          key={spot.x}
          x={spot.x - 33}
          y={spot.y - 39}
          width="66"
          height="78"
          rx="20"
          fill="var(--color-empty)"
          stroke="var(--color-empty-line)"
          strokeWidth="5"
        />
      ))}
      {cards.map((card) => {
        const { x, y } = cardPosition(state, card);
        const placed = card.slot !== null;
        const held = card.id === lifted?.id;
        const label = state.mode === "size" ? `Apel ukuran ${card.value}` : String(card.value);
        return (
          <g
            key={card.id}
            style={{ transform: `translate(${x}px, ${y}px)`, transition: held ? "none" : "transform 0.2s ease-out" }}
          >
            <g className={shakeClass(shake, card.id)} {...(placed ? {} : control(card.id, label))}>
              <g
                className={state.done ? "hop" : undefined}
                style={state.done ? { animationDelay: `${(card.slot ?? 0) * HOP_GAP_S}s` } : undefined}
              >
                <ItemTile
                  width={placed ? 66 : CARD.width}
                  height={placed ? 78 : CARD.height}
                  selected={held}
                  lockedWidth={5}
                  lockedColor={placed ? "var(--game-order)" : undefined}
                >
                  {state.mode === "size" ? (
                    <Apple y={4} scale={appleScale(card.value) * (placed ? 0.85 : 1)} />
                  ) : (
                    <ItemFace item={numberItem(card.value)} size={46} />
                  )}
                </ItemTile>
              </g>
            </g>
          </g>
        );
      })}
    </>
  );
}
