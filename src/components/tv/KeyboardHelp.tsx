/** The keys the TV page listens to, in the bottom corner. */
export function KeyboardHelp({ displayState }: { displayState: string }) {
  return (
    <div className="tv-corner absolute bottom-4 left-4 max-w-md text-gray-500 text-xs">
      <div className="bg-black bg-opacity-50 rounded px-3 py-2">
        Auto-play enabled . H for controls . Q for queue . Space to play/pause .
        S to skip . Transitions: {displayState}
      </div>
    </div>
  );
}
