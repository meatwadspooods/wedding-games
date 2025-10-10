"use client";

import { Word } from "@/app/_types";

type CellProps = {
  cellValue: Word;
  onClick: (word: Word) => void;
  animateGuess: boolean;
  animateWrongGuess: boolean;
};

export default function Cell(props: CellProps) {
  const bgColor = props.cellValue.selected ? "bg-green-800" : "bg-green-500";
  const textColor = props.cellValue.selected ? "text-stone-100" : "text-black";

  const handleClick = () => {
    props.onClick(props.cellValue);
  };

  const guessAnimation = props.animateGuess ? "transform -translate-y-2" : "";
  const wrongGuessAnimation = props.animateWrongGuess
    ? "animate-horizontal-shake"
    : "";

  // Dynamically adjust font size based on word length
  const wordLength = props.cellValue.word.length;
  const getFontSize = () => {
    if (wordLength <= 6) {
      return 'clamp(0.75rem, 2.5vw, 1.125rem)';
    } else if (wordLength <= 8) {
      return 'clamp(0.65rem, 2.2vw, 1rem)';
    } else {
      return 'clamp(0.55rem, 1.8vw, 0.875rem)';
    }
  };

  return (
    <button
      className={`${bgColor} py-6 rounded-md px-2 transition ease-in-out ${guessAnimation} ${wrongGuessAnimation}`}
      onClick={handleClick}
    >
      <h2
        className={`${textColor} text-center font-bold`}
        style={{ fontSize: getFontSize() }}
      >
        {props.cellValue.word.toUpperCase()}
      </h2>
    </button>
  );
}
