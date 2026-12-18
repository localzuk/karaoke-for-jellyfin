/** The badges in the top right corner of the TV. */
export interface ConnectionStatusProps {
  isConnected: boolean;
}

export function ConnectionStatus({ isConnected }: ConnectionStatusProps) {
  return (
    <div className="tv-corner absolute top-4 right-4 z-50 space-y-2">
      <div
        data-testid="connection-status"
        className={`flex items-center px-3 py-1 rounded-full text-sm ${
          isConnected
            ? "bg-green-900 text-green-300"
            : "bg-red-900 text-red-300"
        }`}
      >
        <div
          className={`w-2 h-2 rounded-full mr-2 ${
            isConnected ? "bg-green-400" : "bg-red-400"
          }`}
        />
        {isConnected ? "Connected" : "Disconnected"}
      </div>

      <div className="flex items-center px-3 py-1 rounded-full text-xs bg-blue-900 text-blue-300">
        <div className="w-2 h-2 rounded-full mr-2 bg-blue-400" />
        Audio Ready
      </div>
    </div>
  );
}
