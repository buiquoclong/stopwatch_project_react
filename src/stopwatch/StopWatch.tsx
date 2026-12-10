import { useRef, useState, useEffect, useCallback } from "react";
import "./StopWatch.css";

const StopWatch = () => {
  const [time, setTime] = useState<number>(0);
  const [isRunning, setIsRunning] = useState<boolean>(false);
  const [laps, setLaps] = useState<number[]>([]);

  const intervalRef = useRef<number | null>(null);

  // Bắt đầu đồng hồ, nếu đồng hồ đang chạy thì không làm gì cả. Nếu đồng hồ chưa chạy, đặt trạng thái isRunning thành true và tạo một interval mới để cập nhật thời gian mỗi 10ms.
  const start = useCallback(() => {
    if (isRunning) return;

    setIsRunning(true);

    const startTime = Date.now() - time;

    intervalRef.current = window.setInterval(() => {
      setTime(Date.now() - startTime);
    }, 10);
  }, [isRunning, time]);

  // Dừng đồng hồ và giải phóng interval hiện tại để tránh chạy nhiều interval cùng lúc
  const stop = useCallback(() => {
    if (intervalRef.current !== null) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
    setIsRunning(false);
  }, []);

  // Đặt lại đồng hồ về 0, dừng interval và xóa toàn bộ danh sách lap
  const reset = () => {
    stop();
    setTime(0);
    setLaps([]);
  };

  // Ghi nhận thời gian hiện tại vào đầu danh sách lap khi đồng hồ đang chạy
  const lap = () => {
    if (!isRunning) return;
    setLaps((prev) => [time, ...prev]);
  };

  // Hàm tiện ích để định dạng số thành chuỗi có 2 chữ số, thêm số 0 vào đầu nếu cần
  const pad = (num: number): string => String(num).padStart(2, "0");

  const milliseconds = Math.floor((time % 1000) / 10);
  const seconds = Math.floor((time / 1000) % 60);
  const minutes = Math.floor(time / 60000);

  // Đăng ký phím tắt Space để bắt đầu hoặc dừng đồng hồ, đồng thời cleanup sự kiện khi component unmount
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
