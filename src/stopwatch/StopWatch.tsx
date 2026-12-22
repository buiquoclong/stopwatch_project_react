import { useRef, useState, useEffect, useCallback } from "react";
import "./StopWatch.css";

const StopWatch = () => {
  const [time, setTime] = useState<number>(0);
  const [isRunning, setIsRunning] = useState<boolean>(false);
  const [laps, setLaps] = useState<number[]>([]);

  const intervalRef = useRef<number | null>(null);

  // Chức nắng bắt đầu và chạy đồng hồ, nếu đồng hồ đang chạy thì không làm gì cả
  const start = useCallback(() => {
    if (isRunning) return;

    setIsRunning(true);

    const startTime = Date.now() - time;

    intervalRef.current = window.setInterval(() => {
      setTime(Date.now() - startTime);
    }, 10);
  }, [isRunning, time]);

  // Chức năng dừng đồng hồ, nếu đồng hồ đang chạy thì dừng interval và cập nhật trạng thái isRunning
  const stop = useCallback(() => {
    if (intervalRef.current !== null) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
    setIsRunning(false);
  }, []);

  // Chức năng reset đồng hồ về 0 và xóa danh sách lap, nếu đồng hồ đang chạy thì dừng đồng hồ trước khi reset
  const reset = () => {
    stop();
    setTime(0);
    setLaps([]);
  };

  // Chức năng lưu lại thời gian hiện tại vào danh sách lap, nếu đồng hồ đang chạy thì lưu lại thời gian hiện tại vào danh sách lap
  const lap = () => {
    if (!isRunning) return;
    setLaps((prev) => [time, ...prev]);
  };

  const pad = (num: number): string => String(num).padStart(2, "0");

  const milliseconds = Math.floor((time % 1000) / 10);
  const seconds = Math.floor((time / 1000) % 60);
  const minutes = Math.floor(time / 60000);

  // Chức năng lắng nghe sự kiện nhấn phím Space để bắt đầu hoặc dừng đồng hồ, nếu đồng hồ đang chạy thì dừng đồng hồ, nếu đồng hồ đang dừng thì bắt đầu đồng hồ
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.code === "Space") {
        e.preventDefault();

        if (isRunning) {
          stop();
        } else {
          start();
        }
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isRunning, start, stop]);

  return (
    <div className="stopwatch-container">
      <h1>Stop Watch</h1>

      <div className="stopwatch-wrapper">
        <div className={`stopwatch ${isRunning ? "running" : ""}`}>
          <div className="time-display">
            <span className="time-unit">{pad(minutes)}</span>
            <span className="colon">:</span>
            <span className="time-unit">{pad(seconds)}</span>
            <span className="colon">:</span>
            <span className="time-unit">{pad(milliseconds)}</span>
          </div>

          <div className="buttons">
            <button
              className={`primary-btn ${isRunning ? "stop" : "start"}`}
              onClick={isRunning ? stop : start}
            >
              {isRunning ? "Stop" : "Start"}
            </button>

            <button
              className="secondary-btn"
              onClick={isRunning ? lap : reset}
              disabled={!isRunning && time === 0}
            >
              {isRunning ? "Lap" : "Reset"}
            </button>
          </div>
        </div>

        <div className={`laps ${laps.length > 0 ? "has-lap" : ""}`}>
          <h3>Laps</h3>
          {laps.map((lapTime, index) => {
            const ms = Math.floor((lapTime % 1000) / 10);
            const sec = Math.floor((lapTime / 1000) % 60);
            const min = Math.floor(lapTime / 60000);

            return (
              <div className="lap-item" key={index}>
                <span>#{laps.length - index}</span>
                <span>
                  {pad(min)}:{pad(sec)}:{pad(ms)}
                </span>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export default StopWatch;
