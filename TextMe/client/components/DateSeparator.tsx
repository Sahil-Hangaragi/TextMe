interface DateSeparatorProps {
  date: string;
}

export function DateSeparator({ date }: DateSeparatorProps) {
  const formatDate = (timestamp: string) => {
    try {
      const date = new Date(timestamp);
      const now = new Date();
      const diffInHours = (now.getTime() - date.getTime()) / (1000 * 60 * 60);

      // If today
      if (diffInHours < 24 && date.toDateString() === now.toDateString()) {
        return "Today";
      }

      // If yesterday
      const yesterday = new Date(now);
      yesterday.setDate(yesterday.getDate() - 1);
      if (date.toDateString() === yesterday.toDateString()) {
        return "Yesterday";
      }

      // If this week
      if (diffInHours < 168) {
        return date.toLocaleDateString([], {
          weekday: "long",
          month: "long",
          day: "numeric",
        });
      }

      // Otherwise
      return date.toLocaleDateString([], {
        year: "numeric",
        month: "long",
        day: "numeric",
      });
    } catch {
      return "";
    }
  };

  return (
    <div className="flex items-center justify-center my-4">
      <div className="bg-yellow-100 text-yellow-800 px-3 py-1 rounded-lg text-xs font-medium shadow-sm">
        {formatDate(date)}
      </div>
    </div>
  );
}
